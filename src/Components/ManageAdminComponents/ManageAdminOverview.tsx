import { AdminSingleUserDetails } from "@/Types/adminUserTypes";
import {
  getAdminListApi,
  updateUserRoleApi,
} from "@/services/manageAdminServices";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useContext, useState } from "react";
import toast from "react-hot-toast";
import Modal from "../ReusableComponents/Modal/Modal";
import { NoCartItemFound } from "../ReusableComponents/NoResultFound/NoResultFound";
import SpinnerLoader from "../ReusableComponents/SpinnerLoader/SpinnerLoader";
import MakeNewAdminModal from "./MakeNewAdminModal";
import { RoleBadge, UserAvatar } from "./AdminRoleBits";
import { ROLE_META, roleMeta } from "./adminRoles";
import {
  FiEdit2,
  FiMonitor,
  FiSearch,
  FiUserPlus,
  FiUsers,
} from "react-icons/fi";
import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { ROUTES } from "@/Routes";
import { Link } from "react-router-dom";

const ManageAdminOverview = () => {
  const { userDetails }: ContextDataType = useContext(DataContext);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [showEditModal, setShowEditModal] = useState<boolean>(false);
  const [editUserData, setEditUserData] = useState<AdminSingleUserDetails>();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const { api, getKey } = getAdminListApi();
  const {
    data: users,
    isLoading,
    refetch,
  } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  const { api: updateUserApi } = updateUserRoleApi();
  const { mutateAsync: UpdateUserRoleMutateAsync } = useMutation(
    updateUserApi,
    {
      onSuccess: () => {
        refetch();
        setShowModal(false);
        setShowEditModal(false);
      },
    }
  );

  const handleUpdateUserRole = async (userId: string, role: string) => {
    const userInfo = {
      userId: userId,
      role: role,
    };

    toast.promise(
      UpdateUserRoleMutateAsync(userInfo),
      {
        success: "User Role Update Successfully",
        error: "Error updating user profile",
        loading: "Updating user profile",
      },
      {
        id: "update-user-profile",
      }
    );
  };

  const members: AdminSingleUserDetails[] = users?.results ?? [];
  const query = search.trim().toLowerCase();
  const visibleMembers = members.filter((member) => {
    if (roleFilter && member.role !== roleFilter) return false;
    if (!query) return true;
    return [member.name, member.email, member.mobileNumber]
      .filter(Boolean)
      .some((value) => value.toLowerCase().includes(query));
  });

  // Role counts in a stable order, only for roles that are present.
  const roleCounts = Object.keys(ROLE_META)
    .map((role) => ({
      role,
      count: members.filter((member) => member.role === role).length,
    }))
    .filter((entry) => entry.count > 0);

  return (
    <div className="flex h-full min-h-0 flex-col gap-3 pb-1">
      {/* Header */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-100 bg-gradient-to-r from-[#faebef] via-white to-white p-4 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#da1849] to-[#6b1030] text-white shadow-md shadow-[#8a1538]/30">
            <FiUsers size={20} />
          </span>
          <div>
            <h1 className="text-lg font-bold text-gray-900">Team & Admins</h1>
            <p className="text-xs text-gray-500">
              {members.length} member{members.length === 1 ? "" : "s"} with
              admin panel access
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {userDetails?.role === "super-admin" ? (
            <Link
              to={ROUTES.ADMIN_SESSIONS}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3.5 text-sm font-semibold text-gray-700 transition hover:border-[#8a1538]/40 hover:text-[#8a1538]"
            >
              <FiMonitor className="size-4" /> View sessions
            </Link>
          ) : null}
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-[#8a1538] px-4 text-sm font-semibold text-white shadow-md shadow-[#8a1538]/30 transition hover:bg-[#860f2d]"
          >
            <FiUserPlus className="size-4" /> Add admin
          </button>
        </div>
      </div>

      {/* Search + role filter */}
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        <div className="relative w-full sm:w-72">
          <FiSearch className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email or phone"
            className="h-9 w-full rounded-xl border border-gray-200 bg-white pr-3 pl-9 text-sm outline-none transition placeholder:text-gray-400 focus:border-[#8a1538] focus:ring-2 focus:ring-[#8a1538]/15"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setRoleFilter("")}
            className={`h-8 cursor-pointer rounded-full px-3 text-xs font-semibold transition ${
              !roleFilter
                ? "bg-gray-900 text-white"
                : "bg-white text-gray-600 ring-1 ring-gray-200 hover:bg-gray-50"
            }`}
          >
            All · {members.length}
          </button>
          {roleCounts.map(({ role, count }) => {
            const meta = roleMeta(role);
            const isActive = roleFilter === role;
            return (
              <button
                key={role}
                type="button"
                onClick={() => setRoleFilter(isActive ? "" : role)}
                className={`h-8 cursor-pointer rounded-full px-3 text-xs font-semibold ring-1 transition ${
                  isActive
                    ? `${meta.badge} ring-2`
                    : "bg-white text-gray-600 ring-gray-200 hover:bg-gray-50"
                }`}
              >
                {meta.label} · {count}
              </button>
            );
          })}
        </div>
      </div>

      {!isLoading ? (
        members.length ? (
          <div className="flex min-h-[260px] flex-1 flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
            {/* Only this area scrolls; the header row stays pinned. */}
            <div className="min-h-0 flex-1 overflow-auto">
              <table className="w-full border-separate border-spacing-0 text-sm">
                <thead>
                  <tr>
                    {["Member", "Phone", "Address", "Role", ""].map(
                      (heading, i) => (
                        <th
                          key={i}
                          className="sticky top-0 z-10 border-b border-[#8a1538]/20 bg-[#f7e9ed] px-4 py-2.5 text-left text-[10px] font-bold tracking-wider whitespace-nowrap text-[#6b1030] uppercase"
                        >
                          {heading}
                        </th>
                      ),
                    )}
                  </tr>
                </thead>
                <tbody>
                  {visibleMembers.map((user) => {
                    const isSelf = user._id === userDetails?._id;
                    return (
                      <tr
                        key={user._id}
                        className="transition-colors hover:bg-[#fcf3f5]"
                      >
                        <td className="border-b border-gray-100 px-4 py-3">
                          <div className="flex items-center gap-3">
                            <UserAvatar
                              name={user.name}
                              picture={user.profilePicture}
                            />
                            <div className="min-w-0">
                              <p className="flex items-center gap-1.5 font-semibold text-gray-900">
                                <span className="truncate">{user.name}</span>
                                {isSelf ? (
                                  <span className="rounded-full bg-gray-900 px-1.5 py-px text-[9px] font-bold tracking-wide text-white uppercase">
                                    You
                                  </span>
                                ) : null}
                              </p>
                              <p className="truncate text-xs text-gray-500">
                                {user.email || "—"}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="border-b border-gray-100 px-4 py-3 whitespace-nowrap text-gray-700 tabular-nums">
                          {user.mobileNumber || "—"}
                        </td>
                        <td className="max-w-[360px] border-b border-gray-100 px-4 py-3 text-xs text-gray-500">
                          <span
                            className="line-clamp-2"
                            title={user.deliveryAddress}
                          >
                            {user.deliveryAddress || "—"}
                          </span>
                        </td>
                        <td className="border-b border-gray-100 px-4 py-3">
                          <RoleBadge role={user.role} />
                        </td>
                        <td className="border-b border-gray-100 px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setEditUserData(user);
                              setShowEditModal(true);
                            }}
                            disabled={isSelf}
                            title={
                              isSelf
                                ? "You can't change your own role"
                                : "Change role"
                            }
                            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 text-xs font-semibold whitespace-nowrap text-gray-700 transition hover:border-[#8a1538]/50 hover:text-[#8a1538] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-gray-200 disabled:hover:text-gray-700"
                          >
                            <FiEdit2 className="size-3.5" /> Change role
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {!visibleMembers.length ? (
                <p className="px-4 py-10 text-center text-sm text-gray-400">
                  No members match your search.
                </p>
              ) : null}
            </div>
          </div>
        ) : (
          <NoCartItemFound />
        )
      ) : (
        <SpinnerLoader />
      )}
      <Modal showModal={showModal} setShowModal={setShowModal}>
        <MakeNewAdminModal
          type="new"
          handleClose={() => setShowModal(false)}
          handleSubmit={handleUpdateUserRole}
        />
      </Modal>
      <Modal showModal={showEditModal} setShowModal={setShowEditModal}>
        <MakeNewAdminModal
          type="edit"
          handleClose={() => setShowEditModal(false)}
          handleSubmit={handleUpdateUserRole}
          editUserData={editUserData}
        />
      </Modal>
    </div>
  );
};

export default ManageAdminOverview;
