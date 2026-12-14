import SpinnerLoader from "@/Components/ReusableComponents/SpinnerLoader/SpinnerLoader";
import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import axios from "axios";
import { useEffect, useState } from "react";
import { BsCurrencyExchange } from "react-icons/bs";
import {
  FaBuilding,
  FaCity,
  FaClock,
  FaGlobeAsia,
  FaMapMarkerAlt,
  FaNetworkWired,
} from "react-icons/fa";
import { MdLanguage, MdLocationOn } from "react-icons/md";

const UserIpInfoAndOrderDataMatchModal = ({
  order,
  handleClose,
}: {
  order: AdminSingleOrderDetails;
  handleClose: () => void;
}) => {
  const [isUserIpInfoLoading, setIsUserIpInfoLoading] = useState(true);
  const [userIpInfo, setUserIpInfo] = useState<any>(null);

  useEffect(() => {
    const getUserInfo = async () => {
      try {
        setIsUserIpInfoLoading(true);

        const response = await axios.get(
          `https://ipapi.co/${order?.userIpAddress}/json/`
        );

        setUserIpInfo(response?.data);
        setIsUserIpInfoLoading(false);
      } catch (error) {
        setIsUserIpInfoLoading(false);
        console.error("Error fetching user info:", error);
      }
    };

    if (order?.userIpAddress) {
      getUserInfo();
    }
  }, [order]);

  return (
    <div className="w-[400px] max-w-md rounded-xl bg-white shadow-lg">
      {/* Header */}
      <div className="flex items-center justify-between border-b p-4">
        <h2 className="text-lg font-semibold">User IP Information</h2>

        <button
          onClick={handleClose}
          className="rounded-md bg-red-500 px-3 py-1 text-white hover:bg-red-600"
        >
          Close
        </button>
      </div>

      {/* Content */}
      <div className="p-4">
        {isUserIpInfoLoading ? (
          <SpinnerLoader />
        ) : userIpInfo ? (
          <div className="space-y-3">
            {/* IP */}
            <InfoRow
              icon={<FaNetworkWired />}
              label="IP Address"
              value={userIpInfo?.ip}
            />

            {/* Country */}
            <InfoRow
              icon={<FaGlobeAsia />}
              label="Country"
              value={`${userIpInfo?.country_name} (${userIpInfo?.country})`}
            />

            {/* City */}
            <InfoRow icon={<FaCity />} label="City" value={userIpInfo?.city} />

            {/* Region */}
            <InfoRow
              icon={<MdLocationOn />}
              label="Region"
              value={userIpInfo?.region}
            />

            {/* Postal */}
            <InfoRow
              icon={<FaMapMarkerAlt />}
              label="Postal Code"
              value={userIpInfo?.postal}
            />

            {/* Organization */}
            <InfoRow
              icon={<FaBuilding />}
              label="ISP / Organization"
              value={userIpInfo?.org}
            />

            {/* Timezone */}
            <InfoRow
              icon={<FaClock />}
              label="Timezone"
              value={userIpInfo?.timezone}
            />

            {/* Currency */}
            <InfoRow
              icon={<BsCurrencyExchange />}
              label="Currency"
              value={`${userIpInfo?.currency} (${userIpInfo?.currency_name})`}
            />

            {/* Language */}
            <InfoRow
              icon={<MdLanguage />}
              label="Languages"
              value={userIpInfo?.languages}
            />

            {/* Coordinates */}
            <InfoRow
              icon={<FaMapMarkerAlt />}
              label="Coordinates"
              value={`${userIpInfo?.latitude}, ${userIpInfo?.longitude}`}
            />
          </div>
        ) : (
          <div className="text-center text-gray-500">No data found</div>
        )}
      </div>
    </div>
  );
};

export default UserIpInfoAndOrderDataMatchModal;

/* Reusable Row Component */
const InfoRow = ({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) => {
  return (
    <div className="flex items-center justify-between rounded-lg border p-2 hover:bg-gray-50">
      <div className="flex items-center gap-2 text-gray-600">
        <span className="text-lg">{icon}</span>
        <span className="text-sm font-medium">{label}</span>
      </div>

      <span className="text-sm font-semibold text-gray-800 text-right">
        {value || "N/A"}
      </span>
    </div>
  );
};
