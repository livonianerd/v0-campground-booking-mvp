import { NextRequest, NextResponse } from "next/server"
import { requireRole } from "@/lib/auth"
import { getHolidayWeekends, createHolidayWeekend } from "@/lib/db/queries"
import { holidayWeekendSchema } from "@/lib/validators"

export async function GET() {
  try {
    const user = await requireRole(["super_admin", "campground_admin", "staff"])
    const holidays = await getHolidayWeekends(user.campgroundId)
    return NextResponse.json(holidays)
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireRole(["super_admin", "campground_admin"])
    const body = await request.json()
    const parsed = holidayWeekendSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      )
    }

    const holiday = await createHolidayWeekend({
      campgroundId: user.campgroundId,
      ...parsed.data,
    })

    return NextResponse.json(holiday, { status: 201 })
  } catch (error) {
    console.error("Create holiday error:", error)
    return NextResponse.json({ error: "Failed to create holiday" }, { status: 500 })
  }
}
