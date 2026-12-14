import { ROUTES } from "@/Routes";
import { UserSingleOrder } from "@/Types/adminUserTypes";
import { AiFillEye } from "react-icons/ai";
import { NoCartItemFound } from "../ReusableComponents/NoResultFound/NoResultFound";
import SpinnerLoader from "../ReusableComponents/SpinnerLoader/SpinnerLoader";
import { Link } from "react-router-dom";

interface Props {
  orders?: UserSingleOrder[];
  isLoading: boolean;
}

const UserOrderList = ({ orders, isLoading }: Props) => {
  return (
    <div>
      {!isLoading ? (
        <>
          {orders?.length ? (
            <table className="w-full border-collapse border border-gray-300">
              <thead className="bg-gray-100">
                <tr>
                  <th className="border border-gray-300 p-1 text-center text-xs font-semibold">
                    No
                  </th>
                  <th className="border border-gray-300 p-1 text-center text-xs font-semibold">
                    Order No
                  </th>
                  <th className="border border-gray-300 p-1 text-center text-xs font-semibold">
                    Date
                  </th>
                  <th className="border border-gray-300 p-1 text-center text-xs font-semibold">
                    Name
                  </th>
                  <th className="border border-gray-300 p-1 text-center text-xs font-semibold">
                    Phone
                  </th>
                  <th className="border border-gray-300 p-1 text-center text-xs font-semibold">
                    Address
                  </th>
                  <th className="border border-gray-300 p-1 text-center text-xs font-semibold">
                    Total Price
                  </th>
                  <th className="border border-gray-300 p-1 text-center text-xs font-semibold">
                    Paid
                  </th>
                  <th className="border border-gray-300 p-1 text-center text-xs font-semibold">
                    Due
                  </th>
                  <th className="border border-gray-300 p-1 text-center text-xs font-semibold">
                    Status
                  </th>
                  <th className="border border-gray-300 p-1 text-center text-xs font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {orders?.map((order: UserSingleOrder, index) => (
                  <tr
                    key={index}
                    className={index % 2 === 0 ? "bg-gray-50" : ""}
                  >
                    <td className="border border-gray-300 p-1 text-center text-xs font-normal">
                      {index + 1}
                    </td>
                    <td className="border border-gray-300 p-1 text-center text-xs font-normal">
                      {order?.orderId}
                    </td>
                    <td className="w-[100px] border border-gray-300 px-2 py-2 text-center text-xs font-normal">
                      {new Intl.DateTimeFormat("en-US", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      }).format(new Date(order.createdAt))}
                      <br />
                      {new Intl.DateTimeFormat("en-US", {
                        hour: "2-digit",
                        minute: "2-digit",
                      }).format(new Date(order.createdAt))}
                    </td>
                    <td className="border border-gray-300 p-1 text-center text-xs font-normal">
                      {order?.name}
                    </td>
                    <td className="border border-gray-300 p-1 text-center text-xs font-normal">
                      {order?.phone}
                    </td>
                    <td className="w-[300px] border border-gray-300 p-1 text-xs font-normal">
                      <p>
                        {order?.deliveryAddress}, {order.district},{" "}
                        {order.division}
                      </p>
                    </td>
                    <td className="border border-gray-300 p-1 text-center text-xs font-normal">
                      ৳{order?.totalAmount?.toFixed(2)}
                    </td>
                    <td className="border border-gray-300 p-1 text-center text-xs font-normal">
                      ৳{order?.paidAmount}
                    </td>
                    <td className="border border-gray-300 p-1 text-center text-xs font-normal">
                      ৳{order?.dueAmount?.toFixed(2)}
                    </td>
                    <td className="border border-gray-300 p-1 text-center text-xs font-normal">
                      {order?.orderStatus}
                    </td>
                    <td className="border border-gray-300 p-1 text-center text-xs font-normal">
                      <Link to={ROUTES.ORDERS.VIEW(order.orderId)}>
                        <button className="rounded bg-yellow-500 px-3 py-1 text-white hover:bg-yellow-700">
                          <AiFillEye />
                        </button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <NoCartItemFound />
          )}
        </>
      ) : (
        <SpinnerLoader />
      )}
    </div>
  );
};

export default UserOrderList;
