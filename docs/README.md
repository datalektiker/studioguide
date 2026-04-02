# Studioguide – Starter Kit

This folder contains everything needed to start building Studioguide with Claude Code.

## Files

### `studioguide_prd.md`
The complete Product Requirements Document. Covers vision, tech stack, features, data models, API design, file structure, UX flows, and sprint planning. **Start here.**

### `reference/`
UI reference files built during the design phase. Open these in a browser to see the visual direction.

- **`ui_reference_combined.html`** – The full documentation portal combining all three views (graphic diagrams, technical diagrams, written guide) with tab navigation. **This is the closest prototype of how the public share view (`/share/:id`) should look and feel.**

- **`ui_reference_graphic.html`** – Graphic system diagrams with SVG device icons (cameras, mixers, monitors etc.), color-coded signal connections, and signal flow layouts. **Extract the SVG icons from this file to create the React device icon components.**

- **`ui_reference_technical.html`** – Technical schematic diagrams with colored box-style nodes and connection lines. Shows the ATEM input/output mapping. **Reference for the more technical/schematic canvas rendering style.**

## Key design elements to reuse

### Device SVG icons
Found in `ui_reference_graphic.html`. Each device type has a hand-crafted SVG icon:
- PTZ Camera (with lens, body, base, tally light)
- Audio Mixer (with fader lines and knobs)
- Monitor/Display (with screen and stand)
- Microphone (lavalier and handheld)
- Desktop PC (with monitor and tower)
- Tablet/iPad
- Roland VR-1HD style mixer
- Streaming/cloud destination
- SSD/storage
- Speaker
- Headphones

### Signal type colors
```
HDMI:           #D85A30 (orange)
Ethernet:       #1D9E75 (green)
USB:            #7F77DD (purple)
XLR / Audio:    #D4537E (pink)
Control / WiFi: #9c9a92 (gray, dashed)
```

### CSS variables for theming
The reference files use CSS custom properties that work in both light and dark mode. Reuse the pattern with Tailwind.

## Repo setup

Place the files like this in your project:

```
studioguide/
├── docs/
│   └── PRD.md                              ← from studioguide_prd.md (public, in repo)
├── .reference/                              ← gitignored (local only)
│   ├── ui_reference_combined.html
│   ├── ui_reference_graphic.html
│   └── ui_reference_technical.html
├── .gitignore
└── ...
```

**Important:** The reference HTML files contain organization-specific studio data (equipment models, room layouts, signal paths) and must NOT be committed to the public repo. Add this to your `.gitignore`:

```gitignore
# Local UI reference files (contains org-specific data)
.reference/
```

The PRD (`docs/PRD.md`) is safe to commit – it describes the product, not your specific studio. It's valuable documentation for contributors.

## Getting started with Claude Code

1. Read the PRD thoroughly
2. Open the reference HTML files in a browser to understand the visual direction
3. Point Claude Code to the PRD: "Read docs/PRD.md and the files in .reference/ to understand what we're building"
4. Follow the sprint plan in section 13 of the PRD
5. Start with Sprint 1: project setup, auth, layout shell
