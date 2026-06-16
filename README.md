# FIFA World Cup 2026 — Match Schedule

A simple, bilingual (🇧🇷 pt-BR / 🇺🇸 en-US) single-page app listing all **104 matches**
of the 2026 World Cup, with a one-click **Save to Google Calendar** button on every
match and an optional **.ics download** that embeds a reminder **1 hour before kickoff**.

Styled with the BMW M design system documented in [`DESIGN.md`](./DESIGN.md).

## Documentation

- [`README.md`](./README.md) — this file: product overview, scripts, feature notes.
- [`ARCHITECTURE.md`](./ARCHITECTURE.md) — how the modules fit together (data flow, time handling, i18n, calendar export, build).
- [`AGENT.md`](./AGENT.md) — guide for AI coding agents working in this repo (conventions, commands, common pitfalls).
- [`DESIGN.md`](./DESIGN.md) — the BMW M design system (colors, type, tokens).

## Stack

- **Vite + React + TypeScript** — static build, deployable anywhere.
- **Biome** — linter + formatter.
- No backend, no API keys. Match data is fetched **live** from
  [`openfootball/worldcup.json`](https://github.com/openfootball/worldcup.json/tree/master/2026)
  at runtime, so the schedule is always current.

## Scripts

```bash
npm install
npm run dev       # start the dev server (http://localhost:5173)
npm run build     # type-check + production build into dist/
npm run preview   # preview the production build
npm run lint      # Biome lint
npm run format    # Biome format (writes)
npm run check     # Biome lint + format + import-sort (writes)
```

## How the calendar feature works

Each match card offers two actions:

1. **Save to Google Calendar** — opens a pre-filled Google Calendar event
   (`calendar.google.com/calendar/render?action=TEMPLATE&…`). Kickoff is converted
   to an absolute UTC instant from the source `time` offset (e.g. `13:00 UTC-6`).
   Google's template URL has **no parameter to set a custom reminder**, so events
   created this way inherit the user's default Google reminder.

2. **Download .ics (1h reminder)** — generates an iCalendar file whose `VEVENT`
   includes a `VALARM` with `TRIGGER:-PT1H`. This is what actually delivers the
   "1 hour before kickoff" reminder, and it imports into Google Calendar, Apple
   Calendar, and Outlook.

## Data notes

- Kickoff times are displayed in **the visitor's local timezone**.
- Group-stage matches use real nation names (translated to pt-BR where applicable).
- Knockout matches use placeholder slots that are localized for readability, e.g.
  `1A` → "Winner Group A" / "1º do Grupo A", `W101` → "Winner Match 101" /
  "Vencedor da Partida 101".

## Data flow

The app fetches the schedule at runtime from the openfootball feed
([`src/lib/data.ts`](./src/lib/data.ts)), via the [`useWorldCup`](./src/hooks/useWorldCup.ts)
hook. This means **no manual updates are needed** — knockout teams and any schedule
changes appear automatically once openfootball updates upstream.

If that request fails (offline, or upstream is down), the app falls back to the
bundled snapshot at [`src/data/worldcup2026.json`](./src/data/worldcup2026.json) and shows
a notice. To refresh that fallback snapshot:

```bash
curl -s https://raw.githubusercontent.com/openfootball/worldcup.json/master/2026/worldcup.json \
  -o src/data/worldcup2026.json
```
