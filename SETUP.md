# Setup Guide - Campground Booking MVP

This guide will help you set up and run the campground booking application with admin capabilities in WSL (Windows Subsystem for Linux).

## Prerequisites

- Node.js 20+ installed
- pnpm installed (`npm install -g pnpm`)
- Git

## Initial Setup

### 1. Clone and Install Dependencies

```bash
cd /home/livon/v0-campground-booking-mvp
pnpm install
```

### 2. Configure Environment Variables

Copy the example environment file:

```bash
cp .env.example .env
```

The `.env` file contains:
```bash
# Database
DATABASE_URL="file:./dev.db"

# Admin Access (DEV ONLY - DO NOT USE IN PRODUCTION)
ADMIN_PASSWORD="admin123"
```

You can change the `ADMIN_PASSWORD` to any value you prefer.

### 3. Set Up the Database

Generate Prisma Client:
```bash
pnpm db:generate
```

Push the schema to create the SQLite database:
```bash
pnpm db:push
```

Seed the database with campsites and sample reservations:
```bash
pnpm db:seed
```

You should see output like:
```
🌱 Seeding database...
✅ Created 36 campsites
✅ Created 5 sample reservations
🎉 Seeding complete!
```

## Running the Application

### Start the Development Server

```bash
pnpm dev
```

The application will start at: **http://localhost:3000**

## Accessing the Application

### Public-Facing Site
- **Homepage**: http://localhost:3000
- **Campsite Map**: http://localhost:3000/map
- **Site Details**: http://localhost:3000/site/{siteId}
- **Checkout**: http://localhost:3000/checkout

### Admin Dashboard
1. Navigate to: **http://localhost:3000/admin**
2. You'll be redirected to the login page
3. Enter the admin password (default: `admin123`)
4. After login, you'll see the admin dashboard with two tabs:
   - **Reservations**: View, filter, and manage all reservations
   - **Campsites**: Toggle campsite availability on/off

## Database Management

### View Database Contents

Open Prisma Studio to browse and edit data:
```bash
pnpm db:studio
```

This opens a web UI at http://localhost:5555

### Reset Database

If you need to reset everything:
```bash
rm prisma/dev.db prisma/dev.db-journal
pnpm db:push
pnpm db:seed
```

### Create New Database Migration

If you modify `prisma/schema.prisma`:
```bash
pnpm db:push
```

## Project Structure

```
.
├── app/
│   ├── admin/                  # Admin dashboard pages
│   │   ├── login/              # Admin login
│   │   └── page.tsx            # Admin dashboard
│   ├── checkout/               # Checkout page
│   ├── confirmation/           # Booking confirmation
│   ├── map/                    # Interactive campsite map
│   ├── site/[id]/              # Site details
│   └── page.tsx                # Homepage
├── components/
│   ├── admin-dashboard.tsx     # Main admin UI
│   ├── admin-login.tsx         # Admin login form
│   ├── campground-map.tsx      # Interactive map component
│   ├── checkout-form.tsx       # Booking form
│   └── ui/                     # shadcn/ui components
├── lib/
│   ├── actions/                # Server actions
│   │   ├── admin.ts            # Admin auth actions
│   │   ├── campsites.ts        # Campsite CRUD
│   │   └── reservations.ts     # Reservation CRUD
│   ├── prisma.ts               # Prisma client singleton
│   ├── pricing.ts              # Pricing calculation logic
│   ├── types.ts                # TypeScript types
│   └── payments/               # Mock payment processing
├── prisma/
│   ├── schema.prisma           # Database schema
│   ├── seed.ts                 # Seed data script
│   └── dev.db                  # SQLite database (gitignored)
├── .env                        # Environment variables (gitignored)
└── .env.example                # Environment template
```

## Available Scripts

```bash
# Development
pnpm dev              # Start dev server (http://localhost:3000)
pnpm build            # Build for production
pnpm start            # Start production server
pnpm lint             # Run ESLint

# Database
pnpm db:generate      # Generate Prisma Client
pnpm db:push          # Push schema to database
pnpm db:seed          # Seed database with sample data
pnpm db:studio        # Open Prisma Studio GUI
```

## Testing the Application

### 1. Browse Campsites
- Go to http://localhost:3000/map
- Select check-in/check-out dates using the calendar
- Filter by site type, parking, water, or sewer hookups
- Click a site to view details

### 2. Make a Reservation
- From site details, click "Book This Site"
- Fill in guest information
- Use test Mastercard: `5100 0000 0000 0000`
- Complete the booking

### 3. Admin Functions
- Login at http://localhost:3000/admin
- View all reservations (filter by name, email, site, or status)
- Click "View Details" to see full reservation information
- Cancel a reservation using the "Cancel" button
- Switch to "Campsites" tab to toggle site availability

## Key Features

### Pricing System
- **Base rates**: Rustic ($30), 30-amp ($55), 50-amp ($80)
- **Weekends** (Fri/Sat): 1.25x multiplier
- **Holiday weekends**: 1.5x multiplier + 3-night minimum
- **Weekly discount**: 10% off for 7+ nights
- **Pull-through 50-amp bonus**: +$10/night

### Admin Security (DEV ONLY)
⚠️ **IMPORTANT**: The current admin authentication is a simple cookie-based password check suitable ONLY for local development. It provides:
- Cookie-based session (24-hour expiration)
- Password validation against `ADMIN_PASSWORD` env var
- No user management or role system
- **NOT suitable for production deployment**

For production, you would need:
- Proper authentication (NextAuth.js, Clerk, Auth0, etc.)
- User management with roles
- Session management with secure tokens
- Rate limiting and security hardening

## Troubleshooting

### Database Issues

If you see Prisma errors:
```bash
# Regenerate the Prisma client
pnpm db:generate

# If that doesn't work, reset the database
rm -rf node_modules/.prisma
rm prisma/dev.db
pnpm install
pnpm db:push
pnpm db:seed
```

### Port Already in Use

If port 3000 is taken:
```bash
# Kill the process
lsof -ti:3000 | xargs kill -9

# Or specify a different port
PORT=3001 pnpm dev
```

### Cannot Access Admin

Make sure you're using the correct password from your `.env` file. The default is `admin123`.

## Next Steps

To make this production-ready, you would need to:

1. **Replace SQLite with PostgreSQL** (or another production database)
2. **Implement real authentication** (NextAuth.js, Clerk, etc.)
3. **Add real payment processing** (Stripe, Square, etc.)
4. **Add email notifications** (SendGrid, Resend, etc.)
5. **Add reservation editing** (change dates, guest info)
6. **Add campsite management** (add/edit/delete sites)
7. **Add reporting** (revenue, occupancy rates, etc.)
8. **Add file uploads** (campsite photos)
9. **Add user accounts** (guest portal to view their reservations)
10. **Deploy to production** (Vercel, Railway, fly.io, etc.)

## Support

For issues or questions, check:
- `CLAUDE.md` for code architecture guidance
- Prisma documentation: https://www.prisma.io/docs
- Next.js documentation: https://nextjs.org/docs
