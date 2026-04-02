# Studioguide – Product Requirements Document (PRD)

## 1. Vision och syfte

**Studioguide** är en open source-webbapplikation för att kartlägga, dokumentera och dela tekniska systembilder av studio- och produktionsmiljöer. Appen kombinerar visuella signalflödesdiagram med skriftlig teknisk dokumentation i en sammanhållen plattform.

Målgruppen är kommuner, organisationer, broadcast-team, och AV-proffs som behöver dokumentera studiomiljöer så att andra kan ta över, förstå och förvalta systemen. Studioguide ska vara det verktyg man öppnar för att svara på frågan: *"Hur är studion kopplad och hur fungerar den?"*

### Kärnprinciper

- **Enkelt först, avancerat sen** – en användare ska kunna dra ut en enhet, koppla ihop den, och ha ett fungerande diagram inom minuter. Avancerade funktioner (portar, signalvägar, guidetext) finns där men tvingar sig aldrig på.
- **Dokumentation, inte bara diagram** – till skillnad från rena ritverktyg inkluderar Studioguide en integrerad textguide med instruktioner, startprocedurer och systembeskrivningar.
- **Delbart utan friktion** – en publik läslänk ska räcka för att överlämna hela dokumentationen till någon annan.
- **Self-hosted och öppet** – vem som helst ska kunna klona repot och deploya sin egen instans. I framtiden erbjuds även managed hosting.

---

## 2. Användarroller

### Version 1 (MVP)

- **Admin/Ägare** – en enda användare per installation. Autentiserad via WebAuthn (passkey). Full åtkomst till allt.
- **Publik betraktare** – vem som helst med en delningslänk. Kan se diagram och guide i en snygg read-only-vy. Kan inte redigera.

### Framtida (v2+)

- **Editor** – inbjuden användare med skrivrättigheter.
- **Viewer** – inbjuden användare med enbart läsåtkomst.
- **Managed hosting** – organisationer skapar konton på en central instans med egna workspaces.

---

## 3. Informationsarkitektur

```
Workspace (en per installation i v1, flera vid managed hosting i v2+)
├── Settings (namn, logotyp, tema)
├── Users (WebAuthn credentials)
└── Projects (t.ex. "Studio Falköping", "Mobilt kit")
    ├── Meta (namn, beskrivning, skapad, uppdaterad)
    ├── Device Types (egna enhetstyper utöver defaults)
    ├── Signal Types (egna signaltyper utöver defaults)
    ├── Canvases (en eller flera per projekt)
    │   ├── Nodes (enheter med position, typ, metadata, portar)
    │   ├── Edges (kopplingar med signaltyp, stil, riktning, signalväg-taggar)
    │   └── Signal Paths (definierade filterbara signalvägar)
    └── Guide
        └── Sections (kapitel med rubrik + rik text i ordning)
```

### Designprincip
All data är knuten till ett workspace-ID. Ingenting hårdkodas som "den enda instansen". Detta gör att samma kodbas kan hantera en singel-workspace (self-hosted) och multi-workspace (managed hosting) utan omskrivning.

### Datalagring (Vercel KV)

```
workspace:{id}:settings        → { name, logo_url, theme }
workspace:{id}:users           → [{ credential_id, public_key, ... }]
project:{id}:meta              → { name, description, workspace_id, created, updated }
project:{id}:device-types      → [{ id, name, icon_svg, category, default_ports }]
project:{id}:signal-types      → [{ id, name, color, style, default_direction }]
project:{id}:canvas:{id}       → { name, nodes: [], edges: [], signal_paths: [], viewport }
project:{id}:guide             → [{ id, title, content_html, order }]
workspace:{id}:projects        → [{ id, name, ... }]  (index)
```

---

## 4. Techstack

