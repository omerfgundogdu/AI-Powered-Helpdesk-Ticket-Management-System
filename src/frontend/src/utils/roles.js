export const ROLE_OPTIONS = ["User", "Agent", "Supervisor", "Admin"];

export function canAccessRole(userRole, allowedRoles) {
  return allowedRoles.includes(userRole);
}

export function isStaffRole(role) {
  return role === "Agent" || role === "Supervisor" || role === "Admin";
}
