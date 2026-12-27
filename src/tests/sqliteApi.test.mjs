import http from 'node:http';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { openMeetMemoDb, seedDatabase } from '../../server/db.mjs';
import { createApiHandler } from '../../server/app.mjs';

describe('MeetMemo SQLite REST API', () => {
  let server;
  let baseUrl;
  let db;

  beforeEach(async () => {
    db = openMeetMemoDb(':memory:');
    seedDatabase(db, false);
    server = http.createServer(createApiHandler(db));
    await new Promise((resolve) => {
      server.listen(0, '127.0.0.1', () => {
        const addr = server.address();
        if (addr && typeof addr === 'object') {
          baseUrl = `http://127.0.0.1:${addr.port}`;
        }
        resolve();
      });
    });
  });

  afterEach(async () => {
    await new Promise((resolve) => server.close(() => resolve()));
    db.close();
  });

  it('serves health and initial seeded SQLite state', async () => {
    const health = await fetch(`${baseUrl}/api/health`).then((r) => r.json());
    expect(health).toEqual({ ok: true, engine: 'sqlite' });

    const state = await fetch(`${baseUrl}/api/state`).then((r) => r.json());
    expect(state.events).toHaveLength(2);
    expect(state.people).toHaveLength(5);
    expect(state.meetings).toHaveLength(6);
  });

  it('creates people with photos, logs additional meetings, toggles follow-up, and cascades deletes', async () => {
    const createdPerson = await fetch(`${baseUrl}/api/people`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Mira Kulkarni',
        jobTitle: 'Product Lead',
        company: 'Acme',
        eventId: 'evt-codex-mumbai',
        metAt: '2026-12-27',
        notes: 'Discussed portfolio reviews.',
        tags: ['Portfolio'],
        photoBase64: Buffer.from('hello-img').toString('base64'),
        photoMimeType: 'image/png',
        followUpAction: 'Send portfolio link',
      }),
    }).then((r) => r.json());

    expect(createdPerson.name).toBe('Mira Kulkarni');
    expect(createdPerson.photoUrl).toMatch(/^\/api\/photos\//);

    const photoRes = await fetch(`${baseUrl}${createdPerson.photoUrl}`);
    expect(photoRes.status).toBe(200);
    expect(photoRes.headers.get('content-type')).toBe('image/png');

    const extraMeeting = await fetch(`${baseUrl}/api/meetings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        personId: createdPerson.id,
        eventId: 'evt-saas-blr',
        metAt: '2026-12-12',
        notes: 'Met earlier in Bengaluru.',
        tags: ['SaaS'],
        followUpAction: 'Follow up on SaaS pricing',
      }),
    }).then((r) => r.json());

    const toggled = await fetch(`${baseUrl}/api/meetings/${extraMeeting.id}/toggle-followup`, {
      method: 'POST',
    }).then((r) => r.json());
    expect(toggled.followUpStatus).toBe('completed');

    const delRes = await fetch(`${baseUrl}/api/people/${createdPerson.id}`, {
      method: 'DELETE',
    });
    expect(delRes.status).toBe(200);

    const photoAfterDelete = await fetch(`${baseUrl}${createdPerson.photoUrl}`);
    expect(photoAfterDelete.status).toBe(404);
  });

  it('cascades event deletion to meetings and promotes another active event', async () => {
    const delRes = await fetch(`${baseUrl}/api/events/evt-codex-mumbai`, {
      method: 'DELETE',
    });
    expect(delRes.status).toBe(200);

    const state = await fetch(`${baseUrl}/api/state`).then((r) => r.json());
    expect(state.events).toHaveLength(1);
    expect(state.events[0].id).toBe('evt-saas-blr');
    expect(state.events[0].isActive).toBe(true);
    expect(state.meetings).toHaveLength(1);
  });
});