| Komponent | Val | Motivering |
|---|---|---|
| Framework | **Next.js 14+ (App Router)** | Fullstack React, API routes, SSR för publik vy, ett repo |
| Canvas/diagram | **React Flow** | Nodbaserade diagram, drag-and-drop, custom nodes, inbyggt zoom/pan |
| Textredigerare | **TipTap** | Rik textredigerare med rubriker, listor, tabeller, utbyggbar |
| Databas | **Vercel KV** (Redis) | JSON-dokument, inget schema att underhålla, ingår i Vercel Pro |
| Auth | **WebAuthn / Passkeys** via `@simplewebauthn/server` + `@simplewebauthn/browser` | Lösenordsfritt, säkert, en användare i v1 |
| Session | **JWT i httpOnly cookie** | Enkel sessionhantering efter WebAuthn-verifiering |
| Hosting | **Vercel** (Pro) | Zero-config deploy, edge functions, KV integrerat |
| i18n | **next-intl** | Meddelandefiler per språk, SSR-kompatibelt |
| Styling | **Tailwind CSS** | Utility-first, snabb utveckling, tema med CSS-variabler |
| Ikoner | **Egna SVG-ikoner** (enheter) + **Lucide React** (UI-ikoner) | Studio-specifika enhetsikoner som fallback till Lucide |
| Export | **html-to-image** / Canvas API | PNG/PDF-export av diagram |
| Repo | **GitHub** | Open source, CI/CD via GitHub Actions → Vercel |

---

## 5. Features – MVP (v1)

### 5.1 Autentisering

- Första besöket: setup-wizard som registrerar en WebAuthn passkey.
- Efterföljande besök: inloggning med passkey (fingeravtryck/Face ID/PIN).
- En enda användare per installation.
- JWT-cookie med konfigurerbar livslängd.
- Alla `/editor`-routes skyddade. Publika routes (`/share/...`) öppna.

### 5.2 Projekthantering

- Skapa, redigera, ta bort projekt.
- Varje projekt har namn, beskrivning, och valfri ikon/färg.
- Projektlista som dashboard efter inloggning.
- Varje projekt har egna enhetstyper, signaltyper, canvasar och guide.

### 5.3 Canvas-editor (diagram)

#### 5.3.1 Enheter (noder)

**Fördefinierade enhetstyper med SVG-ikoner:**

| Kategori | Typer |
|---|---|
| Kameror | PTZ-kamera, studiokamera, actionkamera |
| Ljud | Mikrofon (mygg), mikrofon (hand), ljudmixer, trådlös mottagare, högtalare |
| Bild | Monitor/display, projektor |
| Datorer | Stationär PC, laptop, mini-PC, server |
| Routing/switching | Videomixer (ATEM-typ), enkel videomixer, HDMI-switch, nätverksswitch |
| Inspelning/streaming | SSD/hårddisk, streamingdestination (moln-ikon) |
| Kontroll | Stream Deck, surfplatta/iPad, fjärrkontroll |
| Övrigt | Generisk enhet (fallback) |

**Enhetsegenskaper:**
- Namn (t.ex. "Kamera 1")
- Typ (väljs från lista)
- Modell/beskrivning (fritext, t.ex. "Canon CR-N300")
- Portar (valfritt) – lista med namn, typ (in/ut), och signaltyp
- Anteckningar (fritext)
- Visuell storlek och position på canvas (automatiskt via React Flow)

**Användaren kan skapa egna enhetstyper** med:
- Namn och kategori
- Valfri ikon: ladda upp egen SVG, eller välj från Lucide-biblioteket

**Canvas-interaktion:**
- Dra enheter från en sidebar-palett till canvasen
- Flytta, markera, kopiera, ta bort enheter
- Multi-select och gruppflytt
- Dubbelklicka för att öppna egenskapspanel
- Auto-numrering vid placering (Kamera → Kamera 1, Kamera 2...)
- Undo/redo

#### 5.3.2 Kopplingar (kanter)

**Fördefinierade signaltyper:**

