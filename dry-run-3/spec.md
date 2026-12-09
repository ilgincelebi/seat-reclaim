# Spec — Reclaim Unused AI Seats (dry-run-3)

Source brief: "CS2 for Product Managers 2.html" (Diligent PM/SPM building assignment).

## The brief in one line

Maya (Head of IT, 1,200-person company, not technical, ~15 min/week for this):
"I'm paying for 1,400 AI licenses and I'd bet a third of them haven't been touched in a month.
Just tell me whose, and what to do about it."

## Fixed requirements (from the brief, not negotiable)

1. It shows Maya her seats, and which ones look unused. Seed data is fine.
2. She can do something about an idle seat, and what she did is saved.
3. A small backend of our own, with at least one rule we wrote (how "unused" is decided).
4. A live link, or a short screen recording of it working.

## Out of scope (per the brief)

Real vendor integrations, sign-in, actually sending emails, billing, admin screens,
brand identity. If Maya "nudges" someone, we just record that she did.

## Quality bar (the brief's two checklists)

Consumer-grade: clear in 10 seconds; one focal point; empty and error moments designed;
works on a phone.

Production-ready: actions survive refresh/restart; inputs checked, no secrets in repo;
errors handled gracefully (no stack traces); at least one test on the "unused" rule.

## Open product decisions (to be made in Frame, logged in product_note.md)

- What counts as "unused" (14 days? 30 days? barely used?)
- What Maya can do with an idle seat (reclaim / nudge / ask manager / wait)
- Edge cases: new joiners, people on leave, rare-but-important users
- What she sees first, and how much money is at stake
- How we know it helped (success metric)

## Working session rules

From the brief:
- Seed data, not real customer data (~50 seats across Claude / OpenAI / Copilot, realistic and a bit messy).
- Whatever Maya does must really be saved — no faking the action.
- Keep prompts; they are part of the hand-in.
- Check it on a phone (or device emulation) before calling it done.
- No time on logos, animations or pixel polish.
- Make assumptions, write them down, don't wait for clarification.

Our session rules:
- Never commit without the user's explicit approval. Present the change, state what to check, wait for "approved".
- One commit per completed slice, named after the slice (e.g. "slice 1: data + unused rule — ...").
- Decision log lives INSIDE product_note.md — no separate decision files.
- Ask decision questions one at a time, free text, no time pressure.
- No secrets in chat or in the repo; env vars stay in .env.local.
- Mobile-first responsive. Currency GBP.
- If a suggestion won't fit the time budget, say "defer it" and record it under scoped-out.
- Work happens in dry-run-3/ for docs; runnable app code lives at repo root (Next.js builds from root).
- End every reply with "I did:" and "You do:" lists.

## Build plan — 3 slices

Each slice follows: context / task / constraints / done check.
We stop after each slice for approval before starting the next.

### Slice 1 — Data and the "unused" rule

Context: Maya's question is "which seats look unused?" Before any UI, we need seats
in a database and one written rule that decides unused. This is the brief's required
"small backend with at least one rule you wrote".

Task:
- Set up the seats table: id, person, team, vendor (Claude / OpenAI / Copilot), plan,
  assigned_on, last_active, cost_per_month.
- Seed ~50 realistic, slightly messy seats (new joiners, people on leave, one team that
  uses everything, a few idle seats on pricier plans).
- Write the "unused" rule as a backend function. Decided in Frame: activities in the
  last 21 days — 0 = unused, 1–3 = barely used, 4+ = active. New joiners and on-leave
  seats show their bracket but carry their own tag and are excluded from all counts
  and calculations. Seed data needs an activity count per seat plus join date and
  leave status to support this.
- One automated test on the rule (brief's production-ready bar).
- One API endpoint that returns seats with each seat's unused status.

Constraints:
- No UI work in this slice beyond what is needed to prove the endpoint returns data.
- Rule must be a single readable function, not scattered logic.
- GBP for cost values.

Done check: endpoint returns ~50 seats; each seat has an unused flag from the rule;
the rule test passes; data survives a server restart.

### Slice 2 — Main screen: the seat list

Context: Maya has 15 minutes a week. The main screen is the product. Brief's bar:
clear in 10 seconds, one focal point, works on a phone.

Task:
- One main screen listing seats, clearly marking which look unused.
- The one thing she sees first (decided in Frame — e.g. money at stake) is at the top.
- Plain words, no jargon.
- Empty state designed (what she sees when nothing is idle).

Constraints:
- Mobile-first responsive, thumb-friendly.
- No visual polish beyond clarity; no animations or branding.
- Reads only from the slice 1 endpoint.

Done check: on a phone-width browser, Maya sees the most important thing first and can
tell which seats look unused within 10 seconds; empty state renders when no seat is idle.

### Slice 3 — The action, saved for real

Context: "Tell me whose, and what to do about it." The brief: she can do something
about an idle seat, and what she did is saved (survives refresh). Actions available
decided in Frame (e.g. reclaim / nudge / keep with a note).

Task:
- Actions table: seat_id, action, note, taken_at.
- On an idle seat, Maya can take the chosen action(s), with an optional note.
- The action is saved to the database and reflected on the main screen.
- Error handled gracefully if the save fails.

Constraints:
- Only the actions chosen in Frame — no extra action types "just in case".
- Inputs checked; failures show a plain-language message, never a stack trace.
- Nudge = record that she nudged; no real email.

Done check: take an action, refresh the page — the seat shows the action taken;
a failed save shows a friendly error and loses nothing.

## After the 3 slices (ship + wrap up, from the brief)

- Mobile pass, copy pass, empty/error moments final check.
- No secrets in repo check; rule test green.
- Deploy (Vercel) or local run + screen recording.
- Finish product_note.md (half page: what unused means and why, what was built and
  left out, how we'd know it helped, what's next), README, prompt log.
