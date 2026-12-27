import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CalendarDays } from 'lucide-react';
import { useMeetMemo } from '../context/MeetMemoContext';
import { Button } from '../components/ui/Button';

export const NewEventPage: React.FC = () => {
  const { createEvent, notify } = useMeetMemo();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [description, setDescription] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = 'Event name is required.';
    if (!location.trim()) next.location = 'Location is required.';
    if (!date) next.date = 'Event date is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const created = await createEvent({
      name,
      location,
      date,
      description,
      isActive,
    });
    notify(`Created "${created.name}"`);
    navigate(`/events/${created.id}`);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-zinc-950 hover:bg-yellow-300 px-2 py-1 rounded-sm mb-3"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back
        </button>
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-md bg-sky-300 border-2 border-zinc-950 shadow-[3px_3px_0px_#09090b] text-zinc-950 flex items-center justify-center">
            <CalendarDays className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-zinc-950 uppercase">Create Event</h1>
            <p className="text-xs font-medium text-zinc-700">
              Group people you meet by conference, meetup, or community gathering.
            </p>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="nb-card rounded-md p-5 sm:p-6 space-y-4"
      >
        <div>
          <label htmlFor="event-name" className="block text-xs font-extrabold uppercase text-zinc-950 mb-1.5">
            Event Name <span className="text-rose-600">*</span>
          </label>
          <input
            id="event-name"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
            }}
            placeholder="e.g. Codex Community Meetup — Mumbai"
            className={`nb-input w-full min-h-10 rounded-md px-3 py-2 text-sm font-medium text-zinc-950 placeholder:text-zinc-400 ${
              errors.name ? 'border-rose-600 bg-rose-50' : ''
            }`}
          />
          {errors.name && <p className="mt-1 text-xs font-bold text-rose-700">{errors.name}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="event-location"
              className="block text-xs font-extrabold uppercase text-zinc-950 mb-1.5"
            >
              Location <span className="text-rose-600">*</span>
            </label>
            <input
              id="event-location"
              type="text"
              value={location}
              onChange={(e) => {
                setLocation(e.target.value);
                if (errors.location) setErrors((prev) => ({ ...prev, location: '' }));
              }}
              placeholder="e.g. Mumbai, India"
              className={`nb-input w-full min-h-10 rounded-md px-3 py-2 text-sm font-medium text-zinc-950 placeholder:text-zinc-400 ${
                errors.location ? 'border-rose-600 bg-rose-50' : ''
              }`}
            />
            {errors.location && (
              <p className="mt-1 text-xs font-bold text-rose-700">{errors.location}</p>
            )}
          </div>

          <div>
            <label htmlFor="event-date" className="block text-xs font-extrabold uppercase text-zinc-950 mb-1.5">
              Date <span className="text-rose-600">*</span>
            </label>
            <input
              id="event-date"
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                if (errors.date) setErrors((prev) => ({ ...prev, date: '' }));
              }}
              className={`nb-input w-full min-h-10 rounded-md px-3 py-2 text-sm font-mono font-medium text-zinc-950 ${
                errors.date ? 'border-rose-600 bg-rose-50' : ''
              }`}
            />
            {errors.date && <p className="mt-1 text-xs font-bold text-rose-700">{errors.date}</p>}
          </div>
        </div>

        <div>
          <label
            htmlFor="event-description"
            className="block text-xs font-extrabold uppercase text-zinc-950 mb-1.5"
          >
            Description <span className="text-zinc-500 font-normal normal-case">(optional)</span>
          </label>
          <textarea
            id="event-description"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Notes about the event, venue, or tracks..."
            className="nb-input w-full rounded-md px-3 py-2 text-sm font-medium text-zinc-950 placeholder:text-zinc-400"
          />
        </div>

        <label className="flex items-start gap-2.5 rounded-md border-2 border-zinc-950 bg-emerald-100 p-3 cursor-pointer">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded-none border-2 border-zinc-950 accent-zinc-950"
          />
          <div>
            <div className="text-xs font-extrabold text-zinc-950">Set as Active Event</div>
            <div className="text-xs font-medium text-zinc-800">
              Automatically pre-select this event when adding new connections.
            </div>
          </div>
        </label>

        <div className="pt-2 flex items-center justify-end gap-2.5">
          <Button variant="secondary" onClick={() => navigate('/events')}>
            Cancel
          </Button>
          <Button type="submit">Create Event</Button>
        </div>
      </form>
    </div>
  );
};
