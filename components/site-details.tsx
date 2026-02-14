"use client"

import { useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import useSWR from "swr"
import type { Site } from "@/lib/db/schema"
import { formatCurrency } from "@/lib/pricing"
import type { PricingResult } from "@/lib/pricing"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import {
  Tent,
  Zap,
  Droplets,
  ArrowLeftRight,
  ParkingSquare,
  CalendarIcon,
  Info,
  Check,
  X,
  AlertTriangle,
  Loader2,
} from "lucide-react"
import { format, parseISO, addDays } from "date-fns"
import type { DateRange } from "react-day-picker"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

function getRuleExplanation(site: Site): string[] {
  const rules: string[] = []
  if (site.type === "rustic") {
    rules.push("Rustic sites include a standard electrical outlet and are back-in only.")
    if (site.water === "pipe") {
      rules.push("Water is available via a nearby pipe connection.")
    } else {
      rules.push("This site does not have a direct water hookup. Water is available at shared filling stations.")
    }
    rules.push("Sewer hookups are not available at rustic sites. Use the campground dump station.")
  } else {
    rules.push(`This ${site.type} site includes ${site.power} power service.`)
    rules.push("Full water and sewer hookups are included.")
    if (site.parking === "pull-through") {
      rules.push("Pull-through parking makes arrival and departure easy for large rigs.")
    } else {
      rules.push("This is a back-in site. Please check your rig length for compatibility.")
    }
  }
  return rules
}

interface SiteDetailsProps {
  site: Site
  initialCheckIn?: string
  initialCheckOut?: string
}

export function SiteDetails({ site, initialCheckIn, initialCheckOut }: SiteDetailsProps) {
  const router = useRouter()
  const [dateRange, setDateRange] = useState<DateRange | undefined>(() => {
    if (initialCheckIn && initialCheckOut) {
      return { from: parseISO(initialCheckIn), to: parseISO(initialCheckOut) }
    }
    return { from: addDays(new Date(), 7), to: addDays(new Date(), 10) }
  })

  // Fetch availability + pricing from API
  const apiUrl = useMemo(() => {
    if (!dateRange?.from || !dateRange?.to) return null
    const params = new URLSearchParams({
      siteId: site.id,
      checkIn: format(dateRange.from, "yyyy-MM-dd"),
      checkOut: format(dateRange.to, "yyyy-MM-dd"),
    })
    return `/api/availability?${params.toString()}`
  }, [site.id, dateRange])

  const { data, isLoading } = useSWR<{
    sites: Site[]
    availability: Record<string, boolean>
    pricing?: PricingResult
  }>(apiUrl, fetcher, { revalidateOnFocus: false })

  const available = data?.availability?.[site.id] ?? true
  const pricing = data?.pricing ?? null

  const rules = getRuleExplanation(site)

  const handleBook = () => {
    if (!dateRange?.from || !dateRange?.to || !available || !pricing?.minimumStayMet) return
    const params = new URLSearchParams({
      siteId: site.id,
      checkIn: format(dateRange.from, "yyyy-MM-dd"),
      checkOut: format(dateRange.to, "yyyy-MM-dd"),
    })
    router.push(`/checkout?${params.toString()}`)
  }

  const siteTypeLabel = site.type === "rustic" ? "Rustic" : site.type === "30amp" ? "30 Amp" : "50 Amp"

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Left: Site info */}
      <div className="flex flex-col gap-6 lg:col-span-2">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-3xl font-bold text-foreground md:text-4xl">
              {site.name}
            </h1>
            <Badge variant="outline" className="text-sm">
              {siteTypeLabel}
            </Badge>
          </div>
          <p className="mt-1 text-muted-foreground">{site.loop}</p>
        </div>

        {/* Amenities grid */}
        <Card className="border-border">
          <CardHeader className="pb-3">
            <CardTitle className="font-display text-base">Site Amenities</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div className="flex items-center gap-2.5 text-sm">
                {site.type === "rustic" ? (
                  <Tent className="h-5 w-5 text-primary" />
                ) : site.type === "30amp" ? (
                  <Zap className="h-5 w-5 text-primary" />
                ) : (
                  <Droplets className="h-5 w-5 text-primary" />
                )}
                <div>
                  <p className="font-medium text-foreground">{site.power}</p>
                  <p className="text-xs text-muted-foreground">Power</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 text-sm">
                <Droplets className={`h-5 w-5 ${site.water === "pipe" ? "text-blue-500" : "text-muted-foreground"}`} />
                <div>
                  <p className="font-medium text-foreground">
                    {site.water === "pipe" ? "Water Hookup" : "No Water"}
                  </p>
                  <p className="text-xs text-muted-foreground">Water</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 text-sm">
                <ParkingSquare className={`h-5 w-5 ${site.sewer === "hookup" ? "text-primary" : "text-muted-foreground"}`} />
                <div>
                  <p className="font-medium text-foreground">
                    {site.sewer === "hookup" ? "Sewer Hookup" : "No Sewer"}
                  </p>
                  <p className="text-xs text-muted-foreground">Sewer</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 text-sm">
                {site.parking === "pull-through" ? (
                  <ArrowLeftRight className="h-5 w-5 text-primary" />
                ) : (
                  <ParkingSquare className="h-5 w-5 text-muted-foreground" />
                )}
                <div>
                  <p className="font-medium text-foreground">
                    {site.parking === "pull-through" ? "Pull-through" : "Back-in"}
                  </p>
                  <p className="text-xs text-muted-foreground">Parking</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Rules */}
        <Card className="border-border">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 font-display text-base">
              <Info className="h-4 w-4 text-muted-foreground" />
              Site Rules & Info
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-2">
              {rules.map((rule, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  {rule}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Right: Booking sidebar */}
      <div className="flex flex-col gap-4">
        <Card className="sticky top-20 border-border">
          <CardHeader className="pb-3">
            <CardTitle className="font-display text-lg">Book This Site</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {/* Date picker */}
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Check-in / Check-out
              </p>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start gap-2 font-normal bg-transparent"
                  >
                    <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                    {dateRange?.from ? (
                      dateRange.to ? (
                        <span>
                          {format(dateRange.from, "MMM d")} –{" "}
                          {format(dateRange.to, "MMM d, yyyy")}
                        </span>
                      ) : (
                        <span>{format(dateRange.from, "MMM d, yyyy")}</span>
                      )
                    ) : (
                      <span className="text-muted-foreground">Pick dates</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    initialFocus
                    mode="range"
                    defaultMonth={dateRange?.from}
                    selected={dateRange}
                    onSelect={setDateRange}
                    numberOfMonths={1}
                    disabled={{ before: new Date() }}
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Loading */}
            {isLoading && dateRange?.from && dateRange?.to && (
              <div className="flex items-center justify-center py-4">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              </div>
            )}

            {/* Availability status */}
            {!isLoading && dateRange?.from && dateRange?.to && (
              <div
                className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium ${
                  available
                    ? "bg-primary/10 text-primary"
                    : "bg-destructive/10 text-destructive"
                }`}
              >
                {available ? (
                  <>
                    <Check className="h-4 w-4" />
                    Available for these dates
                  </>
                ) : (
                  <>
                    <X className="h-4 w-4" />
                    Not available for these dates
                  </>
                )}
              </div>
            )}

            {/* Minimum stay warning */}
            {pricing && !pricing.minimumStayMet && (
              <div className="flex items-start gap-2 rounded-md bg-accent/20 px-3 py-2 text-sm text-accent-foreground">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <span>
                  A minimum stay of {pricing.minimumStayRequired} nights is required for
                  holiday weekends.
                </span>
              </div>
            )}

            {/* Pricing breakdown */}
            {pricing && available && !isLoading && (
              <div className="flex flex-col gap-2">
                <Separator />
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Nightly Breakdown
                </p>
                <div className="max-h-48 overflow-y-auto">
                  {pricing.nights.map((night) => (
                    <div
                      key={night.date}
                      className="flex items-center justify-between py-1 text-sm"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-foreground">
                          {format(parseISO(night.date), "EEE, MMM d")}
                        </span>
                        {night.modifier !== "Weekday" && (
                          <Badge variant="outline" className="text-[10px] py-0">
                            {night.modifier}
                          </Badge>
                        )}
                      </div>
                      <span className="font-medium text-foreground">
                        {formatCurrency(night.finalRateCents)}
                      </span>
                    </div>
                  ))}
                </div>

                <Separator />

                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="text-foreground">{formatCurrency(pricing.subtotalCents)}</span>
                </div>

                {pricing.weeklyDiscountCents > 0 && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-primary">
                      {"Weekly discount (10%)"}
                    </span>
                    <span className="text-primary">
                      {"-"}{formatCurrency(pricing.weeklyDiscountCents)}
                    </span>
                  </div>
                )}

                <Separator />

                <div className="flex items-center justify-between">
                  <span className="font-display text-lg font-bold text-foreground">
                    Total
                  </span>
                  <span className="font-display text-2xl font-bold text-primary">
                    {formatCurrency(pricing.totalCents)}
                  </span>
                </div>
              </div>
            )}

            <Button
              size="lg"
              className="mt-2 w-full"
              disabled={!available || !dateRange?.from || !dateRange?.to || isLoading || (pricing ? !pricing.minimumStayMet : false)}
              onClick={handleBook}
            >
              {isLoading
                ? "Loading..."
                : !available
                  ? "Unavailable"
                  : !dateRange?.from || !dateRange?.to
                    ? "Select Dates"
                    : pricing && !pricing.minimumStayMet
                      ? `Min. ${pricing.minimumStayRequired} Nights Required`
                      : "Continue to Checkout"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
