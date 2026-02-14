import React from "react"
import type { Metadata, Viewport } from "next"
import { Outfit, Source_Sans_3 } from "next/font/google"
import { Toaster } from "sonner"

import "./globals.css"

const _outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" })
const _sourceSans = Source_Sans_3({ subsets: ["latin"], variable: "--font-source-sans" })

export const metadata: Metadata = {
  title: "Tall Pines Campground - Book Your Stay",
  description:
    "Find and book the perfect campsite at Tall Pines Campground. Rustic sites, 30-amp and 50-amp hookups, transparent pricing, and easy online booking.",
}

export const viewport: Viewport = {
  themeColor: "#2d6a4f",
  width: "device-width",
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  )
}
