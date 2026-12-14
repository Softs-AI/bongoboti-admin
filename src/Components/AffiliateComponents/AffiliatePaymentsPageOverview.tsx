import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { ROUTES } from "@/Routes";
import {
  getAffiliatePaymentRequestsApi,
  updateAffiliatePaymentRequestApi,
} from "@/services/affiliateServices";
import { Menu, Transition } from "@headlessui/react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Fragment, useContext } from "react";
import toast from "react-hot-toast";
import { BiCheck, BiDotsVertical } from "react-icons/bi";
import { BsEye } from "react-icons/bs";
import { confirmationModal } from "../utils/commonModal";
import { useNavigate } from "react-router-dom";

const AffiliatePaymentsPageOverview = () => {
  const { userDetails }: ContextDataType = useContext(DataContext);
  const navigate = useNavigate();

  const { api: couponOrdersApi, getKey: couponOrdersKey } =
    getAffiliatePaymentRequestsApi({
      couponType: userDetails?.role === "super-admin" ? "all" : "only-me",
    });
  const { data, refetch } = useQuery(couponOrdersKey(), couponOrdersApi, {
    refetchOnWindowFocus: true,
  });

  const { api: AdminAddNewPaymentRequestApi } =
    updateAffiliatePaymentRequestApi();
  const { mutateAsync: adminAddNewPaymentRequestMutedAsync } = useMutation(
    AdminAddNewPaymentRequestApi,
    {
      onSuccess: () => {
        refetch();
      },
    }
  );

  const handleApprovePaymentRequest = async (id: string) => {
    confirmationModal(
      "Are you sure you want to mark this payment as paid?",
      "Payment",
      () =>
        toast.promise(
          adminAddNewPaymentRequestMutedAsync({
            id,
            status: "APPROVED",
          }),
          {
            success: "Request approved Successfully",
            error: "Error Approving Request",
            loading: "Updating Payment Request",
          },
          {
            id: "update-payment-status",
          }
        )
    );
  };

  return (
    <div className="p-1">
      <h2 className="mb-4 text-2xl font-bold">Affiliate Payment Requests</h2>
      <div className="h-[77vh] overflow-auto 2xl:h-[82vh]">
        <table className="relative w-full  border border-black">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-3 text-left font-medium text-gray-700">
                Affiliate
              </th>
              <th className="px-4 py-3 text-left font-medium text-gray-700">
                Amount
              </th>
              <th className="px-4 py-3 text-left font-medium text-gray-700">
                Status
              </th>
              <th className="px-4 py-3 text-left font-medium text-gray-700">
                Resolved By
              </th>
              <th className="px-4 py-3 text-left font-medium text-gray-700">
                # of Orders
              </th>
              <th className="px-4 py-3 text-left font-medium text-gray-700">
                Created At
              </th>
              <th className="px-4 py-3 text-right font-medium text-gray-700">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white">
            {data?.results.map((payment) => (
              <tr key={payment._id}>
                <td className="whitespace-nowrap px-4 py-2">
                  <div className="font-medium">
                    {payment.affiliateUser.name}
                  </div>
                  <div className="text-xs text-gray-500">
                    {payment.affiliateUser.email}
                  </div>
                </td>
                <td className="whitespace-nowrap px-4 py-2 font-semibold text-green-600">
                  ৳ {payment.amount.toFixed(2)}
                </td>
                <td className="whitespace-nowrap px-4 py-2">
                  <span
                    className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-medium ${
                      payment.status === "PENDING"
                        ? "bg-yellow-100 text-yellow-800"
                        : payment.status === "PAID"
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {payment.status}
                  </span>
                </td>
                <td className="whitespace-nowrap px-4 py-2">
                  {payment?.resolvedBy?.name ?? ""}
                </td>
                <td className="whitespace-nowrap px-4 py-2">
                  {payment.couponOrders.length}
                </td>
                <td className="whitespace-nowrap px-4 py-2 text-gray-600">
                  {new Date(payment.createdAt).toLocaleDateString()}
                </td>
                <td className="whitespace-nowrap px-4 py-2 text-right text-gray-600">
                  <Menu as="div" className="relative inline-block text-left">
                    <Menu.Button className="rounded bg-orange-500 px-1 py-2 text-white hover:bg-blue-700">
                      <BiDotsVertical size={20} />
                    </Menu.Button>

                    <Transition
                      as={Fragment}
                      enter="transition ease-out duration-100"
                      enterFrom="transform opacity-0 scale-95"
                      enterTo="transform opacity-100 scale-100"
                      leave="transition ease-in duration-75"
                      leaveFrom="transform opacity-100 scale-100"
                      leaveTo="transform opacity-0 scale-95"
                    >
                      <Menu.Items className="absolute right-0 z-50 mt-2 w-48 origin-top-right divide-y divide-gray-100 rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
                        <div className="p-2">
                          <Menu.Item>
                            {({ active }) => (
                              <button
                                className={`${
                                  active
                                    ? "bg-orange-600 text-white"
                                    : "text-gray-900"
                                } flex w-full items-center gap-2 rounded px-3 py-2`}
                                onClick={() =>
                                  navigate(
                                    ROUTES.AFFILIATE.PAYMENT_DETAILS(
                                      payment._id
                                    )
                                  )
                                }
                              >
                                <BsEye /> View Details
                              </button>
                            )}
                          </Menu.Item>

                          {payment.status.toUpperCase() === "PENDING" &&
                            userDetails?.role !== "collaborator" && (
                              <Menu.Item>
                                {({ active }) => (
                                  <button
                                    className={`${
                                      active
                                        ? "bg-purple-600 text-white"
                                        : "text-gray-900"
                                    } flex w-full items-center gap-2 rounded px-3 py-2`}
                                    onClick={() =>
                                      handleApprovePaymentRequest(payment._id)
                                    }
                                  >
                                    <BiCheck /> Confirm Payment
                                  </button>
                                )}
                              </Menu.Item>
                            )}
                        </div>
                      </Menu.Items>
                    </Transition>
                  </Menu>
                </td>
              </tr>
            ))}

            {data?.results?.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-gray-400">
                  No payment requests found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AffiliatePaymentsPageOverview;
