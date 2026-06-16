# Architecture

How the FIFA World Cup 2026 app is put together. For the product summary see
[README.md](./README.md); for agent conventions see [AGENT.md](./AGENT.md); for the visual
system see [DESIGN.md](./DESIGN.md).

## Overview

A client-only React SPA. There is no server: the page is static HTML/JS/CSS, and the match
schedule is fetched in the browser from a public GitHub-hosted JSON feed.

```
index.html ──▶ src/main.tsx
                 └─ <LanguageProvider>          i18n context (lang + t())
                      └─ <App>                   filter/search state
                           ├─ <Header>           title + M-stripe + language toggle
                           ├─ <FilterBar>        mode tabs, group select, search box
                           └─ <MatchList>        groups by local date → <MatchCard>
                                                    └─ Google Calendar URL + .ics download
```

Data is loaded once by the `useWorldCup` hook and flows down as props/state.

## Data flow

1. **Fetch.** [`hooks/useWorldCup.ts`](./src/hooks/useWorldCup.ts) calls
   [`fetchWorldCup`](./src/lib/data.ts) on mount with an `AbortController`.
2. **Source of truth.** `REMOTE_URL` points at the live `openfootball/worldcup.json` 2026 feed.
   The response is runtime-validated by `isWorldCupData` (must be an object with a `matches`
   array) before use.
3. **Fallback.** On any failure (offline, upstream down, bad shape) the hook swaps in the bundled
   [`data/worldcup2026.json`](./src/data/worldcup2026.json) snapshot and reports
   `status: 'fallback'`, which `App` surfaces as a notice banner. Status is one of
   `loading | live | fallback`.
4. **Render.** `App` holds filter state and passes the filtered `Match[]` to `MatchList`, which
   buckets matches by **local-time date**, sorts buckets and the matches within them by kickoff,
   and renders a `MatchCard` per match.

Because the live feed is the default, knockout-bracket teams and any schedule changes appear
automatically once openfootball updates upstream — no code change or redeploy needed.

## The `Match` model

```ts
interface Match {
  round: string;   // "Matchday 1" | "Round of 16" | "Final" | ...
  date: string;    // YYYY-MM-DD
  time: string;    // offset-bearing, e.g. "13:00 UTC-6"
  team1: string;   // nation name OR placeholder code
  team2: string;
  group?: string;  // "Group A" (group stage only)
  ground: string;  // venue
}
```

## Time handling (`lib/datetime.ts`)

The feed gives kickoff as a date plus an **offset-bearing** time string. `parseKickoff` parses
`"HH:MM UTC±H[:MM]"` into an absolute `Date` (falling back to UTC if the format is unexpected).
Everything downstream — grouping, sorting, display, and calendar export — derives from that
absolute instant:

- `formatKickoff` / `formatDateHeading` render in the **visitor's local timezone** via `Intl`.
- `localDateKey` produces a stable local `YYYY-MM-DD` used to bucket matches into day sections.

## Label resolution (`lib/teams.ts`)

Team/round/group strings from the feed are normalized into localized, human-readable labels:

- Group positions `1A`/`2B` → "Winner Group A" / "Runner-up Group B".
- Best-third sets `3A/B/C/D` → localized "best third-placed" label.
- Match references `W101`/`L102` → "Winner/Loser of Match 101".
- Real nations pass through, translated via `COUNTRY_PT` when `lang === 'pt-BR'`.
- `resolveRoundLabel` maps `"Matchday N"` and the knockout round names to localized strings;
  `isKnockout` / `groupLetterOf` back the filter logic.

## Calendar export (`lib/calendar.ts`)

Both exports treat a match as a ~2h event (`DURATION_MS`).

- **`buildGoogleCalendarUrl`** — a `calendar.google.com/.../render?action=TEMPLATE` URL with
  UTC `dates`, title, details, and location. Google's template URL has **no reminder
  parameter**, so these events use the user's default reminder.
- **`buildIcs`** — an RFC 5545 `VEVENT` with a `VALARM` (`TRIGGER:-PT1H`) for the 1-hour
  reminder. Values are escaped via `escapeIcs`; lines join with CRLF. This is the only path
  that guarantees the reminder, and it imports into Google/Apple/Outlook.
- **`downloadIcs`** — client-side `Blob` download, no server round-trip.

## Internationalization (`i18n/`)

- [`LanguageContext.tsx`](./src/i18n/LanguageContext.tsx) holds the active `Lang`, persists it to
  `localStorage` (`wc2026.lang`), syncs `<html lang>`, and exposes `t(key, vars)`. Initial
  language is the stored value, else the browser's `navigator.language` (pt → pt-BR, else en-US).
- [`translations.ts`](./src/i18n/translations.ts) holds `STRINGS[lang][key]`, the `COUNTRY_PT`
  nation map, and `interpolate` for `{var}` token replacement. Every key must exist in both
  locales.

## Styling

Plain CSS, no framework. [`styles/theme.css`](./src/styles/theme.css) defines the BMW M design
tokens (near-black canvas, white display type, M tricolor stripe — see `DESIGN.md`);
[`styles/app.css`](./src/styles/app.css) holds component layout. The `MStripe` component renders
the signature tricolor divider.

## Build & deploy

- `npm run build` runs `tsc -b` (type-check, project references include `tsconfig.node.json`)
  then `vite build` into `dist/`.
- Vercel deploys with `framework: vite`, `buildCommand: npm run build`, `outputDirectory: dist`
  (see `vercel.json`). The output is fully static and can be hosted anywhere.
