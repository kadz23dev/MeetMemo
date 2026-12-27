import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Users } from 'lucide-react';
import { useMeetMemo } from '../context/MeetMemoContext';
import { ConnectionCard } from '../components/connections/ConnectionCard';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';

export const PeoplePage: React.FC = () => {
  const { people, events, enrichedMeetings } = useMeetMemo();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [selectedEventId, setSelectedEventId] = useState('all');

  const filtered = people.filter((person) => {
    const personMeetings = enrichedMeetings.filter((m) => m.personId === person.id);
    if (selectedEventId !== 'all') {
      if (!personMeetings.some((m) => m.eventId === selectedEventId)) return false;
    }
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      person.name.toLowerCase().includes(q) ||
      (person.company ?? '').toLowerCase().includes(q) ||
      (person.jobTitle ?? '').toLowerCase().includes(q) ||
      person.tags.some((t) => t.toLowerCase().includes(q)) ||
      personMeetings.some((m) => m.notes.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-zinc-950 uppercase">
            Connections
          </h1>
          <p className="text-sm font-medium text-zinc-700 mt-0.5">
            {people.length} {people.length === 1 ? 'person' : 'people'} saved with event context.
          </p>
        </div>
        <Button onClick={() => navigate('/people/new')}>
          <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
          <span>Add Connection</span>
        </Button>
      </div>

      {people.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <label htmlFor="people-filter" className="sr-only">
              Filter connections
            </label>
            <Search
              className="h-4 w-4 text-zinc-950 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none stroke-[2.5]"
              aria-hidden="true"
            />
            <input
              id="people-filter"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by name, company, tag, or note..."
              className="nb-input w-full min-h-10 rounded-md pl-10 pr-3 py-2 text-sm font-medium text-zinc-950 placeholder:text-zinc-500"
            />
          </div>

          <div className="sm:w-64">
            <label htmlFor="people-event-filter" className="sr-only">
              Filter by event
            </label>
            <select
              id="people-event-filter"
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
              className="nb-input w-full min-h-10 rounded-md px-3 py-2 text-sm font-bold text-zinc-950"
            >
              <option value="all">All Events</option>
              {events.map((evt) => (
                <option key={evt.id} value={evt.id}>
                  {evt.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title={people.length === 0 ? 'No connections saved yet' : 'No matching connections'}
          description={
            people.length === 0
              ? 'Capture your first connection at an event to remember who they are and what you discussed.'
              : 'Try clearing your filter or searching across all events.'
          }
          action={
            people.length === 0 ? (
              <Button onClick={() => navigate('/people/new')}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add Connection
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-3.5">
          {filtered.map((person) => {
            const latestMeeting =
              selectedEventId !== 'all'
                ? enrichedMeetings.find(
                    (m) => m.personId === person.id && m.eventId === selectedEventId
                  )
                : enrichedMeetings.find((m) => m.personId === person.id);
            return (
              <ConnectionCard
                key={person.id}
                person={person}
                latestMeeting={latestMeeting}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};
