# Ujjawal Patel — Developer Portfolio & Coding Analytics Documentation

A fast, secure, read-only personal developer portfolio and live coding analytics dashboard built with **React 19**, **TypeScript**, **Vite 6**, **Tailwind CSS v4**, and **Framer Motion**.

---

## 1. Quick Start

```bash
# Install dependencies
npm install

# Run development server (with live /api/live-sync middleware)
npm run dev

# Manually refresh the static snapshot on disk
npm run sync

# Run TypeScript checks
npm run typecheck

# Run unit tests (Vitest)
npm test

# Build for production (outputs to dist/)
npm run build
```

---

## 2. Core Features & Business Rules

- **Strict Combined Solved Formula:**
  $$\text{Combined Solved} = \text{LeetCode Solved} + \text{GeeksforGeeks Solved}$$
  HackerRank, CodeChef, and GitHub stats are displayed independently and never mixed into the combined solved total.
- **Strict Streak & Heatmap Rules:**
  - Only **LeetCode** and **GeeksforGeeks** count toward current streak, longest streak, streak history, and green heatmap squares.
  - Evaluated strictly in **IST (`Asia/Kolkata`)** with zero grace days.
  - Multiple solves on the same calendar date count as **1 active day**.
- **Live Data Fetching (6 Platforms):**
  - **GitHub** (`@UjpCracks`) — public repos, stars, followers, languages, recent activity.
  - **LeetCode** (`@UjjuP`) — solved counts (Easy/Med/Hard), catalog totals, badges, dynamic DSA topic tags (`fundamental`, `intermediate`, `advanced`), submission calendar.
  - **GeeksforGeeks** (`@patelujjegx5`) — solved counts (Basic/Easy/Med/Hard), coding score, institute rank, submission timestamps.
  - **CodeChef** (`@ujjawalp`) — rating, stars, contests attended, global rank, problems solved.
  - **HackerRank** (`@patelujjawal98`) — problems solved, skill badges.
  - **Credly** (`ujjawal-patel.dfc86c92`) — verified certifications and official badge images.
- **Dynamic DSA Topic Analysis:**
  - Topic tags are **not static**. Every sync pulls `tagProblemCounts` from LeetCode, adds any new topic tag with `problemsSolved > 0`, updates counts, and sorts descending.
- **Read-Only Public Portfolio:**
  - No authentication, database, cookies, admin panel, or write endpoints.

---

## 3. Architecture & Folder Structure

```text
ujjawal-portfolio/
├── index.html                  # CSP meta tag, referrer policy, fonts, page metadata
├── vite.config.ts              # Vite config + dev /api/live-sync middleware (GET-only, deduped, persisted)
├── vercel.json                 # Production HTTP security headers (Vercel)
├── public/
│   ├── _headers                # Production HTTP security headers (Netlify / Cloudflare Pages)
│   ├── data/live-snapshot.json # Latest persisted live snapshot (auto-updated in dev)
│   └── images/                 # Portrait, official GFG/Cisco/NASA logos
├── scripts/
│   ├── live-fetcher.mjs        # Parallel fetcher (Promise.allSettled, retry + backoff, HTTPS-only)
│   └── sync-live.mjs           # CLI script (`npm run sync`) to update public/data/live-snapshot.json
└── src/
    ├── main.tsx                # Root mount wrapped in <MotionConfig> and <ErrorBoundary>
    ├── App.tsx                 # State, navigation handoff, live sync, error banner, ErrorBoundaries
    ├── index.css               # Shared CSS design tokens, focus rings, skip-link, .contact-icon-link
    ├── core/
    │   ├── activity/normalize.ts  # IST normalization & strict LC + GFG filter
    │   ├── adapters/liveSync.ts   # Cache-safe static load + deduped live sync with retry/backoff
    │   ├── config/index.ts        # Heatmap colors & configuration constants
    │   ├── stats/combined.ts      # Combined solved calculation
    │   ├── streak/engine.ts       # Pure idempotent streak engine
    │   ├── types/index.ts         # Shared TypeScript interfaces
    │   └── utils/security.ts      # URL scheme allowlist (https:, http:, mailto:, #, /)
    ├── components/
    │   ├── hero/HeroSection.tsx
    │   ├── navigation/NavigationSystem.tsx  # Desktop glass pill + collapsible sidebar + mobile drawer
    │   ├── dashboard/DashboardHeader.tsx
    │   ├── dashboard/FeaturedRow.tsx
    │   ├── dashboard/ExperienceAndAchievementsRow.tsx
    │   ├── profile/ProfileCard.tsx
    │   ├── heatmap/ContributionHeatmap.tsx
    │   ├── stats/SolvedGaugeCard.tsx
    │   ├── stats/AnalyticsCards.tsx
    │   ├── streak-history/StreakHistoryPopover.tsx
    │   ├── credentials/CredentialsSection.tsx
    │   ├── projects/ProjectsSection.tsx
    │   ├── resume/ResumeSection.tsx
    │   ├── contact/ContactAndHelp.tsx
    │   └── ui/
    │       ├── ErrorBoundary.tsx
    │       ├── GmailActionLink.tsx
    │       ├── PlatformLogos.tsx
    │       ├── Primitives.tsx
    │       └── SimpleTooltip.tsx
    └── tests/
        ├── combined-stats.test.ts
        └── streak-engine.test.ts
```

