export function validateEmail(email: string): string | null {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email) return "Email is required";
  if (!emailRegex.test(email)) return "Invalid email format";
  return null;
}

// Validate password strength
export function validatePassword(password: string): string | null {
  if (!password) return "Password is required";
  if (password.length < 6) return "Password must be at least 6 characters long";
  if (!/[A-Z]/.test(password)) return "Password must include at least 1 uppercase letter";
  if (!/[a-z]/.test(password)) return "Password must include at least 1 lowercase letter";
  if (!/[0-9]/.test(password)) return "Password must include at least 1 number";
  return null;
}

// Validate role
export function validateRole(role: "admin" | "user" | null): string | null {
  if (!role) return "Role is required";
  if (role !== "admin" && role !== "user") return "Invalid role";
  return null;
}
