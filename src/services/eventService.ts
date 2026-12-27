import { db, type MeetMemoDB } from './database';
import type { EventItem } from '../types/meetmemo';

export interface CreateEventDTO {
  name: string;
  location: string;
  date: string;
  description?: string;
  isActive?: boolean;
}

export async function listEvents(database: MeetMemoDB = db): Promise<EventItem[]> {
  const all = await database.events.toArray();
  return all.sort((a, b) => b.date.localeCompare(a.date));
}

export async function getEventById(
  id: string,
  database: MeetMemoDB = db
): Promise<EventItem | undefined> {
  return database.events.get(id);
}

export async function createEventRecord(
  input: CreateEventDTO,
  database: MeetMemoDB = db
): Promise<EventItem> {
  const now = new Date().toISOString();
  const newEvent: EventItem = {
    id: crypto.randomUUID(),
    name: input.name.trim(),
    location: input.location.trim(),
    date: input.date,
    description: input.description?.trim() || undefined,
    isActive: Boolean(input.isActive),
    createdAt: now,
    updatedAt: now,
  };

  await database.transaction('rw', database.events, async () => {
    if (newEvent.isActive) {
      await database.events.toCollection().modify({ isActive: false });
    }
    await database.events.put(newEvent);
  });

  return newEvent;
}

export async function updateEventRecord(
  id: string,
  patch: Partial<CreateEventDTO>,
  database: MeetMemoDB = db
): Promise<EventItem | undefined> {
  const existing = await database.events.get(id);
  if (!existing) return undefined;

  const updated: EventItem = {
    ...existing,
    name: patch.name !== undefined ? patch.name.trim() : existing.name,
    location: patch.location !== undefined ? patch.location.trim() : existing.location,
    date: patch.date !== undefined ? patch.date : existing.date,
    description:
      patch.description !== undefined
        ? patch.description.trim() || undefined
        : existing.description,
    isActive: patch.isActive !== undefined ? patch.isActive : existing.isActive,
    updatedAt: new Date().toISOString(),
  };

  await database.transaction('rw', database.events, async () => {
    if (patch.isActive) {
      await database.events.toCollection().modify({ isActive: false });
    }
    await database.events.put(updated);
  });

  return updated;
}

export async function setActiveEventRecord(
  id: string,
  database: MeetMemoDB = db
): Promise<void> {
  await database.transaction('rw', database.events, async () => {
    await database.events.toCollection().modify({ isActive: false });
    await database.events.update(id, {
      isActive: true,
      updatedAt: new Date().toISOString(),
    });
  });
}

export async function deleteEventRecord(
  id: string,
  database: MeetMemoDB = db
): Promise<void> {
  await database.transaction('rw', database.events, database.meetings, async () => {
    await database.events.delete(id);
    await database.meetings.where('eventId').equals(id).delete();

    const remaining = await database.events.toArray();
    if (remaining.length > 0 && !remaining.some((e) => e.isActive)) {
      await database.events.update(remaining[0].id, { isActive: true });
    }
  });
}
