import { AWS_IMAGE_URL } from "@/environment/environment";
import { useState } from "react";
import { roleMeta } from "./adminRoles";

export const RoleBadge = ({ role }: { role?: string }) => {
  const meta = roleMeta(role);
  const Icon = meta.icon;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap ring-1 ${meta.badge}`}
    >
      <Icon className="size-3" />
      {meta.label}
    </span>
  );
};

/** Profile photo with an initials fallback when missing or broken. */
export const UserAvatar = ({
  name,
  picture,
  className = "size-9 text-sm",
}: {
  name?: string;
  picture?: string;
  className?: string;
}) => {
  const [failed, setFailed] = useState(false);
  const src = picture
    ? picture.includes("http")
      ? picture
      : `${AWS_IMAGE_URL}/${picture}`
    : "";
  const initials =
    (name ?? "?")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "?";

  return src && !failed ? (
    <img
      src={src}
      alt={name ?? ""}
      onError={() => setFailed(true)}
      className={`${className} shrink-0 rounded-full object-cover ring-2 ring-white shadow-sm`}
    />
  ) : (
    <span
      className={`${className} flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#da1849] to-[#6b1030] font-bold text-white ring-2 ring-white shadow-sm`}
    >
      {initials}
    </span>
  );
};
