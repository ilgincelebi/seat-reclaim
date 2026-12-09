# Product note — Reclaim Unused AI Seats (dry-run-3)

## The problem

Maya, Head of IT at a 1,200-person company, pays for 1,400 AI licenses
(Claude, OpenAI, Copilot). Renewal is in three months, the CFO wants cuts, and vendor
dashboards show logins — not real use. She needs a short list of seats worth taking
back, and a quick way to act on it, in about 15 minutes a week.

## What "unused" means

Based on number of activities in the last 21 days:
- 0 activities = unused
- 1–3 activities = barely used
- 4+ activities = active

New joiners and people on leave still show their usage bracket, but carry a separate
"new joiner" / "on leave" tag and are excluded from all counts and calculations
(they don't count as unused, barely used, or active, and their cost is not counted
in money at stake).

## What we built

(Updated per slice.)

## What we left out

Per the brief: real vendor integrations, sign-in, sending real emails, billing,
admin screens, brand identity. Anything else we defer is logged under Scoped-out below.

## How we'd know it helped

(To be decided in Frame.)

## What we'd do next

(Filled in at wrap up.)

---

## Decision log

| # | Date | Decision | Why | Status |
|---|------|----------|-----|--------|
| 1 | 2026-12-09 | Fresh start on new branch dry-run-3, new dry-run-3/ folder, GitHub branch of the same name. Only .gitignore, .env.local, AGENTS.md and the Next.js scaffolding (package.json, tsconfig, next.config, eslint, public/) carried over. No product code or product decisions reused from main / dry-run-1 / dry-run-2. | User instruction: this run's product decisions start from scratch. dry-run-2 pending work saved in git stash, recoverable. | Decided |
| 2 | 2026-12-09 | Build in 3 slices: (1) data + unused rule, (2) main screen seat list, (3) action saved for real. Mirrors the brief's own build advice: seed data and the rule first, then the list, then the action. | Thin slices, run after each one, approval gate between slices. | Decided |
| 3 | 2026-12-09 | "Unused" rule: activities in last 21 days — 0 = unused, 1–3 = barely used, 4+ = active. New joiners and on-leave seats show their bracket but get their own tag and are excluded from all counts and calculations. | User decision (Maya's definition). Fair to edge cases the brief calls out: a new joiner or someone on leave isn't a reclaim candidate. | Decided |
