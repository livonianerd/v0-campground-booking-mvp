import { NextRequest, NextResponse } from "next/server"
import { requireRole } from "@/lib/auth"
import { getSiteById, updateSite } from "@/lib/db/queries"
import { updateSiteSchema } from "@/lib/validators"

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole(["super_admin", "campground_admin", "staff"])
    const { id } = await params
    const site = await getSiteById(id)
    if (!site) {
      return NextResponse.json({ error: "Site not found" }, { status: 404 })
    }
    return NextResponse.json(site)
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
    const parsed = updateSiteSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      )
    }

    const site = await updateSite(id, parsed.data)
    if (!site) {
      return NextResponse.json({ error: "Site not found" }, { status: 404 })
    }
    return NextResponse.json(site)
  } catch (error) {
    console.error("Update site error:", error)
    return NextResponse.json({ error: "Failed to update site" }, { status: 500 })
  }
}
