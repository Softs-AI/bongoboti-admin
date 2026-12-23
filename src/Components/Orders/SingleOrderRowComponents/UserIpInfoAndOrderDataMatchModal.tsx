import {
  Button,
  DescriptionList,
  Dialog,
  EmptyState,
  TableSkeleton,
} from "@/Components/ui";
import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import axios from "axios";
import { useEffect, useState } from "react";

interface IpInfo {
  ip?: string;
  country?: string;
  country_name?: string;
  city?: string;
  region?: string;
  postal?: string;
  org?: string;
  timezone?: string;
  currency?: string;
  currency_name?: string;
  languages?: string;
  latitude?: number;
  longitude?: number;
}

const withDetail = (value?: string, detail?: string) =>
  value && detail ? `${value} (${detail})` : value || detail;

const UserIpInfoAndOrderDataMatchModal = ({
  order,
  handleClose,
}: {
  order: AdminSingleOrderDetails;
  handleClose: () => void;
}) => {
  const ipAddress = order?.userIpAddress;
  const [isLoading, setIsLoading] = useState(Boolean(ipAddress));
  const [info, setInfo] = useState<IpInfo>();

  useEffect(() => {
    if (!ipAddress) return;
    const loadIpInfo = async () => {
      setIsLoading(true);
      try {
        const { data } = await axios.get<IpInfo>(
          `https://ipapi.co/${ipAddress}/json/`,
        );
        setInfo(data);
      } catch (error) {
        console.error("Error fetching user info:", error);
      }
      setIsLoading(false);
    };
    loadIpInfo();
  }, [ipAddress]);

  return (
    <Dialog
      open
      onClose={handleClose}
      title="IP address details"
      description={`Compare with the delivery address: ${order?.deliveryAddress ?? "not given"}`}
      footer={<Button onClick={handleClose}>Close</Button>}
    >
      {isLoading ? (
        <TableSkeleton rows={6} />
      ) : info ? (
        <DescriptionList
          layout="inline"
          items={[
            { label: "IP address", value: info.ip },
            {
              label: "Country",
              value: withDetail(info.country_name, info.country),
            },
            { label: "City", value: info.city },
            { label: "Region", value: info.region },
            { label: "Postal code", value: info.postal },
            { label: "Internet provider", value: info.org },
            { label: "Time zone", value: info.timezone },
            {
              label: "Currency",
              value: withDetail(info.currency, info.currency_name),
            },
            { label: "Languages", value: info.languages },
            {
              label: "Coordinates",
              value: [info.latitude, info.longitude]
                .filter((part) => part !== undefined)
                .join(", "),
            },
          ]}
        />
      ) : (
        <EmptyState
          title={
            ipAddress
              ? "No data found for this IP address"
              : "This order has no IP address"
          }
        />
      )}
    </Dialog>
  );
};

export default UserIpInfoAndOrderDataMatchModal;
