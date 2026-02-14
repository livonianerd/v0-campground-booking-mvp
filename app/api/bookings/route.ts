import { NextRequest, NextResponse } from "next/server"
import { createReservationSchema } from "@/lib/validators"
import {
  getSiteById,
  isSiteAvailable,
  createReservation,
  generateReservationId,
} from "@/lib/db/queries"
import { calculatePricing } from "@/lib/pricing"
import { processPayment } from "@/lib/payments/mastercardMock"

const DEFAULT_CG =
  process.env.DEFAULT_CAMPGROUND_ID ?? "00000000-0000-0000-0000-000000000001"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const parsed = createReservationSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      )
    }

    const { siteId, guestName, guestEmail, guestPhone, checkIn, checkOut } =
      parsed.data

    // Look up the site
    const site = await getSiteById(siteId)
    if (!site) {
      return NextResponse.json({ error: "Site not found" }, { status: 404 })
    }

    // Check availability
    const available = await isSiteAvailable(siteId, checkIn, checkOut)
    if (!available) {
      return NextResponse.json(
        { error: "Site not available for selected dates" },
        { status: 409 }
      )
    }

    // Calculate pricing
    const pricing = await calculatePricing(
      site,
      new Date(checkIn),
      new Date(checkOut)
    )

    if (!pricing.minimumStayMet) {
      return NextResponse.json(
        {
          error: `Minimum stay of ${pricing.minimumStayRequired} nights required for holiday weekends`,
        },
        { status: 400 }
      )
    }

    // Process mock payment
    const paymentResult = await processPayment({
      amount: pricing.totalCents / 100, // mock expects dollars
      cardNumber: body.cardNumber || "4111111111111111",
      expiryDate: body.expiryDate || "12/27",
      cvv: body.cvv || "123",
    })

    const reservationId = generateReservationId()

    // Map pricing output to the DB schema shape
    const nightlyBreakdown = pricing.nights.map((n) => ({
      date: n.date,
      baseRate: n.baseRateCents,
      modifier: n.modifier,
      finalRate: n.finalRateCents,
    }))

    const reservation = await createReservation({
      id: reservationId,
      campgroundId: DEFAULT_CG,
      siteId,
      guestName,
      guestEmail,
      guestPhone,
      checkIn,
      checkOut,
      status: "confirmed",
      totalPriceCents: pricing.totalCents,
      nightlyBreakdown,
      paymentStatus: paymentResult.success ? "paid" : "failed",
      paymentRef: paymentResult.transactionId || null,
    })

    return NextResponse.json(
      { reservation, pricing },
      { status: 201 }
    )
  } catch (error) {
    console.error("Booking API error:", error)
    return NextResponse.json(
      { error: "Failed to create reservation" },
      { status: 500 }
    )
  }
}
