"use client"

import { useState } from "react"
import useSWR from "swr"
import type { Site } from "@/lib/db/schema"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import {
  Tent,
  Zap,
  Droplets,
  Search,
  Loader2,
  ArrowLeftRight,
  ParkingSquare,
  Plus,
} from "lucide-react"
import { toast } from "sonner"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

function siteTypeLabel(type: string) {
  switch (type) {
    case "rustic": return "Rustic"
    case "30amp": return "30 Amp"
    case "50amp": return "50 Amp"
    default: return type
  }
}

function SiteTypeIcon({ type }: { type: string }) {
  switch (type) {
    case "rustic": return <Tent className="h-3.5 w-3.5" />
    case "30amp": return <Zap className="h-3.5 w-3.5" />
    case "50amp": return <Droplets className="h-3.5 w-3.5" />
    default: return null
  }
}

export default function AdminSitesPage() {
  const { data: sites, isLoading, mutate } = useSWR<Site[]>(
    "/api/admin/sites",
    fetcher
  )
  const [search, setSearch] = useState("")
  const [filterLoop, setFilterLoop] = useState("all")
  const [editingSite, setEditingSite] = useState<Site | null>(null)

  const filteredSites = (sites ?? []).filter((site) => {
    if (search && !site.name.toLowerCase().includes(search.toLowerCase()) && !site.id.toLowerCase().includes(search.toLowerCase())) return false
    if (filterLoop !== "all" && site.loop !== filterLoop) return false
    return true
  })

  const loops = [...new Set((sites ?? []).map((s) => s.loop))].sort()

  const handleToggleActive = async (site: Site) => {
    try {
      const res = await fetch(`/api/admin/sites/${site.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !site.active }),
      })
      if (res.ok) {
        toast.success(`${site.name} ${site.active ? "deactivated" : "activated"}`)
        mutate()
      }
    } catch {
      toast.error("Failed to update site")
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">Sites</h1>
          <p className="mt-1 text-muted-foreground">
            Manage all {sites?.length ?? 0} campground sites.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by name or ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={filterLoop} onValueChange={setFilterLoop}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="All loops" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Loops</SelectItem>
            {loops.map((loop) => (
              <SelectItem key={loop} value={loop}>{loop}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <Card className="border-border">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-20">ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Loop</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Parking</TableHead>
                <TableHead>Amenities</TableHead>
                <TableHead className="text-center">Active</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSites.map((site) => (
                <TableRow key={site.id}>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {site.id}
                  </TableCell>
                  <TableCell className="font-medium text-foreground">
                    {site.name}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {site.loop}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="gap-1 text-xs">
                      <SiteTypeIcon type={site.type} />
                      {siteTypeLabel(site.type)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      {site.parking === "pull-through" ? (
                        <>
                          <ArrowLeftRight className="h-3.5 w-3.5" />
                          <span>Pull-through</span>
                        </>
                      ) : (
                        <>
                          <ParkingSquare className="h-3.5 w-3.5" />
                          <span>Back-in</span>
                        </>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      {site.water === "pipe" && (
                        <Badge variant="outline" className="text-[10px]">Water</Badge>
                      )}
                      {site.sewer === "hookup" && (
                        <Badge variant="outline" className="text-[10px]">Sewer</Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <Switch
                      checked={site.active}
                      onCheckedChange={() => handleToggleActive(site)}
                    />
                  </TableCell>
                </TableRow>
              ))}
              {filteredSites.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="py-8 text-center text-muted-foreground">
                    No sites found matching your filters.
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
