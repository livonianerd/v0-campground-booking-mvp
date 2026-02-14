import { z } from "zod"

// ── Site Schemas ──────────────────────────────────────────────

export const createSiteSchema = z.object({
  name: z.string().min(1, "Name is required"),
  loop: z.string().min(1, "Loop is required"),
  type: z.enum(["rustic", "30amp", "50amp"]),
  parking: z.enum(["back-in", "pull-through"]),
  power: z.enum(["regular", "30-amp", "50-amp"]),
  water: z.enum(["pipe", "none"]),
  sewer: z.enum(["hookup", "none"]),
  mapRow: z.number().int().min(0),
  mapCol: z.number().int().min(0),
  active: z.boolean().optional().default(true),
})

export const updateSiteSchema = createSiteSchema.partial()

// ── Reservation Schemas ───────────────────────────────────────

export const createReservationSchema = z.object({
  siteId: z.string().min(1, "Site is required"),
  guestName: z.string().min(1, "Guest name is required"),
  guestEmail: z.string().email("Valid email is required"),
  guestPhone: z.string().min(1, "Phone is required"),
  checkIn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Must be YYYY-MM-DD"),
  checkOut: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Must be YYYY-MM-DD"),
})

export const cancelReservationSchema = z.object({
  status: z.literal("cancelled"),
})

// ── Pricing Schemas ───────────────────────────────────────────

export const pricingRulesSchema = z.object({
  baseRates: z.object({
    rustic: z.number().int().min(0),
    "30amp": z.number().int().min(0),
    "50amp": z.number().int().min(0),
  }),
  weekendMultiplier: z.number().int().min(100).max(500),
  holidayMultiplier: z.number().int().min(100).max(500),
  weeklyDiscountThreshold: z.number().int().min(1).max(30),
  weeklyDiscountRate: z.number().int().min(0).max(100),
  holidayMinStay: z.number().int().min(1).max(14),
  pullThroughPremium: z.number().int().min(0),
})

// ── Holiday Schemas ───────────────────────────────────────────

export const holidayWeekendSchema = z.object({
  name: z.string().min(1, "Name is required"),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Must be YYYY-MM-DD"),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Must be YYYY-MM-DD"),
})

// ── Campground Schemas ────────────────────────────────────────

export const campgroundSchema = z.object({
  name: z.string().min(1, "Name is required"),
  addressLine1: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  zip: z.string().optional(),
  timezone: z.string().optional(),
  checkInTime: z.string().optional(),
  checkOutTime: z.string().optional(),
})

export const memberSchema = z.object({
  email: z.string().email("Valid email is required"),
  role: z.enum(["super_admin", "campground_admin", "staff"]),
})
