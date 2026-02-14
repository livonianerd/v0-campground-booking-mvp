import { NextRequest, NextResponse } from "next/server"
import { requireRole } from "@/lib/auth"
import { getPricingRules, upsertPricingRules } from "@/lib/db/queries"
import { pricingRulesSchema } from "@/lib/validators"

export async function GET() {
  try {
    const user = await requireRole(["super_admin", "campground_admin", "staff"])
    const rules = await getPricingRules(user.campgroundId)
    return NextResponse.json(rules ?? null)
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await requireRole(["super_admin"])
    const body = await request.json()
    const parsed = pricingRulesSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      )
    }

    const rules = await upsertPricingRules(user.campgroundId, parsed.data)
    return NextResponse.json(rules)
  } catch (error) {
    console.error("Update pricing error:", error)
    return NextResponse.json({ error: "Failed to update pricing" }, { status: 500 })
  }
}
