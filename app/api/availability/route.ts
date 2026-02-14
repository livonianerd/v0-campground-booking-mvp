import { NextRequest, NextResponse } from "next/server"
import { getActiveSites, isSiteAvailable } from "@/lib/db/queries"
import { getPricingRules, getHolidayWeekends } from "@/lib/db/queries"
import { calculatePricingWithRules, formatCurrency } from "@/lib/pricing"
import type { Site } from "@/lib/db/schema"

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const checkIn = searchParams.get("checkIn")
  const checkOut = searchParams.get("checkOut")
  const siteId = searchParams.get("siteId")

  try {
    const allSites = await getActiveSites()

    // If dates provided, check availability
    if (checkIn && checkOut) {
      const availabilityMap: Record<string, boolean> = {}
      for (const site of allSites) {
        availabilityMap[site.id] = await isSiteAvailable(site.id, checkIn, checkOut)
      }

      // If specific site requested with dates, include pricing
      if (siteId) {
        const site = allSites.find((s) => s.id === siteId)
        if (!site) {
          return NextResponse.json({ error: "Site not found" }, { status: 404 })
        }

        const [rules, holidays] = await Promise.all([
          getPricingRules(site.campgroundId),
          getHolidayWeekends(site.campgroundId),
        ])

        if (!rules) {
          return NextResponse.json(
            { error: "Pricing not configured" },
            { status: 500 }
          )
        }

        const pricing = calculatePricingWithRules(
          site,
          new Date(checkIn),
          new Date(checkOut),
          rules,
          holidays
        )

        return NextResponse.json({
          sites: allSites,
          availability: availabilityMap,
          pricing,
        })
      }

      return NextResponse.json({ sites: allSites, availability: availabilityMap })
    }

    return NextResponse.json({ sites: allSites })
  } catch (error) {
    console.error("Availability API error:", error)
    return NextResponse.json(
      { error: "Failed to fetch availability" },
      { status: 500 }
    )
  }
}
