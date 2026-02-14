"use client"

import { useState } from "react"
import useSWR from "swr"
import type { ReservationRow } from "@/lib/db/schema"
import { formatCurrency } from "@/lib/pricing"
import { Card, CardContent } from "@/components/ui/card"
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Search, Loader2, Ban } from "lucide-react"
import { format, parseISO, differenceInDays } from "date-fns"
import { toast } from "sonner"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export default function AdminReservationsPage() {
  const { data: reservations, isLoading, mutate } = useSWR<ReservationRow[]>(
    "/api/admin/reservations",
    fetcher
  )
  const [search, setSearch] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")

  const filtered = (reservations ?? []).filter((r) => {
    if (search) {
      const q = search.toLowerCase()
      if (
        !r.id.toLowerCase().includes(q) &&
        !r.guestName.toLowerCase().includes(q) &&
        !r.guestEmail.toLowerCase().includes(q) &&
        !r.siteId.toLowerCase().includes(q)
      )
        return false
    }
    if (filterStatus !== "all" && r.status !== filterStatus) return false
    return true
  })

  const handleCancel = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/reservations/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "cancelled" }),
      })
      if (res.ok) {
        toast.success("Reservation cancelled")
        mutate()
      } else {
        toast.error("Failed to cancel reservation")
      }
    } catch {
      toast.error("Failed to cancel reservation")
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
      <div>
        <h1 className="font-display text-3xl font-bold text-foreground">Reservations</h1>
        <p className="mt-1 text-muted-foreground">
          View and manage all {reservations?.length ?? 0} reservations.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by ID, guest name, email, or site..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="confirmed">Confirmed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <Card className="border-border">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Guest</TableHead>
                  <TableHead>Site</TableHead>
                  <TableHead>Check-in</TableHead>
                  <TableHead>Check-out</TableHead>
                  <TableHead>Nights</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead className="w-20" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((res) => {
                  const checkIn = parseISO(res.checkIn)
                  const checkOut = parseISO(res.checkOut)
                  const nights = differenceInDays(checkOut, checkIn)

                  return (
                    <TableRow key={res.id}>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {res.id}
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="text-sm font-medium text-foreground">{res.guestName}</p>
                          <p className="text-xs text-muted-foreground">{res.guestEmail}</p>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">{res.siteId}</TableCell>
                      <TableCell className="text-sm">
                        {format(checkIn, "MMM d, yyyy")}
                      </TableCell>
                      <TableCell className="text-sm">
                        {format(checkOut, "MMM d, yyyy")}
                      </TableCell>
                      <TableCell className="text-center">{nights}</TableCell>
                      <TableCell className="text-right font-medium">
                        {formatCurrency(res.totalPriceCents)}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={res.status === "confirmed" ? "default" : "destructive"}
                          className="text-xs"
                        >
                          {res.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={`text-xs ${
                            res.paymentStatus === "paid"
                              ? "border-primary/30 text-primary"
                              : res.paymentStatus === "refunded"
                                ? "border-accent/30 text-accent"
                                : "border-destructive/30 text-destructive"
                          }`}
                        >
                          {res.paymentStatus}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {res.status === "confirmed" && (
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
                                <Ban className="h-3.5 w-3.5" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Cancel Reservation?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This will cancel reservation {res.id} for {res.guestName} and mark the payment as refunded. This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Keep Reservation</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleCancel(res.id)}
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                >
                                  Cancel Reservation
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        )}
                      </TableCell>
                    </TableRow>
                  )
                })}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={10} className="py-8 text-center text-muted-foreground">
                      No reservations found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
