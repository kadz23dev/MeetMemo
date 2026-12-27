import type { EventItem, FollowUpStatus, Meeting, Person, SocialLink } from '../types/meetmemo';

export interface ServerStateResponse {
  events: EventItem[];
  people: Person[];
  meetings: Meeting[];
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody.error || `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export async function blobToBase64(blob: Blob): Promise<{ base64: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to encode photo'));
    reader.onload = () => {
      const result = reader.result as string;
      const commaIdx = result.indexOf(',');
      resolve({
        base64: commaIdx >= 0 ? result.slice(commaIdx + 1) : result,
        mimeType: blob.type || 'image/jpeg',
      });
    };
    reader.readAsDataURL(blob);
  });
}

export const apiClient = {
  fetchState: () => requestJson<ServerStateResponse>('/api/state'),

  createEvent: (input: {
    name: string;
    location: string;
    date: string;
    description?: string;
    isActive?: boolean;
  }) =>
    requestJson<EventItem>('/api/events', {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  updateEvent: (
    id: string,
    patch: Partial<{
      name: string;
      location: string;
      date: string;
      description?: string;
      isActive?: boolean;
    }>
  ) =>
    requestJson<EventItem>(`/api/events/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),

  activateEvent: (id: string) =>
    requestJson<{ ok: boolean }>(`/api/events/${encodeURIComponent(id)}/activate`, {
      method: 'POST',
    }),

  deleteEvent: (id: string) =>
    requestJson<{ ok: boolean }>(`/api/events/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  createConnection: async (input: {
    name: string;
    company?: string;
    jobTitle?: string;
    email?: string;
    phone?: string;
    socialLinks: SocialLink[];
    tags: string[];
    photoBlob?: Blob;
    eventId: string;
    metAt: string;
    notes: string;
    followUpAction?: string;
    followUpDate?: string;
    followUpStatus?: FollowUpStatus;
  }) => {
    let photoBase64: string | undefined;
    let photoMimeType: string | undefined;
    if (input.photoBlob) {
      const encoded = await blobToBase64(input.photoBlob);
      photoBase64 = encoded.base64;
      photoMimeType = encoded.mimeType;
    }
    return requestJson<Person>('/api/people', {
      method: 'POST',
      body: JSON.stringify({
        name: input.name,
        company: input.company,
        jobTitle: input.jobTitle,
        email: input.email,
        phone: input.phone,
        socialLinks: input.socialLinks,
        tags: input.tags,
        photoBase64,
        photoMimeType,
        eventId: input.eventId,
        metAt: input.metAt,
        notes: input.notes,
        followUpAction: input.followUpAction,
        followUpDate: input.followUpDate,
        followUpStatus: input.followUpStatus,
      }),
    });
  },

  updatePerson: (
    id: string,
    patch: Partial<Omit<Person, 'id' | 'createdAt' | 'photoUrl'>>
  ) =>
    requestJson<Person>(`/api/people/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),

  deletePerson: (id: string) =>
    requestJson<{ ok: boolean }>(`/api/people/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  addMeeting: (input: {
    personId: string;
    eventId: string;
    metAt: string;
    notes: string;
    tags: string[];
    followUpAction?: string;
    followUpDate?: string;
    followUpStatus?: FollowUpStatus;
  }) =>
    requestJson<Meeting>('/api/meetings', {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  toggleFollowUp: (meetingId: string) =>
    requestJson<Meeting>(`/api/meetings/${encodeURIComponent(meetingId)}/toggle-followup`, {
      method: 'POST',
    }),

  deleteMeeting: (meetingId: string) =>
    requestJson<{ ok: boolean }>(`/api/meetings/${encodeURIComponent(meetingId)}`, {
      method: 'DELETE',
    }),

  restoreDemo: () =>
    requestJson<{ ok: boolean }>('/api/admin/restore-demo', { method: 'POST' }),

  clearAll: () =>
    requestJson<{ ok: boolean }>('/api/admin/clear', { method: 'POST' }),
};
