export type SiteType = "rustic" | "30amp" | "50amp"
export type ParkingType = "back-in" | "pull-through"
export type PowerType = "regular" | "30-amp" | "50-amp"
export type WaterType = "pipe" | "none"
export type SewerType = "hookup" | "none"

export interface Campsite {
  id: string
  name: string
  loop: string
  type: SiteType
  parking: ParkingType
  power: PowerType
  water: WaterType
  sewer: SewerType
  mapPosition: { row: number; col: number }
}

export interface Reservation {
  id: string
  siteId: string
  guestName: string
  guestEmail: string
  guestPhone: string
  checkIn: string // ISO date string
  checkOut: string // ISO date string
  totalPrice: number
  nightlyBreakdown: NightlyPrice[]
  status: "confirmed" | "cancelled"
}

export interface NightlyPrice {
  date: string
  baseRate: number
  modifier: string
  finalRate: number
}

export interface PricingResult {
  nights: NightlyPrice[]
  subtotal: number
  weeklyDiscount: number
  total: number
  minimumStayMet: boolean
  minimumStayRequired: number | null
}

export interface HolidayWeekend {
  name: string
  startDate: string
  endDate: string
}
