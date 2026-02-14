import { NextRequest, NextResponse } from "next/server"
import { requireRole } from "@/lib/auth"
import { deleteHolidayWeekend } from "@/lib/db/queries"

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole(["super_admin", "campground_admin"])
    const { id } = await params
    await deleteHolidayWeekend(id)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Delete holiday error:", error)
    return NextResponse.json({ error: "Failed to delete holiday" }, { status: 500 })
  }
}
