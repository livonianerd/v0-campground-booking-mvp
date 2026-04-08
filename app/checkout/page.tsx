import { redirect } from "next/navigation"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { CheckoutForm } from "@/components/checkout-form"
import { getCampsite } from "@/lib/actions/campsites"
import { toCampsiteType } from "@/lib/campsite-helpers"
import Link from "next/link"
import { ChevronLeft } from "lucide-react"

export const metadata = {
  title: "Checkout - Tall Pines Campground",
  description: "Complete your campsite reservation at Tall Pines Campground.",
}

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ siteId?: string; checkIn?: string; checkOut?: string }>
}) {
  const { siteId, checkIn, checkOut } = await searchParams

  if (!siteId || !checkIn || !checkOut) {
    redirect("/map")
  }

  const dbSite = await getCampsite(siteId)
  if (!dbSite) {
    redirect("/map")
  }
  const site = toCampsiteType(dbSite)

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-4 py-8">
          <Link
            href={`/site/${site.id}?checkIn=${checkIn}&checkOut=${checkOut}`}
            className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ChevronLeft className="h-4 w-4" />
            Back to Site Details
          </Link>

          <div className="mb-6">
            <h1 className="font-display text-3xl font-bold text-foreground md:text-4xl">
              Checkout
            </h1>
            <p className="mt-2 text-muted-foreground">
              Review your reservation and complete payment.
            </p>
          </div>

          <CheckoutForm site={site} checkIn={checkIn} checkOut={checkOut} />
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
