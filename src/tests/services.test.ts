import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { MeetMemoDB } from '../services/database';
import {
  createEventRecord,
  deleteEventRecord,
  listEvents,
  setActiveEventRecord,
} from '../services/eventService';
import { createMeetingRecord, listMeetings, toggleMeetingFollowUp } from '../services/meetingService';
import {
  createPersonWithMeeting,
  deletePersonRecord,
  listPeople,
} from '../services/personService';
import {
  deletePhoto,
  getPhotoRecord,
  isSupportedImageType,
  savePhotoBlob,
} from '../services/photoService';
import { searchPeopleWithFuse } from '../services/searchService';
import { DEMO_DATASET } from '../data/demoData';
import type { EnrichedMeeting } from '../types/meetmemo';

describe('MeetMemo IndexedDB services', () => {
  let testDb: MeetMemoDB;

  beforeEach(async () => {
    testDb = new MeetMemoDB(`MeetMemoTestDB_${crypto.randomUUID()}`);
    await testDb.open();
  });

  it('creates events, enforces single active event, and prevents orphaned meetings on delete', async () => {
    const evt1 = await createEventRecord(
      { name: 'Codex Mumbai', location: 'Mumbai', date: '2026-12-27', isActive: true },
      testDb
    );
    const evt2 = await createEventRecord(
      { name: 'React India', location: 'Goa', date: '2026-11-15', isActive: true },
      testDb
    );

    const allEvents = await listEvents(testDb);
    expect(allEvents).toHaveLength(2);
    expect(allEvents.find((e) => e.id === evt1.id)?.isActive).toBe(false);
    expect(allEvents.find((e) => e.id === evt2.id)?.isActive).toBe(true);

    await setActiveEventRecord(evt1.id, testDb);
    const afterSwitch = await listEvents(testDb);
    expect(afterSwitch.find((e) => e.id === evt1.id)?.isActive).toBe(true);

    const { person } = await createPersonWithMeeting(
      {
        name: 'Ananya Patel',
        socialLinks: [],
        tags: ['Portfolio'],
        eventId: evt1.id,
        metAt: '2026-12-27',
        notes: 'Offered to review my portfolio.',
      },
      testDb
    );

    expect(await listPeople(testDb)).toHaveLength(1);
    expect(await listMeetings(testDb)).toHaveLength(1);

    // Deleting evt1 removes its meetings and promotes evt2 to active
    await deleteEventRecord(evt1.id, testDb);
    expect(await listMeetings(testDb)).toHaveLength(0);
    const remaining = await listEvents(testDb);
    expect(remaining).toHaveLength(1);
    expect(remaining[0].isActive).toBe(true);
    expect((await listPeople(testDb))[0].id).toBe(person.id);
  });

  it('supports multiple meetings per person and cascades person + photo deletion', async () => {
    const evt1 = await createEventRecord(
      { name: 'Codex Mumbai', location: 'Mumbai', date: '2026-12-27', isActive: true },
      testDb
    );
    const evt2 = await createEventRecord(
      { name: 'SaaS Summit', location: 'Bengaluru', date: '2026-12-12', isActive: false },
      testDb
    );

    const photo = await savePhotoBlob(new Blob(['fake-image'], { type: 'image/jpeg' }), testDb);
    expect(await getPhotoRecord(photo.id, testDb)).toBeDefined();

    const { person, meeting } = await createPersonWithMeeting(
      {
        name: 'Rahul Sharma',
        jobTitle: 'AI Engineer',
        socialLinks: [{ platform: 'github', url: 'https://github.com/rahul' }],
        tags: ['RAG'],
        photoId: photo.id,
        eventId: evt1.id,
        metAt: '2026-12-27',
        notes: 'Discussed agentic AI.',
        followUpAction: 'Share repo',
      },
      testDb
    );

    await createMeetingRecord(
      {
        personId: person.id,
        eventId: evt2.id,
        metAt: '2026-12-12',
        notes: 'Met at LLM panel.',
        tags: ['LLM'],
      },
      testDb
    );

    const meetings = await listMeetings(testDb);
    expect(meetings).toHaveLength(2);

    const toggled = await toggleMeetingFollowUp(meeting.id, testDb);
    expect(toggled?.followUpStatus).toBe('completed');

    await deletePersonRecord(person.id, testDb);
    expect(await listPeople(testDb)).toHaveLength(0);
    expect(await listMeetings(testDb)).toHaveLength(0);
    expect(await getPhotoRecord(photo.id, testDb)).toBeUndefined();
  });

  it('validates image MIME types and deletes photos cleanly', async () => {
    expect(isSupportedImageType('image/jpeg')).toBe(true);
    expect(isSupportedImageType('image/png')).toBe(true);
    expect(isSupportedImageType('application/pdf')).toBe(false);

    const rec = await savePhotoBlob(new Blob(['abc'], { type: 'image/png' }), testDb);
    expect(await getPhotoRecord(rec.id, testDb)).toBeDefined();
    await deletePhoto(rec.id, testDb);
    expect(await getPhotoRecord(rec.id, testDb)).toBeUndefined();
  });
});

describe('Fuse.js weighted search service', () => {
  const personMap = new Map(DEMO_DATASET.people.map((p) => [p.id, p]));
  const eventMap = new Map(DEMO_DATASET.events.map((e) => [e.id, e]));
  const enriched: EnrichedMeeting[] = DEMO_DATASET.meetings.map((m) => ({
    ...m,
    person: personMap.get(m.personId)!,
    event: eventMap.get(m.eventId)!,
  }));

  it('retrieves Ananya Patel when searching for "portfolio" without her name', () => {
    const res = searchPeopleWithFuse(DEMO_DATASET.people, enriched, 'portfolio');
    expect(res.length).toBeGreaterThan(0);
    expect(res[0].person.name).toBe('Ananya Patel');
    expect(res[0].matchedMeetings[0].notes.toLowerCase()).toContain('portfolio');
  });

  it('retrieves Arjun Mehta for "Kubernetes" and Rohan Desai for "resume referral"', () => {
    const kube = searchPeopleWithFuse(DEMO_DATASET.people, enriched, 'Kubernetes');
    expect(kube[0].person.name).toBe('Arjun Mehta');

    const referral = searchPeopleWithFuse(DEMO_DATASET.people, enriched, 'resume referral');
    expect(referral[0].person.name).toBe('Rohan Desai');
  });

  it('filters accurately by eventId and month name', () => {
    const blr = searchPeopleWithFuse(DEMO_DATASET.people, enriched, '', {
      eventId: 'evt-saas-blr',
    });
    expect(blr).toHaveLength(1);
    expect(blr[0].person.name).toBe('Rahul Sharma');

    const dec = searchPeopleWithFuse(DEMO_DATASET.people, enriched, 'December');
    expect(dec.length).toBeGreaterThanOrEqual(5);
  });
});
