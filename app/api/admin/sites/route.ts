import { NextRequest, NextResponse } from "next/server"
import { requireRole } from "@/lib/auth"
import { getAllSites, createSite } from "@/lib/db/queries"
import { createSiteSchema } from "@/lib/validators"

export async function GET() {
  try {
    const user = await requireRole(["super_admin", "campground_admin", "staff"])
    const sites = await getAllSites(user.campgroundId)
    return NextResponse.json(sites)
  } catch (error) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireRole(["super_admin", "campground_admin"])
    const body = await request.json()
    const parsed = createSiteSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      )
    }

    const site = await createSite({
      id: body.id || `${parsed.data.name.replace(/\s+/g, "").substring(0, 3).toUpperCase()}${Date.now().toString(36)}`,
      campgroundId: user.campgroundId,
      ...parsed.data,
      active: parsed.data.active ?? true,
    })

    return NextResponse.json(site, { status: 201 })
  } catch (error) {
    console.error("Create site error:", error)
    return NextResponse.json({ error: "Failed to create site" }, { status: 500 })
  }
}
