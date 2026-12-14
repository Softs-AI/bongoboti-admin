import { ROUTES } from "@/Routes";
import { getAffiliateUserListApi } from "@/services/affiliateServices";
import { Menu, Transition } from "@headlessui/react";
import { useQuery } from "@tanstack/react-query";
import { Fragment } from "react";
import { BiDotsVertical } from "react-icons/bi";
import { BsEye } from "react-icons/bs";
import { useNavigate } from "react-router-dom";

const AffiliateUsersPageOverview = () => {
  const navigate = useNavigate();
  const { api, getKey } = getAffiliateUserListApi();
  const { data, isLoading } = useQuery(getKey(), api, {
    refetchOnWindowFocus: true,
  });

  const users = data?.results || [];

  return (
    <div className="p-1">
      <h2 className="mb-6 text-2xl font-semibold text-gray-800">
        Affiliate Users Overview
      </h2>

      {isLoading ? (
        <div className="text-center text-gray-500">Loading...</div>
      ) : (
        <div className="h-[77vh] overflow-auto 2xl:h-[82vh]">
          <table className="relative w-full  border border-slate-300">
            <thead className="bg-gray-100 text-xs font-semibold uppercase text-gray-600">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Orders</th>
                <th className="px-4 py-3">Delivered</th>
                <th className="px-4 py-3">Earnings (৳)</th>
                <th className="px-4 py-3">Withdrawable (৳)</th>
                <th className="px-4 py-3">Requested (৳)</th>
                <th className="px-4 py-3">Paid (৳)</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {users.map((user) => (
                <tr key={user._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">
                    {user.affiliateUser?.name || "N/A"}
                  </td>
                  <td className="px-4 py-3 text-gray-700">
                    {user.affiliateUser?.email || "N/A"}
                  </td>
                  <td className="px-4 py-3">{user.totalOrderCount}</td>
                  <td className="px-4 py-3">{user.totalDeliveredOrderCount}</td>
                  <td className="px-4 py-3">{user.totalEarning.toFixed(2)}</td>
                  <td className="px-4 py-3">
                    {user.withdrawAbleAmount.toFixed(2)}
                  </td>
                  <td className="px-4 py-3">
                    {user.paymentRequestedAmount.toFixed(2)}
                  </td>
                  <td className="px-4 py-3">
                    {user.totalPaidAmount.toFixed(2)}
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
                                      ROUTES.AFFILIATE.USER_DETAILS(
                                        user.affiliateUser?._id
                                      )
                                    )
                                  }
                                >
                                  <BsEye /> View Details
                                </button>
                              )}
                            </Menu.Item>
                          </div>
                        </Menu.Items>
                      </Transition>
                    </Menu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AffiliateUsersPageOverview;
