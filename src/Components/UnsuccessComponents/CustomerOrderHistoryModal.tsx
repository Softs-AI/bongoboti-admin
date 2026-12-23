import { buttonClass, Dialog } from "@/Components/ui";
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
  const { data, isLoading, isError, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  return (
    <Dialog
      open
      flush
      size="xl"
      onClose={handleClose}
      title={`Orders from ${user.name || "unnamed customer"}`}
      description={[user.mobileNumber, user.email].filter(Boolean).join(", ")}
      footer={
        <Link to={ROUTES.USERS.VIEW(user._id)} className={buttonClass()}>
          Open customer profile
        </Link>
      }
    >
      <UserOrderList
        orders={data?.result?.orders}
        isLoading={isLoading}
        isError={isError}
        onRetry={() => refetch()}
      />
    </Dialog>
  );
};

export default CustomerOrderHistoryModal;