---

## 4. Live Sync & Caching Flow

1. **Instant initial render:** Reads cached snapshot from `localStorage` (`ujjawal_portfolio_live_snapshot_v3`).
2. **Static snapshot check:** Loads `/data/live-snapshot.json` and only replaces cache if the static file's `fetchedAt` timestamp is **newer** (prevents downgrading to stale counts).
3. **Live refresh (`npm run dev`):** Calls `GET /api/live-sync` on page open/reload or when clicking any `↻` refresh button:
   - Fetches all 6 platforms in **parallel** (`Promise.allSettled`).
   - Uses **in-flight request deduplication** on both client and dev middleware.
   - Uses **exponential backoff + jitter** retries (skips non-429 `4xx` errors).
   - Writes the fresh snapshot silently back to `public/data/live-snapshot.json` (ignored by Vite's file watcher to avoid reload loops).
4. **Graceful error handling:** If live sync fails, the app keeps the last saved snapshot and shows a subtle inline banner with a **Retry** button.

---

## 5. Responsive Behavior (Desktop vs. Phone)

- **Desktop (`>= 768px`):**
  - Floating frosted glass navigation bar for `Home`, `About`, `Projects`, `Coding Platforms`, and `Contact`.
  - Collapsible vertical left sidebar (`Portfolio`, `Resume`, `Certifications`, `Credly`, `Projects`, `Achievements`, `Contact`, `Help`) that slides in when reaching `#portfolio` or clicking a nav item.
  - Full Hero section with portrait cutout, segmented solved gauge, Badges card (with refresh button), and month-grouped heatmap.
- **Phone (`< 768px`):**
  - Persistent frosted-glass top navbar with `Ujjawal.` logo, outline streak pill, and hamburger button.
  - Narrow slide-over drawer (`w-56`) with blurred backdrop, `X` close button, and bottom social links (GitHub, LinkedIn, Mail, X).
  - Streamlined hero (text only), Profile Card with mobile refresh button and collapsible `Problem Solving Stats` / `Development Stats`.
  - Side-by-side compact cards for `Badges` & `Contests`, independently expandable `DSA Topic Analysis` & `Question Distribution`, and `Featured Certificate` & `Featured Project`.
  - Mobile-sized embedded PDF resume preview (`420px`) with equal side-by-side Drive/Download buttons.

---

## 6. Security & Reliability Summary

| Control | Implementation |
| --- | --- |
| **Zero XSS sinks** | No `dangerouslySetInnerHTML`, `innerHTML`, `eval`, or `new Function`. |
| **URL sanitization** | `getSafeHref()` in `src/core/utils/security.ts`; `safeHttps()` enforces `https:` in `scripts/live-fetcher.mjs`. |
| **HTTP Security Headers** | `vercel.json` and `public/_headers` configure CSP (`frame-ancestors 'none'`, `upgrade-insecure-requests`), HSTS, `nosniff`, `Referrer-Policy`, and `Permissions-Policy`. |
| **Fault isolation** | `ErrorBoundary` wraps root `<App />` and every major dashboard section. |
| **Accessibility** | Global `:focus-visible` green outline and **Skip to main content** link. |
| **Dev middleware hardening** | `/api/live-sync` allows `GET` only (`405` otherwise) and deduplicates concurrent requests. |

---

## 7. Deployment Notes

1. **Build:** `npm run build` outputs the static bundle to `dist/`.
2. **Hosting:** Deploy `dist/` to **Vercel** (picks up `vercel.json` automatically), **Netlify**, or **Cloudflare Pages** (picks up `public/_headers` automatically).
3. **Keeping live data fresh in production:**
   - Static hosts do not run Vite's `/api/live-sync` dev middleware.
   - Add a scheduled GitHub Action (e.g., every 6–12 hours) running `npm run sync` and committing updated `public/data/live-snapshot.json`, **or** deploy `fetchAllLivePortfolioData()` as a cached serverless endpoint.
4. **Uptime monitoring:** Point a free monitor (e.g., UptimeRobot or Better Stack) at your live HTTPS URL after deployment.
