import { ROUTES } from "@/Routes";
import { getAdminSingleUserOrderDetailsApi } from "@/services/adminUsersServices";
import { UnsuccessUserDetails } from "@/services/unsuccessItemsServices";
import { useQuery } from "@tanstack/react-query";
import { BiX } from "react-icons/bi";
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
    <div className="flex max-h-[90vh] w-[95vw] max-w-[1200px] flex-col overflow-hidden rounded-xl bg-white">
      <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
        <div>
          <h2 className="text-base font-bold text-gray-900">
            Order History · {user.name || "Unnamed"}
          </h2>
          <p className="text-xs text-gray-500">
            {user.mobileNumber && `${user.mobileNumber} · `}
            {user.email && `${user.email} · `}
            <Link
              to={ROUTES.USERS.VIEW(user._id)}
              className="text-blue-700 hover:underline"
            >
              Full customer profile
            </Link>
          </p>
        </div>
        <button
          onClick={handleClose}
          aria-label="Close"
          className="rounded-full p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"
        >
          <BiX className="text-2xl" />
        </button>
      </div>
      <div className="flex-1 overflow-auto p-3">
        <UserOrderList orders={data?.result?.orders} isLoading={isLoading} />
      </div>
    </div>
  );
};

export default CustomerOrderHistoryModal;
