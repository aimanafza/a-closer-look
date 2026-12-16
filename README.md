# A Closer Look

A mobile-first art history learning app built on public-domain works from The Met Open Access collection.
Unofficial concept, not affiliated with The Metropolitan Museum of Art. Images from The Met Open Access (CC0).

`design.md` is the design source of truth. Read it before building any screen.

## Setup

1. Copy `.env.example` to `.env.local` and fill in the values.
2. Create a Supabase project, then run the migrations: `npm run db:migrate`
   (`DATABASE_URL` must point at the project's Postgres).
3. Make yourself a host: insert a row in `profiles` with your auth user id and role `reviewer`.
4. `npm run dev`

## Ask the painting: demo limits

Set in `src/lib/ask-quota.ts` (`ASK_LIMITS`), enforced in Postgres by `consume_ask_quota()`:

- 3 questions per painting per visitor (signed anonymous cookie)
- 15 questions per painting per day per network (salted IP hash, never the raw IP)
- 300 answers per day for the whole site

A question only counts when an answer is delivered: errors and "sources don't cover this" are refunded.
