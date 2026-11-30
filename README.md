# Coy Discover — Standalone Swipe Discovery App

A standalone discovery experience built with Next.js 15, TypeScript, and SQLite. Inspired by Coy's privacy-first matching: you never know who liked you unless it's a mutual match.

## Features

- **Single-page app** — Home and Discover combined into one page with internal view routing
- **Coy design language** — Pink accents (`#ff3d81`), dark outlines (`2px solid #15121d`), 20px rounded corners, `3px` pop shadows, Bricolage Grotesque typography, wordmark header with pink dot
- **Discover tab** — One profile card at a time with Like/Pass buttons
- **Matches tab** — View of mutual matches only
- **Server-side matching** — Match decisions happen on the server; incoming likes are never exposed to the browser
- **Animations** — Hover states, active states, match modal
- **Persistence** — Swipes and matches survive page reloads via SQLite
- **30+ seeded profiles** — Complete mock data with names, ages, photos, bios, cities, interests
- **Private incoming likes** — Some profiles pre-liked the demo user (never revealed in feed)

## Pages (all on `/`)

- **Home** — Coy wordmark, tagline ("Find out if your crush likes you back. If they don't, nobody ever knows."), Start Swiping button
- **Discover** — Swipe through profiles, Like or Pass, see "It's a match!" when mutual
- **Matches** — List of mutual matches with photos and names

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
npm run dev       # Start the dev server (http://localhost:3000)
```

The database is seeded automatically on first request. Open `http://localhost:3000` to view the app.

## Project Structure

```
coy-discover/
├── app/
│   ├── page.tsx                  # Single page: Home + Discover + Matches
│   ├── globals.css               # Coy design system CSS
│   ├── layout.tsx                # Root layout
│   └── api/
│       ├── feed/route.ts         # GET /feed
│       ├── swipe/route.ts        # POST /swipe
│       └── matches/route.ts      # GET /matches
├── components/
│   └── match-modal.tsx           # "It's a match!" modal
├── lib/
│   └── db.ts                     # SQLite storage + seed data (30 profiles)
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

- [x] Single page with Home + Discover combined
- [x] Coy visual design language (pink, dark outlines, rounded corners, wordmark)
- [x] One-card-at-a-time browsing
- [x] Like/Pass buttons with hover and active states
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