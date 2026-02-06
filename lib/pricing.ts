import { format, eachDayOfInterval, isFriday, isSaturday, parseISO, isWithinInterval } from "date-fns"
import type { Campsite, PricingResult, NightlyPrice } from "./types"
import { holidayWeekends } from "./data"

const BASE_RATES: Record<string, number> = {
  rustic: 30,
  "30amp": 55,
  "50amp": 80,
}

const WEEKEND_MULTIPLIER = 1.25
const HOLIDAY_MULTIPLIER = 1.5
const WEEKLY_DISCOUNT_THRESHOLD = 7
const WEEKLY_DISCOUNT_RATE = 0.1
const HOLIDAY_MINIMUM_STAY = 3

// Premium pull-through 50amp can reach $110
const PREMIUM_PULL_THROUGH_BONUS = 10

function isHolidayWeekend(date: Date): string | null {
  for (const hw of holidayWeekends) {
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

export function calculatePricing(
  site: Campsite,
  checkIn: Date,
  checkOut: Date
): PricingResult {
  const stayDates = eachDayOfInterval({
    start: checkIn,
    end: new Date(checkOut.getTime() - 86400000), // exclude checkout day
  })

  const totalNights = stayDates.length

  // Check minimum stay for holiday weekends
  const hasHoliday = stayDates.some((d) => isHolidayWeekend(d) !== null)
  const minimumStayRequired = hasHoliday ? HOLIDAY_MINIMUM_STAY : null
  const minimumStayMet = minimumStayRequired ? totalNights >= minimumStayRequired : true

  const baseRate = BASE_RATES[site.type] || 30
  const pullThroughBonus = site.type === "50amp" && site.parking === "pull-through" ? PREMIUM_PULL_THROUGH_BONUS : 0

  const nights: NightlyPrice[] = stayDates.map((date) => {
    const holiday = isHolidayWeekend(date)
    const weekend = isWeekend(date)

    let rate = baseRate + pullThroughBonus
    let modifier = "Weekday"

    if (holiday) {
      rate = rate * HOLIDAY_MULTIPLIER
      modifier = `Holiday (${holiday})`
    } else if (weekend) {
      rate = rate * WEEKEND_MULTIPLIER
      modifier = "Weekend"
    }

    rate = Math.round(rate * 100) / 100

    return {
      date: format(date, "yyyy-MM-dd"),
      baseRate: baseRate + pullThroughBonus,
      modifier,
      finalRate: rate,
    }
  })

  const subtotal = nights.reduce((sum, n) => sum + n.finalRate, 0)
  const weeklyDiscount =
    totalNights >= WEEKLY_DISCOUNT_THRESHOLD
      ? Math.round(subtotal * WEEKLY_DISCOUNT_RATE * 100) / 100
      : 0

  const total = Math.round((subtotal - weeklyDiscount) * 100) / 100

  return {
    nights,
    subtotal,
    weeklyDiscount,
    total,
    minimumStayMet,
    minimumStayRequired,
  }
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount)
}
