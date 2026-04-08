import { notFound } from "next/navigation"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { SiteDetails } from "@/components/site-details"
import { getCampsite } from "@/lib/actions/campsites"
import { toCampsiteType } from "@/lib/campsite-helpers"
import Link from "next/link"
import { ChevronLeft } from "lucide-react"

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const dbSite = await getCampsite(id)
  if (!dbSite) return { title: "Site Not Found" }
  const site = toCampsiteType(dbSite)
  return {
    title: `${site.name} - Tall Pines Campground`,
    description: `Book ${site.name} in ${site.loop}. ${site.type} site with ${site.power} power, ${site.parking} parking.`,
  }
}

export default async function SitePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ checkIn?: string; checkOut?: string }>
}) {
  const { id } = await params
  const { checkIn, checkOut } = await searchParams
  const dbSite = await getCampsite(id)

  if (!dbSite) {
    notFound()
  }

  const site = toCampsiteType(dbSite)

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-4 py-8">
          <Link
            href="/map"
            className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ChevronLeft className="h-4 w-4" />
            Back to Map
          </Link>
          <SiteDetails
            site={site}
            initialCheckIn={checkIn}
            initialCheckOut={checkOut}
          />
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
