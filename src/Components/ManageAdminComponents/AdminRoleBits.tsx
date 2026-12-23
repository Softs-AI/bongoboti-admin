import { Badge } from "@/Components/ui";
import { roleMeta } from "./adminRoles";

export const RoleBadge = ({ role }: { role?: string }) => (
  <Badge tone={role === "super-admin" ? "brand" : "neutral"}>
    {roleMeta(role).label}
  </Badge>
);
