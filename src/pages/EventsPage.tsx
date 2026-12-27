import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, Plus, Search } from 'lucide-react';
import { useMeetMemo } from '../context/MeetMemoContext';
import { EventCard } from '../components/events/EventCard';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';

export const EventsPage: React.FC = () => {
  const { events, meetings, setActiveEvent, notify } = useMeetMemo();
  const navigate = useNavigate();
  const [filter, setFilter] = useState('');

  const filtered = events.filter((e) => {
    const q = filter.trim().toLowerCase();
    if (!q) return true;
    return (
      e.name.toLowerCase().includes(q) ||
      e.location.toLowerCase().includes(q) ||
      (e.description ?? '').toLowerCase().includes(q)
    );
  });

  const countForEvent = (eventId: string) =>
    new Set(meetings.filter((m) => m.eventId === eventId).map((m) => m.personId)).size;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-zinc-950 uppercase">
            Events
          </h1>
          <p className="text-sm font-medium text-zinc-700 mt-0.5">
            Set an active event to automatically tag new connections while networking.
          </p>
        </div>
        <Button onClick={() => navigate('/events/new')}>
          <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
          <span>Create Event</span>
        </Button>
      </div>

      {events.length > 0 && (
        <div className="relative max-w-md">
          <label htmlFor="filter-events" className="sr-only">
            Filter events
          </label>
          <Search
            className="h-4 w-4 text-zinc-950 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none stroke-[2.5]"
            aria-hidden="true"
          />
          <input
            id="filter-events"
            type="search"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter events by name or city..."
            className="nb-input w-full min-h-10 rounded-md pl-10 pr-3 py-2 text-sm font-medium text-zinc-950 placeholder:text-zinc-500"
          />
        </div>
      )}

      {filtered.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title={events.length === 0 ? 'No events created yet' : 'No matching events'}
          description={
            events.length === 0
              ? 'Create your first meetup, conference, or hackathon to start organizing connections.'
              : 'Try a different event name or location keyword.'
          }
          action={
            events.length === 0 ? (
              <Button onClick={() => navigate('/events/new')}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Create Event
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              connectionCount={countForEvent(event.id)}
              onSetActive={(id) => {
                setActiveEvent(id);
                notify(`Active event set to "${event.name}"`);
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};
