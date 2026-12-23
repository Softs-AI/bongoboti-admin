import { AdminSingleUserDetails } from "@/Types/adminUserTypes";
import {
  getAdminListApi,
  updateUserRoleApi,
} from "@/services/manageAdminServices";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useContext, useState } from "react";
import toast from "react-hot-toast";
import {
  Button,
  buttonClass,
  EmptyState,
  ErrorState,
  PageHeader,
  TableSkeleton,
  Tabs,
  Toolbar,
} from "@/Components/ui";
import {
  adminRowClass,
  AdminTable,
  AdminTableWrap,
  adminTd,
  adminTh,
} from "../ReusableComponents/AdminTable/AdminTable";
import { getFieldClass } from "../ReusableComponents/formFieldStyles";
import Modal from "../ReusableComponents/Modal/Modal";
import MakeNewAdminModal from "./MakeNewAdminModal";
import { UserAvatar } from "./AdminRoleBits";
import { ROLE_META, roleMeta } from "./adminRoles";
import { FiPlus, FiSearch } from "react-icons/fi";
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
    isError,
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

  const roleTabs = [
    { value: "", label: "All", count: members.length },
    ...roleCounts.map(({ role, count }) => ({
      value: role,
      label: roleMeta(role).label,
      count,
    })),
  ];

  return (
    <div className="flex flex-col md:h-full md:min-h-0">
      <PageHeader
        title="Admins"
        count={isLoading ? undefined : members.length}
        description="People who can use this panel, and what each of them can open."
        actions={
          <>
            {userDetails?.role === "super-admin" ? (
              <Link
                to={ROUTES.ADMIN_SESSIONS}
                className={buttonClass("secondary")}
              >
                View sessions
              </Link>
            ) : null}
            <Button
              variant="primary"
              icon={<FiPlus aria-hidden />}
              onClick={() => setShowModal(true)}
            >
              Add admin
            </Button>
          </>
        }
      />

      {isLoading ? (
        <div className="rounded-lg border border-line bg-surface">
          <TableSkeleton rows={6} />
        </div>
      ) : isError ? (
        <div className="rounded-lg border border-line bg-surface">
          <ErrorState
            message="The admin list could not be loaded."
            onRetry={() => refetch()}
          />
        </div>
      ) : members.length ? (
        <>
          <Tabs
            label="Filter by role"
            value={roleFilter}
            onChange={setRoleFilter}
            options={roleTabs}
            className="mb-3 overflow-y-hidden"
          />
          <Toolbar>
            <div className="relative w-full sm:w-72">
              <FiSearch
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-gray-400"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, email or phone"
                aria-label="Search name, email or phone"
                className={getFieldClass(false, "pr-3 pl-9")}
              />
            </div>
          </Toolbar>

          {visibleMembers.length ? (
            <AdminTableWrap>
              <AdminTable minWidth="min-w-[820px]">
                <thead>
                  <tr>
                    <th scope="col" className={adminTh}>
                      Member
                    </th>
                    <th scope="col" className={adminTh}>
                      Phone
                    </th>
                    <th scope="col" className={adminTh}>
                      Address
                    </th>
                    <th scope="col" className={adminTh}>
                      Role
                    </th>
                    <th scope="col" className={adminTh}>
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {visibleMembers.map((user) => {
                    const isSelf = user._id === userDetails?._id;
                    return (
                      <tr key={user._id} className={adminRowClass()}>
                        <td className={adminTd}>
                          <div className="flex items-center gap-3">
                            <UserAvatar
                              name={user.name}
                              picture={user.profilePicture}
                            />
                            <div className="min-w-0">
                              <p className="truncate font-medium text-gray-900">
                                {user.name}
                                {isSelf ? (
                                  <span className="font-normal text-gray-500">
                                    {" "}
                                    (you)
                                  </span>
                                ) : null}
                              </p>
                              <p className="truncate text-xs text-gray-500">
                                {user.email || "No email"}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td
                          className={`${adminTd} whitespace-nowrap tabular-nums`}
                        >
                          {user.mobileNumber || "–"}
                        </td>
                        <td className={`${adminTd} max-w-[360px]`}>
                          <span
                            className="line-clamp-2 text-xs"
                            title={user.deliveryAddress}
                          >
                            {user.deliveryAddress || "–"}
                          </span>
                        </td>
                        <td className={`${adminTd} whitespace-nowrap`}>
                          {roleMeta(user.role).label}
                        </td>
                        <td className={`${adminTd} !text-right`}>
                          <Button
                            size="sm"
                            onClick={() => {
                              setEditUserData(user);
                              setShowEditModal(true);
                            }}
                            disabled={isSelf}
                            title={
                              isSelf
                                ? "You can't change your own role"
                                : undefined
                            }
                          >
                            Change role
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </AdminTable>
            </AdminTableWrap>
          ) : (
            <div className="rounded-lg border border-line bg-surface">
              <EmptyState
                title="No members match"
                message="Try another name, email, phone number or role."
              />
            </div>
          )}
        </>
      ) : (
        <div className="rounded-lg border border-line bg-surface">
          <EmptyState title="No admins found" />
        </div>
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
