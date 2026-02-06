import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { CampgroundMap } from "@/components/campground-map"

export const metadata = {
  title: "Campsite Map - Tall Pines Campground",
  description: "Browse all campsites on our interactive map. Filter by type, amenities, and check availability for your dates.",
}

export default function MapPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-4 py-8">
          <div className="mb-6">
            <h1 className="font-display text-3xl font-bold text-foreground md:text-4xl">
              Campsite Map
            </h1>
            <p className="mt-2 text-muted-foreground">
              Select your dates, filter by preferences, and click a site to view details and book.
            </p>
          </div>
          <CampgroundMap />
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
