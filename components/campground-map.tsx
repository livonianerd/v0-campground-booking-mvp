"use client"

import { useState, useMemo, useEffect } from "react"
import Link from "next/link"
import { LOOPS } from "@/lib/data"
import { getCampsites } from "@/lib/actions/campsites"
import { isSiteAvailable } from "@/lib/actions/reservations"
import type { SiteType, ParkingType, Campsite } from "@/lib/types"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Tent,
  Zap,
  Droplets,
  ArrowLeftRight,
  ParkingSquare,
  CalendarIcon,
  Filter,
  X,
} from "lucide-react"
import { Calendar } from "@/components/ui/calendar"
import { format, addDays } from "date-fns"
import type { DateRange } from "react-day-picker"

function SiteTypeIcon({ type }: { type: SiteType }) {
  switch (type) {
    case "rustic":
      return <Tent className="h-3.5 w-3.5" />
    case "30amp":
      return <Zap className="h-3.5 w-3.5" />
    case "50amp":
      return <Droplets className="h-3.5 w-3.5" />
  }
}

function siteTypeLabel(type: SiteType) {
  switch (type) {
    case "rustic":
      return "Rustic"
    case "30amp":
      return "30 Amp"
    case "50amp":
      return "50 Amp"
  }
}

function siteTypeColor(type: SiteType) {
  switch (type) {
    case "rustic":
      return "bg-chart-3/20 text-foreground border-chart-3/40"
    case "30amp":
      return "bg-chart-1/20 text-foreground border-chart-1/40"
    case "50amp":
      return "bg-primary/20 text-foreground border-primary/40"
  }
}

interface SiteTileProps {
  site: Campsite
  available: boolean
  selected: boolean
  onClick: () => void
}

function SiteTile({ site, available, selected, onClick }: SiteTileProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!available}
      className={`
        flex flex-col items-center justify-center rounded-lg border-2 p-2 transition-all text-xs
        ${
          !available
            ? "cursor-not-allowed border-border bg-muted/50 opacity-50"
            : selected
              ? "border-primary bg-primary/10 ring-2 ring-primary/30"
              : "border-border bg-card hover:border-primary/50 hover:shadow-md cursor-pointer"
        }
      `}
      aria-label={`${site.name} - ${siteTypeLabel(site.type)}${available ? "" : " - Unavailable"}`}
    >
      <div className="flex items-center gap-1">
        <SiteTypeIcon type={site.type} />
        <span className="font-semibold text-foreground">{site.name}</span>
      </div>
      <div className="mt-1 flex flex-wrap items-center justify-center gap-0.5">
        {site.parking === "pull-through" && (
          <ArrowLeftRight className="h-3 w-3 text-muted-foreground" title="Pull-through" />
        )}
        {site.water === "pipe" && (
          <Droplets className="h-3 w-3 text-blue-500" title="Water hookup" />
        )}
        {site.sewer === "hookup" && (
          <ParkingSquare className="h-3 w-3 text-muted-foreground" title="Sewer hookup" />
        )}
      </div>
      {!available && (
        <span className="mt-0.5 text-[10px] text-destructive font-medium">Booked</span>
      )}
    </button>
  )
}

