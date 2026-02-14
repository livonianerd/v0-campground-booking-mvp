import { format, eachDayOfInterval, isFriday, isSaturday, parseISO, isWithinInterval } from "date-fns"
import type { Site, PricingRule, HolidayWeekendRow } from "./db/schema"
import { getPricingRules, getHolidayWeekends } from "./db/queries"

export interface NightlyPrice {
  date: string
  baseRateCents: number
  modifier: string
  finalRateCents: number
}

export interface PricingResult {
  nights: NightlyPrice[]
  subtotalCents: number
  weeklyDiscountCents: number
  totalCents: number
  minimumStayMet: boolean
  minimumStayRequired: number | null
}

function isHolidayWeekend(
  date: Date,
  holidays: HolidayWeekendRow[]
): string | null {
  for (const hw of holidays) {
    const start = parseISO(hw.startDate)
    const end = parseISO(hw.endDate)
    if (isWithinInterval(date, { start, end })) {
      return hw.name
    }
  }
  return null
}

function isWeekend(date: Date): boolean {
  return isFriday(date) || isSaturday(date)
}

/**
 * Calculate pricing using DB-sourced rules and holiday weekends.
 * All amounts in CENTS.
 */
export async function calculatePricing(
  site: Site,
  checkIn: Date,
  checkOut: Date
): Promise<PricingResult> {
  const [rules, holidays] = await Promise.all([
    getPricingRules(site.campgroundId),
    getHolidayWeekends(site.campgroundId),
  ])

  if (!rules) {
    throw new Error("Pricing rules not configured for this campground")
  }

  return calculatePricingWithRules(site, checkIn, checkOut, rules, holidays)
}

/**
 * Pure pricing function — takes rules directly, no DB call.
 * Useful when you've already fetched the rules.
 */
export function calculatePricingWithRules(
  site: Site,
  checkIn: Date,
  checkOut: Date,
  rules: PricingRule,
  holidays: HolidayWeekendRow[]
): PricingResult {
  const stayDates = eachDayOfInterval({
    start: checkIn,
    end: new Date(checkOut.getTime() - 86400000), // exclude checkout day
  })

  const totalNights = stayDates.length

  // Check minimum stay for holiday weekends
  const hasHoliday = stayDates.some((d) => isHolidayWeekend(d, holidays) !== null)
  const minimumStayRequired = hasHoliday ? rules.holidayMinStay : null
  const minimumStayMet = minimumStayRequired ? totalNights >= minimumStayRequired : true

  const baseRates = rules.baseRates as Record<string, number> // cents
  const baseRateCents = baseRates[site.type] ?? 3000
  const pullThroughBonus =
    site.parking === "pull-through" ? rules.pullThroughPremium : 0

  const weekendMult = rules.weekendMultiplier / 100 // e.g. 125 -> 1.25
  const holidayMult = rules.holidayMultiplier / 100

  const nights: NightlyPrice[] = stayDates.map((date) => {
    const holiday = isHolidayWeekend(date, holidays)
    const weekend = isWeekend(date)

    const nightBase = baseRateCents + pullThroughBonus
    let rate = nightBase
    let modifier = "Weekday"

    if (holiday) {
      rate = Math.round(nightBase * holidayMult)
      modifier = `Holiday (${holiday})`
    } else if (weekend) {
      rate = Math.round(nightBase * weekendMult)
      modifier = "Weekend"
    }

    return {
      date: format(date, "yyyy-MM-dd"),
      baseRateCents: nightBase,
      modifier,
      finalRateCents: rate,
    }
  })

  const subtotalCents = nights.reduce((sum, n) => sum + n.finalRateCents, 0)
  const weeklyDiscountCents =
    totalNights >= rules.weeklyDiscountThreshold
      ? Math.round((subtotalCents * rules.weeklyDiscountRate) / 100)
      : 0

  const totalCents = subtotalCents - weeklyDiscountCents

  return {
    nights,
    subtotalCents,
    weeklyDiscountCents,
    totalCents,
    minimumStayMet,
    minimumStayRequired,
  }
}

export function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100)
}

/** Convert dollars to cents for display backwards compatibility */
export function centsToDollars(cents: number): number {
  return cents / 100
}
