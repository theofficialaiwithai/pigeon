# Lead magnet nest

Scope: a try-it-yourself Pigeon experience that works with no login. Everything for it lives in this folder until it is ready to wire into the main app.

## Goal
A visitor tries Pigeon's core promise (emails in their own voice) in under a minute, then is invited to sign up.

## Ground rules
- No Clerk auth on any lead-magnet page or route. Keep it out of the `(dashboard)` group and out of the protected matchers in `../middleware.ts`.
- Anonymous means abusable: any route that calls Anthropic needs rate limiting and input size caps before it ships.
- Never put the API key in client code; server routes only, read from env.
- Do not store visitor text or emails without an explicit opt-in. Email capture, if added, is a separate, clearly labelled step.
- Reuse the existing Pigeon palette (ink #1A1612, cream #FAF7F2, sienna #C85C2A, sage #5A7A5F, rule #E2D9CD).
- Do not touch `.env.local` (it points at the production DB).

## Status
Built: combined voice-rewrite + launch-teaser at /try, open with rate limits, no email capture yet. See README.md.
