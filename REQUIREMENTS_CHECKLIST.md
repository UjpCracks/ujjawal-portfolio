# REQUIREMENTS_CHECKLIST

Updated continuously as phases complete. Items are only checked after verification.

## Design
- [ ] Hero matches Reference 1
- [ ] Actual portrait cutout used (`/images/ujjawal-portrait.png`)
- [ ] Monochromatic palette (`#101010`, `#181818`, `#1C1C1C`)
- [ ] Subtle green accents & blue username links
- [ ] Codolio-inspired dashboard layout without orange branding

## Animation
- [ ] Single portrait smoothly moves from Hero into ProfileCard
- [ ] Horizontal navigation transitions into vertical sidebar
- [ ] No duplicate portrait DOM nodes
- [ ] Reduced-motion support enabled

## Sidebar
- [ ] Compact vertical dock by default
- [ ] Expand/collapse chevron works
- [ ] Labels appear when expanded
- [ ] Tooltips appear in collapsed mode
- [ ] All 6 sections wired (Portfolio, Certifications, Credly, Projects, Contact, Help)
- [ ] Keyboard navigation & mobile drawer alternative

## Coding Statistics
- [x] LeetCode independent stats
- [x] GeeksforGeeks independent stats
- [x] HackerRank independent stats
- [x] CodeChef independent stats
- [x] Codeforces independent stats
- [x] GitHub independent stats
- [x] Combined solved = LeetCode + GFG ONLY (unit tested)

## Streak Engine
- [x] LeetCode & GFG only (unit tested)
- [x] Same-date activity counts once (unit tested)
- [x] Multiple solves count as one active day (unit tested)
- [x] Missed completed day resets current streak (unit tested)
- [x] Next qualifying day starts at 1 (unit tested)
- [x] Maximum historical streak preserved (unit tested)
- [x] Current-day handling verified (IST) (unit tested)

## Hidden Streak History
- [x] Hidden by default
- [x] Triggered by monochromatic outline fire icon + number
- [x] Current streak details shown inside panel
- [x] Previous completed streaks listed with start/end dates & duration
- [x] All-time longest streak shown
- [x] Total qualifying activity (LC + GFG only) shown
- [x] Idempotent recalculation (no duplicates) (unit tested)
- [x] Outside-click & Escape dismissal

## Heatmap
- [x] Grey inactive boxes, green active boxes
- [x] Excluded platforms ignored
- [x] Configurable intensity formula
- [x] Month labels & hover tooltips

## Credentials, Projects, Contact, Help
- [x] Platform badges separate from professional certifications
- [x] No fabricated real claims (clearly labelled `DEMO DATA`)
- [x] Recent certifications preview + full Credly View All view
- [x] Projects, Contact, Help sections implemented

## Security & Quality
- [x] No secrets in frontend
- [x] `.env.example` & `.gitignore` present
- [x] Public read-only (no edit/admin/upload UI)
- [x] URL validation (`https://` / `mailto:` allowlist) (unit tested)
- [x] CSP meta policy & referrer policy configured
- [x] `SECURITY.md` documents limitations
- [x] TypeScript check, Vite build, and Vitest unit tests pass
