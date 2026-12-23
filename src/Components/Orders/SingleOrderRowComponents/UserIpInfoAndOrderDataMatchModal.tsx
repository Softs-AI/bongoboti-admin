import AdminFormModal from "@/Components/ReusableComponents/AdminFormModal";
import { Button, EmptyState, TableSkeleton } from "@/Components/ui";
import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import axios from "axios";
import { useEffect, useState } from "react";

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
    <AdminFormModal
      title="IP address details"
      subtitle={`Compare with the delivery address: ${order?.deliveryAddress ?? "not given"}`}
      maxWidth="max-w-md"
      onClose={handleClose}
      footer={<Button onClick={handleClose}>Close</Button>}
    >
      {isUserIpInfoLoading ? (
        <TableSkeleton rows={6} />
      ) : userIpInfo ? (
        <dl className="divide-y divide-line">
          <InfoRow label="IP address" value={userIpInfo?.ip} />
          <InfoRow
            label="Country"
            value={`${userIpInfo?.country_name} (${userIpInfo?.country})`}
          />
          <InfoRow label="City" value={userIpInfo?.city} />
          <InfoRow label="Region" value={userIpInfo?.region} />
          <InfoRow label="Postal code" value={userIpInfo?.postal} />
          <InfoRow label="ISP / organization" value={userIpInfo?.org} />
          <InfoRow label="Timezone" value={userIpInfo?.timezone} />
          <InfoRow
            label="Currency"
            value={`${userIpInfo?.currency} (${userIpInfo?.currency_name})`}
          />
          <InfoRow label="Languages" value={userIpInfo?.languages} />
          <InfoRow
            label="Coordinates"
            value={`${userIpInfo?.latitude}, ${userIpInfo?.longitude}`}
          />
        </dl>
      ) : (
        <EmptyState title="No data found for this IP address" />
      )}
    </AdminFormModal>
  );
};

const InfoRow = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-start justify-between gap-4 py-2 text-sm">
    <dt className="shrink-0 text-gray-500">{label}</dt>
    <dd className="min-w-0 text-right break-words text-gray-900">
      {value || "N/A"}
    </dd>
  </div>
);

export default UserIpInfoAndOrderDataMatchModal;
