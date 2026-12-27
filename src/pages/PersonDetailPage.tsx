import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Edit3,
  Mail,
  MapPin,
  Phone,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';
import { useMeetMemo } from '../context/MeetMemoContext';
import { formatDisplayDate } from '../utils/validators';
import { Avatar } from '../components/ui/Avatar';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { EmptyState } from '../components/ui/EmptyState';
import { SocialLinksBar } from '../components/ui/SocialLinksBar';

export const PersonDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    people,
    events,
    activeEvent,
    enrichedMeetings,
    updatePerson,
    deletePerson,
    addMeeting,
    toggleFollowUpStatus,
    notify,
  } = useMeetMemo();

  const person = people.find((p) => p.id === id);
  const personMeetings = enrichedMeetings.filter((m) => m.personId === id);

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showAddMeeting, setShowAddMeeting] = useState(false);

  const [editName, setEditName] = useState(person?.name ?? '');
  const [editRole, setEditRole] = useState(person?.jobTitle ?? '');
  const [editCompany, setEditCompany] = useState(person?.company ?? '');
  const [editEmail, setEditEmail] = useState(person?.email ?? '');
  const [editPhone, setEditPhone] = useState(person?.phone ?? '');

  const [newEventId, setNewEventId] = useState(activeEvent?.id ?? events[0]?.id ?? '');
  const [newMetAt, setNewMetAt] = useState(new Date().toISOString().slice(0, 10));
  const [newNotes, setNewNotes] = useState('');
  const [newFollowUp, setNewFollowUp] = useState('');

  if (!person) {
    return (
      <EmptyState
        icon={Users}
        title="Connection not found"
        description="This person may have been removed."
        action={<Button onClick={() => navigate('/people')}>Back to Connections</Button>}
      />
    );
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim()) return;
    await updatePerson(person.id, {
      name: editName.trim(),
      jobTitle: editRole.trim() || undefined,
      company: editCompany.trim() || undefined,
      email: editEmail.trim() || undefined,
      phone: editPhone.trim() || undefined,
    });
    setIsEditing(false);
    notify('Profile updated');
  };

  const handleAddMeeting = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNotes.trim() || !newEventId) return;
    await addMeeting({
      personId: person.id,
      eventId: newEventId,
      metAt: newMetAt,
      notes: newNotes,
      tags: [],
      followUpAction: newFollowUp,
    });
    setNewNotes('');
    setNewFollowUp('');
    setShowAddMeeting(false);
    notify('Added meeting to timeline');
  };

  const handleDelete = async () => {
    await deletePerson(person.id);
    notify(`Removed ${person.name}`, 'info');
    navigate('/people');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-zinc-950 hover:bg-yellow-300 px-2 py-1 rounded-sm mb-3"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back
        </button>

        <div className="nb-card rounded-md p-5 sm:p-6">
          {isEditing ? (
            <form onSubmit={handleSaveProfile} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                  placeholder="Full Name"
                  className="nb-input min-h-10 rounded-md px-3 py-2 text-sm font-bold"
                />
                <input
                  type="text"
                  value={editRole}
                  onChange={(e) => setEditRole(e.target.value)}
                  placeholder="Job Title"
                  className="nb-input min-h-10 rounded-md px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={editCompany}
                  onChange={(e) => setEditCompany(e.target.value)}
                  placeholder="Company"
                  className="nb-input min-h-10 rounded-md px-3 py-2 text-sm"
                />
                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  placeholder="Email"
                  className="nb-input min-h-10 rounded-md px-3 py-2 text-sm"
                />
                <input
                  type="tel"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  placeholder="Phone"
                  className="nb-input min-h-10 rounded-md px-3 py-2 text-sm font-mono"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="secondary" size="sm" onClick={() => setIsEditing(false)}>
                  Cancel
                </Button>
                <Button type="submit" size="sm">
                  Save Profile
                </Button>
              </div>
            </form>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-start gap-5">
              <Avatar name={person.name} photoUrl={person.photoUrl} size="xl" />

              <div className="flex-1 min-w-0">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                  <div className="min-w-0">
                    <h1 className="text-2xl font-extrabold text-zinc-950">{person.name}</h1>
                    {(person.jobTitle || person.company) && (
                      <p className="text-sm font-bold text-zinc-700 mt-0.5">
                        {[person.jobTitle, person.company].filter(Boolean).join(' · ')}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setEditName(person.name);
                        setEditRole(person.jobTitle ?? '');
                        setEditCompany(person.company ?? '');
                        setEditEmail(person.email ?? '');
                        setEditPhone(person.phone ?? '');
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

                {(person.email || person.phone) && (
                  <div className="mt-3 flex flex-wrap items-center gap-4 text-xs font-bold text-zinc-800">
                    {person.email && (
                      <a
                        href={`mailto:${person.email}`}
                        className="inline-flex items-center gap-1.5 hover:bg-yellow-300 px-1.5 py-0.5 rounded-sm"
                      >
                        <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{person.email}</span>
                      </a>
                    )}
                    {person.phone && (
                      <a
                        href={`tel:${person.phone}`}
                        className="inline-flex items-center gap-1.5 font-mono hover:bg-yellow-300 px-1.5 py-0.5 rounded-sm"
                      >
                        <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{person.phone}</span>
                      </a>
                    )}
                  </div>
                )}

                {person.tags.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {person.tags.map((tag) => (
                      <Badge key={tag} tone="neutral">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}

                <div className="mt-4">
                  <SocialLinksBar links={person.socialLinks} />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Meeting Timeline */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-zinc-950">
            Meeting History ({personMeetings.length})
          </h2>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setShowAddMeeting((v) => !v)}
          >
            <Plus className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
            Log Another Meeting
          </Button>
        </div>

        {showAddMeeting && (
          <form
            onSubmit={handleAddMeeting}
            className="rounded-md border-2 border-zinc-950 bg-yellow-100 p-4 shadow-[4px_4px_0px_#09090b] space-y-3"
          >
            <div className="text-xs font-extrabold uppercase text-zinc-950">
              Add a new meeting with {person.name}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={newEventId}
                onChange={(e) => setNewEventId(e.target.value)}
                className="nb-input min-h-10 rounded-md px-3 py-2 text-sm font-bold"
              >
                {events.map((evt) => (
                  <option key={evt.id} value={evt.id}>
                    {evt.name}
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={newMetAt}
                onChange={(e) => setNewMetAt(e.target.value)}
                className="nb-input min-h-10 rounded-md px-3 py-2 text-sm font-mono font-bold"
              />
            </div>
            <textarea
              rows={2}
              required
              value={newNotes}
              onChange={(e) => setNewNotes(e.target.value)}
              placeholder="What did you talk about this time?"
              className="nb-input w-full rounded-md px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={newFollowUp}
              onChange={(e) => setNewFollowUp(e.target.value)}
              placeholder="Optional follow-up action..."
              className="nb-input w-full min-h-10 rounded-md px-3 py-2 text-sm"
            />
            <div className="flex justify-end gap-2">
              <Button variant="secondary" size="sm" onClick={() => setShowAddMeeting(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm">
                Save Meeting
              </Button>
            </div>
          </form>
        )}

        <div className="space-y-3.5">
          {personMeetings.map((mtg) => (
            <div key={mtg.id} className="nb-card rounded-md p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Link
                  to={`/events/${mtg.event.id}`}
                  className="inline-flex items-center gap-1.5 text-xs font-extrabold text-zinc-950 bg-emerald-200 border-2 border-zinc-950 px-2 py-0.5 rounded-sm hover:bg-emerald-300"
                >
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{mtg.event.name}</span>
                  <span className="font-normal">· {mtg.event.location}</span>
                </Link>
                <span className="inline-flex items-center gap-1 text-xs font-mono font-bold text-zinc-700">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  {formatDisplayDate(mtg.metAt)}
                </span>
              </div>

              <p className="text-sm font-medium text-zinc-950 leading-relaxed whitespace-pre-line">
                {mtg.notes}
              </p>

              {mtg.followUpAction && (
                <div className="pt-2.5 border-t-2 border-zinc-950 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-zinc-900">
                    {mtg.followUpStatus === 'completed' ? (
                      <Badge tone="emerald">
                        <CheckCircle2 className="h-3 w-3" />
                        Completed
                      </Badge>
                    ) : (
                      <Badge tone="amber">
                        <Clock className="h-3 w-3" />
                        Pending Follow-up
                      </Badge>
                    )}
                    <span
                      className={
                        mtg.followUpStatus === 'completed' ? 'line-through text-zinc-500' : ''
                      }
                    >
                      {mtg.followUpAction}
                    </span>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      toggleFollowUpStatus(mtg.id);
                      notify(
                        mtg.followUpStatus === 'completed'
                          ? 'Marked follow-up as pending'
                          : 'Follow-up completed'
                      );
                    }}
                  >
                    {mtg.followUpStatus === 'completed' ? 'Reopen' : 'Mark Done'}
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <ConfirmModal
        open={confirmDelete}
        title="Delete Connection?"
        description={`This will permanently remove ${person.name} and their ${personMeetings.length} saved meeting ${
          personMeetings.length === 1 ? 'note' : 'notes'
        }.`}
        confirmLabel="Delete Connection"
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  );
};
