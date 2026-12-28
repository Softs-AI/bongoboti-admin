import { AdminSingleUserDetails } from "@/Types/adminUserTypes";
import {
  getAdminListApi,
  updateUserRoleApi,
} from "@/services/manageAdminServices";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useContext, useState } from "react";
import toast from "react-hot-toast";
import {
  Avatar,
  Button,
  buttonClass,
  CellMain,
  DataTable,
  EmptyState,
  FilterBar,
  IconButton,
  PageHeader,
  Tabs,
} from "@/Components/ui";
import MakeNewAdminModal from "./MakeNewAdminModal";
import { ROLE_META, roleMeta } from "./adminRoles";
import { FiEdit2, FiPlus } from "react-icons/fi";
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
    },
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
      },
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
    <div className="flex flex-col sm:h-full">
      <PageHeader
        title="Admins"
        count={isLoading || isError ? undefined : members.length}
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

      {members.length ? (
        <>
          <Tabs
            label="Filter by role"
            value={roleFilter}
            onChange={setRoleFilter}
            options={roleTabs}
            className="mb-3"
          />
          <FilterBar
            search={{
              value: search,
              onSubmit: setSearch,
              live: true,
              placeholder: "Search name, email or phone",
              className: "w-full sm:w-72",
            }}
          />
        </>
      ) : null}

      <DataTable
        fill
        label="Admins"
        rows={visibleMembers}
        rowKey={(member) => member._id}
        minWidth={820}
        loading={isLoading}
        error={isError ? "The admin list could not be loaded." : undefined}
        onRetry={() => refetch()}
        columns={[
          {
            key: "member",
            header: "Member",
            cell: (member) => (
              <div className="flex items-center gap-3">
                <Avatar name={member.name} picture={member.profilePicture} />
                <CellMain
                  title={member.name}
                  aside={
                    member._id === userDetails?._id ? (
                      <span className="shrink-0 text-xs text-gray-500">
                        You
                      </span>
                    ) : undefined
                  }
                  meta={member.email || "No email"}
                />
              </div>
            ),
          },
          {
            key: "role",
            header: "Role",
            className: "whitespace-nowrap",
            cell: (member) => roleMeta(member.role).label,
          },
          {
            key: "phone",
            header: "Phone",
            className: "whitespace-nowrap tabular-nums",
            cell: (member) => member.mobileNumber,
          },
          {
            key: "address",
            header: "Address",
            wideOnPhone: true,
            className: "max-w-80",
            cell: (member) =>
              member.deliveryAddress ? (
                <span className="block truncate" title={member.deliveryAddress}>
                  {member.deliveryAddress}
                </span>
              ) : null,
          },
          {
            key: "actions",
            header: "",
            align: "right",
            sticky: "right",
            cell: (member) => {
              const isSelf = member._id === userDetails?._id;
              return (
                <IconButton
                  label={
                    isSelf
                      ? "You can't change your own role"
                      : `Change role of ${member.name}`
                  }
                  disabled={isSelf}
                  onClick={() => {
                    setEditUserData(member);
                    setShowEditModal(true);
                  }}
                >
                  <FiEdit2 aria-hidden className="size-4" />
                </IconButton>
              );
            },
          },
        ]}
        empty={
          members.length ? (
            <EmptyState
              title="No members match"
              message="Try another name, email, phone number or role."
            />
          ) : (
            <EmptyState title="No admins found" />
          )
        }
      />

      {showModal ? (
        <MakeNewAdminModal
          type="new"
          handleClose={() => setShowModal(false)}
          handleSubmit={handleUpdateUserRole}
        />
      ) : null}
      {showEditModal ? (
        <MakeNewAdminModal
          type="edit"
          handleClose={() => setShowEditModal(false)}
          handleSubmit={handleUpdateUserRole}
          editUserData={editUserData}
        />
      ) : null}
    </div>
  );
};

export default ManageAdminOverview;
