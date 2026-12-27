import Dexie, { type Table } from 'dexie';
import { DEMO_DATASET } from '../data/demoData';
import type { EventItem, Meeting, Person, PhotoRecord } from '../types/meetmemo';

export class MeetMemoDB extends Dexie {
  events!: Table<EventItem, string>;
  people!: Table<Person, string>;
  meetings!: Table<Meeting, string>;
  photos!: Table<PhotoRecord, string>;

  constructor(name = 'MeetMemoDB') {
    super(name);
    this.version(1).stores({
      events: 'id, name, location, date, isActive, createdAt',
      people: 'id, name, company, jobTitle, email, createdAt',
      meetings: 'id, personId, eventId, metAt, followUpStatus, followUpDate, createdAt',
      photos: 'id, createdAt',
    });
  }
}

export const db = new MeetMemoDB();

const SEED_FLAG_KEY = 'meetmemo.seeded.v1';

/**
 * Seeds the demo dataset once on first launch when the database is empty.
 */
export async function ensureInitialSeed(database: MeetMemoDB = db): Promise<void> {
  const alreadySeeded =
    typeof localStorage !== 'undefined' && localStorage.getItem(SEED_FLAG_KEY) === '1';
  if (alreadySeeded) return;

  const [eventCount, peopleCount] = await Promise.all([
    database.events.count(),
    database.people.count(),
  ]);

  if (eventCount === 0 && peopleCount === 0) {
    await database.transaction('rw', database.events, database.people, database.meetings, async () => {
      await database.events.bulkPut(DEMO_DATASET.events);
      await database.people.bulkPut(DEMO_DATASET.people);
      await database.meetings.bulkPut(DEMO_DATASET.meetings);
    });
  }

  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(SEED_FLAG_KEY, '1');
  }
}

export async function restoreDemoDataset(database: MeetMemoDB = db): Promise<void> {
  await database.transaction(
    'rw',
    database.events,
    database.people,
    database.meetings,
    database.photos,
    async () => {
      await database.events.clear();
      await database.people.clear();
      await database.meetings.clear();
      await database.photos.clear();
      await database.events.bulkPut(DEMO_DATASET.events);
      await database.people.bulkPut(DEMO_DATASET.people);
      await database.meetings.bulkPut(DEMO_DATASET.meetings);
    }
  );
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(SEED_FLAG_KEY, '1');
  }
}

export async function clearAllDatabaseTables(database: MeetMemoDB = db): Promise<void> {
  await database.transaction(
    'rw',
    database.events,
    database.people,
    database.meetings,
    database.photos,
    async () => {
      await database.events.clear();
      await database.people.clear();
      await database.meetings.clear();
      await database.photos.clear();
    }
  );
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem(SEED_FLAG_KEY, '1');
  }
}
