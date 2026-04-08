import { notFound } from "next/navigation"
import Link from "next/link"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { getReservation } from "@/lib/actions/reservations"
import { getCampsite } from "@/lib/actions/campsites"
import { toCampsiteType } from "@/lib/campsite-helpers"
import { formatCurrency } from "@/lib/pricing"
import { format, parseISO, differenceInDays } from "date-fns"
import { CheckCircle2, MapPin, Calendar, User, Mail, Phone, ArrowRight } from "lucide-react"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ reservationId: string }>
}) {
  const { reservationId } = await params
  return {
    title: `Reservation ${reservationId} - Tall Pines Campground`,
    description: "Your campsite reservation has been confirmed.",
  }
}

export default async function ConfirmationPage({
  params,
}: {
  params: Promise<{ reservationId: string }>
}) {
  const { reservationId } = await params
  const reservation = await getReservation(reservationId)

  if (!reservation) {
    notFound()
  }

  const dbSite = await getCampsite(reservation.siteId)
  const site = dbSite ? toCampsiteType(dbSite) : null
  const checkInDate = parseISO(reservation.checkIn)
  const checkOutDate = parseISO(reservation.checkOut)
  const nights = differenceInDays(checkOutDate, checkInDate)

  const siteTypeLabel = site
    ? site.type === "rustic"
      ? "Rustic"
      : site.type === "30amp"
        ? "30 Amp"
        : "50 Amp"
    : "Unknown"

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto max-w-2xl px-4 py-12">
          {/* Success header */}
          <div className="mb-8 flex flex-col items-center gap-4 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              <CheckCircle2 className="h-10 w-10 text-primary" />
            </div>
            <h1 className="font-display text-3xl font-bold text-foreground md:text-4xl">
              Reservation Confirmed
            </h1>
            <p className="text-muted-foreground">
              Your campsite has been successfully booked. A confirmation would be
              sent to your email in a real system.
            </p>
          </div>

          {/* Confirmation card */}
          <Card className="border-border">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="font-display text-base">
                  Reservation Details
                </CardTitle>
                <Badge variant="outline" className="bg-primary/10 text-primary border-primary/30">
                  Confirmed
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {/* Reservation ID */}
              <div className="rounded-md bg-muted px-4 py-3 text-center">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Reservation ID
                </p>
                <p className="mt-1 font-mono text-lg font-bold text-foreground">
                  {reservation.id}
                </p>
              </div>

              <Separator />

              {/* Site info */}
              {site && (
                <div className="flex items-center gap-3">
                  <MapPin className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium text-foreground">
                      {site.name}
                      <Badge variant="outline" className="ml-2 text-xs">
                        {siteTypeLabel}
                      </Badge>
                    </p>
                    <p className="text-sm text-muted-foreground">{site.loop}</p>
                  </div>
                </div>
              )}

              {/* Dates */}
              <div className="flex items-center gap-3">
                <Calendar className="h-5 w-5 text-primary" />
                <div>
                  <p className="font-medium text-foreground">
                    {format(checkInDate, "EEE, MMM d")} –{" "}
                    {format(checkOutDate, "EEE, MMM d, yyyy")}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {nights} {nights === 1 ? "night" : "nights"}
                  </p>
                </div>
              </div>

              <Separator />

              {/* Guest info */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-3">
                  <User className="h-5 w-5 text-muted-foreground" />
                  <span className="text-sm text-foreground">{reservation.guestName}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-muted-foreground" />
                  <span className="text-sm text-foreground">{reservation.guestEmail}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-muted-foreground" />
                  <span className="text-sm text-foreground">{reservation.guestPhone}</span>
                </div>
              </div>

              <Separator />

              {/* Pricing */}
              {reservation.nightlyBreakdown.length > 0 && (
                <>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Nightly Breakdown
                  </p>
                  <div className="max-h-48 overflow-y-auto">
                    {reservation.nightlyBreakdown.map((night) => (
                      <div
                        key={night.date}
                        className="flex items-center justify-between py-0.5 text-sm"
                      >
                        <span className="text-muted-foreground">
                          {format(parseISO(night.date), "EEE, MMM d")}
                          {night.modifier !== "Weekday" && (
                            <span className="ml-1 text-xs">({night.modifier})</span>
                          )}
                        </span>
                        <span className="text-foreground">
                          {formatCurrency(night.finalRate)}
                        </span>
                      </div>
                    ))}
                  </div>
                  <Separator />
                </>
              )}

              <div className="flex items-center justify-between">
                <span className="font-display text-lg font-bold text-foreground">
                  Total Paid
                </span>
                <span className="font-display text-2xl font-bold text-primary">
                  {formatCurrency(reservation.totalPrice)}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <Link href="/">
              <Button variant="outline" className="gap-2 bg-transparent">
                Back to Home
              </Button>
            </Link>
            <Link href="/map">
              <Button className="gap-2">
                Book Another Site
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
