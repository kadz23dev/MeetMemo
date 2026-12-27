import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Calendar, Clock, MapPin } from 'lucide-react';
import type { EnrichedMeeting, Person } from '../../types/meetmemo';
import { formatDisplayDate } from '../../utils/validators';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import { SocialLinksBar } from '../ui/SocialLinksBar';

interface ConnectionCardProps {
  person: Person;
  latestMeeting?: EnrichedMeeting;
  matchReasons?: string[];
}

export const ConnectionCard: React.FC<ConnectionCardProps> = ({
  person,
  latestMeeting,
  matchReasons,
}) => {
  const navigate = useNavigate();

  return (
    <article
      onClick={() => navigate(`/people/${person.id}`)}
      className="nb-card-interactive group cursor-pointer rounded-md p-4"
    >
      <div className="flex items-start gap-3.5">
        <Avatar name={person.name} photoUrl={person.photoUrl} size="lg" />

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="text-base font-extrabold text-zinc-950 truncate">
                <Link
                  to={`/people/${person.id}`}
                  onClick={(e) => e.stopPropagation()}
                  className="hover:underline decoration-2 underline-offset-2 focus:outline-none"
                >
                  {person.name}
                </Link>
              </h3>
              {(person.jobTitle || person.company) && (
                <p className="text-xs font-semibold text-zinc-700 truncate mt-0.5">
                  {[person.jobTitle, person.company].filter(Boolean).join(' · ')}
                </p>
              )}
            </div>

            {latestMeeting?.followUpStatus === 'pending' && (
              <Badge tone="amber">
                <Clock className="h-3 w-3" aria-hidden="true" />
                Follow-up
              </Badge>
            )}
          </div>

          {latestMeeting && (
            <div className="mt-2.5 rounded-sm bg-[#FAF7F0] border-2 border-zinc-950 px-3 py-2">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-bold text-zinc-800">
                <span className="inline-flex items-center gap-1 text-zinc-950">
                  <MapPin className="h-3 w-3" aria-hidden="true" />
                  {latestMeeting.event.name}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-zinc-700">
                  <Calendar className="h-3 w-3" aria-hidden="true" />
                  {formatDisplayDate(latestMeeting.metAt)}
                </span>
              </div>
              <p className="mt-1 text-xs font-medium text-zinc-900 line-clamp-2 leading-relaxed">
                {latestMeeting.notes}
              </p>
            </div>
          )}

          {matchReasons && matchReasons.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {matchReasons.map((reason) => (
                <Badge key={reason} tone="indigo">
                  {reason}
                </Badge>
              ))}
            </div>
          )}

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {person.tags.slice(0, 3).map((tag) => (
                <Badge key={tag} tone="neutral">
                  {tag}
                </Badge>
              ))}
              {person.tags.length > 3 && (
                <Badge tone="neutral">+{person.tags.length - 3}</Badge>
              )}
            </div>

            <SocialLinksBar links={person.socialLinks} compact />
          </div>
        </div>
      </div>
    </article>
  );
};
