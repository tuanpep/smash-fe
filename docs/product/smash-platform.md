# Smash platform brief — social + community + booking

SSOT for the multi-wave redesign. Keep badminton pickup matching as the core domain; layer community and light booking. Court inventory, payments, and messaging stay out of scope until reopened.

## Thesis

Smash helps badminton players **discover games, join with trust, host sessions, and stay connected** to people in their area — a **community booking loop**, not a generic social network or venue PMS.

### Primary jobs

1. Find a match near me at my level
2. Join / RSVP with clear spot status
3. Host and manage a session
4. See people I play with and hosts I follow
5. Complete identity so the community trusts me

### Non-goals (Waves 0–4)

- Court slot inventory / payment checkout
- In-app chat / messaging product
- Groups, clubs, leagues admin
- Map-first discovery
- Theme rewrite

## Information architecture

| Tab        | Route          | Job                                  | Pattern                   |
| ---------- | -------------- | ------------------------------------ | ------------------------- |
| Discover   | `/`            | Browse open matches + light activity | P1 browse catalog         |
| My matches | `/me/matches`  | Upcoming / past / hosted             | P1 work queue (`Tabs`)    |
| Create     | `/matches/new` | Host compose                         | P3 multi-step (`Stepper`) |
| Community  | `/people`      | Players / followed hosts             | P1 search list            |
| Profile    | `/profile`     | Self + Connect / Upgrade             | P5 + hub                  |

Additional routes:

| Route           | Job                            | Pattern                              |
| --------------- | ------------------------------ | ------------------------------------ |
| `/matches/[id]` | Match detail + RSVP            | P2 (facts, host, roster, sticky CTA) |
| `/people/[id]`  | Public player profile          | P2a basic detail                     |
| `/auth/*`       | Auth island (no AppShell tabs) | P3 / P6                              |

Signed-out: Discover + match detail + auth. Create / Community / My matches deep-link to auth when gated.

## Screen recipes (regions)

### Discover (`/`)

1. Page header — title “Discover”, welcome line, Create CTA
2. Composer row (X/Facebook-style) — avatar + placeholder + Create CTA
3. Sticky filter row — area / level `Select`, Following `Chip`
4. Vertical news-feed stream — activity posts + match posts (single column ~600px); skeleton → empty → error+retry
5. Each match post — host avatar, venue headline, schedule/area/level/price, spots progress, join affordance

### Match detail (`/matches/[id]`)

1. Back link
2. Hero — venue title, area, price, guest-ok hint
3. Fact row — time, place, spots, level (proximity, light dividers; avoid nested Paper stacks)
4. Host trust strip — avatar, hosted count, follow, reputation chips
5. Roster
6. Sticky join region — Join / Joined / Full / Waitlist; guest path sheet

### Create match (`/matches/new`)

`Stepper`: When & where → Level, spots & price → Notes → Review & publish. `@mantine/form` + Zod. Success → match detail.

### My matches (`/me/matches`)

`Tabs`: Upcoming | Hosted | Past. Card or row list → detail. Empty state per tab.

### Community (`/people`)

Search + area/level filters. Avatar rows. Tabs: All | Following.

### Public profile (`/people/[id]`)

Avatar, name, level badge, reliability chips, recent matches list, Follow when applicable.

### Profile (`/profile`)

Existing editors + Connect accounts row + Upgrade / Keep joins entry + sign out.

## Mantine map

| Need     | Component                                                          |
| -------- | ------------------------------------------------------------------ |
| Shell    | `AppShell`, `NavLink`                                              |
| Catalog  | `Card`, `Badge`, `Progress`, `Avatar`, `EmptyState`                |
| Filters  | `Select`, `Chip`, `Tabs`, `SegmentedControl`                       |
| Forms    | `@mantine/form`, `TextInput`, `Textarea`, `NumberInput`, `Stepper` |
| Overlays | existing `BottomSheet` (Drawer/Modal)                              |
| Trust    | `ThemeIcon`, `RingProgress` / compact chips                        |
| Activity | `Timeline`                                                         |
| Feedback | `Alert`, `Skeleton`                                                |

No new Arco-parity wrappers. Theme stays Arco/Smash tokens.

## Data

Waves 1–4 ship against **fixture clients** (`createFakeMatchClient` and people fixtures). Real API wiring is a later boundary change; keep types in `modules/<feature>/lib/types.ts`.

## Wave success criteria

| Wave | Done when                                                                        |
| ---- | -------------------------------------------------------------------------------- |
| 0    | This brief merged; IA agreed                                                     |
| 1    | 5-tab shell; Discover + detail feel community-booking; host CTA routes to create |
| 2    | Create match, My matches tabs, RSVP states, guest join stepper                   |
| 3    | People directory + public profiles + follow surfaces + reputation chips          |
| 4    | Discover activity strip; messaging/venue still deferred                          |

## Motion

Sheet enter/exit, skeleton→content, tab switch only. No decorative motion.
