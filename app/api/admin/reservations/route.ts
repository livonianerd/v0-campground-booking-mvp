import { NextResponse } from "next/server"
import { requireRole } from "@/lib/auth"
import { getAllReservations } from "@/lib/db/queries"

export async function GET() {
  try {
    const user = await requireRole(["super_admin", "campground_admin", "staff"])
    const reservations = await getAllReservations(user.campgroundId)
    return NextResponse.json(reservations)
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
}
