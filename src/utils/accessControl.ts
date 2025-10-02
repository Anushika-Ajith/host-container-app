export function userHasAccess(userRole: string | null | undefined, allowedRoles?: string[]): boolean {
  if (!allowedRoles || allowedRoles.length === 0) return true; 
  if (allowedRoles.includes("*")) return true; 
  if (!userRole) return false; 
  return allowedRoles.includes(userRole);
}
