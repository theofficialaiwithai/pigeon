# Pigeon lead magnet: "Hear your launch email in your own voice"

A no-login try-it-yourself page at `/try`. A visitor pastes 1-3 past emails and
describes their next program in two fields. Pigeon returns:

1. a **voice snapshot** (3 traits, each backed by a verified quote from their own emails),
2. a **launch teaser email written in their voice**,
3. a **generic-AI version** of the same email, as the contrast,
4. a CTA to sign up for the full 9-email sequence.

## Decisions made

- Voice rewrite and launch teaser are one combined flow.
- Fully open (no login), protected by rate limits and input caps.
- Nothing the visitor pastes is stored or logged. Email capture is deliberately deferred (the "how" is still to decide).

## Where things live

| Piece | Path |
|---|---|
| Page | `app/try/page.tsx` |
| API route (re-export) | `app/api/try/route.ts` |
| Handler (origin check, honeypot, limits, errors) | `lead-magnet/api/handler.ts` |
| Generation (one forced-tool Claude call, quote verification) | `lead-magnet/lib/generate-teaser.ts` |
| Caps and validation | `lead-magnet/lib/limits.ts` |
| Rate limiter | `lead-magnet/lib/rate-limit.ts` |
| UI | `lead-magnet/components/TryClient.tsx` |

Changes outside this folder: `middleware.ts` (exempts `/api/try` from Clerk) and
`tailwind.config.ts` (scans `lead-magnet/`).

## Guard rails

- 3 runs/hour and 6/day per IP, 400/day globally. **In-memory per serverless instance**, so a speed bump, not a hard cap. Move to a shared store (Upstash/Vercel KV) before real traffic.
- Same-origin check, honeypot field, 20 KB body cap, 1-3 emails, 25+ words each, 2,500 chars each.
- Visitor text is HTML-escaped (`&`, `<`, `>`) before going into the tagged prompt, so it can't close the delimiters; quotes are un-escaped before the evidence check.
- Errors return a friendly message only, never stack traces. A try is refunded per-IP only if the model call itself failed (never on bad output), and the global counter is never decremented.
- **Off by default.** The endpoint returns 503 unless `TRY_ENABLED=1` is set in the environment (for local testing, add it to your shell or the launch config). Turn it on in production only after the shared rate-limit store and a spend-capped key are in place.

## Still to do

- **Before public traffic:** shared atomic rate-limit store that fails closed, plus a separate Anthropic key/workspace with a hard spend limit for this endpoint.
- Shared-store rate limiting (see above).
- Email capture step (separate, clearly labelled opt-in).
- Analytics on page view, submit, and sign-up click-through.
- Link `/try` from the landing page nav and hero.
- Generation takes about 20 seconds; consider streaming or a better wait state.
