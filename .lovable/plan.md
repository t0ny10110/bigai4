# QuickGig: Earning screen + picker-app restyle

## What you'll get

A new **Earning** screen in QuickGig, built like the screen you sent: Daily / Weekly / Monthly tabs, a **Bonus Meter** card that fills as you complete gigs, three **Shift performance** tiles, and a **Payout** total at the bottom. The whole app then gets the look from your reference: cream-yellow background, ink black, meter green, red for warnings, heavy Archivo Black headings over Hind body text.

## Step 1 — Fix sign-in first (this is a blocker)

The app cannot read or write anything right now. Signing up fails with "new row violates row-level security policy for table profiles", and profile reads come back 401. There are zero real accounts in the database.

This happened because the login flow fakes the code check and remembers you in local storage only — the database sees an anonymous visitor, and every permission rule we tightened last time says "only the signed-in user".

So before the Earning screen can show real numbers, sign-in has to become real:

1. Turn on email code sign-in (a code is emailed to you; no SMS provider or extra cost needed).
2. Your phone number stays on your profile as a contact detail, so the app still feels phone-first.
3. Your profile row gets the same id as your account, which makes every existing permission rule work as already written — no policy rewrite needed.

If you would rather keep phone-number login, that needs a text-message provider and its own account credentials. Say so and I'll plan that instead.

## Step 2 — Decide what "gigs done" means

Right now a gig is only ever Open or Filled, and an acceptance has no finish marker, so nothing in the database records that you actually worked a gig. I'll add a completion stamp:

- A **Mark done** button on gigs you've accepted, in My Gigs.
- The Bonus Meter counts only gigs you've marked done.

Proposed tiers (your reference had five locked steps, so five here):

```text
 5 gigs  -> ₹100      [unlocked]
10 gigs  -> ₹250      [next]
20 gigs  -> ₹500
40 gigs  -> ₹1,000
80 gigs  -> ₹2,000
```

Tell me if you want different thresholds or amounts — they'll live in the database so you can change them without a rebuild.

## Step 3 — Build the Earning screen

A new tab in the bottom nav, plus an `/earning` route.

- **Tabs:** Daily / Weekly / Monthly, filtering on when gigs were completed.
- **Bonus Meter card:** "40/600 items picked" becomes "3/5 gigs" with a green progress bar, then the five tier steps with ₹ amounts and a lock on the ones you haven't reached.
- **Shift performance tiles:** Gigs done, ₹ earned, Days worked — all three computed from real data.
- **Payout:** base pay from completed gigs, plus bonus unlocked, shown as a total. No payments are actually sent — this is a running ledger, clearly labelled.
- The red "Complaints" tile from your reference is dropped: QuickGig has no ratings or complaints system, and inventing one would be a fake number.

## Step 4 — Restyle the whole app

Applied across login, home, post, my gigs, profile and the location picker, keeping the behaviour you already liked:

- Background cream `#FFF4BD`, ink `#111111`, meter green `#1E9E47`, warning red `#E83D56`.
- Archivo Black for headings and big numbers, Hind for body.
- Chunkier cards, thicker borders, bigger flat buttons — the work-tool feel of your reference rather than the current soft teal look.
- The location picker keeps its GPS, area search and radius slider, just re-skinned.

## Technical details

**Verified current state**

- `profiles(id, phone, name, role user_role[worker,poster,both], photo_url, created_at)`, `gigs(id, poster_id, title, description, category, pay, workers_needed, slots_left, location_name, latitude, longitude, start_time, status gig_status[open,filled], created_at)`, `acceptances(id, gig_id, worker_id, created_at)`.
- `gig_status` has only `open` and `filled`. `acceptances` has no completion column.
- All policies are `to authenticated` and keyed on `auth.uid()`; no anonymous policies exist, so unauthenticated reads return nothing and writes are refused. Confirmed live: profile insert returns "new row violates row-level security policy", profile read returns 401, and `auth.users` is empty.
- Fonts today are Space Grotesk / Inter with a teal primary in `src/index.css` and `tailwind.config.ts`.

**Changes**

1. Enable email OTP sign-in, add a callback route, and rewrite `src/pages/Login.tsx` to use the real auth session. `src/lib/session.ts` keeps the location and radius helpers but stops being the source of "who am I".
2. Migration: add `completed_at timestamptz` to `acceptances`; create `public.bonus_tiers(id, gigs_needed, bonus_amount)` with `SELECT` for `authenticated` and RLS enabled so nobody can edit the tiers from the app — grants issued in the same migration.
3. New `src/pages/Earning.tsx` plus a `BonusMeter` component. "Mark done" writes `completed_at`, which needs a new UPDATE policy on `acceptances` — that table currently has insert and read policies only.
4. Rewrite the `:root` token block in `src/index.css` to the cream/ink/green/red palette, swap the Google Fonts import to Archivo Black + Hind, and update `fontFamily` in `tailwind.config.ts`.

**Open call:** email code sign-in versus phone text-message sign-in. Email needs nothing from you; phone needs a messaging provider account.
