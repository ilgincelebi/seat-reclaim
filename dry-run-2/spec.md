# Seat Reclaim Spec

## Working Session Rules
- No keys or secrets in the chat, ever.
- Responsive, mobile-first design throughout.
- Decision log lives inside product_note.md (no separate file).
- No git commits without the user's explicit approval first.
- Plan phase by phase; do not start the next phase before approval.
- Currency is GBP (£).
- If a suggestion won't fit a ~45 minute build slice, defer it and say so.

## Problem Statement
“I’m paying for 1,400 AI licenses and I’d bet a third of them haven’t been touched in a month. Just tell me whose, and what to do about it.”

## Persona
Maya, Head of IT at a 1,200-person company. Senior enough to get the tough questions, not technical enough to read logs, and short on time. Her company bought 1,400 AI licenses across Claude, OpenAI, and Copilot. Renewal is in three months. The CFO has asked her to cut anything that isn’t earning its keep. She has about fifteen minutes a week for this.

## Goal
Help Maya identify unused AI seats and take action on them, saving the company money while ensuring critical usage isn’t disrupted.

## Fixed Requirements
1. Show Maya her seats and which ones look unused (seed data acceptable).
2. Allow Maya to take an action on an idle seat (e.g., reclaim, nudge) and save that action.
3. Include a small backend with at least one custom rule defining “unused”.
4. Provide a live link or a short screen recording of the working product.

## Out of Scope
- Real vendor integrations
- Authentication (Maya is the sole user)
- Actually sending emails or notifications
- Billing systems
- Admin screens beyond the core view
- Brand identity polishing

## Definitions
- **Unused**: A seat that has not had any activity for a configurable period (default 30 days). This rule is implemented in the backend and can be adjusted.
- **Action**: Reclaim, nudge, or keep. Each action is recorded with a timestamp and note.

## User Stories
1. As Maya, I want to see a list of all AI seats with their last active date so I can quickly spot idle ones.
2. As Maya, I want to mark a seat as unused based on my rule (e.g., no activity in 30 days) so I can focus on candidates for reclamation.
3. As Maya, I want to reclaim an idle seat so I can stop paying for it, and have that action saved.
4. As Maya, I want to nudge the user of an idle seat to confirm if they still need it, and record that I did so.
5. As Maya, I want to see a confirmation message after taking an action so I know it was saved.
6. As Maya, I want the interface to be clear within 10 seconds and work on my phone so I can use it during my limited weekly time.

## Non-functional Requirements
- **Mobile First**: Responsive design that works on a smartphone screen.
- **Performance**: Loads quickly; actions feel instant.
- **Reliability**: Actions persist across refreshes (data saved to backend).
- **Error Handling**: Graceful fallback for errors (no stack traces shown to user).
- **Security**: No secrets committed to repository; environment variables used for backend configuration.
- **Testability**: At least one test covering the “unused” rule.

## Acceptance Criteria (Quality Bar)
### Consumer-Grade
- [ ] Clear in 10 seconds: Maya understands what she’s looking at and what to do.
- [ ] One focal point: The most important thing (list of seats with unused highlighted) is the first thing she sees.
- [ ] Empty and error moments: Handled states when no seats are idle or when something goes wrong.
- [ ] Works on a phone: Responsive and thumb-friendly interactions.

### Production-Ready
- [ ] Saved for real: Maya’s actions survive a page refresh or restart.
- [ ] Safe basics: Inputs are validated; no secrets in repo.
- [ ] Fails gracefully: Errors are shown as user-friendly messages, not stack traces.
- [ ] One rule is tested: There is an automated test for the “unused” rule definition.

## Data Model (Seed)
### Seats Table
- id: string
- person: string
- team: string
- vendor: enum (Claude, OpenAI, Copilot)
- plan: string
- assigned_on: date
- last_active: date
- cost_per_month: number

### Actions Table
- id: string
- seat_id: string (foreign key to seats)
- action: enum (reclaim, nudge, keep)
- note: string
- taken_at: timestamp

## Open Questions
- What exact threshold defines “unused”? (e.g., 30 days, 14 days, or based on low usage?)
- What actions beyond reclaim/nudge/keep should be considered?
- How should we surface the monetary value at stake?