export function CampgroundMap() {
  const [campsites, setCampsites] = useState<Campsite[]>([])
  const [loading, setLoading] = useState(true)
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: addDays(new Date(), 7),
    to: addDays(new Date(), 10),
  })
  const [selectedSite, setSelectedSite] = useState<Campsite | null>(null)
  const [filterTypes, setFilterTypes] = useState<SiteType[]>([])
  const [filterParking, setFilterParking] = useState<ParkingType[]>([])
  const [filterWater, setFilterWater] = useState(false)
  const [filterSewer, setFilterSewer] = useState(false)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [availability, setAvailability] = useState<Record<string, boolean>>({})

  // Load campsites on mount
  useEffect(() => {
    async function loadCampsites() {
      const dbSites = await getCampsites()
      const sites = dbSites.map(s => ({
        id: s.id,
        name: s.name,
        loop: s.loop,
        type: s.type as SiteType,
        parking: s.parking as ParkingType,
        power: s.power as 'regular' | '30-amp' | '50-amp',
        water: s.water as 'pipe' | 'none',
        sewer: s.sewer as 'hookup' | 'none',
        mapPosition: { row: s.mapRow, col: s.mapCol }
      }))
      setCampsites(sites)
      setLoading(false)
    }
    loadCampsites()
  }, [])

  // Check availability when dates or campsites change
  useEffect(() => {
    async function checkAvailability() {
      if (campsites.length === 0) return

      const map: Record<string, boolean> = {}
      if (dateRange?.from && dateRange?.to) {
        for (const site of campsites) {
          map[site.id] = await isSiteAvailable(site.id, dateRange.from, dateRange.to)
        }
      } else {
        for (const site of campsites) {
          map[site.id] = true
        }
      }
      setAvailability(map)
    }
    checkAvailability()
  }, [dateRange, campsites])

  const filteredSites = useMemo(() => {
    return campsites.filter((site) => {
      if (filterTypes.length > 0 && !filterTypes.includes(site.type)) return false
      if (filterParking.length > 0 && !filterParking.includes(site.parking)) return false
      if (filterWater && site.water !== "pipe") return false
      if (filterSewer && site.sewer !== "hookup") return false
      return true
    })
  }, [campsites, filterTypes, filterParking, filterWater, filterSewer])

  const toggleType = (type: SiteType) => {
    setFilterTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    )
  }

  const toggleParking = (parking: ParkingType) => {
    setFilterParking((prev) =>
      prev.includes(parking) ? prev.filter((p) => p !== parking) : [...prev, parking]
    )
  }

  const clearFilters = () => {
    setFilterTypes([])
    setFilterParking([])
    setFilterWater(false)
    setFilterSewer(false)
  }

  const activeFilterCount =
    filterTypes.length + filterParking.length + (filterWater ? 1 : 0) + (filterSewer ? 1 : 0)

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading campsites...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Controls bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Date range picker */}
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="justify-start gap-2 font-normal bg-transparent">
              <CalendarIcon className="h-4 w-4 text-muted-foreground" />
              {dateRange?.from ? (
                dateRange.to ? (
                  <span>
                    {format(dateRange.from, "MMM d")} – {format(dateRange.to, "MMM d, yyyy")}
                  </span>
                ) : (
                  <span>{format(dateRange.from, "MMM d, yyyy")}</span>
                )
              ) : (
                <span className="text-muted-foreground">Select dates</span>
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
              numberOfMonths={2}
              disabled={{ before: new Date() }}
            />
          </PopoverContent>
        </Popover>

        {/* Filter toggle */}
        <Button
          variant="outline"
          className="gap-2 bg-transparent"
          onClick={() => setFiltersOpen(!filtersOpen)}
        >
          <Filter className="h-4 w-4" />
          Filters
          {activeFilterCount > 0 && (
            <Badge variant="secondary" className="ml-1 bg-primary text-primary-foreground">
              {activeFilterCount}
            </Badge>
          )}
        </Button>
      </div>

      {/* Filters panel */}
      {filtersOpen && (
        <Card className="border-border">
          <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:flex-wrap sm:items-end">
            <div className="flex flex-col gap-2">
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Site Type
              </Label>
              <div className="flex flex-wrap gap-2">
                {(["rustic", "30amp", "50amp"] as SiteType[]).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => toggleType(type)}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                      filterTypes.includes(type)
                        ? siteTypeColor(type) + " border-current"
                        : "border-border bg-card text-foreground hover:bg-muted"
                    }`}
                  >
                    <SiteTypeIcon type={type} />
                    {siteTypeLabel(type)}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Parking
              </Label>
              <div className="flex gap-2">
                {(["back-in", "pull-through"] as ParkingType[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => toggleParking(p)}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                      filterParking.includes(p)
                        ? "border-primary/40 bg-primary/10 text-foreground"
                        : "border-border bg-card text-foreground hover:bg-muted"
                    }`}
                  >
                    {p === "pull-through" ? (
                      <ArrowLeftRight className="h-3 w-3" />
                    ) : (
                      <ParkingSquare className="h-3 w-3" />
                    )}
                    {p === "back-in" ? "Back-in" : "Pull-through"}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Amenities
              </Label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 text-sm text-foreground">
                  <Checkbox
                    checked={filterWater}
                    onCheckedChange={(v) => setFilterWater(!!v)}
                  />
                  Water
                </label>
                <label className="flex items-center gap-2 text-sm text-foreground">
                  <Checkbox
                    checked={filterSewer}
                    onCheckedChange={(v) => setFilterSewer(!!v)}
                  />
                  Sewer
                </label>
              </div>
            </div>

            {activeFilterCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="gap-1 text-muted-foreground"
              >
                <X className="h-3 w-3" />
                Clear all
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Legend */}
      <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <Tent className="h-3.5 w-3.5" />
          <span>Rustic</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Zap className="h-3.5 w-3.5" />
          <span>30 Amp</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Droplets className="h-3.5 w-3.5" />
          <span>50 Amp</span>
        </div>
        <div className="flex items-center gap-1.5">
          <ArrowLeftRight className="h-3.5 w-3.5" />
          <span>Pull-through</span>
        </div>
      </div>

      {/* Map Grid by Loop */}
      <div className="flex flex-col gap-6">
        {LOOPS.map((loop) => {
          const loopSites = filteredSites.filter((s) => s.loop === loop)
          if (loopSites.length === 0) return null

          return (
            <Card key={loop} className="border-border">
              <CardHeader className="pb-3">
                <CardTitle className="font-display text-base font-semibold text-foreground">
                  {loop}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-5 lg:grid-cols-5">
                  {loopSites.map((site) => (
                    <SiteTile
                      key={site.id}
                      site={site}
                      available={availability[site.id] ?? true}
                      selected={selectedSite?.id === site.id}
                      onClick={() => setSelectedSite(site)}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Selected site detail panel */}
      {selectedSite && (
        <Card className="border-2 border-primary/30 bg-primary/5">
          <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <SiteTypeIcon type={selectedSite.type} />
                <h3 className="font-display text-lg font-bold text-foreground">
                  {selectedSite.name}
                </h3>
                <Badge variant="outline" className={siteTypeColor(selectedSite.type)}>
                  {siteTypeLabel(selectedSite.type)}
                </Badge>
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                <span>{selectedSite.loop}</span>
                <span>
                  {selectedSite.parking === "pull-through" ? "Pull-through" : "Back-in"}
                </span>
                <span>{selectedSite.power} power</span>
                <span>
                  {selectedSite.water === "pipe" ? "Water hookup" : "No water"}
                </span>
                <span>
                  {selectedSite.sewer === "hookup" ? "Sewer hookup" : "No sewer"}
                </span>
              </div>
              {!availability[selectedSite.id] && (
                <p className="text-sm font-medium text-destructive">
                  This site is booked for the selected dates. Try different dates or another site.
                </p>
              )}
            </div>
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedSite(null)}
              >
                Close
              </Button>
              {availability[selectedSite.id] && (
                <Link
                  href={`/site/${selectedSite.id}${
                    dateRange?.from && dateRange?.to
                      ? `?checkIn=${format(dateRange.from, "yyyy-MM-dd")}&checkOut=${format(dateRange.to, "yyyy-MM-dd")}`
                      : ""
                  }`}
                >
                  <Button>View Details & Book</Button>
                </Link>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
