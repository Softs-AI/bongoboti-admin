import React from "react";

interface StatusViewerProps {
  status: string;
}

const getStatusStyles = (status: string) => {
  switch (status?.toLowerCase()) {
    case "pending":
      return "bg-yellow-100 text-yellow-800 border border-yellow-300 blink";
    case "confirmed":
      return "bg-blue-100 text-blue-800 border border-blue-300";
    case "payment received":
      return "bg-green-100 text-green-800 border border-green-300";
    case "packaging":
      return "bg-indigo-100 text-indigo-800 border border-indigo-300";
    case "tracking id added":
      return "bg-purple-100 text-purple-800 border border-purple-300";
    case "parcel sent":
      return "bg-cyan-100 text-cyan-800 border border-cyan-300";
    case "delivered":
      return "bg-green-200 text-green-900 border border-green-400";
    case "delivery failed":
      return "bg-red-100 text-red-800 border border-red-300";
    case "cancelled":
      return "bg-red-100 text-red-700 border border-gray-300";
    case "refund request":
      return "bg-orange-100 text-orange-800 border border-orange-300";
    case "refund request accepted":
      return "bg-blue-200 text-blue-900 border border-blue-400";
    case "refunded":
      return "bg-green-300 text-green-900 border border-green-400";
    case "success":
      return "bg-green-100 text-green-800 border border-green-300";
    case "failed":
      return "bg-red-100 text-red-800 border border-red-300";
    default:
      return "bg-gray-100 text-gray-800 border border-gray-200";
  }
};

const StatusViewer: React.FC<StatusViewerProps> = ({ status }) => {
  return (
    <span
      className={`inline-block rounded-full px-4 py-1 text-xs font-semibold shadow-sm whitespace-nowrap ${getStatusStyles(
        status,
      )}`}
    >
      {status?.charAt(0)?.toUpperCase() + status?.slice(1)}
    </span>
  );
};

export default StatusViewer;
