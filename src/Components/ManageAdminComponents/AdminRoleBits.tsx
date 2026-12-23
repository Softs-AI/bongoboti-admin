import Avatar from "@/Components/Navbar/Avatar";
import { Badge } from "@/Components/ui";
import { roleMeta } from "./adminRoles";

export const RoleBadge = ({ role }: { role?: string }) => (
  <Badge tone={role === "super-admin" ? "brand" : "neutral"}>
    {roleMeta(role).label}
  </Badge>
);

/** Profile photo with an initials fallback when missing or broken. */
export const UserAvatar = Avatar;
