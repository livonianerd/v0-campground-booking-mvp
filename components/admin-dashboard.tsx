'use client'

import { useEffect, useState } from 'react'
import { format, parseISO } from 'date-fns'
import { getReservations, cancelReservation, updateReservation } from '@/lib/actions/reservations'
import { getCampsites, updateCampsiteAvailability } from '@/lib/actions/campsites'
import { adminLogout } from '@/lib/actions/admin'
import { formatCurrency } from '@/lib/pricing'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Calendar,
  LogOut,
  Loader2,
  MapPin,
  Mail,
  Phone,
  User,
  XCircle,
  CheckCircle2,
  Shield,
  Tent,
} from 'lucide-react'

type Reservation = Awaited<ReturnType<typeof getReservations>>[0]
type Campsite = Awaited<ReturnType<typeof getCampsites>>[0]

export function AdminDashboard() {
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [campsites, setCampsites] = useState<Campsite[]>([])
  const [loading, setLoading] = useState(true)
  const [filterSearch, setFilterSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null)
  const [cancelling, setCancelling] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    setLoading(true)
    const [resData, siteData] = await Promise.all([
      getReservations(),
      getCampsites()
    ])
    setReservations(resData)
    setCampsites(siteData)
    setLoading(false)
  }

  async function handleCancelReservation(id: string) {
    setCancelling(true)
    await cancelReservation(id)
    await loadData()
    setSelectedReservation(null)
    setCancelling(false)
  }

  async function handleToggleSiteAvailability(siteId: string, available: boolean) {
    await updateCampsiteAvailability(siteId, available)
    await loadData()
  }

  const filteredReservations = reservations.filter(r => {
    if (filterStatus !== 'all' && r.status !== filterStatus) return false
    if (filterSearch) {
      const search = filterSearch.toLowerCase()
      return (
        r.guestName.toLowerCase().includes(search) ||
        r.guestEmail.toLowerCase().includes(search) ||
        r.site?.name.toLowerCase().includes(search) ||
        r.id.toLowerCase().includes(search)
      )
    }
    return true
  })

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 max-w-7xl items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            <h1 className="text-lg font-semibold">Admin Dashboard</h1>
          </div>
          <form action={adminLogout}>
            <Button variant="ghost" size="sm" className="gap-2">
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </form>
        </div>
      </div>

      <div className="container max-w-7xl px-4 py-8">
        <Tabs defaultValue="reservations" className="space-y-6">
          <TabsList>
            <TabsTrigger value="reservations" className="gap-2">
              <Calendar className="h-4 w-4" />
              Reservations ({reservations.length})
            </TabsTrigger>
            <TabsTrigger value="campsites" className="gap-2">
              <Tent className="h-4 w-4" />
              Campsites ({campsites.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="reservations" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Filter Reservations</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="search">Search</Label>
                    <Input
                      id="search"
                      placeholder="Name, email, site, or ID..."
                      value={filterSearch}
                      onChange={(e) => setFilterSearch(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="status">Status</Label>
                    <Select value={filterStatus} onValueChange={setFilterStatus}>
                      <SelectTrigger id="status">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All</SelectItem>
                        <SelectItem value="confirmed">Confirmed</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-3">
              {filteredReservations.length === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center gap-2 py-12 text-center">
                    <Calendar className="h-12 w-12 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">No reservations found</p>
                  </CardContent>
                </Card>
              ) : (
                filteredReservations.map((reservation) => (
                  <Card key={reservation.id} className="border-border">
                    <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex-1 space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs text-muted-foreground">
                                {reservation.id}
                              </span>
                              <Badge
                                variant={reservation.status === 'confirmed' ? 'default' : 'secondary'}
                                className={
                                  reservation.status === 'confirmed'
                                    ? 'bg-green-100 text-green-800 border-green-200 dark:bg-green-950 dark:text-green-200'
                                    : 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-900 dark:text-gray-300'
                                }
                              >
                                {reservation.status}
                              </Badge>
                            </div>
                          </div>
                        </div>

                        <div className="grid gap-2 sm:grid-cols-2">
                          <div className="flex items-center gap-2 text-sm">
                            <User className="h-4 w-4 text-muted-foreground" />
                            <span className="font-medium">{reservation.guestName}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <Mail className="h-4 w-4 text-muted-foreground" />
                            <span>{reservation.guestEmail}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <Phone className="h-4 w-4 text-muted-foreground" />
                            <span>{reservation.guestPhone}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <MapPin className="h-4 w-4 text-muted-foreground" />
                            <span className="font-medium">{reservation.site?.name || reservation.siteId}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 text-sm">
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                            <span>
                              {format(parseISO(reservation.checkIn), 'MMM d')} -{' '}
                              {format(parseISO(reservation.checkOut), 'MMM d, yyyy')}
                            </span>
                          </div>
                          <Separator orientation="vertical" className="h-4" />
                          <span className="font-semibold text-primary">
                            {formatCurrency(reservation.totalPrice)}
                          </span>
                        </div>
                      </div>

                      <div className="flex gap-2 sm:flex-col">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedReservation(reservation)}
                          className="flex-1 sm:flex-none"
                        >
                          View Details
                        </Button>
                        {reservation.status === 'confirmed' && (
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleCancelReservation(reservation.id)}
                            className="flex-1 sm:flex-none"
                          >
                            <XCircle className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="campsites" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Manage Campsite Availability</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {campsites.map((site) => (
                    <div
                      key={site.id}
                      className="flex items-center justify-between rounded-lg border border-border bg-card p-4"
                    >
                      <div className="flex items-center gap-3">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="font-medium">{site.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {site.loop} · {site.type} · {site.parking}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2">
                          <Switch
                            id={`site-${site.id}`}
                            checked={site.available}
                            onCheckedChange={(checked) =>
                              handleToggleSiteAvailability(site.id, checked)
                            }
                          />
                          <Label htmlFor={`site-${site.id}`} className="text-sm">
                            {site.available ? (
                              <span className="text-green-600 dark:text-green-400 flex items-center gap-1">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Available
                              </span>
                            ) : (
                              <span className="text-destructive flex items-center gap-1">
                                <XCircle className="h-3.5 w-3.5" />
                                Unavailable
                              </span>
                            )}
                          </Label>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Reservation Detail Dialog */}
      <Dialog open={!!selectedReservation} onOpenChange={() => setSelectedReservation(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Reservation Details</DialogTitle>
            <DialogDescription>
              View and manage reservation {selectedReservation?.id}
            </DialogDescription>
          </DialogHeader>
          {selectedReservation && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label className="text-xs text-muted-foreground">Guest Name</Label>
                  <p className="font-medium">{selectedReservation.guestName}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Email</Label>
                  <p className="font-medium">{selectedReservation.guestEmail}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Phone</Label>
                  <p className="font-medium">{selectedReservation.guestPhone}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Site</Label>
                  <p className="font-medium">
                    {selectedReservation.site?.name || selectedReservation.siteId}
                  </p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Check-in</Label>
                  <p className="font-medium">
                    {format(parseISO(selectedReservation.checkIn), 'EEEE, MMMM d, yyyy')}
                  </p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Check-out</Label>
                  <p className="font-medium">
                    {format(parseISO(selectedReservation.checkOut), 'EEEE, MMMM d, yyyy')}
                  </p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Total Price</Label>
                  <p className="text-lg font-bold text-primary">
                    {formatCurrency(selectedReservation.totalPrice)}
                  </p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Status</Label>
                  <Badge
                    variant={selectedReservation.status === 'confirmed' ? 'default' : 'secondary'}
                    className="mt-1"
                  >
                    {selectedReservation.status}
                  </Badge>
                </div>
              </div>

              {selectedReservation.nightlyBreakdown && selectedReservation.nightlyBreakdown.length > 0 && (
                <div>
                  <Label className="text-xs text-muted-foreground mb-2 block">Nightly Breakdown</Label>
                  <div className="rounded-lg border border-border p-3 space-y-1 max-h-48 overflow-y-auto">
                    {selectedReservation.nightlyBreakdown.map((night) => (
                      <div key={night.date} className="flex justify-between text-sm">
                        <span>
                          {format(parseISO(night.date), 'EEE, MMM d')}
                          {night.modifier !== 'Weekday' && (
                            <span className="text-xs text-muted-foreground ml-1">
                              ({night.modifier})
                            </span>
                          )}
                        </span>
                        <span className="font-medium">{formatCurrency(night.finalRate)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedReservation(null)}>
              Close
            </Button>
            {selectedReservation?.status === 'confirmed' && (
              <Button
                variant="destructive"
                onClick={() => handleCancelReservation(selectedReservation.id)}
                disabled={cancelling}
              >
                {cancelling ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Cancelling...
                  </>
                ) : (
                  'Cancel Reservation'
                )}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
