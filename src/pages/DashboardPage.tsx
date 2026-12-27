import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  MapPin,
  Plus,
  Radio,
  Search,
  Users,
} from 'lucide-react';
import { useMeetMemo } from '../context/MeetMemoContext';
import { formatDisplayDate } from '../utils/validators';
import { ConnectionCard } from '../components/connections/ConnectionCard';
import { Avatar } from '../components/ui/Avatar';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';

export const DashboardPage: React.FC = () => {
  const {
    people,
    events,
    activeEvent,
    enrichedMeetings,
    toggleFollowUpStatus,
    notify,
  } = useMeetMemo();
  const navigate = useNavigate();
  const [quickQuery, setQuickQuery] = useState('');

  const pendingFollowUps = enrichedMeetings.filter((m) => m.followUpStatus === 'pending');

  const recentPeople = people.slice(0, 4).map((person) => ({
    person,
    latestMeeting: enrichedMeetings.find((m) => m.personId === person.id),
  }));

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = quickQuery.trim();
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  };

  return (
    <div className="space-y-6">
      {/* Header + Primary Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-zinc-950 uppercase">
            Overview
          </h1>
          <p className="text-sm font-medium text-zinc-700 mt-0.5">
            Recall people by the conversations, events, and moments you shared.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Button variant="secondary" onClick={() => navigate('/events/new')}>
            <CalendarDays className="h-4 w-4" aria-hidden="true" />
            <span>Create Event</span>
          </Button>
          <Button variant="primary" onClick={() => navigate('/people/new')}>
            <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            <span>Add Connection</span>
          </Button>
        </div>
      </div>

      {/* Global Search Bar */}
      <form onSubmit={handleSearchSubmit} className="relative">
        <label htmlFor="dashboard-global-search" className="sr-only">
          Search connections, events, or conversation notes
        </label>
        <Search
          className="h-4 w-4 text-zinc-950 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none stroke-[2.5]"
          aria-hidden="true"
        />
        <input
          id="dashboard-global-search"
          type="search"
          value={quickQuery}
          onChange={(e) => setQuickQuery(e.target.value)}
          placeholder='Search by note, event, role, or topic (e.g. "portfolio", "Kubernetes")...'
          className="nb-input w-full min-h-12 rounded-md pl-10 pr-24 py-2.5 text-sm font-medium text-zinc-950 placeholder:text-zinc-500"
        />
        <button
          type="submit"
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-sm bg-zinc-950 hover:bg-zinc-800 text-yellow-300 text-xs font-extrabold uppercase tracking-wide px-3.5 py-1.5 transition-colors"
        >
          Search
        </button>
      </form>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          to="/people"
          className="nb-card-interactive rounded-md bg-violet-200 p-4 block"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-zinc-950">
              Total Connections
            </span>
            <Users className="h-4 w-4 text-zinc-950 stroke-[2.25]" aria-hidden="true" />
          </div>
          <div className="mt-2 text-3xl font-extrabold font-mono text-zinc-950">
            {people.length}
          </div>
          <div className="mt-1 text-xs font-semibold text-zinc-800">Saved people & profiles</div>
        </Link>

        <Link
          to="/events"
          className="nb-card-interactive rounded-md bg-sky-200 p-4 block"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-zinc-950">
              Total Events
            </span>
            <CalendarDays className="h-4 w-4 text-zinc-950 stroke-[2.25]" aria-hidden="true" />
          </div>
          <div className="mt-2 text-3xl font-extrabold font-mono text-zinc-950">
            {events.length}
          </div>
          <div className="mt-1 text-xs font-semibold text-zinc-800">Meetups & conferences</div>
        </Link>

        <Link
          to="/follow-ups"
          className="nb-card-interactive rounded-md bg-yellow-300 p-4 block"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-zinc-950">
              Pending Follow-ups
            </span>
            <Clock className="h-4 w-4 text-zinc-950 stroke-[2.25]" aria-hidden="true" />
          </div>
          <div className="mt-2 text-3xl font-extrabold font-mono text-zinc-950">
            {pendingFollowUps.length}
          </div>
          <div className="mt-1 text-xs font-semibold text-zinc-800">Action items to complete</div>
        </Link>
      </div>

      {/* Active Event Banner */}
      {activeEvent && (
        <div className="rounded-md border-2 border-zinc-950 bg-emerald-200 p-4 shadow-[4px_4px_0px_#09090b] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Badge tone="emerald">
                <Radio className="h-3 w-3" aria-hidden="true" />
                Active Event
              </Badge>
              <span className="text-xs font-mono font-bold text-zinc-900">
                {formatDisplayDate(activeEvent.date)}
              </span>
            </div>
            <h2 className="mt-1.5 text-lg font-extrabold text-zinc-950 truncate">
              {activeEvent.name}
            </h2>
            <p className="text-xs font-bold text-zinc-800 flex items-center gap-1 mt-0.5">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{activeEvent.location} — new connections auto-link here</span>
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate(`/events/${activeEvent.id}`)}
            >
              Open Event
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate('/people/new')}
            >
              <Plus className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
              Add Person Here
            </Button>
          </div>
        </div>
      )}

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Connections */}
        <section className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-zinc-950">
              Recent Connections
            </h2>
            <Link
              to="/people"
              className="inline-flex items-center gap-1 text-xs font-extrabold text-zinc-950 underline decoration-2 underline-offset-2 hover:bg-yellow-300 px-1.5 py-0.5 rounded-sm"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {recentPeople.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No connections yet"
              description="Capture your first person at an event with a quick note about what you discussed."
              action={
                <Button onClick={() => navigate('/people/new')}>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Add Connection
                </Button>
              }
            />
          ) : (
            <div className="space-y-3.5">
              {recentPeople.map(({ person, latestMeeting }) => (
                <ConnectionCard
                  key={person.id}
                  person={person}
                  latestMeeting={latestMeeting}
                />
              ))}
            </div>
          )}
        </section>

        {/* Upcoming Follow-ups */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-zinc-950">
              Pending Follow-ups
            </h2>
            <Link
              to="/follow-ups"
              className="inline-flex items-center gap-1 text-xs font-extrabold text-zinc-950 underline decoration-2 underline-offset-2 hover:bg-yellow-300 px-1.5 py-0.5 rounded-sm"
            >
              <span>Manage</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {pendingFollowUps.length === 0 ? (
            <EmptyState
              icon={CheckCircle2}
              title="All caught up"
              description="No pending follow-ups right now. Add a follow-up action when logging a meeting."
            />
          ) : (
            <div className="nb-card rounded-md divide-y-2 divide-zinc-950">
              {pendingFollowUps.slice(0, 5).map((item) => (
                <div key={item.id} className="p-3.5 flex items-start gap-3">
                  <button
                    type="button"
                    aria-label={`Mark follow-up with ${item.person.name} complete`}
                    onClick={() => {
                      toggleFollowUpStatus(item.id);
                      notify(`Completed follow-up with ${item.person.name}`);
                    }}
                    className="mt-0.5 h-5 w-5 rounded-sm border-2 border-zinc-950 bg-white hover:bg-yellow-300 flex items-center justify-center shrink-0 transition-colors"
                  >
                    <span className="sr-only">Complete</span>
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <Avatar name={item.person.name} photoUrl={item.person.photoUrl} size="sm" />
                      <Link
                        to={`/people/${item.person.id}`}
                        className="text-xs font-extrabold text-zinc-950 hover:underline truncate"
                      >
                        {item.person.name}
                      </Link>
                    </div>
                    <p className="mt-1.5 text-xs font-medium text-zinc-900 leading-relaxed">
                      {item.followUpAction}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] font-bold text-zinc-600">
                      <span>{item.event.name}</span>
                      {item.followUpDate && (
                        <span className="font-mono">· Due {formatDisplayDate(item.followUpDate)}</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
