import { db, type MeetMemoDB } from './database';
import type { FollowUpStatus, Meeting, Person, SocialLink } from '../types/meetmemo';

export interface CreatePersonDTO {
  name: string;
  company?: string;
  jobTitle?: string;
  email?: string;
  phone?: string;
  socialLinks: SocialLink[];
  tags: string[];
  photoId?: string;
}

export interface CreateConnectionWithMeetingDTO extends CreatePersonDTO {
  eventId: string;
  metAt: string;
  notes: string;
  followUpAction?: string;
  followUpDate?: string;
  followUpStatus?: FollowUpStatus;
}

export async function listPeople(database: MeetMemoDB = db): Promise<Person[]> {
  const all = await database.people.toArray();
  return all.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getPersonById(
  id: string,
  database: MeetMemoDB = db
): Promise<Person | undefined> {
  return database.people.get(id);
}

export async function createPersonWithMeeting(
  input: CreateConnectionWithMeetingDTO,
  database: MeetMemoDB = db
): Promise<{ person: Person; meeting: Meeting }> {
  const now = new Date().toISOString();
  const person: Person = {
    id: crypto.randomUUID(),
    name: input.name.trim(),
    company: input.company?.trim() || undefined,
    jobTitle: input.jobTitle?.trim() || undefined,
    email: input.email?.trim() || undefined,
    phone: input.phone?.trim() || undefined,
    socialLinks: input.socialLinks.filter((l) => l.url.trim().length > 0),
    tags: input.tags,
    photoId: input.photoId,
    createdAt: now,
    updatedAt: now,
  };

  const meeting: Meeting = {
    id: crypto.randomUUID(),
    personId: person.id,
    eventId: input.eventId,
    metAt: input.metAt,
    notes: input.notes.trim(),
    tags: input.tags,
    photoIds: input.photoId ? [input.photoId] : [],
    followUpAction: input.followUpAction?.trim() || undefined,
    followUpDate: input.followUpDate || undefined,
    followUpStatus: input.followUpAction?.trim()
      ? input.followUpStatus ?? 'pending'
      : 'none',
    createdAt: now,
  };

  await database.transaction('rw', database.people, database.meetings, async () => {
    await database.people.put(person);
    await database.meetings.put(meeting);
  });

  return { person, meeting };
}

export async function updatePersonRecord(
  id: string,
  patch: Partial<Omit<Person, 'id' | 'createdAt' | 'photoUrl'>>,
  database: MeetMemoDB = db
): Promise<Person | undefined> {
  const existing = await database.people.get(id);
  if (!existing) return undefined;

  const updated: Person = {
    ...existing,
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  await database.people.put(updated);
  return updated;
}

export async function deletePersonRecord(
  id: string,
  database: MeetMemoDB = db
): Promise<void> {
  await database.transaction(
    'rw',
    database.people,
    database.meetings,
    database.photos,
    async () => {
      const person = await database.people.get(id);
      if (person?.photoId) {
        await database.photos.delete(person.photoId);
      }
      await database.meetings.where('personId').equals(id).delete();
      await database.people.delete(id);
    }
  );
}
