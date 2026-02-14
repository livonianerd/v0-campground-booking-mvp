"use client"

import Link from "next/link"
import { useState } from "react"
import { Trees, Menu, X } from "lucide-react"
import { Button } from "@/components/ui/button"

export function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <Trees className="h-7 w-7 text-primary" />
          <span className="font-display text-xl font-bold text-foreground">
            Tall Pines
          </span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          <Link
            href="/map"
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Campsite Map
          </Link>
          <Link
            href="/admin"
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Admin
          </Link>
          <Link href="/map">
            <Button>Book a Site</Button>
          </Link>
        </nav>

        <button
          type="button"
          className="md:hidden"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? (
            <X className="h-6 w-6 text-foreground" />
          ) : (
            <Menu className="h-6 w-6 text-foreground" />
          )}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-border bg-background px-4 pb-4 pt-2 md:hidden">
          <nav className="flex flex-col gap-3">
            <Link
              href="/map"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              onClick={() => setMobileOpen(false)}
            >
              Campsite Map
            </Link>
            <Link
              href="/admin"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              onClick={() => setMobileOpen(false)}
            >
              Admin
            </Link>
            <Link href="/map" onClick={() => setMobileOpen(false)}>
              <Button className="w-full">Book a Site</Button>
            </Link>
          </nav>
        </div>
      )}
    </header>
  )
}
