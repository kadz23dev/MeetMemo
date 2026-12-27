import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  Edit3,
  MapPin,
  Plus,
  Radio,
  Trash2,
  Users,
} from 'lucide-react';
import { useMeetMemo } from '../context/MeetMemoContext';
import { formatDisplayDate } from '../utils/validators';
import { ConnectionCard } from '../components/connections/ConnectionCard';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { EmptyState } from '../components/ui/EmptyState';

export const EventDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    events,
    enrichedMeetings,
    setActiveEvent,
    updateEvent,
    deleteEvent,
    notify,
  } = useMeetMemo();

  const event = events.find((e) => e.id === id);

  const [isEditing, setIsEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [editName, setEditName] = useState(event?.name ?? '');
  const [editLocation, setEditLocation] = useState(event?.location ?? '');
  const [editDate, setEditDate] = useState(event?.date ?? '');
  const [editDescription, setEditDescription] = useState(event?.description ?? '');

  if (!event) {
    return (
      <EmptyState
        icon={CalendarDays}
        title="Event not found"
        description="This event may have been deleted."
        action={<Button onClick={() => navigate('/events')}>Back to Events</Button>}
      />
    );
  }

  const eventMeetings = enrichedMeetings.filter((m) => m.eventId === event.id);
  const uniquePeopleIds = Array.from(new Set(eventMeetings.map((m) => m.personId)));

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim() || !editLocation.trim() || !editDate) return;
    await updateEvent(event.id, {
      name: editName,
      location: editLocation,
      date: editDate,
      description: editDescription,
    });
    setIsEditing(false);
    notify('Event updated');
  };

  const handleDelete = async () => {
    await deleteEvent(event.id);
    notify(`Deleted "${event.name}"`, 'info');
    navigate('/events');
  };

  return (
    <div className="space-y-6">
      <div>
        <button
          type="button"
          onClick={() => navigate('/events')}
          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-zinc-950 hover:bg-yellow-300 px-2 py-1 rounded-sm mb-3"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          All Events
        </button>

        <div className="nb-card rounded-md p-5">
          {isEditing ? (
            <form onSubmit={handleSaveEdit} className="space-y-3">
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                required
                className="nb-input w-full min-h-10 rounded-md px-3 py-2 text-sm font-bold text-zinc-950"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={editLocation}
                  onChange={(e) => setEditLocation(e.target.value)}
                  required
                  className="nb-input w-full min-h-10 rounded-md px-3 py-2 text-sm font-medium text-zinc-950"
                />
                <input
                  type="date"
                  value={editDate}
                  onChange={(e) => setEditDate(e.target.value)}
                  required
                  className="nb-input w-full min-h-10 rounded-md px-3 py-2 text-sm font-mono text-zinc-950"
                />
              </div>
              <textarea
                rows={2}
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                placeholder="Description (optional)"
                className="nb-input w-full rounded-md px-3 py-2 text-sm font-medium text-zinc-950"
              />
              <div className="flex justify-end gap-2">
                <Button variant="secondary" size="sm" onClick={() => setIsEditing(false)}>
                  Cancel
                </Button>
                <Button type="submit" size="sm">
                  Save Changes
                </Button>
              </div>
            </form>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-extrabold text-zinc-950">{event.name}</h1>
                  {event.isActive && (
                    <Badge tone="emerald">
                      <Radio className="h-3 w-3" aria-hidden="true" />
                      Active Event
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
                    {uniquePeopleIds.length}{' '}
                    {uniquePeopleIds.length === 1 ? 'connection' : 'connections'}
                  </span>
                </div>

                {event.description && (
                  <p className="mt-3 text-sm font-medium text-zinc-700 leading-relaxed max-w-2xl">
                    {event.description}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {!event.isActive && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setActiveEvent(event.id);
                      notify(`Active event set to "${event.name}"`);
                    }}
                  >
                    Set Active
                  </Button>
                )}
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setEditName(event.name);
                    setEditLocation(event.location);
                    setEditDate(event.date);
                    setEditDescription(event.description ?? '');
                    setIsEditing(true);
                  }}
                >
                  <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                  Edit
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => setConfirmDelete(true)}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Delete
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Associated Connections */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-zinc-950">
            People Met at This Event ({uniquePeopleIds.length})
          </h2>
          <Button
            size="sm"
            onClick={() => navigate(`/people/new?eventId=${encodeURIComponent(event.id)}`)}
          >
            <Plus className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
            Add Person
          </Button>
        </div>

        {eventMeetings.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No connections recorded for this event"
            description="Add someone you met here to preserve what you discussed."
            action={
              <Button
                onClick={() => navigate(`/people/new?eventId=${encodeURIComponent(event.id)}`)}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add First Connection
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-3.5">
            {eventMeetings.map((mtg) => (
              <ConnectionCard key={mtg.id} person={mtg.person} latestMeeting={mtg} />
            ))}
          </div>
        )}
      </section>

      <ConfirmModal
        open={confirmDelete}
        title="Delete Event?"
        description={`Deleting "${event.name}" will also remove ${eventMeetings.length} meeting ${
          eventMeetings.length === 1 ? 'record' : 'records'
        } tied to this event. Saved people profiles will remain.`}
        confirmLabel="Delete Event"
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  );
};
