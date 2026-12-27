# AGENTS.md — MeetMemo Engineering Guide

## Architecture Rules
- **UI ↔ Service Separation:** React components and pages consume `useMeetMemo()` (`src/context/MeetMemoContext.tsx`), which delegates persistence to `src/services/*`. Do not call `db` directly from UI components.
- **Data Integrity:** Deleting an event removes its associated `meetings` and promotes another event to `isActive` if needed. Deleting a person removes their `meetings` and stored `photo` blob in a Dexie transaction.
- **URL Safety:** Always validate external social/website URLs with `isSafeExternalUrl()` (`http:` / `https:` only) before rendering clickable links.
- **Privacy:** Keep all data local to IndexedDB in MVP. Do not add facial recognition or profile scraping.
