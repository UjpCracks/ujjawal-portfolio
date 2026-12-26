# PROJECT_SPEC — Ujjawal Patel Portfolio & Coding Analytics Dashboard

Source of truth for product requirements, design system, and business logic.

## 1. Identity & Visual System
- **Owner:** Ujjawal Patel
- **Palette:** Primary `#101010`, Secondary `#181818`, Card `#1C1C1C`, Primary Text `#FFFFFF`, Muted Grey `#9CA3AF` / `#737373`, Accent Green `#22C55E`, Username Links `#3B82F6`, Borders `rgba(255,255,255,0.08)`.
- **Rules:** Monochromatic, minimal, premium, technical. No orange branding, no excessive gradients, no colourful cards, no heavy glassmorphism.
- **Asset:** Actual monochromatic cutout portrait at `/images/ujjawal-portrait.png`.

## 2. Core Sections
1. **Hero (Ref 1):** Badge (`Developer • Competitive Programmer`), Heading (`Building intelligent solutions with code, data and ideas.` with `intelligent` in green), Interests (`AI/ML • Full Stack • Data Science`), compact coding stats preview, contribution calendar preview, translucent `UJJAWAL` watermark behind portrait, large `UJJAWAL` typography with green underline, GitHub/LinkedIn/X links, top horizontal nav (`Home`, `About`, `Projects`, `Coding Platforms`, `Contact`).
2. **Signature Scroll Transformation:** Single persistent portrait element smoothly interpolates from Hero right slot into the circular Dashboard `ProfileCard` slot. Horizontal navigation transitions smoothly into the collapsible vertical left dock without hiding/duplicating abruptly. Full `prefers-reduced-motion` support.
3. **Collapsible Left Sidebar (Ref 4):** Compact vertical icon dock by default with hover tooltips, chevron expand/collapse toggle, keyboard navigation, and mobile drawer alternative. Sections: Portfolio, Certifications, Credly, Projects, Contact, Help.
4. **Dashboard Header Fire Streak Icon:** Minimal monochromatic outline fire icon + current streak number ONLY on the main dashboard. No orange/red fills, no inline streak history cards.
5. **Hidden Streak History Panel:** Triggered by clicking the fire icon/number (and an optional small Activity Details link). Closed by default. Outside-click, `Escape`, and keyboard accessible. Displays current streak details, previous completed streaks, all-time longest streak, and total qualifying activity (LC + GFG only).
6. **Profile Card & Platforms (Ref 2 & 3):** Profile card with photo, name, blue `@username`, green verified tick (only when validated), social links, location, education, about, independent rows/cards for LeetCode, GeeksforGeeks, HackerRank, CodeChef, Codeforces, and GitHub.
7. **Contribution Heatmap:** Square grid, grey inactive, configurable green intensity levels, month labels, hover tooltips, responsive layout. Only LeetCode & GFG turn boxes green.
8. **Achievements, Certifications & Credly:** Platform badges kept strictly separate from professional Credly credentials. Dashboard preview shows recent certifications; full Credly section supports View All.
9. **Projects, Contact & Help:** Structured cards clearly marked `DEMO DATA` until real data is provided. Help section explains navigation, calculations, eligibility rules, and Credly credentials.

## 3. Non-Negotiable Business Logic
- **Combined Questions Solved:** `LeetCode solved + GeeksforGeeks solved` ONLY.
- **Eligible Streak Platforms:** `leetcode`, `geeksforgeeks` ONLY. Excluded: `hackerrank`, `codechef`, `codeforces`, `github`, others.
- **Timezone:** `Asia/Kolkata` (IST).
- **Daily Rollup:** Multiple solves or both platforms on one date count as **1 active day**.
- **No Grace Days / No Recovery:** Missed completed calendar day breaks the streak. Next qualifying day starts at `1`.
- **Current-Day Handling:** Retain yesterday's streak while today is unfinished; reset to `0` if yesterday was missed and today has no activity yet; start at `1` on today's first qualifying solve after a miss.
- **Historical Persistence:** `StreakPeriod` records use deterministic IDs (`streak_${start_date}`), `CURRENT` | `COMPLETED` status, and idempotent recalculation so repeated runs never duplicate records. All-time longest streak is preserved permanently unless historical data is intentionally corrected.

## 4. Phase Status
- **Current:** UI-first implementation with clearly labelled `DEMO DATA` + pure tested streak engine + modular adapter interfaces.
- **Deferred (Phase 14):** Live platform API integrations, PostgreSQL persistence, deployment.
