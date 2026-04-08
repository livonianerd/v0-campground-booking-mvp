# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A campground booking MVP built with Next.js 16 (App Router) and TypeScript. Features an interactive campsite map, dynamic pricing with holiday/weekend rates, and a mock payment system. All data is stored in-memory for MVP purposes.

## Development Commands

```bash
# Install dependencies
pnpm install

# Database setup (first time)
pnpm db:generate      # Generate Prisma Client
pnpm db:push          # Create database schema
pnpm db:seed          # Seed with campsites and sample data

# Run development server (http://localhost:3000)
pnpm dev

# Database management
pnpm db:studio        # Open Prisma Studio GUI

# Build for production
pnpm build

# Start production server
pnpm start

# Run linter
pnpm lint
```

## Architecture & Data Flow

### Database Layer

Uses **Prisma 5 + SQLite** for local development:
- `prisma/schema.prisma` - Database schema (Campsite and Reservation models)
- `lib/prisma.ts` - Prisma client singleton
- `prisma/dev.db` - SQLite database file (gitignored)
- `prisma/seed.ts` - Seed script with campsites and sample reservations

### Server Actions

All data mutations use Next.js server actions (`"use server"`):
- `lib/actions/reservations.ts` - Reservation CRUD operations
- `lib/actions/campsites.ts` - Campsite operations and availability toggles
- `lib/actions/admin.ts` - Admin authentication (dev-only cookie-based)

**Important**: Client components fetch data via server actions, not direct imports

### Pricing System

Pricing logic in `lib/pricing.ts` implements complex rate calculations:

**Base Rates by Site Type:**
- Rustic: $30/night
- 30-amp: $55/night
- 50-amp: $80/night
- Premium pull-through 50-amp: +$10 bonus

**Dynamic Modifiers:**
- Weekends (Fri/Sat): 1.25x multiplier
- Holiday weekends: 1.5x multiplier + 3-night minimum stay requirement
- Weekly discount: 10% off for 7+ night stays

**Holiday Weekends:** Defined in `lib/data.ts` (Memorial Day, July 4th, Labor Day for 2026-2027)

### Route Structure

```
/                                   # Homepage with site type cards
/map                                # Interactive campground map
/site/[id]?checkIn=...&checkOut=... # Site details with date picker and pricing breakdown
/checkout                           # Checkout form (receives booking data via URL params)
/confirmation/[reservationId]       # Confirmation page after successful booking
/admin                              # Admin dashboard (requires auth)
/admin/login                        # Admin login page (password: admin123)
```

### Admin Dashboard

Protected route with simple cookie-based authentication (dev-only):
- View/filter/search all reservations
- Cancel reservations
- Toggle campsite availability on/off
- Password set via `ADMIN_PASSWORD` env var
- **NOT production-ready** - use NextAuth.js or similar for real deployments

### Component Organization

**Page-level components** in `/components`:
- `site-header.tsx`, `site-footer.tsx` - Navigation/layout
- `campground-map.tsx` - Interactive grid map with site selection
- `site-details.tsx` - Site info display with amenity icons
- `checkout-form.tsx` - React Hook Form + Zod validation for booking

**UI components** in `/components/ui` - shadcn/ui library (Radix UI + Tailwind)

### Type Definitions

All business types in `lib/types.ts`:
- `Campsite` - Site configuration with type, power, water, sewer, parking, map position
- `Reservation` - Booking with guest info, dates, pricing breakdown
- `NightlyPrice` - Per-night rate with modifier (weekday/weekend/holiday)
- `PricingResult` - Complete pricing calculation with subtotal, discounts, minimum stay validation

### Payment System

Mock Mastercard payment processor in `lib/payments/mastercardMock.ts`:
- Validates Mastercard BINs (51-55, 2221-2720)
- Simulates 1.5s network delay
- Supports simulated decline via `simulateDecline` flag
- Returns mock transaction ID on success

## Key Patterns & Conventions

### Date Handling

Uses `date-fns` for all date operations. Dates stored as ISO strings (`YYYY-MM-DD`).

**Critical overlap check logic** in `lib/reservations.ts`:
```typescript
// Overlap if: newCheckIn < existingCheckOut AND newCheckOut > existingCheckIn
isBefore(checkIn, rCheckOut) && !isBefore(checkOut, rCheckIn) && !isEqual(checkOut, rCheckIn) && !isEqual(checkIn, rCheckOut)
```

### Form Validation

React Hook Form + Zod for all forms (see `checkout-form.tsx`). Form components use shadcn/ui's `<Form>` wrapper.

### Styling

- Tailwind CSS with CSS variables for theming
- Path alias: `@/*` maps to project root
- Custom fonts: Outfit (display), Source Sans 3 (body)

## Important Business Rules

1. **Availability checking**: Sites cannot have overlapping reservations (same-day checkout/check-in is allowed)
2. **Holiday minimums**: 3-night minimum for any stay overlapping a holiday weekend
3. **Price transparency**: Every night's rate breakdown shown before booking
4. **Checkout day**: Not included in pricing calculations (checkout is day you leave)

## Configuration Notes

- `next.config.mjs`: TypeScript errors ignored in build, images unoptimized (for static export)
- `tsconfig.json`: Strict mode enabled with `@/*` path alias
- `components.json`: shadcn/ui configured with default style, neutral base color
- `.env`: Contains `DATABASE_URL` and `ADMIN_PASSWORD` (see `.env.example`)
- `prisma/schema.prisma`: Prisma 5 schema for SQLite

## Data Schema

**Campsite Properties:**
- `id`: String (e.g., "P1", "O3", "C2") - Loop prefix + number
- `loop`: One of 4 loops (Pine, Oak, Cedar, Birch)
- `type`: "rustic" | "30amp" | "50amp"
- `parking`: "back-in" | "pull-through"
- `power`, `water`, `sewer`: Hookup specifications
- `mapPosition`: Grid coordinates for map rendering

**38 total sites** arranged in 4 loops across an 8x5 grid.

## Setup Instructions

For detailed setup instructions, see `SETUP.md`.

Quick start:
```bash
pnpm install
pnpm db:generate && pnpm db:push && pnpm db:seed
pnpm dev
```

Then visit:
- Public site: http://localhost:3000
- Admin dashboard: http://localhost:3000/admin (password: admin123)
