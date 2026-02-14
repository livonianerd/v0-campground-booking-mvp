import { NextResponse } from "next/server"
import { requireRole } from "@/lib/auth"
import { getDashboardStats } from "@/lib/db/queries"

export async function GET() {
  try {
    const user = await requireRole(["super_admin", "campground_admin", "staff"])
    const stats = await getDashboardStats(user.campgroundId)
    return NextResponse.json(stats)
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
}
