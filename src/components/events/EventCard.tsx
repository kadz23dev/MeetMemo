import React from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, MapPin, Radio, Users } from 'lucide-react';
import type { EventItem } from '../../types/meetmemo';
import { formatDisplayDate } from '../../utils/validators';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

interface EventCardProps {
  event: EventItem;
  connectionCount: number;
  onSetActive: (id: string) => void;
}

export const EventCard: React.FC<EventCardProps> = ({
  event,
  connectionCount,
  onSetActive,
}) => {
  return (
    <div
      className={`rounded-md border-2 border-zinc-950 p-4 shadow-[4px_4px_0px_#09090b] transition-all duration-100 ${
        event.isActive ? 'bg-emerald-100' : 'bg-white'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={`/events/${event.id}`}
              className="text-base font-extrabold text-zinc-950 hover:underline decoration-2 underline-offset-2 truncate"
            >
              {event.name}
            </Link>
            {event.isActive && (
              <Badge tone="emerald">
                <Radio className="h-3 w-3" aria-hidden="true" />
                Active
              </Badge>
            )}
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-bold text-zinc-800">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              {event.location}
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono">
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
              {formatDisplayDate(event.date)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              {connectionCount} {connectionCount === 1 ? 'connection' : 'connections'}
            </span>
          </div>

          {event.description && (
            <p className="mt-2.5 text-xs font-medium text-zinc-800 line-clamp-2 leading-relaxed">
              {event.description}
            </p>
          )}
        </div>
      </div>

      <div className="mt-4 pt-3 border-t-2 border-zinc-950 flex items-center justify-between gap-2">
        <Link
          to={`/events/${event.id}`}
          className="text-xs font-extrabold text-zinc-950 underline decoration-2 underline-offset-2 hover:bg-yellow-300 px-1.5 py-0.5 rounded-sm"
        >
          View connections →
        </Link>

        {!event.isActive && (
          <Button variant="secondary" size="sm" onClick={() => onSetActive(event.id)}>
            Set as Active
          </Button>
        )}
      </div>
    </div>
  );
};
