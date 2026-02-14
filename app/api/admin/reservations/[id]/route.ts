import { NextRequest, NextResponse } from "next/server"
import { requireRole } from "@/lib/auth"
import { getReservationById, updateReservation } from "@/lib/db/queries"
import { cancelReservationSchema } from "@/lib/validators"

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole(["super_admin", "campground_admin", "staff"])
    const { id } = await params
    const reservation = await getReservationById(id)
    if (!reservation) {
      return NextResponse.json({ error: "Reservation not found" }, { status: 404 })
    }
    return NextResponse.json(reservation)
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole(["super_admin", "campground_admin"])
    const { id } = await params
    const body = await request.json()
    const parsed = cancelReservationSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      )
    }

    const reservation = await updateReservation(id, {
      status: parsed.data.status,
      paymentStatus: "refunded",
    })

    if (!reservation) {
      return NextResponse.json({ error: "Reservation not found" }, { status: 404 })
    }
    return NextResponse.json(reservation)
  } catch (error) {
    console.error("Update reservation error:", error)
    return NextResponse.json({ error: "Failed to update reservation" }, { status: 500 })
  }
}