| Signaltyp | Standardfärg | Standardstil |
|---|---|---|
| HDMI | Orange (#D85A30) | Heldragen |
| SDI | Mörkblå (#185FA5) | Heldragen |
| Ethernet | Grön (#1D9E75) | Heldragen |
| USB | Lila (#7F77DD) | Heldragen |
| XLR / Analog ljud | Rosa (#D4537E) | Heldragen |
| Dante / AES67 | Teal (#0F6E56) | Heldragen |
| Styrning / WiFi | Grå (#9c9a92) | Streckad |
| Optisk fiber | Gul (#BA7517) | Heldragen |

**Kopplingens egenskaper:**
- Signaltyp (väljs från lista)
- Etikett/namn (fritext, t.ex. "HDMI in 1")
- Riktning: enkelriktad (pil), dubbelriktad (pilar båda ändar), ingen pil
- Visuell stil: heldragen/streckad (default per signaltyp men ändringsbart)
- Färg (default per signaltyp men ändringsbart)
- Signalväg-taggar (vilka signalvägar kopplingen tillhör)

**Användaren kan skapa egna signaltyper** med valfritt namn, färg och stil.

**Kopplings-interaktion:**
- Hovra över enhet → anslutningspunkter visas
- Dra från anslutningspunkt till annan enhet
- Om enheten har definierade portar: snappa till specifik port
- Om enheten inte har portar: koppla till enheten generellt
- Klicka på koppling för att redigera egenskaper

#### 5.3.3 Signalvägar och filtrering

- Definiera namngivna signalvägar per canvas (t.ex. "Avancerad sändning", "Enkel sändning")
- Varje koppling kan taggas med en eller flera signalvägar
- Toolbar med toggle-knappar för att visa/dölja signalvägar
- Kopplingar som inte tillhör aktiv signalväg tonas ner (opacity) eller döljs helt
- Möjlighet att skapa en helt separat canvas om en vy blir för komplex

#### 5.3.4 Canvas-funktioner

- Infinite canvas med zoom och pan (scroll + drag)
- Minimap (liten översiktsvy i hörnet)
- Snap-to-grid (valfritt)
- Rums-containers – streckade rektanglar med etikett (t.ex. "Studio", "Kontrollrum") som grupp
- Textannotationer direkt på canvasen
- Bakgrundsfärg/bild per rum-container (valfritt)

### 5.4 Guide-editor (textdokumentation)

- Kapitelbaserad struktur med sorterbar ordning (drag to reorder)
- TipTap-baserad rich text editor per kapitel
- Stöd för: rubriker (H2, H3, H4), fetstil, kursiv, punktlistor, numrerade listor, tabeller, horisontella linjer
- Autosave med debounce
- Förhandsvisning av hur det ser ut i publika vyn

### 5.5 Publik läs-vy (delning)

- URL-struktur: `/share/{project-id}`
- Ingen inloggning krävs
- Snygg, responsiv presentation med:
  - Fliknavigering: Diagram | Guide
  - Diagrammet renderat som interaktiv (zoom/pan men ej redigerbar) React Flow-vy
  - Signalvägsfiltrering tillgänglig även i läs-vy
  - Guiden renderad som snygg formatterad text
- Mobilanpassad från start
- Valfri: workspace-logotyp och projektnamn i header
- Delningslänk kan aktiveras/avaktiveras per projekt

### 5.6 Export

- PNG av aktuell canvas-vy (med vald signalväg-filtrering)
- Fullständig HTML-export (diagram + guide som fristående fil)
- PDF-export av guiden

### 5.7 Tema och anpassning

- Systemtema som default (följer OS light/dark)
- Manuell light/dark switch i header
- Workspace-logotyp (uppladdningsbar, visas i header och publik vy)
- Workspace-namn

### 5.8 Internationalisering (i18n)

- Alla UI-strängar i meddelandefiler (`/messages/sv.json`, `/messages/en.json`)
- Svenska och engelska klara vid launch
- Språkväljare i inställningar
- Användarens eget innehåll (enhetsnamn, guidetext) är språkoberoende

---

## 6. Icke-funktionella krav

### 6.1 Prestanda
- Canvas med 100+ noder och 200+ kanter ska rendera smidigt
- Autosave max 1 sekund efter senaste ändring (debounce)
- Publik vy: server-renderad (SSR) för snabb initial laddning

### 6.2 Tillgänglighet
- Tangentbordsnavigering i editor
- Aria-labels på interaktiva element
- Tillräcklig kontrast i både ljust och mörkt tema

### 6.3 Säkerhet
- WebAuthn eliminerar lösenordsattacker
- JWT-cookies httpOnly + secure + SameSite
- Publika routes exponerar enbart projekt med aktiv delning
- Inga API-nycklar eller credentials i frontend

### 6.4 Responsivitet
- Editor: desktop-first, fungerande men förenklad på tablet
- Publik vy: fullt responsiv, mobilvänlig
- Breakpoints: 640px (mobil), 1024px (tablet), 1280px (desktop)

---

## 7. Filstruktur

```
studioguide/
├── .github/
│   └── workflows/           # CI/CD
├── .reference/              # UI reference files (gitignored, local only, org-specific data)
│   ├── ui_reference_combined.html
│   ├── ui_reference_graphic.html
│   └── ui_reference_technical.html
├── docs/
│   └── PRD.md               # This document
├── messages/
│   ├── sv.json              # Svenska UI-strängar
│   └── en.json              # Engelska UI-strängar
├── public/
│   └── icons/               # Favicon, OG-image
├── src/
│   ├── app/
│   │   ├── layout.tsx       # Root layout med providers
│   │   ├── page.tsx         # Landing / login
│   │   ├── setup/
│   │   │   └── page.tsx     # Första-gångs WebAuthn-registrering
│   │   ├── editor/
│   │   │   ├── layout.tsx   # Editor shell (sidebar, header)
│   │   │   ├── page.tsx     # Dashboard (projektlista)
│   │   │   └── [projectId]/
│   │   │       ├── canvas/
│   │   │       │   └── [canvasId]/
│   │   │       │       └── page.tsx
│   │   │       └── guide/
│   │   │           └── page.tsx
│   │   ├── share/
│   │   │   └── [projectId]/
│   │   │       └── page.tsx  # Publik read-only vy
│   │   └── api/
│   │       ├── auth/
│   │       │   ├── register/route.ts
│   │       │   ├── login/route.ts
│   │       │   └── session/route.ts
│   │       ├── projects/
│   │       │   └── [...]/route.ts
│   │       ├── canvases/
│   │       │   └── [...]/route.ts
│   │       └── guide/
│   │           └── [...]/route.ts
│   ├── components/
│   │   ├── canvas/
│   │   │   ├── Canvas.tsx             # React Flow wrapper
│   │   │   ├── DeviceNode.tsx         # Custom node-komponent
│   │   │   ├── SignalEdge.tsx         # Custom edge-komponent
│   │   │   ├── DevicePalette.tsx      # Sidebar med enheter att dra ut
│   │   │   ├── PropertiesPanel.tsx    # Höger sidebar, egenskaper
│   │   │   ├── SignalPathFilter.tsx   # Signalväg-toggles
│   │   │   └── RoomContainer.tsx      # Grupperings-rektangel
│   │   ├── guide/
│   │   │   ├── GuideEditor.tsx        # TipTap wrapper
│   │   │   └── ChapterList.tsx        # Sorterbar kapitellista
│   │   ├── share/
│   │   │   ├── PublicCanvas.tsx       # Read-only diagram
│   │   │   └── PublicGuide.tsx        # Read-only guide
│   │   ├── ui/
│   │   │   ├── Button.tsx
│   │   │   ├── Dialog.tsx
│   │   │   ├── ThemeToggle.tsx
│   │   │   └── ...
│   │   └── icons/
│   │       ├── devices/               # SVG enhetsikoner
│   │       │   ├── PtzCamera.tsx
│   │       │   ├── AudioMixer.tsx
│   │       │   ├── Monitor.tsx
│   │       │   ├── Microphone.tsx
│   │       │   ├── DesktopPc.tsx
│   │       │   ├── Speaker.tsx
│   │       │   ├── Headphones.tsx
│   │       │   ├── Tablet.tsx
│   │       │   ├── StreamDeck.tsx
│   │       │   ├── Ssd.tsx
│   │       │   ├── VideoMixer.tsx
│   │       │   └── ...
│   │       └── index.ts               # Icon registry
│   ├── lib/
│   │   ├── kv.ts                      # Vercel KV helpers
│   │   ├── auth.ts                    # WebAuthn logic
│   │   ├── session.ts                 # JWT session
│   │   ├── defaults.ts                # Default enhets- och signaltyper
│   │   └── export.ts                  # Export-funktioner
│   ├── hooks/
│   │   ├── useCanvas.ts               # Canvas state management
│   │   ├── useAutoSave.ts             # Debounced auto-save
│   │   └── useProject.ts              # Project data fetching
│   └── types/
│       ├── workspace.ts
│       ├── project.ts
│       ├── canvas.ts
│       ├── guide.ts
│       └── auth.ts
├── tailwind.config.ts
├── next.config.ts
├── package.json
├── README.md
├── LICENSE                             # MIT
├── CONTRIBUTING.md
└── .gitignore                          # Must include: .reference/
```

---

## 8. Datamodeller (TypeScript)

```typescript
// Workspace
interface Workspace {
  id: string
  name: string
  logo_url?: string
  theme: 'system' | 'light' | 'dark'
  locale: 'sv' | 'en'
  created_at: string
  updated_at: string
}

// Project
interface Project {
  id: string
  workspace_id: string
  name: string
  description?: string
  sharing_enabled: boolean
  share_slug: string
  created_at: string
  updated_at: string
}

// Canvas
interface Canvas {
  id: string
  project_id: string
  name: string
  nodes: CanvasNode[]
  edges: CanvasEdge[]
  signal_paths: SignalPath[]
  viewport: { x: number; y: number; zoom: number }
  created_at: string
  updated_at: string
}

// Node (enhet)
interface CanvasNode {
  id: string
  type: string              // enhetstyp-ID
  position: { x: number; y: number }
  data: {
    label: string           // visningsnamn
    model?: string          // modellbeskrivning
    notes?: string          // fritext
    ports?: Port[]          // valfritt
    custom_icon_svg?: string // om egen ikon
  }
  width?: number
  height?: number
  parent_id?: string        // om inuti en rum-container
}

// Port
interface Port {
  id: string
  name: string              // t.ex. "HDMI Out 1"
  direction: 'input' | 'output' | 'bidirectional'
  signal_type?: string      // signaltyp-ID
}

// Edge (koppling)
interface CanvasEdge {
  id: string
  source: string            // nod-ID
  target: string            // nod-ID
  source_port?: string      // port-ID (valfritt)
  target_port?: string      // port-ID (valfritt)
  data: {
    signal_type: string     // signaltyp-ID
    label?: string          // etikett
    direction: 'forward' | 'backward' | 'both' | 'none'
    style: 'solid' | 'dashed'
    color?: string          // override av signaltypens default
    signal_paths: string[]  // IDs för signalvägar denna koppling tillhör
  }
}

// Signalväg
interface SignalPath {
  id: string
  name: string              // t.ex. "Avancerad sändning"
  description?: string
  color?: string            // valfri färg för toggle-knapp
}

// Enhetstyp
interface DeviceType {
  id: string
  name: string
  category: string          // "cameras" | "audio" | "video" | "computers" | "routing" | "recording" | "control" | "other"
  icon: 'builtin' | 'lucide' | 'custom'
  icon_ref: string          // komponentnamn, lucide-namn, eller SVG-sträng
  default_ports?: Port[]
  is_builtin: boolean
}

// Signaltyp
interface SignalType {
  id: string
  name: string
  color: string
  style: 'solid' | 'dashed'
  default_direction: 'forward' | 'both' | 'none'
  is_builtin: boolean
}

// Guide
interface GuideSection {
  id: string
  project_id: string
  title: string
  content_html: string
  order: number
}
```

---

## 9. API-design

Alla API-routes under `/api/` kräver giltig JWT-session utom de publika endpoints.

```
POST   /api/auth/register          # Registrera WebAuthn passkey (setup)
POST   /api/auth/login/options      # Hämta login-challenge
POST   /api/auth/login/verify       # Verifiera passkey, returnera JWT
DELETE /api/auth/session             # Logga ut

GET    /api/projects                 # Lista alla projekt
POST   /api/projects                 # Skapa projekt
GET    /api/projects/:id             # Hämta projekt-meta
PATCH  /api/projects/:id             # Uppdatera projekt
DELETE /api/projects/:id             # Ta bort projekt

GET    /api/projects/:id/canvases            # Lista canvasar
POST   /api/projects/:id/canvases            # Skapa canvas
GET    /api/projects/:id/canvases/:cid       # Hämta canvas (noder + kanter)
PUT    /api/projects/:id/canvases/:cid       # Spara canvas (auto-save)
DELETE /api/projects/:id/canvases/:cid       # Ta bort canvas

GET    /api/projects/:id/guide               # Hämta alla guidesektioner
PUT    /api/projects/:id/guide               # Spara alla guidesektioner
POST   /api/projects/:id/guide/sections      # Lägg till sektion
DELETE /api/projects/:id/guide/sections/:sid  # Ta bort sektion

GET    /api/projects/:id/device-types        # Enhetstyper (built-in + custom)
POST   /api/projects/:id/device-types        # Skapa egen enhetstyp
DELETE /api/projects/:id/device-types/:tid   # Ta bort egen enhetstyp

GET    /api/projects/:id/signal-types        # Signaltyper (built-in + custom)
POST   /api/projects/:id/signal-types        # Skapa egen signaltyp
DELETE /api/projects/:id/signal-types/:tid   # Ta bort egen signaltyp

# Publik (ingen auth)
GET    /api/share/:slug                      # Hämta projekt-data för publik vy
```

---

## 10. UX-flöden

### 10.1 Första besöket (setup)
1. Användaren öppnar appen → ser välkomstskärm
2. Fyller i workspace-namn → registrerar passkey
3. Redirectas till dashboard (tom projektlista)
4. Skapar sitt första projekt

### 10.2 Canvas-redigering
1. Öppnar projekt → ser canvas (Excalidraw-inspirerat, minimalt UI)
2. Vänster sidebar: enhetskategorier i en kompakt palett
3. Drar ut enhet till canvasen → enheten placeras, auto-namnges
4. Hovrar över enhet → anslutningspunkter visas
5. Drar koppling till annan enhet → väljer signaltyp i popup
6. Klickar på enhet/koppling → höger panel med egenskaper öppnas
7. Ändringar auto-sparas

### 10.3 Guide-redigering
1. Navigerar till Guide-fliken i projektet
2. Ser kapitellista till vänster, editor till höger
3. Lägger till/tar bort/sorterar kapitel via drag-and-drop
4. Skriver i TipTap-editor med formatering
5. Ändringar auto-sparas

### 10.4 Dela projekt
1. Öppnar projektinställningar → Slår på delning
2. Kopierar publik URL
3. Mottagaren öppnar länken → ser snygg read-only vy
4. Kan navigera mellan diagram och guide
5. Kan filtrera signalvägar i diagrammet
6. Kan zooma/panorera i diagrammet

---

## 11. Designriktlinjer

### Övergripande känsla
- **Excalidraw-inspirerat UX**: minimalt, intuitivt, verktygen i vägen för ingenting
- **Professionell visuell stil**: rena linjer, inga sketchy/hand-drawn effekter
- **Studiokänsla**: de egna SVG-enhetsikonerna ger branschidentitet

### Tema
- Systemtema som default med manuell switch
- Ljust tema: vit/ljusgrå bakgrund, tydliga kontraster
- Mörkt tema: mörka ytor, dämpade färger, samma ikonuppsättning

### Canvas
- Ljus/mörk bakgrund med subtilt rutnät (valfritt snap)
- Enheter: vit/mörk kortstil med SVG-ikon ovanför namn
- Kopplingar: färgkodade enligt signaltyp, pilar vid riktning
- Rum-containers: streckad linje med etikett, lätt bakgrundsfärg
- Signalväg-filter: toolbar med toggle-pills, aktiv väg markerad

### Publik vy
- Ren, professionell layout liknande den HTML-dokumentation vi redan byggt
- Fliknavigering: Diagram | Guide
- Workspace-logotyp i header
- Responsiv för mobil

---

## 12. Framtida features (backlog, ej v1)

- Anteckningar/kommentarer direkt på canvas-enheter
- Koppling mellan guide och canvas (klicka enhet → visa beskrivning)
- Versionshistorik / undo på projektnivå
- Import/export av enhetstyps-bibliotek mellan projekt
- Samarbetsredigering i realtid (multiplayer cursors)
- Managed hosting med organisationskonton
- Fler användare med rollbaserad åtkomst
- Kabellista / patchschema (auto-genererat från kopplingar)
- Mobilapp (PWA)
- AI-assisterad dokumentation (generera guidetext från diagram)
- EasySchematic-inspirerad smart edge routing med A*-pathfinding
- Foto-bilaga på enheter (ladda upp bild av faktisk utrustning)

---

## 13. Utvecklingsordning (förslag)

### Sprint 1: Grundstruktur
- Next.js-projekt med Tailwind, next-intl (sv + en)
- Vercel KV-integration
- WebAuthn setup + login
- Grundläggande layout (header, sidebar shell)

### Sprint 2: Projekthantering
- Dashboard med projektlista
- Skapa / redigera / ta bort projekt
- Workspace-inställningar (namn, logotyp, tema)

### Sprint 3: Canvas MVP
- React Flow-integration med custom DeviceNode
- Enhetskatalog med SVG-ikoner i sidebar
- Drag-and-drop från palett till canvas
- Kopplingar med signaltyp-val
- Auto-save till Vercel KV

### Sprint 4: Canvas avancerat
- Egenskapspanel (höger sidebar)
- Portar på enheter
- Signalvägar med filtrering
- Rum-containers
- Undo/redo

### Sprint 5: Guide-editor
- TipTap-integration
- Kapitelhantering med sortering
- Auto-save

### Sprint 6: Publik vy & delning
- Read-only render av canvas (React Flow)
- Read-only render av guide
- Delningsinställningar per projekt
- Responsiv mobilvy

### Sprint 7: Export & polish
- PNG-export av canvas
- HTML/PDF-export av guide
- Custom enhets- och signaltyper
- UI-polish och bugfixar

---

*Dokumentet senast uppdaterat: april 2026*
