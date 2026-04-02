# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Viktigt om Next.js-versionen

Detta projekt använder **Next.js 16** – bryta API-ändringar jämfört med äldre versioner. Kontrollera alltid `node_modules/next/dist/docs/` vid tveksamheter kring konventioner.

## Kommandon

```bash
pnpm dev        # Starta utvecklingsserver
pnpm build      # Bygg för produktion
pnpm lint       # Kör ESLint
pnpm type-check  # TypeScript-kontroll (tsc --noEmit)
pnpm db:generate # Generera SQL-migrationer från schema
pnpm db:migrate  # Kör migrationer mot databasen
pnpm db:studio   # Öppna Drizzle Studio (visuell DB-utforskare)
```

## Projektöversikt

**Studioguide** är en open source-webbapplikation för att dokumentera och dela tekniska systemdiagram för studio- och produktionsmiljöer. Kombinerar visuella signalflödesdiagram (React Flow) med textdokumentation (TipTap).

Målgrupp: kommuner, organisationer, AV-tekniker, broadcast-team.

## Tech stack

| Del | Teknologi |
|-----|-----------|
| Framework | Next.js 16 (App Router) |
| Canvas/diagram | React Flow |
| Rich text | TipTap |
| Databas | Neon Postgres (via Vercel-integrationen) + Drizzle ORM |
| Auth | WebAuthn/Passkeys (`@simplewebauthn/server` + `/browser`) |
| Session | JWT i httpOnly-cookies |
| Styling | Tailwind CSS |
| Ikoner | Lucide React + egna SVG:er |
| Export | html-to-image / Canvas API |
| i18n | next-intl (sv + en) |
| Deploy | Vercel |

## Informationsarkitektur

```
Workspace
└── Projects
    ├── Device Types  (builtin + custom)
    ├── Signal Types  (builtin + custom)
    ├── Canvases      (React Flow: nodes, edges, signal_paths)
    └── Guide         (TipTap: sections med HTML-innehåll)
```

Databasschema definierat med Drizzle i `src/lib/schema.ts`. Typer härleds direkt från schemat via `InferSelectModel<typeof tableName>` – använd inte `src/types/`-interfacen för databas-rader.

## Katalogstruktur

```
src/
├── app/
│   ├── setup/              # WebAuthn-registrering (första besöket)
│   ├── editor/[projectId]/ # Canvas + Guide (skyddade rutter)
│   ├── share/[projectId]/  # Publik skrivskyddad vy (SSR)
│   └── api/                # REST-endpoints (auth, projects, canvases, guide)
├── components/
│   ├── canvas/             # React Flow-integration
│   ├── guide/              # TipTap-editor
│   ├── share/              # Publika vykomponenter
│   └── icons/devices/      # SVG-enhetsikoner som React-komponenter
├── lib/
│   ├── db.ts               # Drizzle-instans (lazy, kräver DATABASE_URL)
│   ├── schema.ts           # Drizzle-tabellschema (källan för typer)
│   ├── session.ts          # JWT-hantering
│   └── defaults.ts         # Inbyggda enhets- och signaltyper
drizzle/                    # Auto-genererade SQL-migrationer (committas)
├── hooks/                  # useCanvas, useAutoSave, useProject
messages/
├── sv.json                 # Svenska UI-strängar
└── en.json                 # Engelska UI-strängar
```

## Autentisering

- Första besöket: `/setup` – WebAuthn passkey-registrering
- Efterföljande: passkey-login → JWT i httpOnly-cookie
- Alla `/editor`-routes är skyddade; `/share/`-routes är publika
- En användare per installation (v1)

## Nyckelflöden

- **Redigering:** Ändringar → auto-sparas till Neon via API (debounce 1 sek)
- **Delning:** Admin slår på delning → publik URL → SSR read-only vy
- **Export:** Canvas API / html-to-image → PNG/PDF

## Design – signalfärger

| Signal | Färg |
|--------|------|
| HDMI | `#D85A30` |
| SDI | `#185FA5` |
| Ethernet | `#1D9E75` |
| USB | `#7F77DD` |
| XLR/Audio | `#D4537E` |
| Dante/AES67 | `#0F6E56` |
| Control/WiFi | `#9c9a92` (dashed) |
| Optisk fiber | `#BA7517` |

Temafärger (ljust): bakgrund `#fafaf8`, accent `#534AB7`.

SVG-enhetsikoner och fullständiga CSS-variabler finns i `docs/reference/`.

## Dokumentation

- `docs/studioguide_prd.md` – fullständig PRD: datamodeller, API (26 endpoints), UX-flöden, sprint-plan
- `docs/README.md` – designer-noter och element att återanvända
- `docs/reference/` – HTML-prototyper med visuella mockups
