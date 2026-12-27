# TASKS.md — MeetMemo MVP Checklist

- [x] Initialize React + Vite + TypeScript + Tailwind CSS v4 project
- [x] Define TypeScript data model (`EventItem`, `Person`, `Meeting`, `PhotoRecord`)
- [x] Implement AppLayout with desktop sidebar + mobile bottom navigation
- [x] Implement Dashboard, Events, Event Detail, Connections, Quick Capture, Connection Detail, Search, Follow-ups, and Settings pages
- [x] Implement IndexedDB persistence via Dexie.js (`database.ts`, `eventService.ts`, `personService.ts`, `meetingService.ts`, `photoService.ts`)
- [x] Implement weighted fuzzy & multi-keyword search via Fuse.js (`searchService.ts`)
- [x] Add Vitest + `fake-indexeddb` automated tests (`src/tests/services.test.ts`)
- [x] Verify `npm run test` and `npm run build`
- [x] Verify running application in browser
