import AdminFormModal from "@/Components/ReusableComponents/AdminFormModal";
import { ROUTES } from "@/Routes";
import { getAdminSingleUserOrderDetailsApi } from "@/services/adminUsersServices";
import { UnsuccessUserDetails } from "@/services/unsuccessItemsServices";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import UserOrderList from "../UserDetails/UserOrderList";

interface Props {
  user: UnsuccessUserDetails;
  handleClose: () => void;
}

const CustomerOrderHistoryModal = ({ user, handleClose }: Props) => {
  const { api, getKey } = getAdminSingleUserOrderDetailsApi(user._id);
  const { data, isLoading } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  return (
    <AdminFormModal
      title={`Orders from ${user.name || "unnamed customer"}`}
      subtitle={[user.mobileNumber, user.email].filter(Boolean).join(", ")}
      onClose={handleClose}
      maxWidth="max-w-[1200px]"
      footer={
        <Link
          to={ROUTES.USERS.VIEW(user._id)}
          className="mr-auto text-sm font-medium text-brand-600 hover:underline"
        >
          Open customer profile
        </Link>
      }
    >
      <UserOrderList orders={data?.result?.orders} isLoading={isLoading} />
    </AdminFormModal>
  );
};

export default CustomerOrderHistoryModal;
