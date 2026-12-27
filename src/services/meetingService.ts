import { db, type MeetMemoDB } from './database';
import type { FollowUpStatus, Meeting } from '../types/meetmemo';

export interface CreateMeetingDTO {
  personId: string;
  eventId: string;
  metAt: string;
  notes: string;
  tags: string[];
  photoIds?: string[];
  followUpAction?: string;
  followUpDate?: string;
  followUpStatus?: FollowUpStatus;
}

export async function listMeetings(database: MeetMemoDB = db): Promise<Meeting[]> {
  const all = await database.meetings.toArray();
  return all.sort((a, b) => b.metAt.localeCompare(a.metAt));
}

export async function createMeetingRecord(
  input: CreateMeetingDTO,
  database: MeetMemoDB = db
): Promise<Meeting> {
  const meeting: Meeting = {
    id: crypto.randomUUID(),
    personId: input.personId,
    eventId: input.eventId,
    metAt: input.metAt,
    notes: input.notes.trim(),
    tags: input.tags,
    photoIds: input.photoIds ?? [],
    followUpAction: input.followUpAction?.trim() || undefined,
    followUpDate: input.followUpDate || undefined,
    followUpStatus: input.followUpAction?.trim()
      ? input.followUpStatus ?? 'pending'
      : 'none',
    createdAt: new Date().toISOString(),
  };

  await database.meetings.put(meeting);
  return meeting;
}

export async function toggleMeetingFollowUp(
  id: string,
  database: MeetMemoDB = db
): Promise<Meeting | undefined> {
  const existing = await database.meetings.get(id);
  if (!existing) return undefined;
  const nextStatus: FollowUpStatus =
    existing.followUpStatus === 'completed' ? 'pending' : 'completed';
  await database.meetings.update(id, { followUpStatus: nextStatus });
  return { ...existing, followUpStatus: nextStatus };
}

export async function deleteMeetingRecord(
  id: string,
  database: MeetMemoDB = db
): Promise<void> {
  await database.meetings.delete(id);
}
