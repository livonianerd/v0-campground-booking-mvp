import {
  pgTable,
  uuid,
  text,
  boolean,
  integer,
  date,
  timestamp,
  jsonb,
  uniqueIndex,
  pgEnum,
} from "drizzle-orm/pg-core"

// ── Enums ──────────────────────────────────────────────────────

export const siteTypeEnum = pgEnum("site_type", ["rustic", "30amp", "50amp"])
export const parkingTypeEnum = pgEnum("parking_type", ["back-in", "pull-through"])
export const powerTypeEnum = pgEnum("power_type", ["regular", "30-amp", "50-amp"])
export const waterTypeEnum = pgEnum("water_type", ["pipe", "none"])
export const sewerTypeEnum = pgEnum("sewer_type", ["hookup", "none"])
export const roleEnum = pgEnum("member_role", ["super_admin", "campground_admin", "staff"])
export const reservationStatusEnum = pgEnum("reservation_status", ["confirmed", "cancelled"])
export const paymentStatusEnum = pgEnum("payment_status", ["paid", "pending", "refunded", "failed"])

// ── Users ──────────────────────────────────────────────────────

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
})

// ── Campgrounds ────────────────────────────────────────────────

export const campgrounds = pgTable("campgrounds", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  addressLine1: text("address_line1"),
  city: text("city"),
  state: text("state"),
  zip: text("zip"),
  timezone: text("timezone").default("America/New_York"),
  checkInTime: text("check_in_time").default("14:00"),
  checkOutTime: text("check_out_time").default("11:00"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
})

// ── Campground Members (RBAC) ──────────────────────────────────

export const campgroundMembers = pgTable(
  "campground_members",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    campgroundId: uuid("campground_id")
      .notNull()
      .references(() => campgrounds.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: roleEnum("role").notNull().default("staff"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex("campground_member_unique").on(table.campgroundId, table.userId)]
)

// ── Sites ──────────────────────────────────────────────────────

export const sites = pgTable("sites", {
  id: text("id").primaryKey(), // e.g. "P1", "O3"
  campgroundId: uuid("campground_id")
    .notNull()
    .references(() => campgrounds.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  loop: text("loop").notNull(),
  type: siteTypeEnum("type").notNull(),
  parking: parkingTypeEnum("parking").notNull(),
  power: powerTypeEnum("power").notNull(),
  water: waterTypeEnum("water").notNull(),
  sewer: sewerTypeEnum("sewer").notNull(),
  mapRow: integer("map_row").notNull(),
  mapCol: integer("map_col").notNull(),
  active: boolean("active").default(true).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
})

// ── Pricing Rules ──────────────────────────────────────────────

export const pricingRules = pgTable("pricing_rules", {
  id: uuid("id").primaryKey().defaultRandom(),
  campgroundId: uuid("campground_id")
    .notNull()
    .references(() => campgrounds.id, { onDelete: "cascade" })
    .unique(),
  baseRates: jsonb("base_rates").$type<Record<string, number>>().notNull(), // cents: { rustic: 3000, "30amp": 5500, "50amp": 8000 }
  weekendMultiplier: integer("weekend_multiplier").notNull().default(125), // 125 = 1.25x (stored as percentage * 100)
  holidayMultiplier: integer("holiday_multiplier").notNull().default(150), // 150 = 1.50x
  weeklyDiscountThreshold: integer("weekly_discount_threshold").notNull().default(7),
  weeklyDiscountRate: integer("weekly_discount_rate").notNull().default(10), // 10 = 10%
  holidayMinStay: integer("holiday_min_stay").notNull().default(3),
  pullThroughPremium: integer("pull_through_premium").notNull().default(1000), // cents: $10
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
})

// ── Holiday Weekends ───────────────────────────────────────────

export const holidayWeekends = pgTable("holiday_weekends", {
  id: uuid("id").primaryKey().defaultRandom(),
  campgroundId: uuid("campground_id")
    .notNull()
    .references(() => campgrounds.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  startDate: date("start_date").notNull(),
  endDate: date("end_date").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
})

// ── Reservations ───────────────────────────────────────────────

export const reservations = pgTable("reservations", {
  id: text("id").primaryKey(), // e.g. "RES-001"
  campgroundId: uuid("campground_id")
    .notNull()
    .references(() => campgrounds.id, { onDelete: "cascade" }),
  siteId: text("site_id")
    .notNull()
    .references(() => sites.id, { onDelete: "restrict" }),
  guestName: text("guest_name").notNull(),
  guestEmail: text("guest_email").notNull(),
  guestPhone: text("guest_phone").notNull(),
  checkIn: date("check_in").notNull(),
  checkOut: date("check_out").notNull(),
  status: reservationStatusEnum("status").notNull().default("confirmed"),
  totalPriceCents: integer("total_price_cents").notNull(),
  nightlyBreakdown: jsonb("nightly_breakdown")
    .$type<Array<{ date: string; baseRate: number; modifier: string; finalRate: number }>>()
    .notNull()
    .default([]),
  paymentStatus: paymentStatusEnum("payment_status").notNull().default("pending"),
  paymentRef: text("payment_ref"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
})

// ── Type Exports ───────────────────────────────────────────────

export type User = typeof users.$inferSelect
export type Campground = typeof campgrounds.$inferSelect
export type CampgroundMember = typeof campgroundMembers.$inferSelect
export type Site = typeof sites.$inferSelect
export type PricingRule = typeof pricingRules.$inferSelect
export type HolidayWeekendRow = typeof holidayWeekends.$inferSelect
export type ReservationRow = typeof reservations.$inferSelect
