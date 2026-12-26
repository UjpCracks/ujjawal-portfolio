# SECURITY.md

## Security Posture
This application is a **publicly accessible, strictly read-only** developer portfolio and coding analytics dashboard.

### Implemented Safeguards (UI-First Phase)
1. **Zero Write/Admin Surface:** No edit buttons, no public admin panel, no image uploads, no profile/statistics/streak modification endpoints.
2. **No Hardcoded Secrets:** Zero API keys, tokens, passwords, or session cookies exist anywhere in the codebase.
3. **Environment Hygiene:** `.gitignore` blocks `.env`, `.env.local`, and `.env.*.local`. `.env.example` contains placeholders only and separates public `VITE_*` handles from server-only tokens.
4. **Content Security Policy (CSP):** Restrictive `default-src 'self'` policy configured in `index.html`, plus `strict-origin-when-cross-origin` referrer policy.
5. **Safe External Links & Input Handling:** All external URLs pass through `isSafeUrl()` (`https:` / `http:` / `mailto:` allowlist) and open with `rel="noopener noreferrer"`. Zero usage of `dangerouslySetInnerHTML`.
6. **Data Isolation:** Mock data (`DEMO DATA`) is clearly labelled and isolated in `src/data/mock/`. Domain calculations (`src/core/`) are pure functions with strict runtime filtering.

### Planned Server-Side Safeguards (Phase 14)
- Server-side platform adapters with strict schema validation (Zod/Pydantic).
- PostgreSQL with parameterized queries, least-privilege read-only DB user for public API, and separate restricted ingestion role.
- Strict CORS allowlist, per-IP rate limiting, HTTPS enforcement, HTTP security headers (`Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`), and sanitized error responses (no stack traces).

### Honest Limitations & Risks
- No application can be guaranteed completely unhackable.
- Client-side code and `DEMO DATA` are always inspectable by visitors; security boundaries must be enforced at the backend and database layers once Phase 14 begins.
- A `<meta http-equiv="Content-Security-Policy">` tag cannot enforce `frame-ancestors`; HTTP response headers MUST be configured at the hosting/CDN layer in production.
- Official public APIs are not available for every coding platform; future ingestion must only use authorized, compliant sources (never unauthorized scraping or session cookies).
