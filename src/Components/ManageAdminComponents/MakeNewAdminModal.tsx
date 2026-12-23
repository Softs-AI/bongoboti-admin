import { getUserDetailsByEmailApi } from "@/services/manageAdminServices";
import { AdminSingleUserDetails } from "@/Types/adminUserTypes";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import {
  Avatar,
  Button,
  Dialog,
  FormSection,
  RadioGroup,
  Skeleton,
  TextField,
} from "@/Components/ui";
import { adminTypeList } from "../utils/filterOptionData";
import { RoleBadge } from "./AdminRoleBits";
import { roleMeta } from "./adminRoles";

interface Props {
  type: string;
  handleClose: () => void;
  handleSubmit: (email: string, role: string) => void;
  editUserData?: AdminSingleUserDetails;
}

const MakeNewAdminModal = ({
  handleClose,
  handleSubmit,
  type,
  editUserData,
}: Props) => {
  const isEdit = type === "edit";
  const [selectedUserId, setSelectedUserId] = useState<string>("");
  const [selectedRole, setSelectedRole] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [hasSearched, setHasSearched] = useState<boolean>(false);

  const { api, getKey } = getUserDetailsByEmailApi(email);
  const {
    data: foundUser,
    isFetching,
    refetch,
  } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
    enabled: false,
    onSuccess(data) {
      setSelectedUserId(data?.result?._id);
    },
  });

  useEffect(() => {
    if (editUserData && isEdit) {
      setSelectedUserId(editUserData?._id);
      setSelectedRole(editUserData?.role);
    }
  }, [editUserData, isEdit]);

  const handleSearch = () => {
    if (!email.trim()) return;
    setSelectedUserId("");
    setHasSearched(true);
    refetch();
  };

  const user: AdminSingleUserDetails | undefined = isEdit
    ? editUserData
    : foundUser?.result;

  const isUnchanged = isEdit && selectedRole === editUserData?.role;
  const isSubmitDisabled = !selectedUserId || !selectedRole || isUnchanged;

  const isRemoving = selectedRole === "user";

  return (
    <Dialog
      open
      dismissible={false}
      canvas
      title={isEdit ? "Change admin role" : "Add an admin"}
      description={
        isEdit
          ? "Choose what this person can open in the panel."
          : "Find an existing customer account, then pick a role."
      }
      onClose={handleClose}
      footer={
        <>
          <Button onClick={handleClose}>Cancel</Button>
          <Button
            variant={isRemoving ? "danger" : "primary"}
            onClick={() => handleSubmit(selectedUserId, selectedRole)}
            disabled={isSubmitDisabled}
          >
            {isRemoving
              ? "Remove admin access"
              : isEdit
                ? "Update role"
                : "Add admin"}
          </Button>
        </>
      }
    >
      <FormSection>
        {!isEdit ? (
          <form
            className="flex items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              handleSearch();
            }}
          >
            <TextField
              label="Email or phone number"
              className="flex-1"
              autoFocus
              onChange={(e) => setEmail(e.target.value)}
              value={email}
            />
            <Button type="submit" disabled={!email.trim()} loading={isFetching}>
              Find user
            </Button>
          </form>
        ) : null}

        {isFetching ? (
          <div
            role="status"
            aria-label="Searching"
            className="flex items-center gap-3 py-2"
          >
            <Skeleton className="size-10 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3.5 w-1/3" />
              <Skeleton className="h-3 w-2/3" />
            </div>
          </div>
        ) : user ? (
          <div className="flex items-start gap-3 py-1">
            <Avatar name={user.name} picture={user.profilePicture} size="md" />
            <div className="min-w-0 flex-1 text-xs text-gray-500">
              <div className="flex flex-wrap items-center gap-2">
                <p className="truncate text-sm font-semibold text-gray-900">
                  {user.name}
                </p>
                <RoleBadge role={user.role} />
              </div>
              <p className="mt-0.5 break-words">
                {[user.email, user.mobileNumber].filter(Boolean).join(" · ")}
              </p>
              {user.deliveryAddress ? (
                <p className="mt-0.5 line-clamp-2">{user.deliveryAddress}</p>
              ) : null}
            </div>
          </div>
        ) : hasSearched ? (
          <p role="status" className="text-sm text-gray-700">
            <span className="font-medium text-red-700">No user found.</span>{" "}
            Check the email or phone number. The person needs a Bongoboti
            account first.
          </p>
        ) : null}
      </FormSection>

      <FormSection>
        <RadioGroup
          label="Role"
          name="admin-role"
          variant="card"
          value={selectedRole}
          onChange={setSelectedRole}
          options={adminTypeList.map((option) => ({
            value: String(option.value),
            label: (
              <span
                className={`font-medium ${option.value === "user" ? "text-red-700" : ""}`}
              >
                {roleMeta(String(option.value)).label}
              </span>
            ),
            description: roleMeta(String(option.value)).description,
          }))}
        />
      </FormSection>
    </Dialog>
  );
};

export default MakeNewAdminModal;
