import { getUserDetailsByEmailApi } from "@/services/manageAdminServices";
import { AdminSingleUserDetails } from "@/Types/adminUserTypes";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Button, Skeleton } from "@/Components/ui";
import AdminFormModal from "../ReusableComponents/AdminFormModal";
import {
  fieldLabelClass,
  getFieldClass,
} from "../ReusableComponents/formFieldStyles";
import { adminTypeList } from "../utils/filterOptionData";
import { RoleBadge, UserAvatar } from "./AdminRoleBits";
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
    <AdminFormModal
      title={isEdit ? "Change admin role" : "Add an admin"}
      subtitle={
        isEdit
          ? "Choose what this person can open in the panel."
          : "Find an existing customer account, then pick a role."
      }
      onClose={handleClose}
      maxWidth="max-w-xl"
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
      <div>
        {!isEdit ? (
          <form
            className="mb-3"
            onSubmit={(e) => {
              e.preventDefault();
              handleSearch();
            }}
          >
            <label htmlFor="admin-search" className={fieldLabelClass}>
              Email or phone number
            </label>
            <div className="flex gap-2">
              <input
                id="admin-search"
                required
                type="text"
                className={getFieldClass(false, "min-w-0 flex-1 px-3")}
                onChange={(e) => setEmail(e.target.value)}
                value={email}
              />
              <Button
                type="submit"
                disabled={!email.trim()}
                loading={isFetching}
              >
                Find user
              </Button>
            </div>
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
            <UserAvatar
              name={user.name}
              picture={user.profilePicture}
              className="size-10 text-sm"
            />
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
      </div>

      <div>
        <p id="admin-role-label" className={fieldLabelClass}>
          Role
        </p>
        <div
          role="radiogroup"
          aria-labelledby="admin-role-label"
          className="divide-y divide-line overflow-hidden rounded-md border border-line"
        >
          {adminTypeList.map((option) => {
            const isSelected = selectedRole === option.value;
            const isRemove = option.value === "user";
            return (
              <label
                key={option.value}
                className={`flex cursor-pointer items-start gap-3 px-3 py-2.5 transition-colors ${
                  isSelected
                    ? isRemove
                      ? "bg-red-50"
                      : "bg-brand-50"
                    : "hover:bg-gray-50"
                }`}
              >
                <input
                  type="radio"
                  name="admin-role"
                  value={option.value}
                  checked={isSelected}
                  onChange={() => setSelectedRole(option.value)}
                  className={`mt-0.5 size-4 shrink-0 ${
                    isRemove ? "accent-red-600" : "accent-brand-600"
                  }`}
                />
                <span className="min-w-0">
                  <span
                    className={`block text-sm font-medium ${
                      isRemove ? "text-red-700" : "text-gray-900"
                    }`}
                  >
                    {option.label}
                  </span>
                  <span className="block text-xs text-gray-500">
                    {roleMeta(option.value).description}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </div>
    </AdminFormModal>
  );
};

export default MakeNewAdminModal;
