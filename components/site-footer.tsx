import { Trees } from "lucide-react"

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-secondary">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 px-4 py-8 md:flex-row md:justify-between">
        <div className="flex items-center gap-2">
          <Trees className="h-5 w-5 text-primary" />
          <span className="font-display text-sm font-semibold text-foreground">
            Tall Pines Campground
          </span>
        </div>
        <p className="text-sm text-muted-foreground">
          {"A demo campground booking system. All data is mock."}
        </p>
      </div>
    </footer>
  )
}
