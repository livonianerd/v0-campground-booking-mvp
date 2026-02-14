"use client"

import { useState, useEffect } from "react"
import useSWR from "swr"
import type { PricingRule, HolidayWeekendRow } from "@/lib/db/schema"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Loader2, Save, Plus, Trash2 } from "lucide-react"
import { format, parseISO } from "date-fns"
import { toast } from "sonner"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export default function AdminPricingPage() {
  const { data: rules, isLoading: rulesLoading, mutate: mutateRules } =
    useSWR<PricingRule>("/api/admin/pricing", fetcher)
  const { data: holidays, isLoading: holidaysLoading, mutate: mutateHolidays } =
    useSWR<HolidayWeekendRow[]>("/api/admin/holidays", fetcher)

  // Pricing form state (stored in cents where appropriate)
  const [rusticCents, setRusticCents] = useState(3000)
  const [amp30Cents, setAmp30Cents] = useState(5500)
  const [amp50Cents, setAmp50Cents] = useState(8000)
  const [weekendMultiplier, setWeekendMultiplier] = useState(125)
  const [holidayMultiplier, setHolidayMultiplier] = useState(150)
  const [weeklyDiscountThreshold, setWeeklyDiscountThreshold] = useState(7)
  const [weeklyDiscountRate, setWeeklyDiscountRate] = useState(10)
  const [holidayMinStay, setHolidayMinStay] = useState(3)
  const [pullThroughPremium, setPullThroughPremium] = useState(1000)
  const [saving, setSaving] = useState(false)

  // Holiday form
  const [holidayName, setHolidayName] = useState("")
  const [holidayStart, setHolidayStart] = useState("")
  const [holidayEnd, setHolidayEnd] = useState("")
  const [addingHoliday, setAddingHoliday] = useState(false)

  // Sync from fetched data
  useEffect(() => {
    if (rules) {
      const rates = rules.baseRates as Record<string, number>
      setRusticCents(rates.rustic ?? 3000)
      setAmp30Cents(rates["30amp"] ?? 5500)
      setAmp50Cents(rates["50amp"] ?? 8000)
      setWeekendMultiplier(rules.weekendMultiplier)
      setHolidayMultiplier(rules.holidayMultiplier)
      setWeeklyDiscountThreshold(rules.weeklyDiscountThreshold)
      setWeeklyDiscountRate(rules.weeklyDiscountRate)
      setHolidayMinStay(rules.holidayMinStay)
      setPullThroughPremium(rules.pullThroughPremium)
    }
  }, [rules])

  const handleSavePricing = async () => {
    setSaving(true)
    try {
      const res = await fetch("/api/admin/pricing", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          baseRates: { rustic: rusticCents, "30amp": amp30Cents, "50amp": amp50Cents },
          weekendMultiplier,
          holidayMultiplier,
          weeklyDiscountThreshold,
          weeklyDiscountRate,
          holidayMinStay,
          pullThroughPremium,
        }),
      })
      if (res.ok) {
        toast.success("Pricing rules saved")
        mutateRules()
      } else {
        toast.error("Failed to save pricing rules")
      }
    } catch {
      toast.error("Failed to save pricing rules")
    }
    setSaving(false)
  }

  const handleAddHoliday = async () => {
    if (!holidayName || !holidayStart || !holidayEnd) return
    setAddingHoliday(true)
    try {
      const res = await fetch("/api/admin/holidays", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: holidayName,
          startDate: holidayStart,
          endDate: holidayEnd,
        }),
      })
      if (res.ok) {
        toast.success("Holiday weekend added")
        setHolidayName("")
        setHolidayStart("")
        setHolidayEnd("")
        mutateHolidays()
      } else {
        toast.error("Failed to add holiday")
      }
    } catch {
      toast.error("Failed to add holiday")
    }
    setAddingHoliday(false)
  }

  const handleDeleteHoliday = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/holidays/${id}`, { method: "DELETE" })
      if (res.ok) {
        toast.success("Holiday weekend removed")
        mutateHolidays()
      }
    } catch {
      toast.error("Failed to delete holiday")
    }
  }

  if (rulesLoading || holidaysLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-foreground">Pricing</h1>
        <p className="mt-1 text-muted-foreground">
          Configure base rates, multipliers, discounts, and holiday weekends.
        </p>
      </div>

      {/* Pricing Rules */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="font-display text-lg">Base Rates & Multipliers</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          {/* Base rates */}
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Nightly Base Rates (cents)
            </p>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label>Rustic</Label>
                <div className="mt-1 flex items-center gap-2">
                  <Input
                    type="number"
                    value={rusticCents}
                    onChange={(e) => setRusticCents(Number(e.target.value))}
                    className="font-mono"
                  />
                  <span className="text-xs text-muted-foreground">
                    ${(rusticCents / 100).toFixed(2)}
                  </span>
                </div>
              </div>
              <div>
                <Label>30 Amp</Label>
                <div className="mt-1 flex items-center gap-2">
                  <Input
                    type="number"
                    value={amp30Cents}
                    onChange={(e) => setAmp30Cents(Number(e.target.value))}
                    className="font-mono"
                  />
                  <span className="text-xs text-muted-foreground">
                    ${(amp30Cents / 100).toFixed(2)}
                  </span>
                </div>
              </div>
              <div>
                <Label>50 Amp</Label>
                <div className="mt-1 flex items-center gap-2">
                  <Input
                    type="number"
                    value={amp50Cents}
                    onChange={(e) => setAmp50Cents(Number(e.target.value))}
                    className="font-mono"
                  />
                  <span className="text-xs text-muted-foreground">
                    ${(amp50Cents / 100).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Multipliers */}
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Rate Multipliers
            </p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <Label>Weekend Multiplier</Label>
                <div className="mt-1 flex items-center gap-2">
                  <Input
                    type="number"
                    value={weekendMultiplier}
                    onChange={(e) => setWeekendMultiplier(Number(e.target.value))}
                    className="font-mono"
                  />
                  <span className="text-xs text-muted-foreground">
                    {(weekendMultiplier / 100).toFixed(2)}x
                  </span>
                </div>
              </div>
              <div>
                <Label>Holiday Multiplier</Label>
                <div className="mt-1 flex items-center gap-2">
                  <Input
                    type="number"
                    value={holidayMultiplier}
                    onChange={(e) => setHolidayMultiplier(Number(e.target.value))}
                    className="font-mono"
                  />
                  <span className="text-xs text-muted-foreground">
                    {(holidayMultiplier / 100).toFixed(2)}x
                  </span>
                </div>
              </div>
              <div>
                <Label>Pull-through Premium (cents)</Label>
                <div className="mt-1 flex items-center gap-2">
                  <Input
                    type="number"
                    value={pullThroughPremium}
                    onChange={(e) => setPullThroughPremium(Number(e.target.value))}
                    className="font-mono"
                  />
                  <span className="text-xs text-muted-foreground">
                    ${(pullThroughPremium / 100).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Discounts & minimums */}
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Discounts & Minimums
            </p>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label>Weekly Discount Threshold (nights)</Label>
                <Input
                  type="number"
                  value={weeklyDiscountThreshold}
                  onChange={(e) => setWeeklyDiscountThreshold(Number(e.target.value))}
                  className="mt-1 font-mono"
                />
              </div>
              <div>
                <Label>{"Weekly Discount Rate (%)"}</Label>
                <Input
                  type="number"
                  value={weeklyDiscountRate}
                  onChange={(e) => setWeeklyDiscountRate(Number(e.target.value))}
                  className="mt-1 font-mono"
                />
              </div>
              <div>
                <Label>Holiday Min Stay (nights)</Label>
                <Input
                  type="number"
                  value={holidayMinStay}
                  onChange={(e) => setHolidayMinStay(Number(e.target.value))}
                  className="mt-1 font-mono"
                />
              </div>
            </div>
          </div>

          <Button
            onClick={handleSavePricing}
            disabled={saving}
            className="w-fit gap-2"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save Pricing Rules
          </Button>
        </CardContent>
      </Card>

      {/* Holiday Weekends */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="font-display text-lg">Holiday Weekends</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {/* Add form */}
          <div className="flex flex-col gap-3 rounded-lg border border-border bg-muted/30 p-4 sm:flex-row sm:items-end">
            <div className="flex-1">
              <Label>Holiday Name</Label>
              <Input
                value={holidayName}
                onChange={(e) => setHolidayName(e.target.value)}
                placeholder="Memorial Day"
                className="mt-1"
              />
            </div>
            <div>
              <Label>Start Date</Label>
              <Input
                type="date"
                value={holidayStart}
                onChange={(e) => setHolidayStart(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label>End Date</Label>
              <Input
                type="date"
                value={holidayEnd}
                onChange={(e) => setHolidayEnd(e.target.value)}
                className="mt-1"
              />
            </div>
            <Button
              onClick={handleAddHoliday}
              disabled={addingHoliday || !holidayName || !holidayStart || !holidayEnd}
              className="gap-2"
            >
              {addingHoliday ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              Add
            </Button>
          </div>

          {/* Table */}
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Start Date</TableHead>
                <TableHead>End Date</TableHead>
                <TableHead className="w-16" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {(holidays ?? []).map((h) => (
                <TableRow key={h.id}>
                  <TableCell className="font-medium text-foreground">{h.name}</TableCell>
                  <TableCell className="text-sm">
                    {format(parseISO(h.startDate), "MMM d, yyyy")}
                  </TableCell>
                  <TableCell className="text-sm">
                    {format(parseISO(h.endDate), "MMM d, yyyy")}
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteHoliday(h.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {(holidays ?? []).length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="py-6 text-center text-muted-foreground">
                    No holiday weekends configured.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
