export type Role = "admin" | "master" | "stockist" | "affiliate";

export const roleHome: Record<Role, string> = {
  admin: "/admin",
  master: "/master",
  stockist: "/associate",
   affiliate: "/affiliate"
};

// Flip to true as each portal gets built
export const portalEnabled: Record<Role, boolean> = {
  admin: true,
   master: true,
  stockist: true,
  affiliate: true,
  
};

export function isRole(v: unknown): v is Role {
  return v === "admin" || v === "master" || v === "stockist" || v === "affiliate" ;
}
