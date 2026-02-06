import Link from "next/link"
import Image from "next/image"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Tent, Zap, Droplets, ArrowRight, TreePine, Shield, Calendar } from "lucide-react"

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0">
            <Image
              src="/images/hero-campground.jpg"
              alt="Tall Pines Campground surrounded by trees at golden hour"
              fill
              className="object-cover"
              priority
            />
            <div className="absolute inset-0 bg-foreground/60" />
          </div>
          <div className="relative mx-auto flex max-w-7xl flex-col items-center gap-6 px-4 py-24 text-center md:py-36">
            <h1 className="font-display text-4xl font-bold tracking-tight text-background md:text-6xl text-balance">
              Your Perfect Campsite Awaits
            </h1>
            <p className="max-w-2xl text-lg leading-relaxed text-background/90 md:text-xl">
              From rustic tent sites to full-hookup RV spots, find the outdoor
              experience that fits your style. Transparent pricing, easy booking.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/map">
                <Button size="lg" className="gap-2 text-base">
                  Browse Campsites
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Site Types */}
        <section className="mx-auto max-w-7xl px-4 py-16 md:py-24">
          <div className="mb-12 text-center">
            <h2 className="font-display text-3xl font-bold text-foreground md:text-4xl text-balance">
              Choose Your Camping Style
            </h2>
            <p className="mt-3 text-muted-foreground">
              Three site types to match every camper&apos;s needs
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <Card className="border-border transition-shadow hover:shadow-lg">
              <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                  <Tent className="h-7 w-7 text-primary" />
                </div>
                <h3 className="font-display text-xl font-semibold text-foreground">
                  Rustic Sites
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Back-to-basics camping with a standard outlet and water
                  hookup. Perfect for tent campers looking for a true outdoor
                  experience.
                </p>
                <p className="font-display text-2xl font-bold text-primary">
                  {"From $30/night"}
                </p>
              </CardContent>
            </Card>

            <Card className="border-border transition-shadow hover:shadow-lg">
              <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                  <Zap className="h-7 w-7 text-primary" />
                </div>
                <h3 className="font-display text-xl font-semibold text-foreground">
                  30-Amp Sites
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Full hookups with 30-amp power, water, and sewer. Available in
                  back-in and pull-through configurations.
                </p>
                <p className="font-display text-2xl font-bold text-primary">
                  {"From $55/night"}
                </p>
              </CardContent>
            </Card>

            <Card className="border-border transition-shadow hover:shadow-lg">
              <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                  <Droplets className="h-7 w-7 text-primary" />
                </div>
                <h3 className="font-display text-xl font-semibold text-foreground">
                  50-Amp Premium
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Premium full-hookup sites with 50-amp service. Pull-through
                  options available for the largest rigs.
                </p>
                <p className="font-display text-2xl font-bold text-primary">
                  {"From $80/night"}
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Features */}
        <section className="bg-secondary">
          <div className="mx-auto max-w-7xl px-4 py-16 md:py-24">
            <div className="mb-12 text-center">
              <h2 className="font-display text-3xl font-bold text-foreground md:text-4xl text-balance">
                Why Tall Pines?
              </h2>
            </div>
            <div className="grid gap-8 md:grid-cols-3">
              <div className="flex flex-col items-center gap-3 text-center">
                <TreePine className="h-8 w-8 text-primary" />
                <h3 className="font-display text-lg font-semibold text-foreground">
                  4 Scenic Loops
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Pine, Oak, Cedar, and Birch loops each offer a unique
                  atmosphere among beautiful forests.
                </p>
              </div>
              <div className="flex flex-col items-center gap-3 text-center">
                <Shield className="h-8 w-8 text-primary" />
                <h3 className="font-display text-lg font-semibold text-foreground">
                  Transparent Pricing
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  See every night broken down before you book. Weekend, holiday,
                  and weekly discount rates are clear up front.
                </p>
              </div>
              <div className="flex flex-col items-center gap-3 text-center">
                <Calendar className="h-8 w-8 text-primary" />
                <h3 className="font-display text-lg font-semibold text-foreground">
                  Easy Online Booking
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Pick your site on the interactive map, choose your dates, and
                  book in minutes.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-7xl px-4 py-16 text-center md:py-24">
          <h2 className="font-display text-3xl font-bold text-foreground md:text-4xl text-balance">
            Ready to Find Your Spot?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            Explore our interactive campground map to see every site, check
            availability, and get instant pricing.
          </p>
          <Link href="/map" className="mt-8 inline-block">
            <Button size="lg" className="gap-2 text-base">
              View Campsite Map
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
