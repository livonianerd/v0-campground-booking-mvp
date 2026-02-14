import { db } from "./index"
import {
  sites,
  reservations,
  pricingRules,
  holidayWeekends,
  campgrounds,
  campgroundMembers,
  users,
} from "./schema"
import type { Site, ReservationRow, PricingRule, HolidayWeekendRow, Campground } from "./schema"
import { eq, and, or, lte, gte, ne, sql } from "drizzle-orm"

// ── Default campground ID ──────────────────────────────────────
const DEFAULT_CG =
  process.env.DEFAULT_CAMPGROUND_ID ?? "00000000-0000-0000-0000-000000000001"

// ── Sites ──────────────────────────────────────────────────────

export async function getAllSites(campgroundId = DEFAULT_CG): Promise<Site[]> {
  return db.select().from(sites).where(eq(sites.campgroundId, campgroundId))
}

export async function getActiveSites(campgroundId = DEFAULT_CG): Promise<Site[]> {
  return db
    .select()
    .from(sites)
    .where(and(eq(sites.campgroundId, campgroundId), eq(sites.active, true)))
}

export async function getSiteById(id: string): Promise<Site | undefined> {
  const rows = await db.select().from(sites).where(eq(sites.id, id)).limit(1)
  return rows[0]
}

export async function getSitesByLoop(
  loop: string,
  campgroundId = DEFAULT_CG
): Promise<Site[]> {
  return db
    .select()
    .from(sites)
    .where(and(eq(sites.campgroundId, campgroundId), eq(sites.loop, loop)))
}

export async function createSite(
  data: Omit<Site, "createdAt">,
): Promise<Site> {
  const rows = await db.insert(sites).values(data).returning()
  return rows[0]
}

export async function updateSite(
  id: string,
  data: Partial<Omit<Site, "id" | "campgroundId" | "createdAt">>,
): Promise<Site | undefined> {
  const rows = await db.update(sites).set(data).where(eq(sites.id, id)).returning()
  return rows[0]
}

// ── Reservations ───────────────────────────────────────────────

export async function getAllReservations(
  campgroundId = DEFAULT_CG
): Promise<ReservationRow[]> {
  return db
    .select()
    .from(reservations)
    .where(eq(reservations.campgroundId, campgroundId))
    .orderBy(reservations.checkIn)
}

export async function getReservationById(
  id: string
): Promise<ReservationRow | undefined> {
  const rows = await db
    .select()
    .from(reservations)
    .where(eq(reservations.id, id))
    .limit(1)
  return rows[0]
}

export async function getReservationsForSite(
  siteId: string,
  campgroundId = DEFAULT_CG
): Promise<ReservationRow[]> {
  return db
    .select()
    .from(reservations)
    .where(
      and(
        eq(reservations.campgroundId, campgroundId),
        eq(reservations.siteId, siteId),
        ne(reservations.status, "cancelled")
      )
    )
}

export async function isSiteAvailable(
  siteId: string,
  checkIn: string,
  checkOut: string
): Promise<boolean> {
  // Overlap: existing.checkIn < newCheckOut AND existing.checkOut > newCheckIn
  const conflicts = await db
    .select({ id: reservations.id })
    .from(reservations)
    .where(
      and(
        eq(reservations.siteId, siteId),
        ne(reservations.status, "cancelled"),
        sql`${reservations.checkIn} < ${checkOut}`,
        sql`${reservations.checkOut} > ${checkIn}`
      )
    )
    .limit(1)
  return conflicts.length === 0
}

export async function createReservation(
  data: Omit<ReservationRow, "createdAt">
): Promise<ReservationRow> {
  const rows = await db.insert(reservations).values(data).returning()
  return rows[0]
}

export async function updateReservation(
  id: string,
  data: Partial<Omit<ReservationRow, "id" | "campgroundId" | "createdAt">>
): Promise<ReservationRow | undefined> {
  const rows = await db
    .update(reservations)
    .set(data)
    .where(eq(reservations.id, id))
    .returning()
  return rows[0]
}

