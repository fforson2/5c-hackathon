# 5C Hackathon Signup Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a minimal Next.js landing page for 5C Hackathon with a working registration form persisted via a local-file API.

**Architecture:** App Router single page (`/`) with hero, details, register, and footer. Client form posts JSON to `POST /api/register`, which validates and appends to `data/registrations.json`. No auth, no public registrant list.

**Tech Stack:** Next.js (App Router, TypeScript), CSS Modules (no Tailwind required), Node `fs` for persistence, Vitest for unit tests of validation/storage helpers.

**Spec:** `docs/superpowers/specs/2026-12-12-hackathon-signup-design.md`

## Global Constraints

- Event name copy: **5C Hackathon**
- Single public route `/`; no multi-page app
- Required fields: full name, email, school/affiliation, role, team status
- Optional fields: dietary needs, t-shirt size, why you’re joining
- Role values: `Undergrad` | `Grad` | `Other`
- Team status values: `Solo` | `Have a team` | `Looking for teammates`
- T-shirt values: `XS` | `S` | `M` | `L` | `XL` | `XXL` | `Prefer not to say` (optional)
- Email unique; duplicate → rejected with clear error
- Persist under `data/registrations.json`; gitignore real signup data
- Public site must not expose the registration list
- Visual: minimal/editorial; avoid purple SaaS, cream+terracotta, broadsheet, hero card grids; non-default fonts; atmospheric background; ≤3 intentional motions; respect `prefers-reduced-motion`
- Success: inline confirmation; errors: inline, preserve form state

## Review Focus

- Malformed JSON / missing body on `POST /api/register` → 400 with clear message (not 500)
- Duplicate email case-insensitive → rejected as duplicate
- Concurrent writes do not corrupt `data/registrations.json` (serialize appends)
- Empty optional fields stored as omitted/empty without failing validation
- Form submit while offline / non-OK response → inline error, inputs kept

---

## File Structure

| Path | Responsibility |
|------|----------------|
| `package.json`, `tsconfig.json`, `next.config.ts`, `vitest.config.ts` | Project scaffold |
| `app/layout.tsx`, `app/page.tsx`, `app/globals.css` | Root layout + landing composition |
| `app/api/register/route.ts` | HTTP handler for registration |
| `lib/registration.ts` | Types, validation, persistence helpers |
| `lib/registration.test.ts` | Unit tests for validation + storage |
| `components/Hero.tsx`, `Details.tsx`, `RegisterForm.tsx`, `Footer.tsx` | Page sections |
| `components/*.module.css` | Section styles |
| `data/.gitkeep`, `.gitignore` | Persist dir without committing signups |

---

### Task 1: Registration domain (types, validate, store)

**Files:**
- Create: `lib/registration.ts`
- Create: `lib/registration.test.ts`
- Create: `vitest.config.ts` (scaffold as needed for tests)
- Create: `data/.gitkeep`
- Modify: `.gitignore` (ignore `data/registrations.json`)

**Interfaces:**
- Produces:
  - `type Role = "Undergrad" | "Grad" | "Other"`
  - `type TeamStatus = "Solo" | "Have a team" | "Looking for teammates"`
  - `type TshirtSize = "XS" | "S" | "M" | "L" | "XL" | "XXL" | "Prefer not to say"`
  - `type RegistrationInput` — all form fields (optional ones optional)
  - `type Registration` — input + `id: string` + `createdAt: string`
  - `validateRegistration(input: unknown): { ok: true; data: RegistrationInput } | { ok: false; error: string }`
  - `emailExists(email: string, filePath?: string): Promise<boolean>` — case-insensitive
  - `saveRegistration(data: RegistrationInput, filePath?: string): Promise<Registration>` — appends atomically-ish (read-modify-write with exclusive approach or sync lock); rejects if duplicate email
  - Default file path: `data/registrations.json` (array of `Registration`)

- [ ] **Step 1: Write failing tests** in `lib/registration.test.ts`

  - `validateRegistration accepts a complete valid payload`
  - `validateRegistration rejects missing required fields`
  - `validateRegistration rejects invalid email`
  - `validateRegistration rejects invalid role / teamStatus`
  - `saveRegistration appends and returns record with id and createdAt`
  - `saveRegistration rejects duplicate email case-insensitively`
  - `saveRegistration allows empty optional fields`

