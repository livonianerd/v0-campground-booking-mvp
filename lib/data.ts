import type { Campsite, Reservation, HolidayWeekend } from "./types"

export const LOOPS = ["Pine Loop", "Oak Loop", "Cedar Loop", "Birch Loop"]

export const campsites: Campsite[] = [
  // Pine Loop - mostly rustic
  { id: "P1", name: "Pine 1", loop: "Pine Loop", type: "rustic", parking: "back-in", power: "regular", water: "pipe", sewer: "none", mapPosition: { row: 0, col: 0 } },
  { id: "P2", name: "Pine 2", loop: "Pine Loop", type: "rustic", parking: "back-in", power: "regular", water: "pipe", sewer: "none", mapPosition: { row: 0, col: 1 } },
  { id: "P3", name: "Pine 3", loop: "Pine Loop", type: "rustic", parking: "back-in", power: "regular", water: "pipe", sewer: "none", mapPosition: { row: 0, col: 2 } },
  { id: "P4", name: "Pine 4", loop: "Pine Loop", type: "rustic", parking: "back-in", power: "regular", water: "pipe", sewer: "none", mapPosition: { row: 0, col: 3 } },
  { id: "P5", name: "Pine 5", loop: "Pine Loop", type: "rustic", parking: "back-in", power: "regular", water: "pipe", sewer: "none", mapPosition: { row: 0, col: 4 } },
  { id: "P6", name: "Pine 6", loop: "Pine Loop", type: "rustic", parking: "back-in", power: "regular", water: "pipe", sewer: "none", mapPosition: { row: 1, col: 0 } },
  { id: "P7", name: "Pine 7", loop: "Pine Loop", type: "rustic", parking: "back-in", power: "regular", water: "pipe", sewer: "none", mapPosition: { row: 1, col: 1 } },
  { id: "P8", name: "Pine 8", loop: "Pine Loop", type: "rustic", parking: "back-in", power: "regular", water: "none", sewer: "none", mapPosition: { row: 1, col: 2 } },
  { id: "P9", name: "Pine 9", loop: "Pine Loop", type: "rustic", parking: "back-in", power: "regular", water: "none", sewer: "none", mapPosition: { row: 1, col: 3 } },
  { id: "P10", name: "Pine 10", loop: "Pine Loop", type: "rustic", parking: "back-in", power: "regular", water: "pipe", sewer: "none", mapPosition: { row: 1, col: 4 } },

  // Oak Loop - mix of 30amp
  { id: "O1", name: "Oak 1", loop: "Oak Loop", type: "30amp", parking: "back-in", power: "30-amp", water: "pipe", sewer: "hookup", mapPosition: { row: 2, col: 0 } },
  { id: "O2", name: "Oak 2", loop: "Oak Loop", type: "30amp", parking: "back-in", power: "30-amp", water: "pipe", sewer: "hookup", mapPosition: { row: 2, col: 1 } },
  { id: "O3", name: "Oak 3", loop: "Oak Loop", type: "30amp", parking: "pull-through", power: "30-amp", water: "pipe", sewer: "hookup", mapPosition: { row: 2, col: 2 } },
  { id: "O4", name: "Oak 4", loop: "Oak Loop", type: "30amp", parking: "pull-through", power: "30-amp", water: "pipe", sewer: "hookup", mapPosition: { row: 2, col: 3 } },
  { id: "O5", name: "Oak 5", loop: "Oak Loop", type: "30amp", parking: "back-in", power: "30-amp", water: "pipe", sewer: "hookup", mapPosition: { row: 2, col: 4 } },
  { id: "O6", name: "Oak 6", loop: "Oak Loop", type: "30amp", parking: "back-in", power: "30-amp", water: "pipe", sewer: "hookup", mapPosition: { row: 3, col: 0 } },
  { id: "O7", name: "Oak 7", loop: "Oak Loop", type: "30amp", parking: "pull-through", power: "30-amp", water: "pipe", sewer: "hookup", mapPosition: { row: 3, col: 1 } },
  { id: "O8", name: "Oak 8", loop: "Oak Loop", type: "30amp", parking: "back-in", power: "30-amp", water: "pipe", sewer: "hookup", mapPosition: { row: 3, col: 2 } },
  { id: "O9", name: "Oak 9", loop: "Oak Loop", type: "30amp", parking: "back-in", power: "30-amp", water: "pipe", sewer: "hookup", mapPosition: { row: 3, col: 3 } },
  { id: "O10", name: "Oak 10", loop: "Oak Loop", type: "30amp", parking: "pull-through", power: "30-amp", water: "pipe", sewer: "hookup", mapPosition: { row: 3, col: 4 } },

  // Cedar Loop - 50amp premium
  { id: "C1", name: "Cedar 1", loop: "Cedar Loop", type: "50amp", parking: "pull-through", power: "50-amp", water: "pipe", sewer: "hookup", mapPosition: { row: 4, col: 0 } },
  { id: "C2", name: "Cedar 2", loop: "Cedar Loop", type: "50amp", parking: "pull-through", power: "50-amp", water: "pipe", sewer: "hookup", mapPosition: { row: 4, col: 1 } },
  { id: "C3", name: "Cedar 3", loop: "Cedar Loop", type: "50amp", parking: "pull-through", power: "50-amp", water: "pipe", sewer: "hookup", mapPosition: { row: 4, col: 2 } },
  { id: "C4", name: "Cedar 4", loop: "Cedar Loop", type: "50amp", parking: "back-in", power: "50-amp", water: "pipe", sewer: "hookup", mapPosition: { row: 4, col: 3 } },
  { id: "C5", name: "Cedar 5", loop: "Cedar Loop", type: "50amp", parking: "back-in", power: "50-amp", water: "pipe", sewer: "hookup", mapPosition: { row: 4, col: 4 } },
  { id: "C6", name: "Cedar 6", loop: "Cedar Loop", type: "50amp", parking: "pull-through", power: "50-amp", water: "pipe", sewer: "hookup", mapPosition: { row: 5, col: 0 } },
  { id: "C7", name: "Cedar 7", loop: "Cedar Loop", type: "50amp", parking: "pull-through", power: "50-amp", water: "pipe", sewer: "hookup", mapPosition: { row: 5, col: 1 } },
  { id: "C8", name: "Cedar 8", loop: "Cedar Loop", type: "50amp", parking: "back-in", power: "50-amp", water: "pipe", sewer: "hookup", mapPosition: { row: 5, col: 2 } },

  // Birch Loop - mixed
  { id: "B1", name: "Birch 1", loop: "Birch Loop", type: "rustic", parking: "back-in", power: "regular", water: "pipe", sewer: "none", mapPosition: { row: 6, col: 0 } },
  { id: "B2", name: "Birch 2", loop: "Birch Loop", type: "rustic", parking: "back-in", power: "regular", water: "pipe", sewer: "none", mapPosition: { row: 6, col: 1 } },
  { id: "B3", name: "Birch 3", loop: "Birch Loop", type: "30amp", parking: "back-in", power: "30-amp", water: "pipe", sewer: "hookup", mapPosition: { row: 6, col: 2 } },
  { id: "B4", name: "Birch 4", loop: "Birch Loop", type: "30amp", parking: "pull-through", power: "30-amp", water: "pipe", sewer: "hookup", mapPosition: { row: 6, col: 3 } },
  { id: "B5", name: "Birch 5", loop: "Birch Loop", type: "50amp", parking: "pull-through", power: "50-amp", water: "pipe", sewer: "hookup", mapPosition: { row: 6, col: 4 } },
  { id: "B6", name: "Birch 6", loop: "Birch Loop", type: "50amp", parking: "back-in", power: "50-amp", water: "pipe", sewer: "hookup", mapPosition: { row: 7, col: 0 } },
  { id: "B7", name: "Birch 7", loop: "Birch Loop", type: "rustic", parking: "back-in", power: "regular", water: "none", sewer: "none", mapPosition: { row: 7, col: 1 } },
  { id: "B8", name: "Birch 8", loop: "Birch Loop", type: "30amp", parking: "back-in", power: "30-amp", water: "pipe", sewer: "hookup", mapPosition: { row: 7, col: 2 } },
]

