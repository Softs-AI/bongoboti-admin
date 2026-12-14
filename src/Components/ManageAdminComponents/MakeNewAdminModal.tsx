import { getUserDetailsByEmailApi } from "@/services/manageAdminServices";
import { AdminSingleUserDetails } from "@/Types/adminUserTypes";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import {
  FiCheck,
  FiMail,
  FiMapPin,
  FiPhone,
  FiSearch,
  FiUserPlus,
  FiUsers,
  FiX,
} from "react-icons/fi";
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

  return (
    <div className="w-[min(92vw,640px)] overflow-hidden rounded-2xl bg-white text-left shadow-2xl">
      {/* Header */}
      <div className="flex items-start gap-3 border-b border-gray-100 bg-gradient-to-r from-[#faebef] to-white px-6 py-5">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#da1849] to-[#6b1030] text-white shadow-md shadow-[#8a1538]/30">
          {isEdit ? <FiUsers size={18} /> : <FiUserPlus size={18} />}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-bold text-gray-900">
            {isEdit ? "Change admin role" : "Add a new admin"}
          </h2>
          <p className="mt-0.5 text-xs text-gray-500">
            {isEdit
              ? "Choose what this team member can access."
              : "Find an existing customer account, then pick their role."}
          </p>
        </div>
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close"
          className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
        >
          <FiX size={18} />
        </button>
      </div>

      <div className="max-h-[70vh] space-y-5 overflow-y-auto px-6 py-5">
        {/* Step 1 — find the user */}
        {!isEdit ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSearch();
            }}
          >
            <label
              htmlFor="admin-search"
              className="mb-1.5 block text-xs font-semibold text-gray-700"
            >
              1. Find user
            </label>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <FiSearch className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-gray-400" />
                <input
                  id="admin-search"
                  required
                  type="text"
                  placeholder="Email or phone number"
                  className="h-10 w-full rounded-xl border border-gray-200 pr-3 pl-9 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#8a1538] focus:ring-2 focus:ring-[#8a1538]/15"
                  onChange={(e) => setEmail(e.target.value)}
                  value={email}
                />
              </div>
              <button
                type="submit"
                disabled={!email.trim() || isFetching}
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-gray-900 px-4 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isFetching ? (
                  <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                ) : (
                  <FiSearch className="size-4" />
                )}
                Search
              </button>
            </div>
          </form>
        ) : null}

        {/* User preview */}
        {isFetching ? (
          <div className="flex animate-pulse items-center gap-3 rounded-xl border border-gray-100 p-3">
            <span className="size-12 rounded-full bg-gray-100" />
            <div className="flex-1 space-y-2">
              <span className="block h-3 w-1/3 rounded bg-gray-100" />
              <span className="block h-3 w-2/3 rounded bg-gray-100" />
            </div>
          </div>
        ) : user ? (
          <div className="flex items-start gap-3 rounded-xl border border-[#8a1538]/20 bg-[#fcf5f7] p-3">
            <UserAvatar
              name={user.name}
              picture={user.profilePicture}
              className="size-12 text-base"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="truncate font-bold text-gray-900">{user.name}</p>
                <RoleBadge role={user.role} />
              </div>
              <div className="mt-1.5 grid gap-1 text-xs text-gray-600">
                {user.email ? (
                  <span className="flex items-center gap-1.5 truncate">
                    <FiMail className="size-3.5 shrink-0 text-gray-400" />
                    {user.email}
                  </span>
                ) : null}
                {user.mobileNumber ? (
                  <span className="flex items-center gap-1.5">
                    <FiPhone className="size-3.5 shrink-0 text-gray-400" />
                    {user.mobileNumber}
                  </span>
                ) : null}
                {user.deliveryAddress ? (
                  <span className="flex items-start gap-1.5">
                    <FiMapPin className="mt-0.5 size-3.5 shrink-0 text-gray-400" />
                    <span className="line-clamp-2">{user.deliveryAddress}</span>
                  </span>
                ) : null}
              </div>
            </div>
          </div>
        ) : hasSearched ? (
          <div className="rounded-xl border border-dashed border-rose-200 bg-rose-50/50 px-4 py-5 text-center">
            <p className="text-sm font-semibold text-rose-700">No user found</p>
            <p className="mt-0.5 text-xs text-rose-500">
              Check the email or phone number. The person needs a Bongoboti
              account first.
            </p>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-gray-200 px-4 py-5 text-center">
            <FiUsers className="mx-auto size-6 text-gray-300" />
            <p className="mt-1.5 text-xs text-gray-400">
              Search for a user to see their details here.
            </p>
          </div>
        )}

        {/* Step 2 — role */}
        <div>
          <p className="mb-1.5 text-xs font-semibold text-gray-700">
            {isEdit ? "Role" : "2. Choose role"}
          </p>
          <div
            role="radiogroup"
            aria-label="Role"
            className="grid grid-cols-1 gap-2 sm:grid-cols-2"
          >
            {adminTypeList.map((option) => {
              const meta = roleMeta(option.value);
              const Icon = meta.icon;
              const isSelected = selectedRole === option.value;
              const isRemove = option.value === "user";
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => setSelectedRole(option.value)}
                  className={`relative flex cursor-pointer items-start gap-2.5 rounded-xl border p-2.5 text-left transition ${
                    isSelected
                      ? isRemove
                        ? "border-rose-400 bg-rose-50 ring-2 ring-rose-200"
                        : "border-[#8a1538] bg-[#fcf5f7] ring-2 ring-[#8a1538]/20"
                      : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  <span
                    className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${meta.tile}`}
                  >
                    <Icon className="size-4" />
                  </span>
                  <span className="min-w-0 pr-5">
                    <span
                      className={`block text-sm font-semibold ${isRemove ? "text-rose-700" : "text-gray-900"}`}
                    >
                      {option.label}
                    </span>
                    <span className="block text-[11px] leading-snug text-gray-500">
                      {meta.description}
                    </span>
                  </span>
                  {isSelected ? (
                    <span
                      className={`absolute top-2 right-2 flex size-4 items-center justify-center rounded-full text-white ${isRemove ? "bg-rose-500" : "bg-[#8a1538]"}`}
                    >
                      <FiCheck className="size-3" />
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-end gap-2 border-t border-gray-100 bg-gray-50/70 px-6 py-3.5">
        <button
          type="button"
          onClick={handleClose}
          className="h-10 cursor-pointer rounded-xl px-4 text-sm font-semibold text-gray-600 transition hover:bg-gray-100"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={() => handleSubmit(selectedUserId, selectedRole)}
          disabled={isSubmitDisabled}
          className={`h-10 cursor-pointer rounded-xl px-5 text-sm font-semibold text-white shadow-sm transition disabled:cursor-not-allowed disabled:bg-gray-300 disabled:shadow-none ${
            selectedRole === "user"
              ? "bg-rose-600 hover:bg-rose-700"
              : "bg-[#8a1538] shadow-[#8a1538]/30 hover:bg-[#860f2d]"
          }`}
        >
          {selectedRole === "user"
            ? "Remove admin access"
            : isEdit
              ? "Update role"
              : "Add admin"}
        </button>
      </div>
    </div>
  );
};

export default MakeNewAdminModal;