- [ ] **Step 2: Run tests — expect FAIL**

  Run: `npx vitest run lib/registration.test.ts`
  Expected: FAIL (module/functions missing)

- [ ] **Step 3: Implement `lib/registration.ts` to satisfy the interfaces and tests**

  Use a temp file path in tests via the optional `filePath` arg. Ensure `data/` exists before write. Gitignore `data/registrations.json`.

- [ ] **Step 4: Run tests — expect PASS**

  Run: `npx vitest run lib/registration.test.ts`
  Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add lib/registration.ts lib/registration.test.ts vitest.config.ts data/.gitkeep .gitignore package.json
git commit -m "feat: add registration validation and file persistence"
```

---

### Task 2: `POST /api/register` route

**Files:**
- Create: `app/api/register/route.ts`
- Create: `app/api/register/route.test.ts` (or extend vitest with route handler tests if preferred; otherwise a thin integration test that imports the handler)

**Interfaces:**
- Consumes: `validateRegistration`, `saveRegistration` from `lib/registration.ts`
- Produces: `POST(request: Request): Promise<Response>`
  - 201 `{ ok: true, registration: Registration }` on success
  - 400 `{ ok: false, error: string }` on validation failure, malformed JSON, or duplicate email
  - No GET handler that returns the list

- [ ] **Step 1: Write failing tests** covering success, invalid body, duplicate email, malformed JSON

- [ ] **Step 2: Run tests — expect FAIL**

  Run: `npx vitest run app/api/register/route.test.ts`
  Expected: FAIL

- [ ] **Step 3: Implement `POST` in `app/api/register/route.ts`**

- [ ] **Step 4: Run tests — expect PASS**

  Run: `npx vitest run app/api/register/route.test.ts`
  Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add app/api/register/route.ts app/api/register/route.test.ts
git commit -m "feat: add registration API route"
```

---

### Task 3: Landing page UI + form wired to API

**Files:**
- Create/scaffold: Next.js App Router app if not already (`app/layout.tsx`, `app/page.tsx`, `app/globals.css`, `package.json` scripts)
- Create: `components/Hero.tsx`, `components/Hero.module.css`
- Create: `components/Details.tsx`, `components/Details.module.css`
- Create: `components/RegisterForm.tsx`, `components/RegisterForm.module.css`
- Create: `components/Footer.tsx`, `components/Footer.module.css`
- Modify: `app/page.tsx` to compose sections
- Apply frontend-design skill for palette/type/motion within Global Constraints

**Interfaces:**
- Consumes: `POST /api/register` JSON contract from Task 2
- Produces:
  - `Hero` — brand **5C Hackathon**, one supporting line, CTA link `#register` labeled **Register**
  - `Details` — when / where / what (placeholder copy OK if marked editable)
  - `RegisterForm` — client component; fields per Global Constraints; inline success / error; preserve values on error
  - `Footer` — minimal contact or code-of-conduct placeholder

- [ ] **Step 1: Scaffold Next.js App Router + TypeScript if missing; ensure `npm run build` works empty**

- [ ] **Step 2: Implement section components and compose on `app/page.tsx` with CSS Modules; wire form submit to API**

- [ ] **Step 3: Manual verify**

  Run: `npm run dev`
  Check: hero brand dominant; Register scrolls to form; valid submit → inline success and file grows; duplicate email → inline error; mobile layout OK

- [ ] **Step 4: Commit**

```bash
git add app components public
git commit -m "feat: add minimal 5C Hackathon landing and signup form"
```

---

## Self-review notes

- Spec coverage: hero/details/register/footer, fields, uniqueness, local JSON, no public list, visual principles → Tasks 1–3
- Review Focus items mapped: malformed JSON + duplicates → Task 2 tests; optional empties + duplicate case → Task 1; form error preserve → Task 3 manual verify
- No organizer export endpoint in v1 (builder choice: omit) — matches non-goals
