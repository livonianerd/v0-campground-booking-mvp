'use server'

import { prisma } from '@/lib/prisma'
import { parseISO, isBefore, isEqual } from 'date-fns'
import type { NightlyPrice } from '@/lib/types'
import { revalidatePath } from 'next/cache'

export async function getReservations() {
  const reservations = await prisma.reservation.findMany({
    include: {
      site: true
    },
    orderBy: {
      checkIn: 'desc'
    }
  })

  return reservations.map(r => ({
    ...r,
    nightlyBreakdown: JSON.parse(r.nightlyBreakdown) as NightlyPrice[]
  }))
}

export async function getReservation(id: string) {
  const reservation = await prisma.reservation.findUnique({
    where: { id },
    include: {
      site: true
    }
  })

  if (!reservation) return null

  return {
    ...reservation,
    nightlyBreakdown: JSON.parse(reservation.nightlyBreakdown) as NightlyPrice[]
  }
}

export async function isSiteAvailable(
  siteId: string,
  checkIn: Date,
  checkOut: Date,
  excludeReservationId?: string
): Promise<boolean> {
  const reservations = await prisma.reservation.findMany({
    where: {
      siteId,
      status: 'confirmed',
      ...(excludeReservationId && { id: { not: excludeReservationId } })
    }
  })

  return !reservations.some((r) => {
    const rCheckIn = parseISO(r.checkIn)
    const rCheckOut = parseISO(r.checkOut)

    // Overlap check: new stay overlaps if newCheckIn < existingCheckOut AND newCheckOut > existingCheckIn
    return (
      isBefore(checkIn, rCheckOut) &&
      !isBefore(checkOut, rCheckIn) &&
      !isEqual(checkOut, rCheckIn) &&
      !isEqual(checkIn, rCheckOut)
    )
  })
}

export async function createReservation(data: {
  id: string
  siteId: string
  guestName: string
  guestEmail: string
  guestPhone: string
  checkIn: string
  checkOut: string
  totalPrice: number
  nightlyBreakdown: NightlyPrice[]
}) {
  const reservation = await prisma.reservation.create({
    data: {
      ...data,
      nightlyBreakdown: JSON.stringify(data.nightlyBreakdown),
      status: 'confirmed'
    }
  })

  revalidatePath('/admin')
  return reservation
}

export async function updateReservation(
  id: string,
  data: {
    guestName?: string
    guestEmail?: string
    guestPhone?: string
    checkIn?: string
    checkOut?: string
    status?: string
  }
) {
  const reservation = await prisma.reservation.update({
    where: { id },
    data
  })

  revalidatePath('/admin')
  revalidatePath(`/confirmation/${id}`)
  return reservation
}

export async function cancelReservation(id: string) {
  const reservation = await prisma.reservation.update({
    where: { id },
    data: { status: 'cancelled' }
  })

  revalidatePath('/admin')
  revalidatePath(`/confirmation/${id}`)
  return reservation
}