// Holiday weekends for 2026 and 2027
export const holidayWeekends: HolidayWeekend[] = [
  { name: "Memorial Day", startDate: "2026-05-22", endDate: "2026-05-25" },
  { name: "Fourth of July", startDate: "2026-07-02", endDate: "2026-07-05" },
  { name: "Labor Day", startDate: "2026-09-04", endDate: "2026-09-07" },
  { name: "Memorial Day", startDate: "2027-05-28", endDate: "2027-05-31" },
  { name: "Fourth of July", startDate: "2027-07-02", endDate: "2027-07-05" },
  { name: "Labor Day", startDate: "2027-09-03", endDate: "2027-09-06" },
]

// Seeded reservations
export const initialReservations: Reservation[] = [
  {
    id: "RES-001",
    siteId: "P1",
    guestName: "John Smith",
    guestEmail: "john@example.com",
    guestPhone: "555-0101",
    checkIn: "2026-03-10",
    checkOut: "2026-03-14",
    totalPrice: 120,
    nightlyBreakdown: [],
    status: "confirmed",
  },
  {
    id: "RES-002",
    siteId: "O3",
    guestName: "Jane Doe",
    guestEmail: "jane@example.com",
    guestPhone: "555-0102",
    checkIn: "2026-02-15",
    checkOut: "2026-02-20",
    totalPrice: 325,
    nightlyBreakdown: [],
    status: "confirmed",
  },
  {
    id: "RES-003",
    siteId: "C1",
    guestName: "Bob Wilson",
    guestEmail: "bob@example.com",
    guestPhone: "555-0103",
    checkIn: "2026-05-22",
    checkOut: "2026-05-26",
    totalPrice: 440,
    nightlyBreakdown: [],
    status: "confirmed",
  },
  {
    id: "RES-004",
    siteId: "C2",
    guestName: "Alice Brown",
    guestEmail: "alice@example.com",
    guestPhone: "555-0104",
    checkIn: "2026-07-02",
    checkOut: "2026-07-06",
    totalPrice: 480,
    nightlyBreakdown: [],
    status: "confirmed",
  },
  {
    id: "RES-005",
    siteId: "P5",
    guestName: "Charlie Davis",
    guestEmail: "charlie@example.com",
    guestPhone: "555-0105",
    checkIn: "2026-06-01",
    checkOut: "2026-06-08",
    totalPrice: 210,
    nightlyBreakdown: [],
    status: "confirmed",
  },
  {
    id: "RES-006",
    siteId: "O7",
    guestName: "Diana Evans",
    guestEmail: "diana@example.com",
    guestPhone: "555-0106",
    checkIn: "2026-04-10",
    checkOut: "2026-04-15",
    totalPrice: 375,
    nightlyBreakdown: [],
    status: "confirmed",
  },
  {
    id: "RES-007",
    siteId: "B5",
    guestName: "Frank Green",
    guestEmail: "frank@example.com",
    guestPhone: "555-0107",
    checkIn: "2026-08-01",
    checkOut: "2026-08-10",
    totalPrice: 810,
    nightlyBreakdown: [],
    status: "confirmed",
  },
]

export function getCampsite(id: string): Campsite | undefined {
  return campsites.find((s) => s.id === id)
}

export function getCampsitesByLoop(loop: string): Campsite[] {
  return campsites.filter((s) => s.loop === loop)
}
