import { NextRequest, NextResponse } from "next/server"
import { requireRole } from "@/lib/auth"
import { getCampground, updateCampground } from "@/lib/db/queries"
import { campgroundSchema } from "@/lib/validators"

export async function GET() {
  try {
    const user = await requireRole(["super_admin", "campground_admin", "staff"])
    const campground = await getCampground(user.campgroundId)
    return NextResponse.json(campground ?? null)
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const user = await requireRole(["super_admin"])
    const body = await request.json()
    const parsed = campgroundSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      )
    }

    const campground = await updateCampground(user.campgroundId, parsed.data)
    return NextResponse.json(campground)
  } catch (error) {
    console.error("Update campground error:", error)
    return NextResponse.json({ error: "Failed to update campground" }, { status: 500 })
  }
}
