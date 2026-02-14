"use client"

import { useState, useEffect } from "react"
import useSWR from "swr"
import type { Campground } from "@/lib/db/schema"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Loader2, Save } from "lucide-react"
import { toast } from "sonner"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export default function AdminCampgroundPage() {
  const { data: campground, isLoading, mutate } = useSWR<Campground>(
    "/api/admin/campground",
    fetcher
  )

  const [name, setName] = useState("")
  const [addressLine1, setAddressLine1] = useState("")
  const [city, setCity] = useState("")
  const [state, setState] = useState("")
  const [zip, setZip] = useState("")
  const [timezone, setTimezone] = useState("")
  const [checkInTime, setCheckInTime] = useState("")
  const [checkOutTime, setCheckOutTime] = useState("")
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (campground) {
      setName(campground.name || "")
      setAddressLine1(campground.addressLine1 || "")
      setCity(campground.city || "")
      setState(campground.state || "")
      setZip(campground.zip || "")
      setTimezone(campground.timezone || "")
      setCheckInTime(campground.checkInTime || "")
      setCheckOutTime(campground.checkOutTime || "")
    }
  }, [campground])

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await fetch("/api/admin/campground", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          addressLine1: addressLine1 || undefined,
          city: city || undefined,
          state: state || undefined,
          zip: zip || undefined,
          timezone: timezone || undefined,
          checkInTime: checkInTime || undefined,
          checkOutTime: checkOutTime || undefined,
        }),
      })
      if (res.ok) {
        toast.success("Campground settings saved")
        mutate()
      } else {
        toast.error("Failed to save settings")
      }
    } catch {
      toast.error("Failed to save settings")
    }
    setSaving(false)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-foreground">
          Campground Settings
        </h1>
        <p className="mt-1 text-muted-foreground">
          Update your campground details, address, and check-in/out times.
        </p>
      </div>

      <Card className="border-border">
        <CardHeader>
          <CardTitle className="font-display text-lg">General Information</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <div>
            <Label htmlFor="cg-name">Campground Name</Label>
            <Input
              id="cg-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 max-w-md"
            />
          </div>

          <Separator />

          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Address
            </p>
            <div className="flex flex-col gap-4">
              <div>
                <Label htmlFor="cg-address">Street Address</Label>
                <Input
                  id="cg-address"
                  value={addressLine1}
                  onChange={(e) => setAddressLine1(e.target.value)}
                  className="mt-1 max-w-md"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <Label htmlFor="cg-city">City</Label>
                  <Input
                    id="cg-city"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="cg-state">State</Label>
                  <Input
                    id="cg-state"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="cg-zip">ZIP</Label>
                  <Input
                    id="cg-zip"
                    value={zip}
                    onChange={(e) => setZip(e.target.value)}
                    className="mt-1"
                  />
                </div>
              </div>
            </div>
          </div>

          <Separator />

          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Operations
            </p>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="cg-tz">Timezone</Label>
                <Input
                  id="cg-tz"
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  placeholder="America/Chicago"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="cg-ci">Check-in Time</Label>
                <Input
                  id="cg-ci"
                  type="time"
                  value={checkInTime}
                  onChange={(e) => setCheckInTime(e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="cg-co">Check-out Time</Label>
                <Input
                  id="cg-co"
                  type="time"
                  value={checkOutTime}
                  onChange={(e) => setCheckOutTime(e.target.value)}
                  className="mt-1"
                />
              </div>
            </div>
          </div>

          <Button
            onClick={handleSave}
            disabled={saving || !name}
            className="w-fit gap-2"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save Settings
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
