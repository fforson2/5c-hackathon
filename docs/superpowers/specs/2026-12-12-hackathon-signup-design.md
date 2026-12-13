# 5C Hackathon Signup Site — Design

## Intent

A minimal marketing + registration site for a Claremont Colleges (5C) hackathon. Landing visitors should understand the event at a glance and register in one short form. Success looks like: someone lands, decides to join, and completes signup without friction or visual noise.

## Goals

- One cohesive landing page that feels intentional and calm
- Working registration for basic hackathon needs
- Signups persisted server-side via a simple API and local file store (exportable)
- Responsive layout; accessible form controls and focus states

## Non-goals

- User accounts, login, or OAuth
- Team matching, judging, or project submission
- Full organizer admin dashboard (beyond a simple list/export if useful)
- Email confirmation / notifications in v1
- Multi-page app structure

## Anti-goals

- Dense “hackathon template” clutter (pill clusters, stat strips, card grids in the hero)
- Purple/SaaS-default or cream+terracotta AI-default aesthetics
- Form fields that feel like bureaucracy

## Constraints

- Empty repo; greenfield
- Chosen approach: Next.js single landing + API route with local persistence (no external DB)
- UI: as nice and minimalistic as possible
- Brand context: “5C Hackathon” (folder / Claremont Colleges framing)

## Approaches considered

1. **Next.js landing + API + local file store** (chosen) — Fast to ship, on-brand UI control, enough persistence for a weekend event. Tradeoff: not multi-instance durable storage without migrating later.
2. **Next.js + Supabase** — Real DB and future organizer tools. Tradeoff: more setup than needed for v1.
3. **Static site + Formspree / embedded Google Form** — Least code. Tradeoff: weaker visual cohesion and less control.

Chosen because it matches “nice and minimal” and gets a shippable site with real signup storage quickly.

## Product shape

### Page structure (single route `/`)

1. **Hero** — Brand name as hero-level signal, one short line about the event, one primary CTA (“Register”), dominant atmospheric visual plane (full-bleed photo/gradient treatment — not an inset card). No stats, schedule chips, or promo badges in the first viewport.
2. **Details** — One section: when / where / what (date, location, format) in plain prose or a tight definition list. One purpose only.
3. **Register** — The signup form. Anchor target for the CTA.
4. **Footer** — Minimal: contact or code-of-conduct link placeholder.

### Signup fields (basic hackathon)

| Field | Required | Notes |
|-------|----------|--------|
| Full name | Yes | |
| Email | Yes | Validated format; unique per signup (reject duplicates) |
| School / affiliation | Yes | Free text (e.g. Pomona, Harvey Mudd) |
| Role | Yes | Select: Undergrad / Grad / Other |
| Team status | Yes | Select: Solo / Have a team / Looking for teammates |
| Dietary needs | No | Short text |
| T-shirt size | No | Select: XS–XXL or Prefer not to say |
| Why you’re joining | No | Short textarea |

On success: inline confirmation (no new page). On error: clear inline message, form state preserved.

### Persistence (builder call)

- `POST /api/register` accepts JSON, validates, appends to a local JSON/JSONL file under something like `data/registrations.json`
- `GET` of that data is either omitted in public UI or a simple protected/dev-only export path left as a builder decision; public site must not expose the full registration list
- Gitignore the data file so real signups are not committed

## Visual direction (builder executes; locked principles)

- Minimal, editorial, campus-hackathon energy: quiet space, strong type, restrained accent
- Avoid: purple gradients, cream+terracotta, broadsheet hairlines, SaaS card grids in hero
- Expressive non-default typography (not Inter/Roboto/Arial/system)
- Atmosphere via gradient/image/pattern — not a flat single-color page
- Motion: 2–3 intentional moments max (e.g. hero entrance + CTA/form focus), respect `prefers-reduced-motion`
- Cards only if needed for interactive form grouping; default is no cards

Exact palette and typefaces are left to the builder within these principles.

## Copy (proposal — correct if wrong)

- Event name: **5C Hackathon**
- Supporting line: short invite to build together across the Claremont Colleges
- Placeholder date/location copy if real details unknown, clearly marked so organizers can swap

## Left to the builder

- Exact Next.js version/App Router scaffolding and styling approach (CSS modules / Tailwind / etc.) as long as the visual principles hold
- Validation library vs hand-rolled validation
- Whether organizers get a trivial export endpoint or a small private page
- Placeholder imagery vs CSS-only atmosphere
- Exact microcopy polish

## Out of scope for later

- Database migration, email confirmations, team tooling, schedule page
