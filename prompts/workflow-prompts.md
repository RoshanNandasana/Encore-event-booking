# Prompt Playbook: Event Ticket Booking System

This is a **plan**, not a record of what happened. My actual AI history is the unedited exports in `prompts/`.

**The story:** understand, design, set rules, build one behaviour at a time, attack it, give it a face, judge it, tell it.

---

## Chapter 1: Understand the problem (ChatGPT)

> I'm building the attached TDD kata. Don't write code yet. List the requirements, business rules, edge cases and anything ambiguous. Ask me questions before proposing a plan.

**Move on when:** I can explain every business rule without looking.

## Chapter 2: Design before building (Claude)

> Here are the kata and my answers to the open questions: [paste]. I'm considering Node, TypeScript, Express, PostgreSQL, React and Tailwind. Propose the folder structure, data model and API contract (requests, responses, status codes). Keep routes, business logic and database access separate. Give trade-offs for each major choice and let me decide.

**Move on when:** I have chosen the stack and can say why.

## Chapter 3: Set the rules (Antigravity)

> Here is the agreed design: [paste]. Draft `AGENTS.md`: strict TDD, one behaviour per cycle, never change a test just to make it pass, small commits, AI co-author trailer, ask before adding a dependency. Then set up the project and test runner, with no features.

**Commit:** `chore: set up project, test runner and agent rules`

## Chapter 4: Build the backend (Antigravity)

Order: register/login, roles, event CRUD, search, booking, add seats, my bookings, cancel.

Repeat these three prompts for each one.

**Red**
> Follow AGENTS.md. Write only failing tests for [feature]. Cover these rules: [paste rules], including success, invalid input, missing token and wrong role or user. Stop after the tests.

Run, confirm they fail for the right reason, commit `test: ...`

**Green**
> Here is the failing output: [paste]. Write the minimum code to pass. Don't edit the tests or add extra features.

Run, commit `feat: ...`

**Refactor**
> Review this feature for duplication, naming and SOLID problems. Suggest changes first. Behaviour stays the same and all tests stay green.

If anything changed, commit `refactor: ...`

## Chapter 5: Try to break it (Antigravity)

> Two users book the last seat at the same moment, or one user cancels the same booking twice at once. Can seats go wrong? Write tests that show it, then suggest a database-level fix. Wait for my approval.

## Chapter 6: Give it a face (Antigravity)

> Before coding, propose pages, components and a design direction for a responsive booking app, including user and admin screens. Include loading, empty, error, sold-out and already-started states.

Then, per component:
> Write failing tests for [component], then stop.

## When something breaks (any chapter)

> Expected: [x]. Actual: [y]. Error: [full log]. Already tried: [z]. Explain the likely root cause before changing any code.

## Chapter 7: Face the interviewer (a fresh session)

> Act as a strict interviewer. Check this repo against every line of the kata. List gaps, security issues and weak tests, ordered by severity.

## Chapter 8: Tell the story (Antigravity)

> Draft the README from the actual code: overview, local setup for backend and frontend, and the test report from this output: [paste]. Leave places for screenshots. Don't invent features. I'll write "My AI Usage" myself.
