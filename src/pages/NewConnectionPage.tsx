import React, { useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Camera,
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { useMeetMemo } from '../context/MeetMemoContext';
import { compressImageFile, isSupportedImageType } from '../services/photoService';
import type { SocialLink, SocialPlatform } from '../types/meetmemo';
import { isSafeExternalUrl, isValidEmail, normalizeUrl } from '../utils/validators';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';

export const NewConnectionPage: React.FC = () => {
  const { events, activeEvent, createConnection, createEvent, notify } = useMeetMemo();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const preselectedEventId =
    searchParams.get('eventId') || activeEvent?.id || events[0]?.id || '';

  const [name, setName] = useState('');
  const [eventId, setEventId] = useState(preselectedEventId);
  const [metAt, setMetAt] = useState(new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState('');
  const [photoUrl, setPhotoUrl] = useState<string | undefined>(undefined);
  const [photoBlob, setPhotoBlob] = useState<Blob | undefined>(undefined);

  const [showMore, setShowMore] = useState(true);
  const [jobTitle, setJobTitle] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  const [linkedin, setLinkedin] = useState('');
  const [github, setGithub] = useState('');
  const [xUrl, setXUrl] = useState('');
  const [instagram, setInstagram] = useState('');
  const [website, setWebsite] = useState('');

  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);

  const [followUpAction, setFollowUpAction] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!isSupportedImageType(file.type)) {
      setErrors((prev) => ({
        ...prev,
        photo: 'Please choose a JPEG, PNG, WebP, or GIF image.',
      }));
      return;
    }
    try {
      const compressedBlob = await compressImageFile(file);
      setPhotoBlob(compressedBlob);
      setPhotoUrl(URL.createObjectURL(compressedBlob));
      setErrors((prev) => ({ ...prev, photo: '' }));
    } catch {
      setErrors((prev) => ({ ...prev, photo: 'Could not process the selected image.' }));
    }
  };

  const addTag = () => {
    const clean = tagInput.trim();
    if (!clean) return;
    if (!tags.some((t) => t.toLowerCase() === clean.toLowerCase())) {
      setTags((prev) => [...prev, clean]);
    }
    setTagInput('');
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = 'Name is required.';
    if (!notes.trim()) next.notes = 'Add a short note about what you discussed.';
    if (events.length > 0 && !eventId) next.eventId = 'Select an event.';
    if (!isValidEmail(email)) next.email = 'Enter a valid email address.';

    const urlChecks: Array<[string, string]> = [
      ['linkedin', linkedin],
      ['github', github],
      ['xUrl', xUrl],
      ['instagram', instagram],
      ['website', website],
    ];
    for (const [key, val] of urlChecks) {
      if (val.trim()) {
        const normalized = normalizeUrl(val);
        if (!isSafeExternalUrl(normalized)) {
          next[key] = 'Enter a valid http:// or https:// URL.';
        }
      }
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    let targetEventId = eventId;
    if (!targetEventId) {
      const fallbackEvt = await createEvent({
        name: 'General Networking',
        location: 'Local',
        date: metAt,
        isActive: true,
      });
      targetEventId = fallbackEvt.id;
    }

    const socialPairs: Array<[SocialPlatform, string]> = [
      ['linkedin', linkedin],
      ['github', github],
      ['x', xUrl],
      ['instagram', instagram],
      ['website', website],
    ];
    const socialLinks: SocialLink[] = socialPairs
      .filter(([, url]) => url.trim().length > 0)
      .map(([platform, url]) => ({
        platform,
        url: normalizeUrl(url),
      }));

    const person = await createConnection({
      name,
      company,
      jobTitle,
      email,
      phone,
      socialLinks,
      tags,
      photoBlob,
      eventId: targetEventId,
      metAt,
      notes,
      followUpAction,
      followUpDate,
    });

    notify(`Saved ${person.name}`);
    navigate(`/people/${person.id}`);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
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
          <div className="h-10 w-10 rounded-md bg-violet-300 border-2 border-zinc-950 shadow-[3px_3px_0px_#09090b] text-zinc-950 flex items-center justify-center">
            <UserPlus className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-zinc-950 uppercase">Quick Capture</h1>
            <p className="text-xs font-medium text-zinc-700">
              Only name and conversation context are required. Everything else is optional.
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div className="nb-card rounded-md p-4 sm:p-6 space-y-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="h-16 w-16 rounded-md border-2 border-dashed border-zinc-950 hover:bg-yellow-200 bg-[#FAF7F0] flex flex-col items-center justify-center text-zinc-950 shrink-0 overflow-hidden shadow-[2px_2px_0px_#09090b] transition-colors"
              aria-label="Upload or capture photo"
            >
              {photoUrl ? (
                <img src={photoUrl} alt="Preview" className="h-full w-full object-cover" />
              ) : (
                <>
                  <Camera className="h-5 w-5" aria-hidden="true" />
                  <span className="text-[10px] font-extrabold uppercase mt-0.5">Photo</span>
                </>
              )}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handlePhotoChange}
              className="hidden"
            />

            <div className="flex-1 min-w-0">
              <label
                htmlFor="person-name"
                className="block text-xs font-extrabold uppercase text-zinc-950 mb-1"
              >
                Full Name <span className="text-rose-600">*</span>
              </label>
              <input
                id="person-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
                }}
                placeholder="e.g. Ananya Patel"
                className={`nb-input w-full min-h-10 rounded-md px-3 py-2 text-sm font-bold text-zinc-950 placeholder:text-zinc-400 ${
                  errors.name ? 'border-rose-600 bg-rose-50' : ''
                }`}
              />
              {errors.name && <p className="mt-1 text-xs font-bold text-rose-700">{errors.name}</p>}
              {photoUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setPhotoUrl(undefined);
                    setPhotoBlob(undefined);
                  }}
                  className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 hover:underline"
                >
                  <Trash2 className="h-3 w-3" />
                  Remove photo
                </button>
              )}
            </div>
          </div>
          {errors.photo && <p className="text-xs font-bold text-rose-700">{errors.photo}</p>}
          <p className="text-[11px] font-semibold text-zinc-600">
            Privacy reminder: Ask for permission before saving someone&apos;s photograph.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="meeting-event"
                className="block text-xs font-extrabold uppercase text-zinc-950 mb-1"
              >
                Event <span className="text-rose-600">*</span>
              </label>
              <select
                id="meeting-event"
                value={eventId}
                onChange={(e) => setEventId(e.target.value)}
                className="nb-input w-full min-h-10 rounded-md px-3 py-2 text-sm font-bold text-zinc-950"
              >
                {events.length === 0 ? (
                  <option value="">General Networking (auto-created)</option>
                ) : (
                  events.map((evt) => (
                    <option key={evt.id} value={evt.id}>
                      {evt.name} {evt.isActive ? '(Active)' : ''}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label
                htmlFor="meeting-date"
                className="block text-xs font-extrabold uppercase text-zinc-950 mb-1"
              >
                Meeting Date
              </label>
              <input
                id="meeting-date"
                type="date"
                value={metAt}
                onChange={(e) => setMetAt(e.target.value)}
                className="nb-input w-full min-h-10 rounded-md px-3 py-2 text-sm font-mono font-bold text-zinc-950"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="meeting-notes"
              className="block text-xs font-extrabold uppercase text-zinc-950 mb-1"
            >
              What did you discuss? <span className="text-rose-600">*</span>
            </label>
            <textarea
              id="meeting-notes"
              rows={3}
              value={notes}
              onChange={(e) => {
                setNotes(e.target.value);
                if (errors.notes) setErrors((prev) => ({ ...prev, notes: '' }));
              }}
              placeholder="e.g. Discussed portfolio design and offered to review my case studies next week..."
              className={`nb-input w-full rounded-md px-3 py-2 text-sm font-medium text-zinc-950 placeholder:text-zinc-400 ${
                errors.notes ? 'border-rose-600 bg-rose-50' : ''
              }`}
            />
            {errors.notes && <p className="mt-1 text-xs font-bold text-rose-700">{errors.notes}</p>}
          </div>
        </div>

        <div className="nb-card rounded-md overflow-hidden">
          <button
            type="button"
            onClick={() => setShowMore((v) => !v)}
            className="w-full px-4 sm:px-6 py-3.5 flex items-center justify-between text-left bg-yellow-100 hover:bg-yellow-200 transition-colors"
          >
            <div>
              <span className="text-xs font-extrabold uppercase text-zinc-950">
                Role, Contact, Social Links & Follow-up
              </span>
              <span className="ml-2 text-xs font-semibold text-zinc-700">(Optional)</span>
            </div>
            {showMore ? (
              <ChevronUp className="h-4 w-4 text-zinc-950" />
            ) : (
              <ChevronDown className="h-4 w-4 text-zinc-950" />
            )}
          </button>

          {showMore && (
            <div className="p-4 sm:p-6 space-y-4 border-t-2 border-zinc-950">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="job-title" className="block text-xs font-bold text-zinc-950 mb-1">
                    Job Title / Role
                  </label>
                  <input
                    id="job-title"
                    type="text"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    placeholder="e.g. Product Designer"
                    className="nb-input w-full min-h-10 rounded-md px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="company" className="block text-xs font-bold text-zinc-950 mb-1">
                    Company / Org
                  </label>
                  <input
                    id="company"
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="e.g. Studio Kora"
                    className="nb-input w-full min-h-10 rounded-md px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="email" className="block text-xs font-bold text-zinc-950 mb-1">
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                    }}
                    placeholder="name@example.com"
                    className={`nb-input w-full min-h-10 rounded-md px-3 py-2 text-sm ${
                      errors.email ? 'border-rose-600 bg-rose-50' : ''
                    }`}
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs font-bold text-rose-700">{errors.email}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="phone" className="block text-xs font-bold text-zinc-950 mb-1">
                    Phone Number
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98201 44120"
                    className="nb-input w-full min-h-10 rounded-md px-3 py-2 text-sm font-mono"
                  />
                </div>
              </div>

              <div className="space-y-3 pt-1">
                <div className="text-xs font-extrabold uppercase text-zinc-950">
                  Social & Profile Links
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="linkedin-url" className="block text-[11px] font-bold text-zinc-700 mb-1">
                      LinkedIn URL
                    </label>
                    <input
                      id="linkedin-url"
                      type="url"
                      value={linkedin}
                      onChange={(e) => setLinkedin(e.target.value)}
                      placeholder="https://linkedin.com/in/..."
                      className="nb-input w-full min-h-9 rounded-md px-3 py-1.5 text-sm"
                    />
                    {errors.linkedin && (
                      <p className="mt-1 text-xs font-bold text-rose-700">{errors.linkedin}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="github-url" className="block text-[11px] font-bold text-zinc-700 mb-1">
                      GitHub URL
                    </label>
                    <input
                      id="github-url"
                      type="url"
                      value={github}
                      onChange={(e) => setGithub(e.target.value)}
                      placeholder="https://github.com/..."
                      className="nb-input w-full min-h-9 rounded-md px-3 py-1.5 text-sm"
                    />
                    {errors.github && (
                      <p className="mt-1 text-xs font-bold text-rose-700">{errors.github}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="x-url" className="block text-[11px] font-bold text-zinc-700 mb-1">
                      X (Twitter) URL
                    </label>
                    <input
                      id="x-url"
                      type="url"
                      value={xUrl}
                      onChange={(e) => setXUrl(e.target.value)}
                      placeholder="https://x.com/..."
                      className="nb-input w-full min-h-9 rounded-md px-3 py-1.5 text-sm"
                    />
                    {errors.xUrl && (
                      <p className="mt-1 text-xs font-bold text-rose-700">{errors.xUrl}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="instagram-url" className="block text-[11px] font-bold text-zinc-700 mb-1">
                      Instagram URL
                    </label>
                    <input
                      id="instagram-url"
                      type="url"
                      value={instagram}
                      onChange={(e) => setInstagram(e.target.value)}
                      placeholder="https://instagram.com/..."
                      className="nb-input w-full min-h-9 rounded-md px-3 py-1.5 text-sm"
                    />
                    {errors.instagram && (
                      <p className="mt-1 text-xs font-bold text-rose-700">{errors.instagram}</p>
                    )}
                  </div>
                </div>
                <div>
                  <label htmlFor="website-url" className="block text-[11px] font-bold text-zinc-700 mb-1">
                    Personal Website / Portfolio URL
                  </label>
                  <input
                    id="website-url"
                    type="url"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="https://..."
                    className="nb-input w-full min-h-9 rounded-md px-3 py-1.5 text-sm"
                  />
                  {errors.website && (
                    <p className="mt-1 text-xs font-bold text-rose-700">{errors.website}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="tags-input" className="block text-xs font-bold text-zinc-950 mb-1">
                  Interests & Tags
                </label>
                <div className="flex gap-2">
                  <input
                    id="tags-input"
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addTag();
                      }
                    }}
                    placeholder="Add tag (e.g. Portfolio, RAG, Kubernetes)"
                    className="nb-input flex-1 min-h-9 rounded-md px-3 py-1.5 text-sm"
                  />
                  <Button variant="secondary" size="sm" onClick={addTag}>
                    <Plus className="h-3.5 w-3.5" />
                    Add
                  </Button>
                </div>
                {tags.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {tags.map((tag) => (
                      <Badge key={tag} tone="indigo">
                        <span>{tag}</span>
                        <button
                          type="button"
                          onClick={() => setTags((prev) => prev.filter((t) => t !== tag))}
                          aria-label={`Remove ${tag}`}
                          className="hover:opacity-70"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="followup-action"
                    className="block text-xs font-bold text-zinc-950 mb-1"
                  >
                    Follow-up Action
                  </label>
                  <input
                    id="followup-action"
                    type="text"
                    value={followUpAction}
                    onChange={(e) => setFollowUpAction(e.target.value)}
                    placeholder="e.g. Share portfolio link for feedback"
                    className="nb-input w-full min-h-10 rounded-md px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="followup-date"
                    className="block text-xs font-bold text-zinc-950 mb-1"
                  >
                    Follow-up Date
                  </label>
                  <input
                    id="followup-date"
                    type="date"
                    value={followUpDate}
                    onChange={(e) => setFollowUpDate(e.target.value)}
                    className="nb-input w-full min-h-10 rounded-md px-3 py-2 text-sm font-mono"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-1">
          <Button variant="secondary" onClick={() => navigate(-1)}>
            Cancel
          </Button>
          <Button type="submit" size="lg">
            Save Connection
          </Button>
        </div>
      </form>
    </div>
  );
};
