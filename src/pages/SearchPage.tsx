import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Sparkles, X } from 'lucide-react';
import { useMeetMemo } from '../context/MeetMemoContext';
import { ConnectionCard } from '../components/connections/ConnectionCard';
import { EmptyState } from '../components/ui/EmptyState';

const EXAMPLE_QUERIES = [
  'Portfolio',
  'Codex Mumbai',
  'AI engineer',
  'Kubernetes',
  'December',
  'Startup founder',
  'Resume referral',
];

export const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { events, searchConnections } = useMeetMemo();

  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [eventId, setEventId] = useState(searchParams.get('eventId') ?? '');
  const [dateQuery, setDateQuery] = useState('');

  const updateQuery = (nextQ: string) => {
    setQuery(nextQ);
    const params = new URLSearchParams();
    if (nextQ.trim()) params.set('q', nextQ.trim());
    if (eventId) params.set('eventId', eventId);
    setSearchParams(params, { replace: true });
  };

  const results = useMemo(
    () =>
      searchConnections(query, {
        eventId: eventId || undefined,
        dateQuery: dateQuery || undefined,
      }),
    [dateQuery, eventId, query, searchConnections]
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-zinc-950 uppercase">
          Recall & Search
        </h1>
        <p className="text-sm font-medium text-zinc-700 mt-0.5">
          Find people using partial memories — what you discussed, where you met, their role, or date.
        </p>
      </div>

      {/* Search Controls */}
      <div className="nb-card rounded-md p-4 space-y-3.5">
        <div className="relative">
          <label htmlFor="global-search-input" className="sr-only">
            Search memories
          </label>
          <Search
            className="h-4 w-4 text-zinc-950 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none stroke-[2.5]"
            aria-hidden="true"
          />
          <input
            id="global-search-input"
            type="search"
            autoFocus
            value={query}
            onChange={(e) => updateQuery(e.target.value)}
            placeholder='Try "portfolio", "Kubernetes", "Codex Mumbai", or "resume referral"...'
            className="nb-input w-full min-h-11 rounded-md pl-10 pr-9 py-2 text-sm font-medium text-zinc-950 placeholder:text-zinc-500"
          />
          {query && (
            <button
              type="button"
              onClick={() => updateQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-sm text-zinc-700 hover:bg-zinc-200"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="search-event-filter"
              className="block text-[11px] font-extrabold uppercase text-zinc-800 mb-1"
            >
              Filter by Event
            </label>
            <select
              id="search-event-filter"
              value={eventId}
              onChange={(e) => setEventId(e.target.value)}
              className="nb-input w-full min-h-9 rounded-md px-3 py-1.5 text-sm font-bold text-zinc-950"
            >
              <option value="">All Events</option>
              {events.map((evt) => (
                <option key={evt.id} value={evt.id}>
                  {evt.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="search-date-filter"
              className="block text-[11px] font-extrabold uppercase text-zinc-800 mb-1"
            >
              Filter by Date or Month
            </label>
            <input
              id="search-date-filter"
              type="text"
              value={dateQuery}
              onChange={(e) => setDateQuery(e.target.value)}
              placeholder="e.g. December or 2026-12-27"
              className="nb-input w-full min-h-9 rounded-md px-3 py-1.5 text-sm font-medium text-zinc-950 placeholder:text-zinc-500"
            />
          </div>
        </div>

        {/* Example Search Chips */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase text-zinc-950 mr-1">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Try:
          </span>
          {EXAMPLE_QUERIES.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => updateQuery(sample)}
              className={`rounded-sm px-2.5 py-1 text-xs font-bold border-2 border-zinc-950 shadow-[2px_2px_0px_#09090b] transition-colors ${
                query.toLowerCase() === sample.toLowerCase()
                  ? 'bg-yellow-300 text-zinc-950'
                  : 'bg-white text-zinc-950 hover:bg-violet-200'
              }`}
            >
              {sample}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      <div className="space-y-3.5">
        <div className="flex items-center justify-between text-xs font-bold text-zinc-700">
          <span className="font-mono">
            {results.length} {results.length === 1 ? 'connection' : 'connections'} found
          </span>
          {(query || eventId || dateQuery) && (
            <button
              type="button"
              onClick={() => {
                updateQuery('');
                setEventId('');
                setDateQuery('');
              }}
              className="text-zinc-950 underline decoration-2 font-extrabold hover:bg-yellow-300 px-1.5 py-0.5 rounded-sm"
            >
              Reset filters
            </button>
          )}
        </div>

        {results.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No matching memories found"
            description="Try fewer keywords, a broader topic, or clear the event/date filter."
          />
        ) : (
          <div className="space-y-3.5">
            {results.map((item) => (
              <ConnectionCard
                key={item.person.id}
                person={item.person}
                latestMeeting={item.matchedMeetings[0]}
                matchReasons={query.trim() ? item.matchReasons : undefined}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
