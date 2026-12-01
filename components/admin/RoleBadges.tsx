import { Badge } from "@/components/ui/Card";
import { ROLE_LABEL } from "@/lib/validation/profile.schema";
import type { Role } from "@/types/api";

const TONE: Record<Role, "brand" | "electronic" | "oil"> = {
  citizen: "brand",
  operator: "electronic",
  admin: "oil",
};

export function RoleBadges({ roles }: { roles: Role[] }) {
  return (
    <span className="flex flex-wrap gap-1">
      {roles.map((role) => (
        <Badge key={role} tone={TONE[role]}>
          {ROLE_LABEL[role]}
        </Badge>
      ))}
    </span>
  );
}

export function StatusBadge({ isActive }: { isActive: boolean }) {
  return <Badge tone={isActive ? "brand" : "danger"}>{isActive ? "Activo" : "Inactivo"}</Badge>;
}
