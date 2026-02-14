"use client"

import React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import useSWR from "swr"
import type { Site } from "@/lib/db/schema"
import { formatCurrency } from "@/lib/pricing"
import type { PricingResult } from "@/lib/pricing"
import {
  validateCardNumber,
  formatCardNumber,
} from "@/lib/payments/mastercardMock"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import {
  CreditCard,
  Loader2,
  AlertCircle,
  Shield,
  Check,
} from "lucide-react"
import { format, parseISO } from "date-fns"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

interface CheckoutFormProps {
  site: Site
  checkIn: string
  checkOut: string
}

export function CheckoutForm({ site, checkIn, checkOut }: CheckoutFormProps) {
  const router = useRouter()
  const checkInDate = parseISO(checkIn)
  const checkOutDate = parseISO(checkOut)

  // Fetch pricing + availability from API
  const { data, isLoading: pricingLoading } = useSWR<{
    sites: Site[]
    availability: Record<string, boolean>
    pricing?: PricingResult
  }>(
    `/api/availability?siteId=${site.id}&checkIn=${checkIn}&checkOut=${checkOut}`,
    fetcher,
    { revalidateOnFocus: false }
  )

  const pricing = data?.pricing ?? null
  const available = data?.availability?.[site.id] ?? true

  // Guest info
  const [guestName, setGuestName] = useState("")
  const [guestEmail, setGuestEmail] = useState("")
  const [guestPhone, setGuestPhone] = useState("")

  // Payment
  const [cardNumber, setCardNumber] = useState("")
  const [expiryMonth, setExpiryMonth] = useState("")
  const [expiryYear, setExpiryYear] = useState("")
  const [cvv, setCvv] = useState("")
  const [simulateDecline, setSimulateDecline] = useState(false)

  // State
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [cardError, setCardError] = useState<string | null>(null)

  const handleCardNumberChange = (value: string) => {
    const formatted = formatCardNumber(value)
    setCardNumber(formatted)
    const validation = validateCardNumber(formatted)
    if (formatted.replace(/\s/g, "").length >= 16) {
      setCardError(validation.error)
    } else {
      setCardError(null)
    }
  }

  const isFormValid = () => {
    return (
      guestName.trim().length > 0 &&
      guestEmail.trim().length > 0 &&
      guestEmail.includes("@") &&
      guestPhone.trim().length > 0 &&
      cardNumber.replace(/\s/g, "").length === 16 &&
      expiryMonth.length > 0 &&
      expiryYear.length > 0 &&
      cvv.length >= 3 &&
      !cardError &&
      pricing != null
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isFormValid()) return

    setProcessing(true)
    setError(null)

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siteId: site.id,
          guestName,
          guestEmail,
          guestPhone,
          checkIn,
          checkOut,
          cardNumber,
          expiryDate: `${expiryMonth}/${expiryYear}`,
          cvv,
          simulateDecline,
        }),
      })

      const result = await res.json()

      if (!res.ok) {
        setError(result.error || "Booking failed. Please try again.")
        setProcessing(false)
        return
      }

      router.push(`/confirmation/${result.reservation.id}`)
    } catch {
      setError("An unexpected error occurred. Please try again.")
      setProcessing(false)
    }
  }

  if (!pricingLoading && !available) {
    return (
      <Card className="mx-auto max-w-xl border-destructive/30">
        <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
          <AlertCircle className="h-12 w-12 text-destructive" />
          <h2 className="font-display text-xl font-bold text-foreground">
            Site No Longer Available
          </h2>
          <p className="text-muted-foreground">
            {site.name} is no longer available for{" "}
            {format(checkInDate, "MMM d")} – {format(checkOutDate, "MMM d, yyyy")}.
            Please go back and select different dates or another site.
          </p>
          <Button variant="outline" onClick={() => router.push("/map")}>
            Back to Map
          </Button>
        </CardContent>
      </Card>
    )
  }

  const siteTypeLabel =
    site.type === "rustic" ? "Rustic" : site.type === "30amp" ? "30 Amp" : "50 Amp"

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left: Form */}
        <div className="flex flex-col gap-6 lg:col-span-2">
          {/* Guest Info */}
          <Card className="border-border">
            <CardHeader className="pb-3">
              <CardTitle className="font-display text-base">
                1. Guest Information
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div>
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Jane Doe"
                  required
                  className="mt-1"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="jane@example.com"
                    required
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    placeholder="(555) 123-4567"
                    required
                    className="mt-1"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment */}
          <Card className="border-border">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 font-display text-base">
                <CreditCard className="h-4 w-4 text-muted-foreground" />
                2. Payment (Mastercard Only)
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div>
                <Label htmlFor="cardNumber">Card Number</Label>
                <Input
                  id="cardNumber"
                  value={cardNumber}
                  onChange={(e) => handleCardNumberChange(e.target.value)}
                  placeholder="5100 0000 0000 0000"
                  maxLength={19}
                  required
                  className="mt-1 font-mono"
                />
                {cardError && (
                  <p className="mt-1 text-sm text-destructive">{cardError}</p>
                )}
                <p className="mt-1 text-xs text-muted-foreground">
                  {"Test card: 5100 0000 0000 0000 (Mastercard ranges: 51-55 or 2221-2720)"}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="expiryMonth">Month</Label>
                  <Input
                    id="expiryMonth"
                    value={expiryMonth}
                    onChange={(e) =>
                      setExpiryMonth(e.target.value.replace(/\D/g, "").substring(0, 2))
                    }
                    placeholder="MM"
                    maxLength={2}
                    required
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="expiryYear">Year</Label>
                  <Input
                    id="expiryYear"
                    value={expiryYear}
                    onChange={(e) =>
                      setExpiryYear(e.target.value.replace(/\D/g, "").substring(0, 2))
                    }
                    placeholder="YY"
                    maxLength={2}
                    required
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="cvv">CVV</Label>
                  <Input
                    id="cvv"
                    value={cvv}
                    onChange={(e) =>
                      setCvv(e.target.value.replace(/\D/g, "").substring(0, 4))
                    }
                    placeholder="123"
                    maxLength={4}
                    required
                    className="mt-1"
                  />
                </div>
              </div>

              <Separator />

              {/* Decline toggle */}
              <div className="flex items-center justify-between rounded-md border border-border bg-muted/50 px-4 py-3">
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-medium text-foreground">
                    Simulate Payment Decline
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Toggle to test a failed payment scenario
                  </span>
                </div>
                <Switch
                  checked={simulateDecline}
                  onCheckedChange={setSimulateDecline}
                />
              </div>

              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Shield className="h-3.5 w-3.5" />
                <span>
                  This is a mock payment system for demonstration purposes only.
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Error */}
          {error && (
            <div className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
              <div>
                <p className="font-medium text-destructive">Payment Failed</p>
                <p className="text-sm text-destructive/80">{error}</p>
              </div>
            </div>
          )}

          {/* Submit */}
          <Button
            type="submit"
            size="lg"
            className="w-full gap-2 sm:w-auto"
            disabled={!isFormValid() || processing || pricingLoading}
          >
            {processing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Processing Payment...
              </>
            ) : pricingLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading...
              </>
            ) : pricing ? (
              <>
                <Check className="h-4 w-4" />
                Pay {formatCurrency(pricing.totalCents)}
              </>
            ) : (
              "Loading..."
            )}
          </Button>
        </div>

        {/* Right: Order summary */}
        <div>
          <Card className="sticky top-20 border-border">
            <CardHeader className="pb-3">
              <CardTitle className="font-display text-base">
                Reservation Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="font-display font-semibold text-foreground">
                  {site.name}
                </span>
                <Badge variant="outline">{siteTypeLabel}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">{site.loop}</p>

              <Separator />

              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Check-in</span>
                <span className="font-medium text-foreground">
                  {format(checkInDate, "EEE, MMM d, yyyy")}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Check-out</span>
                <span className="font-medium text-foreground">
                  {format(checkOutDate, "EEE, MMM d, yyyy")}
                </span>
              </div>

              {pricing && (
                <>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Nights</span>
                    <span className="font-medium text-foreground">
                      {pricing.nights.length}
                    </span>
                  </div>

                  <Separator />

                  {/* Nightly rates compact */}
                  <div className="max-h-36 overflow-y-auto">
                    {pricing.nights.map((night) => (
                      <div
                        key={night.date}
                        className="flex items-center justify-between py-0.5 text-xs"
                      >
                        <span className="text-muted-foreground">
                          {format(parseISO(night.date), "MMM d")}
                          {night.modifier !== "Weekday" && (
                            <span className="ml-1 text-accent-foreground">
                              ({night.modifier})
                            </span>
                          )}
                        </span>
                        <span className="text-foreground">
                          {formatCurrency(night.finalRateCents)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="text-foreground">
                      {formatCurrency(pricing.subtotalCents)}
                    </span>
                  </div>

                  {pricing.weeklyDiscountCents > 0 && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-primary">{"Weekly discount (10%)"}</span>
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
                </>
              )}

              {pricingLoading && (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  )
}
