import { parseISO, isWithinInterval, isBefore, isEqual } from "date-fns"
import type { Reservation } from "./types"
import { initialReservations } from "./data"

// In-memory store
let reservations: Reservation[] = [...initialReservations]

export function getReservations(): Reservation[] {
  return reservations
}

export function getReservation(id: string): Reservation | undefined {
  return reservations.find((r) => r.id === id)
}

export function isSiteAvailable(
  siteId: string,
  checkIn: Date,
  checkOut: Date
): boolean {
  return !reservations.some((r) => {
    if (r.siteId !== siteId || r.status === "cancelled") return false
    const rCheckIn = parseISO(r.checkIn)
    const rCheckOut = parseISO(r.checkOut)

    // Overlap check: new stay overlaps if newCheckIn < existingCheckOut AND newCheckOut > existingCheckIn
    return isBefore(checkIn, rCheckOut) && !isBefore(checkOut, rCheckIn) && !isEqual(checkOut, rCheckIn) && !isEqual(checkIn, rCheckOut)
  })
}

export function createReservation(reservation: Reservation): Reservation {
  reservations.push(reservation)
  return reservation
}

export function generateReservationId(): string {
  return `RES-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`
}