export function generateReservationId(): string {
  return `RES-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`
}

// ── Pricing Rules ──────────────────────────────────────────────

export async function getPricingRules(
  campgroundId = DEFAULT_CG
): Promise<PricingRule | undefined> {
  const rows = await db
    .select()
    .from(pricingRules)
    .where(eq(pricingRules.campgroundId, campgroundId))
    .limit(1)
  return rows[0]
}

export async function upsertPricingRules(
  campgroundId: string,
  data: Omit<PricingRule, "id" | "campgroundId" | "createdAt">
): Promise<PricingRule> {
  const rows = await db
    .insert(pricingRules)
    .values({ ...data, campgroundId })
    .onConflictDoUpdate({
      target: pricingRules.campgroundId,
      set: data,
    })
    .returning()
  return rows[0]
}

// ── Holiday Weekends ───────────────────────────────────────────

export async function getHolidayWeekends(
  campgroundId = DEFAULT_CG
): Promise<HolidayWeekendRow[]> {
  return db
    .select()
    .from(holidayWeekends)
    .where(eq(holidayWeekends.campgroundId, campgroundId))
    .orderBy(holidayWeekends.startDate)
}

export async function createHolidayWeekend(
  data: Omit<HolidayWeekendRow, "id" | "createdAt">
): Promise<HolidayWeekendRow> {
  const rows = await db.insert(holidayWeekends).values(data).returning()
  return rows[0]
}

export async function deleteHolidayWeekend(id: string): Promise<void> {
  await db.delete(holidayWeekends).where(eq(holidayWeekends.id, id))
}

// ── Campgrounds ────────────────────────────────────────────────

export async function getCampground(
  campgroundId = DEFAULT_CG
): Promise<Campground | undefined> {
  const rows = await db
    .select()
    .from(campgrounds)
    .where(eq(campgrounds.id, campgroundId))
    .limit(1)
  return rows[0]
}

export async function updateCampground(
  id: string,
  data: Partial<Omit<Campground, "id" | "createdAt">>
): Promise<Campground | undefined> {
  const rows = await db
    .update(campgrounds)
    .set(data)
    .where(eq(campgrounds.id, id))
    .returning()
  return rows[0]
}

// ── Stats (for dashboard) ──────────────────────────────────────

export async function getDashboardStats(campgroundId = DEFAULT_CG) {
  const totalSitesResult = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(sites)
    .where(and(eq(sites.campgroundId, campgroundId), eq(sites.active, true)))

  const totalReservationsResult = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(reservations)
    .where(
      and(
        eq(reservations.campgroundId, campgroundId),
        eq(reservations.status, "confirmed")
      )
    )

  const revenueResult = await db
    .select({
      total: sql<number>`coalesce(sum(${reservations.totalPriceCents}), 0)::int`,
    })
    .from(reservations)
    .where(
      and(
        eq(reservations.campgroundId, campgroundId),
        eq(reservations.paymentStatus, "paid")
      )
    )

  // Active reservations (check-in <= today <= check-out)
  const today = new Date().toISOString().split("T")[0]
  const activeResult = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(reservations)
    .where(
      and(
        eq(reservations.campgroundId, campgroundId),
        eq(reservations.status, "confirmed"),
        sql`${reservations.checkIn} <= ${today}`,
        sql`${reservations.checkOut} > ${today}`
      )
    )

  // Upcoming reservations (check-in > today)
  const upcomingResult = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(reservations)
    .where(
      and(
        eq(reservations.campgroundId, campgroundId),
        eq(reservations.status, "confirmed"),
        sql`${reservations.checkIn} > ${today}`
      )
    )

  return {
    totalSites: totalSitesResult[0]?.count ?? 0,
    totalReservations: totalReservationsResult[0]?.count ?? 0,
    totalRevenueCents: revenueResult[0]?.total ?? 0,
    activeNow: activeResult[0]?.count ?? 0,
    upcoming: upcomingResult[0]?.count ?? 0,
  }
}
