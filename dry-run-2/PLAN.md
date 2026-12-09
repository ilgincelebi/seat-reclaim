# Build Plan

## Overview
We will build Seat Reclaim in time-boxed phases, following the suggested rhythm from the brief but adapted to our workflow.

## Phase 1: Frame (Context: Problem Understanding)
- **Task**: Decide what “unused” means to Maya. Write down the pain and success in three lines. Pick the one thing she sees first and the one action she can take. Note what we’re choosing to leave out.
- **Constraint**: Must be completed in a single sitting; output is a short text note.
- **Done Check**: We have a clear definition of unused (e.g., no activity in 30 days), a primary view (list of seats with unused highlighted), and a primary action (reclaim). We have noted out-of-scope items.
- **Tests**: None (this is a planning phase). We will verify by reviewing the note.

## Phase 2: Spec (Context: Solution Design)
- **Task**: Turn the frame into something an AI can build. Produce two tables (seats, actions), one or two endpoints, one main screen, and the unused rule. Write the spec as a prompt.
- **Constraint**: Must be a concise prompt that an AI coding tool can use to generate the initial codebase.
- **Done Check**: We have a written prompt that includes the data model, API endpoints (or backend functions), UI description, and the unused rule. The prompt is stored in a file.
- **Tests**: We will validate the prompt by checking it contains all required elements.

## Phase 3: Build (Context: Implementation)
- **Task**: Build it one thin slice at a time. Start with seed data and the unused rule, then the main list, then the action and saving it. Run after every slice. Commit often.
- **Constraint**: Each slice must be small enough to complete in under 30 minutes; we must avoid stacking prompts on a shaky base.
- **Done Check**: We have a working application that shows seats, highlights unused ones per our rule, allows reclaiming an action, and saves that action to the backend. The application runs locally and passes basic sanity checks.
- **Tests**: 
  - Manual: Verify the UI loads, shows seed data, correctly highlights unused seats, and saving an action persists.
  - Automated: At least one test for the unused rule (e.g., given a seat with last_active 31 days ago, it returns unused).

## Phase 4: Ship (Context: Polish and Deploy)
- **Task**: Make it something we’re proud of. Work on empty and error states, mobile pass, copy pass. Deploy or record a walkthrough. Click through as Maya.
- **Constraint**: Must include a test for the unused rule and a check that no secrets are committed.
- **Done Check**: 
  - The app handles empty states (e.g., no seats, no unused seats) and error states gracefully.
  - The UI is responsive and works on a smartphone viewport.
  - Copy is clear and free of jargon.
  - The unused rule is covered by an automated test.
  - A repository check confirms no secrets are committed.
  - We have either a live URL (deployed) or a short screen recording demonstrating the flow.
- **Tests**:
  - Manual: Test empty state, error state (e.g., backend offline), and mobile usability.
  - Automated: Run the unused rule test and ensure it passes.
  - Security: Run a script to ensure no API keys or secrets are in the repo (we will check .env.local is gitignored and not committed).

## Phase 5: Submit (Context: Wrap Up)
- **Task**: Package it up. Create a half-page product note, a short README, and gather links.
- **Constraint**: Must wrap up at the agreed time; an unfinished but thoughtful version is better than late.
- **Done Check**: 
  - Product note is written (what unused means, what we built and left out, how we’d know it helped, what we’d do next).
  - README includes how to run the project.
  - Links to live URL/repo/product note/prompts are collected.
  - We have exported our prompts or chat history.
- **Tests**: None; we will do a final review of the submitted items.

## Notes
- We will commit after each phase (named as the slice: frame, spec, build, ship, submit), only after explicit user approval.
- The decision log lives in product_note.md.
- We are working in the dry-run-2 folder on the dry-run-2 branch.
- Before starting Phase 3, we will clear Supabase and start from scratch (replace old tables) and ensure we are deploying to the same Vercel project.
