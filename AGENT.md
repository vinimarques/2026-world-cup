# AGENT.md

Guidance for AI coding agents (Claude Code and similar) working in this repository.
Read this first, then [README.md](./README.md) for the product overview, [ARCHITECTURE.md](./ARCHITECTURE.md)
for module-level detail, and [DESIGN.md](./DESIGN.md) for the visual system.

## What this project is

A static, single-page web app that lists all **104 matches** of the FIFA World Cup 2026.
Every match card can be saved to **Google Calendar** (one-click template URL) or downloaded
as a **`.ics` file** that embeds a reminder **1 hour before kickoff**. The UI is bilingual
(🇧🇷 pt-BR / 🇺🇸 en-US) and styled after the **BMW M** design system.

There is **no backend and no API keys**. Match data is fetched live at runtime from the
[openfootball/worldcup.json](https://github.com/openfootball/worldcup.json) feed, with a
bundled JSON snapshot used as fallback.

## Stack

- **Vite 5 + React 18 + TypeScript 5** — static build output in `dist/`.
- **Biome 2** — linter + formatter (no ESLint/Prettier).
- **Deployment:** Vercel (`vercel.json`, framework `vite`).
- No state library, no router, no CSS framework — plain React Context + CSS files.

## Commands

```bash
npm install
npm run dev       # dev server at http://localhost:5173
npm run build     # tsc -b (type-check) then vite build → dist/
npm run preview   # serve the production build
npm run lint      # Biome lint (read-only)
npm run format    # Biome format, writes
npm run check     # Biome lint + format + import sort, writes
```

Before finishing any change, run `npm run check` and `npm run build`. The build runs
`tsc -b` first, so a passing build also means the types are clean.

## Conventions (enforced by Biome — do not fight them)

- 2-space indent, **100-char** line width, **single quotes** in JS/TS, **double quotes** in JSX.
- Semicolons always; trailing commas everywhere; arrow functions always parenthesize args.
- `strict` TypeScript with `noUnusedLocals` / `noUnusedParameters` — no dead bindings.
- Match the surrounding style: small focused modules, JSDoc on exported lib functions,
  named exports (no default exports anywhere in `src/`).
- `src/data/` is excluded from Biome scanning — don't hand-edit the JSON snapshot for style.

## Where things live

```
src/
  main.tsx                 # entry: mounts <App> inside <LanguageProvider>
  App.tsx                  # top-level state: filter mode, group, search query
  types.ts                 # Match, WorldCupData, Lang
  components/              # presentational React components
  hooks/useWorldCup.ts     # loads live feed, falls back to bundled snapshot
  lib/
    data.ts                # REMOTE_URL + fetch + runtime shape validation
    datetime.ts            # kickoff parsing (UTC offset → Date), localized formatting
    teams.ts               # resolve team codes / rounds / groups to localized labels
    calendar.ts            # Google Calendar URL + .ics (VALARM) builders
  i18n/
    LanguageContext.tsx    # lang state, persistence, t() function
    translations.ts        # STRINGS[lang][key], COUNTRY_PT, interpolate()
  data/worldcup2026.json   # fallback snapshot (offline / upstream down)
  styles/                  # theme.css (BMW M tokens) + app.css
```

See [ARCHITECTURE.md](./ARCHITECTURE.md) for how these collaborate.

## Things that are easy to get wrong

- **Timezones.** Source `time` is an offset-bearing string like `"13:00 UTC-6"`. Always go
  through `parseKickoff`/`kickoffOf` in [src/lib/datetime.ts](./src/lib/datetime.ts) to get an
  absolute `Date`; never assume the local clock. Display formatting uses the visitor's local
  timezone via `Intl.DateTimeFormat`.
- **Team codes are not always nations.** Knockout slots arrive as placeholders (`1A`, `3A/B/C/D`,
  `W101`, `L102`). Route every team/round/group string through the resolvers in
  [src/lib/teams.ts](./src/lib/teams.ts) before showing it.
- **Reminders.** The 1-hour reminder is delivered **only** by the `.ics` `VALARM` (`TRIGGER:-PT1H`).
  Google's template URL has no reminder parameter; don't claim otherwise in copy.
- **i18n.** All user-facing text goes through `t('key')`. Add keys to **both** `en-US` and `pt-BR`
  in [src/i18n/translations.ts](./src/i18n/translations.ts). New nation names go in `COUNTRY_PT`.
- **Don't hand-edit match data.** Refresh the fallback snapshot with the `curl` command in the
  README instead.

## Verifying a change

`npm run dev` and check, at minimum:
1. Cards render grouped by date, sorted by kickoff, in your local time.
2. Filter tabs (All / Groups / Knockout), group selector, and search all work.
3. The language toggle flips every string and persists across reload (localStorage `wc2026.lang`).
4. "Save to Google Calendar" opens a correct pre-filled event; ".ics" downloads and imports
   with a 1-hour alert.

## Scope / boundaries

- Keep it backend-free and key-free. Don't introduce servers, tracking, or paid APIs.
- Don't add heavy dependencies for things the standard library / `Intl` already handle.
- Honor the BMW M design tokens in `src/styles/theme.css` and `DESIGN.md` for any UI work.
- Commit or push only when the user explicitly asks.
