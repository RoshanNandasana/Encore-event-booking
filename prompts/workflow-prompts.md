# Prompt Workflow (Scratch to Testing)

Structured prompts organized from project planning through testing and documentation (used alongside the exported Antigravity session in `antigravity/`).

---

## 1. Planning (ChatGPT — Planning, no code yet)

> I'm building the attached TDD kata. Don't write code yet. List the requirements, business rules and edge cases, and anything ambiguous. Ask me questions before proposing a plan.

---

## 2. Architecture (Claude — Basic structure & design)

> Stack: Node, Express, MongoDB (or PostgreSQL), React, Tailwind (choose a stack you can explain clearly in the interview). Propose the folder structure, data model, and API contract (request, response, status codes). Keep routes, business logic, and database access separate. Give trade-offs for each major choice and let me decide.

---

## 3. Project Rules (`AGENTS.md`)

> Draft a rules file for this repo: strict TDD, one behaviour per cycle, never change a test just to make it pass, small commits, AI co-author trailer, and ask before adding a dependency.

---

## 4. TDD Cycle (Repeat for every feature)

**Feature order:** `register/login → roles → event CRUD → search → booking → add seats → my bookings → cancel`

### Red

> Write only failing tests for `POST /api/events/:id/book`. Cover: success, `tickets = 0`, `-1`, `1.5`, `"2"`, more than available, past event, missing token, unknown event. Seats must not change on failure. No implementation. Stop after the tests.
>
> Run them, see them fail, commit.

### Green

> Here is the failing output: `[paste]`. Write the minimum code to pass these tests. Don't edit the tests or add extra features.
>
> Run, commit.

### Refactor

> Review this code for duplication, naming, and SOLID problems. Suggest changes first. Behaviour must stay the same and all tests must stay green.

---

## 5. Concurrency & Senior-Level Check

> Two users try to book the last seat at the same moment. Can we oversell? Write a test that proves it, then suggest a fix using the database.

---

## 6. Frontend

> Before coding, propose the pages, components, and design direction for a responsive event booking app. Include loading, empty, error, sold-out, and already-started states.
>
> Then build one component at a time, tests first.

---

## 7. Debugging (Antigravity / Gemini 4 Hydrogen)

> Expected: `[x]`. Actual: `[y]`. Error: `[full log]`. Already tried: `[z]`. Explain the likely root cause before changing any code.

---

## 8. Final Review

> Act as a strict interviewer. Check the repo against every line of the kata. List gaps, security issues, and weak tests, ordered by severity.

---

## 9. Documentation (`README.md`)

> Draft setup steps and project explanation from the actual code. Don't invent features. I'll write the AI reflection myself.
