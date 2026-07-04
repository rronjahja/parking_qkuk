# QKUK Parkingu — Visualization & Occupancy Management

Working prototype for the Prishtina University Clinical Center (QKUK) campus:
a public live map of all parking areas in a vivid, phone-first "fake 3D" top view,
a monitor console for one-tap status changes (fully audit-logged), and a rich 3D
layout builder — on the SAP BTP target stack (CAP Node.js, PostgreSQL-ready, XSUAA
roles) with a React + TypeScript + Three.js frontend. The UI is in Albanian.

## Key product decisions

- **Two statuses only**: E lirë (green) / E zënë (red). Monitors tap a spot to toggle.
- **Four entrances** (Hyrja Kryesore, Hipokrati, e Pediatrisë, Intendenti): the visitor
  picks the gate they came through; a pin marks them there and all guidance routes
  start from that gate along the campus roads.
- **Overview first**: floating badges over every lot show "X të lira · Y të zëna",
  plus the LED counter in the top bar for the whole campus.
- **Real 3D perspective camera**: free orbit around the campus (drone-shot feel) with
  guardrails — never below the ground, sensible zoom range. One finger orbits, two
  fingers zoom/pan on phones.
- **Clip-art realism**: asphalt roads with white dashed centerlines, zebra crosswalks,
  cream buildings with terracotta roofs + window bands, vivid grass, trees, traffic
  cones, construction areas, fences, warning triangles, a helipad, street lamps,
  benches, hydrants and a parked ambulance. Buildings carry individual windows on all
  four facades (GPU-instanced), rooftop AC units, entrance canopies, and a red cross
  on the main QKUK block. All of it is placeable in the layout builder (22 tools).
- **Light theme is the default** (vivid); dark remains available via the ☾ toggle.
- Cameras are physical and human-watched; the Monitor tab is the tool for that staff.

## Run it locally (Node.js ≥ 20)

```bash
npm run setup   # installs backend + frontend dependencies
npm run dev     # starts BOTH servers: API on :4004, UI on :5173
```

Open **http://localhost:5173** (port 4004 is the API only — no UI there).

| Tab          | Who            | Sign-in               |
| ------------ | -------------- | --------------------- |
| Gjej parking | public         | none                  |
| Monitorimi   | ParkingMonitor | monitor / monitor     |
| Plani        | LayoutDesigner | designer / designer   |

## Structure (unchanged layout, same small-file discipline)

CAP backend at the root (`db/` model, `srv/` services + WebSocket hub in `server.js`),
frontend in `app/web/` (api / store / realtime / three / modes / components / i18n).
The Albanian strings live in one file: `app/web/src/i18n/sq.ts`.
Seed data (110 spots, ~90 scenery elements traced from the QKUK satellite map) is in
`db/data/`. Deployment to SAP BTP via `mta.yaml` + `xs-security.json` as before.

## Honest MVP notes

- Spot counts per lot are estimated from the satellite image (no scale reference);
  positions and shapes trace the campus closely. Everything is editable in Plani.
- Guidance is a waypoint line along the roads from the chosen gate — not a full
  navigation graph.
- Layout versioning is snapshot-based; the WebSocket is broadcast-only and public.
