import crypto from 'node:crypto';
import { seedDatabase } from './db.mjs';

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

async function readJsonBody(req, maxBytes = 8 * 1024 * 1024) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > maxBytes) {
      throw new Error('Payload too large');
    }
    chunks.push(chunk);
  }
  const text = Buffer.concat(chunks).toString('utf8');
  if (!text) return {};
  return JSON.parse(text);
}

function mapEventRow(row) {
  return {
    id: row.id,
    name: row.name,
    location: row.location,
    date: row.date,
    description: row.description ?? undefined,
    isActive: Boolean(row.isActive),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function mapPersonRow(row) {
  return {
    id: row.id,
    name: row.name,
    company: row.company ?? undefined,
    jobTitle: row.jobTitle ?? undefined,
    email: row.email ?? undefined,
    phone: row.phone ?? undefined,
    socialLinks: JSON.parse(row.socialLinks || '[]'),
    tags: JSON.parse(row.tags || '[]'),
    photoId: row.photoId ?? undefined,
    photoUrl: row.photoId ? `/api/photos/${row.photoId}` : undefined,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function mapMeetingRow(row) {
  return {
    id: row.id,
    personId: row.personId,
    eventId: row.eventId,
    metAt: row.metAt,
    notes: row.notes,
    tags: JSON.parse(row.tags || '[]'),
    photoIds: JSON.parse(row.photoIds || '[]'),
    followUpAction: row.followUpAction ?? undefined,
    followUpDate: row.followUpDate ?? undefined,
    followUpStatus: row.followUpStatus,
    createdAt: row.createdAt,
  };
}

export function createApiHandler(db) {
  return async function handleRequest(req, res) {
    const url = new URL(req.url || '/', 'http://127.0.0.1');
    const pathname = url.pathname;
    const method = req.method || 'GET';

    try {
      if (method === 'GET' && pathname === '/api/health') {
        return sendJson(res, 200, { ok: true, engine: 'sqlite' });
      }

      if (method === 'GET' && pathname === '/api/state') {
        const events = db
          .prepare('SELECT * FROM events ORDER BY date DESC, createdAt DESC')
          .all()
          .map(mapEventRow);
        const people = db
          .prepare('SELECT * FROM people ORDER BY createdAt DESC')
          .all()
          .map(mapPersonRow);
        const meetings = db
          .prepare('SELECT * FROM meetings ORDER BY metAt DESC, createdAt DESC')
          .all()
          .map(mapMeetingRow);
        return sendJson(res, 200, { events, people, meetings });
      }

      // Events
      if (method === 'POST' && pathname === '/api/events') {
        const body = await readJsonBody(req);
        if (!body.name?.trim() || !body.location?.trim() || !body.date) {
          return sendJson(res, 400, { error: 'name, location, and date are required' });
        }
        const now = new Date().toISOString();
        const id = crypto.randomUUID();
        const isActive = Boolean(body.isActive);

        db.exec('BEGIN');
        try {
          if (isActive) {
            db.prepare('UPDATE events SET isActive = 0').run();
          }
          db.prepare(
            `INSERT INTO events (id, name, location, date, description, isActive, createdAt, updatedAt)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
          ).run(
            id,
            body.name.trim(),
            body.location.trim(),
            body.date,
            body.description?.trim() || null,
            isActive ? 1 : 0,
            now,
            now
          );
          db.exec('COMMIT');
        } catch (err) {
          db.exec('ROLLBACK');
          throw err;
        }

        const created = mapEventRow(db.prepare('SELECT * FROM events WHERE id = ?').get(id));
        return sendJson(res, 201, created);
      }

      const eventActivateMatch = pathname.match(/^\/api\/events\/([^/]+)\/activate$/);
      if (method === 'POST' && eventActivateMatch) {
        const id = decodeURIComponent(eventActivateMatch[1]);
        const now = new Date().toISOString();
        db.exec('BEGIN');
        try {
          db.prepare('UPDATE events SET isActive = 0').run();
          const info = db
            .prepare('UPDATE events SET isActive = 1, updatedAt = ? WHERE id = ?')
            .run(now, id);
          db.exec('COMMIT');
          if (info.changes === 0) return sendJson(res, 404, { error: 'Event not found' });
        } catch (err) {
          db.exec('ROLLBACK');
          throw err;
        }
        return sendJson(res, 200, { ok: true });
      }

      const eventIdMatch = pathname.match(/^\/api\/events\/([^/]+)$/);
      if (eventIdMatch) {
        const id = decodeURIComponent(eventIdMatch[1]);
        if (method === 'PATCH') {
          const existing = db.prepare('SELECT * FROM events WHERE id = ?').get(id);
          if (!existing) return sendJson(res, 404, { error: 'Event not found' });

          const body = await readJsonBody(req);
          const now = new Date().toISOString();
          const nextName = body.name !== undefined ? body.name.trim() : existing.name;
          const nextLocation =
            body.location !== undefined ? body.location.trim() : existing.location;
          const nextDate = body.date !== undefined ? body.date : existing.date;
          const nextDescription =
            body.description !== undefined
              ? body.description?.trim() || null
              : existing.description;
          const nextActive =
            body.isActive !== undefined ? (body.isActive ? 1 : 0) : existing.isActive;

          db.exec('BEGIN');
          try {
            if (body.isActive) {
              db.prepare('UPDATE events SET isActive = 0').run();
            }
            db.prepare(
              `UPDATE events SET name = ?, location = ?, date = ?, description = ?, isActive = ?, updatedAt = ? WHERE id = ?`
            ).run(nextName, nextLocation, nextDate, nextDescription, nextActive, now, id);
            db.exec('COMMIT');
          } catch (err) {
            db.exec('ROLLBACK');
            throw err;
          }

          return sendJson(res, 200, mapEventRow(db.prepare('SELECT * FROM events WHERE id = ?').get(id)));
        }

        if (method === 'DELETE') {
          db.exec('BEGIN');
          try {
            const info = db.prepare('DELETE FROM events WHERE id = ?').run(id);
            if (info.changes === 0) {
              db.exec('ROLLBACK');
              return sendJson(res, 404, { error: 'Event not found' });
            }
            const remaining = db.prepare('SELECT id, isActive FROM events ORDER BY date DESC').all();
            if (remaining.length > 0 && !remaining.some((e) => e.isActive)) {
              db.prepare('UPDATE events SET isActive = 1 WHERE id = ?').run(remaining[0].id);
            }
            db.exec('COMMIT');
          } catch (err) {
            db.exec('ROLLBACK');
            throw err;
          }
          return sendJson(res, 200, { ok: true });
        }
      }

      // People + Initial Meeting
      if (method === 'POST' && pathname === '/api/people') {
        const body = await readJsonBody(req);
        if (!body.name?.trim() || !body.notes?.trim() || !body.eventId) {
          return sendJson(res, 400, { error: 'name, eventId, and notes are required' });
        }

        const now = new Date().toISOString();
        const personId = crypto.randomUUID();
        const meetingId = crypto.randomUUID();
        let photoId = null;

        db.exec('BEGIN');
        try {
          if (body.photoBase64 && body.photoMimeType) {
            photoId = crypto.randomUUID();
            const buf = Buffer.from(body.photoBase64, 'base64');
            db.prepare(
              'INSERT INTO photos (id, data, mimeType, createdAt) VALUES (?, ?, ?, ?)'
            ).run(photoId, buf, body.photoMimeType, now);
          }

          db.prepare(
            `INSERT INTO people (id, name, company, jobTitle, email, phone, socialLinks, tags, photoId, createdAt, updatedAt)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          ).run(
            personId,
            body.name.trim(),
            body.company?.trim() || null,
            body.jobTitle?.trim() || null,
            body.email?.trim() || null,
            body.phone?.trim() || null,
            JSON.stringify(Array.isArray(body.socialLinks) ? body.socialLinks : []),
            JSON.stringify(Array.isArray(body.tags) ? body.tags : []),
            photoId,
            now,
            now
          );

          const followUpAction = body.followUpAction?.trim() || null;
          const followUpStatus = followUpAction
            ? body.followUpStatus || 'pending'
            : 'none';

          db.prepare(
            `INSERT INTO meetings (id, personId, eventId, metAt, notes, tags, photoIds, followUpAction, followUpDate, followUpStatus, createdAt)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          ).run(
            meetingId,
            personId,
            body.eventId,
            body.metAt || now.slice(0, 10),
            body.notes.trim(),
            JSON.stringify(Array.isArray(body.tags) ? body.tags : []),
            JSON.stringify(photoId ? [photoId] : []),
            followUpAction,
            body.followUpDate || null,
            followUpStatus,
            now
          );

          db.exec('COMMIT');
        } catch (err) {
          db.exec('ROLLBACK');
          throw err;
        }

        const person = mapPersonRow(db.prepare('SELECT * FROM people WHERE id = ?').get(personId));
        return sendJson(res, 201, person);
      }

      const personIdMatch = pathname.match(/^\/api\/people\/([^/]+)$/);
      if (personIdMatch) {
        const id = decodeURIComponent(personIdMatch[1]);
        if (method === 'PATCH') {
          const existing = db.prepare('SELECT * FROM people WHERE id = ?').get(id);
          if (!existing) return sendJson(res, 404, { error: 'Person not found' });

          const body = await readJsonBody(req);
          const now = new Date().toISOString();
          db.prepare(
            `UPDATE people SET name = ?, company = ?, jobTitle = ?, email = ?, phone = ?, socialLinks = ?, tags = ?, updatedAt = ? WHERE id = ?`
          ).run(
            body.name !== undefined ? body.name.trim() : existing.name,
            body.company !== undefined ? body.company?.trim() || null : existing.company,
            body.jobTitle !== undefined ? body.jobTitle?.trim() || null : existing.jobTitle,
            body.email !== undefined ? body.email?.trim() || null : existing.email,
            body.phone !== undefined ? body.phone?.trim() || null : existing.phone,
            body.socialLinks !== undefined
              ? JSON.stringify(body.socialLinks)
              : existing.socialLinks,
            body.tags !== undefined ? JSON.stringify(body.tags) : existing.tags,
            now,
            id
          );

          return sendJson(res, 200, mapPersonRow(db.prepare('SELECT * FROM people WHERE id = ?').get(id)));
        }

        if (method === 'DELETE') {
          const existing = db.prepare('SELECT photoId FROM people WHERE id = ?').get(id);
          if (!existing) return sendJson(res, 404, { error: 'Person not found' });

          db.exec('BEGIN');
          try {
            db.prepare('DELETE FROM people WHERE id = ?').run(id);
            if (existing.photoId) {
              db.prepare('DELETE FROM photos WHERE id = ?').run(existing.photoId);
            }
            db.exec('COMMIT');
          } catch (err) {
            db.exec('ROLLBACK');
            throw err;
          }
          return sendJson(res, 200, { ok: true });
        }
      }

      // Meetings
      if (method === 'POST' && pathname === '/api/meetings') {
        const body = await readJsonBody(req);
        if (!body.personId || !body.eventId || !body.notes?.trim()) {
          return sendJson(res, 400, { error: 'personId, eventId, and notes are required' });
        }
        const now = new Date().toISOString();
        const id = crypto.randomUUID();
        const followUpAction = body.followUpAction?.trim() || null;
        const followUpStatus = followUpAction
          ? body.followUpStatus || 'pending'
          : 'none';

        db.prepare(
          `INSERT INTO meetings (id, personId, eventId, metAt, notes, tags, photoIds, followUpAction, followUpDate, followUpStatus, createdAt)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        ).run(
          id,
          body.personId,
          body.eventId,
          body.metAt || now.slice(0, 10),
          body.notes.trim(),
          JSON.stringify(Array.isArray(body.tags) ? body.tags : []),
          JSON.stringify(Array.isArray(body.photoIds) ? body.photoIds : []),
          followUpAction,
          body.followUpDate || null,
          followUpStatus,
          now
        );

        return sendJson(res, 201, mapMeetingRow(db.prepare('SELECT * FROM meetings WHERE id = ?').get(id)));
      }

      const toggleMatch = pathname.match(/^\/api\/meetings\/([^/]+)\/toggle-followup$/);
      if (method === 'POST' && toggleMatch) {
        const id = decodeURIComponent(toggleMatch[1]);
        const existing = db.prepare('SELECT * FROM meetings WHERE id = ?').get(id);
        if (!existing) return sendJson(res, 404, { error: 'Meeting not found' });

        const nextStatus = existing.followUpStatus === 'completed' ? 'pending' : 'completed';
        db.prepare('UPDATE meetings SET followUpStatus = ? WHERE id = ?').run(nextStatus, id);
        return sendJson(res, 200, mapMeetingRow(db.prepare('SELECT * FROM meetings WHERE id = ?').get(id)));
      }

      const meetingIdMatch = pathname.match(/^\/api\/meetings\/([^/]+)$/);
      if (method === 'DELETE' && meetingIdMatch) {
        const id = decodeURIComponent(meetingIdMatch[1]);
        db.prepare('DELETE FROM meetings WHERE id = ?').run(id);
        return sendJson(res, 200, { ok: true });
      }

      // Photos
      const photoIdMatch = pathname.match(/^\/api\/photos\/([^/]+)$/);
      if (method === 'GET' && photoIdMatch) {
        const id = decodeURIComponent(photoIdMatch[1]);
        const row = db.prepare('SELECT data, mimeType FROM photos WHERE id = ?').get(id);
        if (!row) return sendJson(res, 404, { error: 'Photo not found' });
        const buf = Buffer.from(row.data);
        res.writeHead(200, {
          'Content-Type': row.mimeType,
          'Content-Length': buf.length,
          'Cache-Control': 'public, max-age=31536000, immutable',
        });
        return res.end(buf);
      }

      // Admin
      if (method === 'POST' && pathname === '/api/admin/restore-demo') {
        seedDatabase(db, true);
        return sendJson(res, 200, { ok: true });
      }

      if (method === 'POST' && pathname === '/api/admin/clear') {
        db.exec('BEGIN');
        try {
          db.exec('DELETE FROM meetings; DELETE FROM people; DELETE FROM events; DELETE FROM photos;');
          db.prepare("INSERT OR REPLACE INTO meta (key, value) VALUES ('seeded', '1')").run();
          db.exec('COMMIT');
        } catch (err) {
          db.exec('ROLLBACK');
          throw err;
        }
        return sendJson(res, 200, { ok: true });
      }

      return sendJson(res, 404, { error: 'Not found' });
    } catch (err) {
      return sendJson(res, 500, {
        error: err instanceof Error ? err.message : 'Internal server error',
      });
    }
  };
}
