# Coy Discover — Standalone Swipe Discovery App

A standalone discovery experience built with Next.js 15, TypeScript, and SQLite. Inspired by Coy's privacy-first matching: you never know who liked you unless it's a mutual match.

## Features

- **Home** — Blank placeholder landing page
- **Discover** — Swipe-based profile discovery (one card at a time)
- **Matches** — View of mutual matches only
- **Server-side matching** — Match decisions happen on the server; incoming likes are never exposed to the browser
- **Mobile gestures** — Drag left/right to pass/like; desktop buttons as fallback
- **Animations** — Swipe-out animations, match modal, hover states
- **Persistence** — Swipes and matches survive page reloads via SQLite
- **30+ seeded profiles** — Complete mock data with names, ages, photos, bios, cities, interests
- **Private incoming likes** — Some profiles pre-liked the demo user (never revealed in feed)

## API Contract

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/feed` | GET | Returns unswiped profiles (no incoming-like data) |
| `/api/swipe` | POST | Record like/pass; returns whether a match was created |
| `/api/matches` | GET | Returns mutual matches only |

## Privacy Guarantee

The `/feed` response never includes any `likedMe` or incoming-like indicator. The client cannot determine who has liked the demo user. Match detection is computed server-side in `/api/swipe` by checking the private `incoming_likes` table.

## Getting Started

```bash
npm install
npm run db:seed   # Initialize and seed the SQLite database
npm run dev       # Start the dev server (http://localhost:3000)
```

Open `http://localhost:3000` to view the app.

## Project Structure

```
coy-discover/
├── app/
│   ├── page.tsx                  # Blank Home
│   ├── discover/page.tsx         # Swipe UI
│   ├── matches/page.tsx          # Mutual matches
│   └── api/
│       ├── feed/route.ts         # GET /feed
│       ├── swipe/route.ts        # POST /swipe
│       └── matches/route.ts      # GET /matches
├── components/                   # Cards, gestures, navigation, match modal
├── lib/
│   └── db.ts                     # SQLite storage + seed data
├── scripts/
│   ├── seed.ts                   # Database seed script
│   └── generate-images.js        # Placeholder avatar generator
├── public/images/                # 30 placeholder profile photos
├── data/                         # SQLite database (gitignored)
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── README.md
```

## Acceptance Checklist

- [x] Blank Home page
- [x] Discover tab with one-card-at-a-time browsing
- [x] Mobile drag gestures + desktop like/pass buttons
- [x] Swipe feedback and animations
- [x] Swiped profiles never reappear
- [x] Empty-feed state when no profiles remain
- [x] Server-side mutual matching
- [x] "It's a match!" screen on mutual like
- [x] Matches view with only mutual matches
- [x] Incoming likes kept secret until mutual match
- [x] GET /feed, POST /swipe, GET /matches API routes
- [x] Persistence across page reloads (SQLite)
- [x] 30+ seeded mock profiles
- [x] Private incoming likes for demo