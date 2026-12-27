import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, CheckCircle2, Clock, MapPin } from 'lucide-react';
import { useMeetMemo } from '../context/MeetMemoContext';
import { formatDisplayDate } from '../utils/validators';
import { Avatar } from '../components/ui/Avatar';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';

export const FollowUpsPage: React.FC = () => {
  const { enrichedMeetings, toggleFollowUpStatus, notify } = useMeetMemo();
  const [tab, setTab] = useState<'pending' | 'completed'>('pending');

  const followUps = enrichedMeetings.filter(
    (m) => m.followUpAction && m.followUpStatus === tab
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-zinc-950 uppercase">
            Follow-ups
          </h1>
          <p className="text-sm font-medium text-zinc-700 mt-0.5">
            Keep promises you made at events — referrals, portfolio reviews, and intros.
          </p>
        </div>

        <div className="inline-flex rounded-md border-2 border-zinc-950 bg-white p-1 shadow-[3px_3px_0px_#09090b] self-start gap-1">
          <button
            type="button"
            onClick={() => setTab('pending')}
            className={`px-3 py-1.5 rounded-sm text-xs font-extrabold uppercase transition-colors ${
              tab === 'pending'
                ? 'bg-yellow-300 text-zinc-950 border-2 border-zinc-950'
                : 'text-zinc-700 border-2 border-transparent hover:bg-zinc-100'
            }`}
          >
            Pending
          </button>
          <button
            type="button"
            onClick={() => setTab('completed')}
            className={`px-3 py-1.5 rounded-sm text-xs font-extrabold uppercase transition-colors ${
              tab === 'completed'
                ? 'bg-emerald-300 text-zinc-950 border-2 border-zinc-950'
                : 'text-zinc-700 border-2 border-transparent hover:bg-zinc-100'
            }`}
          >
            Completed
          </button>
        </div>
      </div>

      {followUps.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title={tab === 'pending' ? 'No pending follow-ups' : 'No completed follow-ups yet'}
          description={
            tab === 'pending'
              ? 'You have completed all your follow-up actions.'
              : 'Completed follow-ups will appear here.'
          }
        />
      ) : (
        <div className="nb-card rounded-md divide-y-2 divide-zinc-950">
          {followUps.map((item) => (
            <div key={item.id} className="p-4 flex items-start gap-3.5">
              <button
                type="button"
                aria-label={
                  tab === 'pending'
                    ? `Mark follow-up with ${item.person.name} complete`
                    : `Reopen follow-up with ${item.person.name}`
                }
                onClick={() => {
                  toggleFollowUpStatus(item.id);
                  notify(
                    tab === 'pending'
                      ? `Completed follow-up with ${item.person.name}`
                      : `Reopened follow-up with ${item.person.name}`
                  );
                }}
                className={`mt-0.5 h-5 w-5 rounded-sm border-2 border-zinc-950 flex items-center justify-center shrink-0 transition-colors ${
                  tab === 'completed'
                    ? 'bg-emerald-400 text-zinc-950'
                    : 'bg-white hover:bg-yellow-300'
                }`}
              >
                {tab === 'completed' && <Check className="h-3.5 w-3.5 stroke-[3]" />}
              </button>

              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Avatar name={item.person.name} photoUrl={item.person.photoUrl} size="sm" />
                    <Link
                      to={`/people/${item.person.id}`}
                      className="text-sm font-extrabold text-zinc-950 hover:underline truncate"
                    >
                      {item.person.name}
                    </Link>
                    {item.person.company && (
                      <span className="text-xs font-bold text-zinc-600 truncate">
                        · {item.person.company}
                      </span>
                    )}
                  </div>

                  {item.followUpDate && (
                    <Badge tone={tab === 'completed' ? 'emerald' : 'amber'}>
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      <span className="font-mono">{formatDisplayDate(item.followUpDate)}</span>
                    </Badge>
                  )}
                </div>

                <p
                  className={`mt-2 text-sm font-medium ${
                    tab === 'completed' ? 'line-through text-zinc-500' : 'text-zinc-950'
                  }`}
                >
                  {item.followUpAction}
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs font-semibold text-zinc-700">
                  <Link
                    to={`/events/${item.event.id}`}
                    className="inline-flex items-center gap-1 hover:underline"
                  >
                    <MapPin className="h-3 w-3" aria-hidden="true" />
                    {item.event.name}
                  </Link>
                  <span className="truncate max-w-md">Note: &ldquo;{item.notes}&rdquo;</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
