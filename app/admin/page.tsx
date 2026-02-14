"use client"

import useSWR from "swr"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  MapPin,
  CalendarCheck,
  DollarSign,
  Users,
  Clock,
  Loader2,
} from "lucide-react"
import { formatCurrency } from "@/lib/pricing"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export default function AdminDashboard() {
  const { data: stats, isLoading } = useSWR<{
    totalSites: number
    totalReservations: number
    totalRevenueCents: number
    activeNow: number
    upcoming: number
  }>("/api/admin/stats", fetcher)

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <div>
        <h1 className="font-display text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="mt-1 text-muted-foreground">
          Overview of your campground operations.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card className="border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Active Sites
            </CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="font-display text-3xl font-bold text-foreground">
              {stats?.totalSites ?? 0}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Across all loops
            </p>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Reservations
            </CardTitle>
            <CalendarCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="font-display text-3xl font-bold text-foreground">
              {stats?.totalReservations ?? 0}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Confirmed bookings
            </p>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Revenue
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="font-display text-3xl font-bold text-primary">
              {formatCurrency(stats?.totalRevenueCents ?? 0)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              From paid reservations
            </p>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Currently Occupied
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="font-display text-3xl font-bold text-foreground">
              {stats?.activeNow ?? 0}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Sites in use today
            </p>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Upcoming
            </CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="font-display text-3xl font-bold text-foreground">
              {stats?.upcoming ?? 0}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Future check-ins
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Auth stub notice */}
      <Card className="border-accent/30 bg-accent/5">
        <CardContent className="flex items-start gap-3 py-4">
          <Badge variant="outline" className="mt-0.5 shrink-0 border-accent/40 bg-accent/10 text-accent">
            Stub Auth
          </Badge>
          <div>
            <p className="text-sm font-medium text-foreground">
              You are logged in as a hardcoded super_admin.
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Replace with Clerk for production use. See lib/auth.ts for TODO instructions.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
