/**
 * Stub auth module.
 * TODO: Replace with Clerk integration.
 *   - Install @clerk/nextjs
 *   - Wrap app in <ClerkProvider>
 *   - Replace getCurrentUser() with Clerk's auth() / currentUser()
 *   - Replace requireRole() with Clerk metadata-based role checks
 */

export type Role = "super_admin" | "campground_admin" | "staff"

export interface CurrentUser {
  id: string
  email: string
  name: string
  role: Role
  campgroundId: string
}

// Default campground ID — set after seeding
const DEFAULT_CAMPGROUND_ID = process.env.DEFAULT_CAMPGROUND_ID ?? "00000000-0000-0000-0000-000000000001"
const DEFAULT_USER_ID = process.env.DEFAULT_USER_ID ?? "00000000-0000-0000-0000-000000000099"

export async function getCurrentUser(): Promise<CurrentUser> {
  // TODO: Replace with real auth lookup
  return {
    id: DEFAULT_USER_ID,
    email: "admin@tallpines.com",
    name: "Admin",
    role: "super_admin",
    campgroundId: DEFAULT_CAMPGROUND_ID,
  }
}

export async function requireRole(allowedRoles: Role[]): Promise<CurrentUser> {
  const user = await getCurrentUser()
  if (!allowedRoles.includes(user.role)) {
    throw new Error("Forbidden: insufficient permissions")
  }
  return user
}
