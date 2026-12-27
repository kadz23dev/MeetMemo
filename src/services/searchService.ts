import Fuse from 'fuse.js';
import type { EnrichedMeeting, Person, SearchResultItem } from '../types/meetmemo';

interface SearchablePersonDocument {
  person: Person;
  meetings: EnrichedMeeting[];
  name: string;
  company: string;
  jobTitle: string;
  tags: string;
  notes: string;
  eventNames: string;
  eventLocations: string;
  meetingDates: string;
  meetingMonths: string;
  socialHandles: string;
}

function getMonthName(isoDate: string): string {
  const datePart = isoDate.slice(0, 10);
  const [y, m, d] = datePart.split('-').map(Number);
  if (!y || !m || !d) return '';
  return new Date(Date.UTC(y, m - 1, d)).toLocaleString('en-US', {
    month: 'long',
    timeZone: 'UTC',
  });
}

export function searchPeopleWithFuse(
  people: Person[],
  enrichedMeetings: EnrichedMeeting[],
  query: string,
  filters?: { eventId?: string; dateQuery?: string }
): SearchResultItem[] {
  const trimmed = query.trim();
  const eventFilter = filters?.eventId;
  const dateFilter = filters?.dateQuery?.trim().toLowerCase();

  // Filter meetings per person first according to event/date filters
  const docs: SearchablePersonDocument[] = [];

  for (const person of people) {
    const personMeetings = enrichedMeetings.filter((m) => m.personId === person.id);
    const filteredMeetings = personMeetings.filter((m) => {
      if (eventFilter && m.eventId !== eventFilter) return false;
      if (dateFilter) {
        const month = getMonthName(m.metAt).toLowerCase();
        if (!m.metAt.toLowerCase().includes(dateFilter) && !month.includes(dateFilter)) {
          return false;
        }
      }
      return true;
    });

    if ((eventFilter || dateFilter) && filteredMeetings.length === 0) {
      continue;
    }

    const activeMeetings = filteredMeetings.length > 0 ? filteredMeetings : personMeetings;
    docs.push({
      person,
      meetings: activeMeetings,
      name: person.name,
      company: person.company ?? '',
      jobTitle: person.jobTitle ?? '',
      tags: Array.from(
        new Set([...person.tags, ...activeMeetings.flatMap((m) => m.tags)])
      ).join(' '),
      notes: activeMeetings.map((m) => m.notes).join(' '),
      eventNames: activeMeetings.map((m) => m.event.name).join(' '),
      eventLocations: activeMeetings.map((m) => m.event.location).join(' '),
      meetingDates: activeMeetings.map((m) => m.metAt).join(' '),
      meetingMonths: activeMeetings.map((m) => getMonthName(m.metAt)).join(' '),
      socialHandles: person.socialLinks.map((s) => `${s.platform} ${s.url}`).join(' '),
    });
  }

  if (!trimmed) {
    return docs.map((doc) => ({
      person: doc.person,
      matchedMeetings: doc.meetings,
      matchReasons:
        doc.meetings.length > 0
          ? [`Met at ${doc.meetings[0].event.name}`]
          : ['Saved connection'],
      score: 1,
    }));
  }

  const fuse = new Fuse(docs, {
    includeScore: true,
    includeMatches: true,
    threshold: 0.38,
    ignoreLocation: true,
    minMatchCharLength: 2,
    keys: [
      { name: 'name', weight: 0.3 },
      { name: 'eventNames', weight: 0.2 },
      { name: 'notes', weight: 0.2 },
      { name: 'jobTitle', weight: 0.1 },
      { name: 'company', weight: 0.08 },
      { name: 'tags', weight: 0.08 },
      { name: 'eventLocations', weight: 0.06 },
      { name: 'meetingMonths', weight: 0.05 },
      { name: 'meetingDates', weight: 0.04 },
      { name: 'socialHandles', weight: 0.04 },
    ],
  });

  // Support multi-keyword search by running Fuse on the full query and also verifying multi-token coverage
  const tokens = trimmed.toLowerCase().split(/\s+/).filter(Boolean);
  const fuseResults = fuse.search(trimmed);

  // Fallback exact substring check for multi-keyword queries where Fuse's single-string match might miss cross-field tokens
  const docMap = new Map<string, { doc: SearchablePersonDocument; baseScore: number; matchedKeys: Set<string> }>();

  for (const res of fuseResults) {
    const matchedKeys = new Set<string>();
    for (const m of res.matches ?? []) {
      if (m.key) matchedKeys.add(m.key);
    }
    docMap.set(res.item.person.id, {
      doc: res.item,
      baseScore: 1 - (res.score ?? 0.5),
      matchedKeys,
    });
  }

  if (tokens.length > 1) {
    for (const doc of docs) {
      const combined = [
        doc.name,
        doc.company,
        doc.jobTitle,
        doc.tags,
        doc.notes,
        doc.eventNames,
        doc.eventLocations,
        doc.meetingDates,
        doc.meetingMonths,
        doc.socialHandles,
      ]
        .join(' ')
        .toLowerCase();

      if (tokens.every((t) => combined.includes(t)) && !docMap.has(doc.person.id)) {
        docMap.set(doc.person.id, {
          doc,
          baseScore: 0.72,
          matchedKeys: new Set<string>(),
        });
      }
    }
  }

  const labelMap: Record<string, string> = {
    name: 'Name match',
    eventNames: 'Event match',
    eventLocations: 'Location match',
    notes: 'Conversation note match',
    jobTitle: 'Role match',
    company: 'Company match',
    tags: 'Tag / interest match',
    meetingMonths: 'Month match',
    meetingDates: 'Date match',
    socialHandles: 'Social profile match',
  };

  const results: SearchResultItem[] = [];

  for (const { doc, baseScore, matchedKeys } of docMap.values()) {
    let rankBoost = 0;
    const lowerQ = trimmed.toLowerCase();

    if (doc.name.toLowerCase() === lowerQ) rankBoost += 2.0;
    else if (doc.name.toLowerCase().includes(lowerQ)) rankBoost += 0.8;

    if (doc.eventNames.toLowerCase().includes(lowerQ)) rankBoost += 0.5;

    const reasons = new Set<string>();
    for (const key of matchedKeys) {
      if (labelMap[key]) reasons.add(labelMap[key]);
    }
    if (reasons.size === 0) {
      if (doc.name.toLowerCase().includes(lowerQ)) reasons.add('Name match');
      if (doc.notes.toLowerCase().includes(lowerQ)) reasons.add('Conversation note match');
      if (doc.eventNames.toLowerCase().includes(lowerQ)) reasons.add('Event match');
      if (doc.tags.toLowerCase().includes(lowerQ)) reasons.add('Tag / interest match');
      if (reasons.size === 0) reasons.add('Fuzzy memory match');
    }

    const matchedMeetings = doc.meetings.filter((m) => {
      const mText = `${m.notes} ${m.event.name} ${m.event.location} ${m.metAt} ${getMonthName(m.metAt)} ${m.tags.join(' ')}`.toLowerCase();
      return tokens.some((tok) => mText.includes(tok));
    });

    results.push({
      person: doc.person,
      matchedMeetings: matchedMeetings.length > 0 ? matchedMeetings : doc.meetings,
      matchReasons: Array.from(reasons),
      score: baseScore + rankBoost,
    });
  }

  return results.sort((a, b) => b.score - a.score);
}
