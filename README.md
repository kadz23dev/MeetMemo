# MeetMemo

> **Remember people, not just profiles.**

MeetMemo is a personal networking memory assistant built for developers, founders, students, recruiters, and community event attendees. Instead of storing isolated contact cards, MeetMemo organizes people around the **events**, **conversations**, **photos**, and **follow-up moments** that made the connection meaningful.

---

## Tech Stack

- **Frontend:** React 19, Vite, TypeScript, Tailwind CSS v4, React Router, Lucide React
- **Local Persistence:** IndexedDB via [Dexie.js](https://dexie.org/) (`MeetMemoDB`: `events`, `people`, `meetings`, `photos`)
- **Search:** Weighted fuzzy & multi-keyword search via [Fuse.js](https://www.fusejs.io/)
- **Testing:** Vitest + `fake-indexeddb`

---

## Local Setup

```bash
npm install
npm run dev
```

### Verification Commands

```bash
npm run test    # Run Vitest unit & IndexedDB persistence tests
npm run build   # Type-check (tsc -b) and build production static bundle
```

### Deployment (Vercel / Static Host)

The app is a pure client-side Vite SPA (`dist/`). Deploy directly to Vercel (`npm run build`, output directory `dist`) with SPA fallback routing enabled.

---

## Architecture & Privacy

- **Repository/Service Layer (`src/services/`):** All persistence is encapsulated behind `database.ts`, `eventService.ts`, `personService.ts`, `meetingService.ts`, `photoService.ts`, and `searchService.ts`, making future migration to Supabase/PostgreSQL straightforward without rewriting UI components.
- **Privacy-by-Default:** All contacts, notes, and compressed photographs are stored locally in the user's browser IndexedDB. No external APIs, tracking, scraping, or facial recognition are used.

---

## Future Scope (SaaS Roadmap)

### Phase 2 — Cloud Infrastructure
- Supabase authentication, PostgreSQL database, private object storage, Row-Level Security (RLS), multi-device sync, and encrypted backup/recovery.

### Phase 3 — AI Memory Engine
- OpenAI/compatible LLM integration, pgvector semantic search, hybrid keyword + semantic retrieval, voice-to-structured memory, automatic tag generation, and evidence-grounded follow-up suggestions.

### Phase 4 — Contextual Browser Extension
- Chrome & Edge Manifest V3 extension matching explicitly saved LinkedIn, GitHub, Instagram, and X profile URLs to surface contextual meeting memories without scraping.

### Phase 5 — Networking Intelligence
- Automatic event recaps, relationship timelines, calendar integration, business card OCR, JSON/vCard import & export, and follow-up reminders.

### Phase 6 — Commercial SaaS
- Free & Pro plans, usage-based AI limits, subscription billing, team workspaces, privacy controls, and observability.
