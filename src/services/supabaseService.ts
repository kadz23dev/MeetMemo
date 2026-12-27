import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { DEMO_DATASET } from '../data/demoData';
import type { EventItem, FollowUpStatus, Meeting, Person, SocialLink } from '../types/meetmemo';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(supabaseUrl?.trim() && supabaseAnonKey?.trim());

let client: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient {
  if (!isSupabaseConfigured || !supabaseUrl || !supabaseAnonKey) {
    throw new Error('Supabase environment variables are not configured.');
  }
  if (!client) {
    client = createClient(supabaseUrl, supabaseAnonKey);
  }
  return client;
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read photo'));
    reader.onload = () => resolve(reader.result as string);
    reader.readAsDataURL(blob);
  });
}

interface DbEventRow {
  id: string;
  name: string;
  location: string;
  date: string;
  description: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface DbPersonRow {
  id: string;
  name: string;
  company: string | null;
  job_title: string | null;
  email: string | null;
  phone: string | null;
  social_links: SocialLink[];
  tags: string[];
  photo_data_url: string | null;
  created_at: string;
  updated_at: string;
}

interface DbMeetingRow {
  id: string;
  person_id: string;
  event_id: string;
  met_at: string;
  notes: string;
  tags: string[];
  follow_up_action: string | null;
  follow_up_date: string | null;
  follow_up_status: FollowUpStatus;
  created_at: string;
}

function mapEvent(row: DbEventRow): EventItem {
  return {
    id: row.id,
    name: row.name,
    location: row.location,
    date: row.date,
    description: row.description ?? undefined,
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapPerson(row: DbPersonRow): Person {
  return {
    id: row.id,
    name: row.name,
    company: row.company ?? undefined,
    jobTitle: row.job_title ?? undefined,
    email: row.email ?? undefined,
    phone: row.phone ?? undefined,
    socialLinks: Array.isArray(row.social_links) ? row.social_links : [],
    tags: Array.isArray(row.tags) ? row.tags : [],
    photoUrl: row.photo_data_url ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapMeeting(row: DbMeetingRow): Meeting {
  return {
    id: row.id,
    personId: row.person_id,
    eventId: row.event_id,
    metAt: row.met_at,
    notes: row.notes,
    tags: Array.isArray(row.tags) ? row.tags : [],
    followUpAction: row.follow_up_action ?? undefined,
    followUpDate: row.follow_up_date ?? undefined,
    followUpStatus: row.follow_up_status,
    createdAt: row.created_at,
  };
}

export const supabaseService = {
  async fetchState(): Promise<{ events: EventItem[]; people: Person[]; meetings: Meeting[] }> {
    const sb = getSupabaseClient();
    const [eventsRes, peopleRes, meetingsRes] = await Promise.all([
      sb.from('events').select('*').order('date', { ascending: false }),
      sb.from('people').select('*').order('created_at', { ascending: false }),
      sb.from('meetings').select('*').order('met_at', { ascending: false }),
    ]);

    if (eventsRes.error) throw eventsRes.error;
    if (peopleRes.error) throw peopleRes.error;
    if (meetingsRes.error) throw meetingsRes.error;

    return {
      events: (eventsRes.data as DbEventRow[]).map(mapEvent),
      people: (peopleRes.data as DbPersonRow[]).map(mapPerson),
      meetings: (meetingsRes.data as DbMeetingRow[]).map(mapMeeting),
    };
  },

  subscribeRealtime(onChange: () => void): () => void {
    const sb = getSupabaseClient();
    const channel = sb
      .channel('meetmemo-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'events' }, onChange)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'people' }, onChange)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'meetings' }, onChange)
      .subscribe();

    return () => {
      void sb.removeChannel(channel);
    };
  },

  async createEvent(input: {
    name: string;
    location: string;
    date: string;
    description?: string;
    isActive?: boolean;
  }): Promise<EventItem> {
    const sb = getSupabaseClient();
    if (input.isActive) {
      await sb.from('events').update({ is_active: false }).neq('id', '00000000-0000-0000-0000-000000000000');
    }
    const { data, error } = await sb
      .from('events')
      .insert({
        name: input.name.trim(),
        location: input.location.trim(),
        date: input.date,
        description: input.description?.trim() || null,
        is_active: Boolean(input.isActive),
      })
      .select()
      .single();

    if (error) throw error;
    return mapEvent(data as DbEventRow);
  },

  async updateEvent(
    id: string,
    patch: Partial<{
      name: string;
      location: string;
      date: string;
      description?: string;
      isActive?: boolean;
    }>
  ): Promise<void> {
    const sb = getSupabaseClient();
    if (patch.isActive) {
      await sb.from('events').update({ is_active: false }).neq('id', id);
    }
    const payload: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    if (patch.name !== undefined) payload.name = patch.name.trim();
    if (patch.location !== undefined) payload.location = patch.location.trim();
    if (patch.date !== undefined) payload.date = patch.date;
    if (patch.description !== undefined) payload.description = patch.description.trim() || null;
    if (patch.isActive !== undefined) payload.is_active = patch.isActive;

    const { error } = await sb.from('events').update(payload).eq('id', id);
    if (error) throw error;
  },

  async activateEvent(id: string): Promise<void> {
    const sb = getSupabaseClient();
    await sb.from('events').update({ is_active: false }).neq('id', id);
    const { error } = await sb
      .from('events')
      .update({ is_active: true, updated_at: new Date().toISOString() })
      .eq('id', id);
    if (error) throw error;
  },

  async deleteEvent(id: string): Promise<void> {
    const sb = getSupabaseClient();
    const { error } = await sb.from('events').delete().eq('id', id);
    if (error) throw error;

    const { data: remaining } = await sb
      .from('events')
      .select('id, is_active')
      .order('date', { ascending: false });
    if (remaining && remaining.length > 0 && !remaining.some((e) => e.is_active)) {
      await sb.from('events').update({ is_active: true }).eq('id', remaining[0].id);
    }
  },

  async createConnection(input: {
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
  }): Promise<Person> {
    const sb = getSupabaseClient();
    const photoDataUrl = input.photoBlob ? await blobToDataUrl(input.photoBlob) : null;

    const { data: personData, error: personErr } = await sb
      .from('people')
      .insert({
        name: input.name.trim(),
        company: input.company?.trim() || null,
        job_title: input.jobTitle?.trim() || null,
        email: input.email?.trim() || null,
        phone: input.phone?.trim() || null,
        social_links: input.socialLinks.filter((l) => l.url.trim().length > 0),
        tags: input.tags,
        photo_data_url: photoDataUrl,
      })
      .select()
      .single();

    if (personErr) throw personErr;
    const person = mapPerson(personData as DbPersonRow);

    const followUpAction = input.followUpAction?.trim() || null;
    const { error: mtgErr } = await sb.from('meetings').insert({
      person_id: person.id,
      event_id: input.eventId,
      met_at: input.metAt,
      notes: input.notes.trim(),
      tags: input.tags,
      follow_up_action: followUpAction,
      follow_up_date: input.followUpDate || null,
      follow_up_status: followUpAction ? input.followUpStatus ?? 'pending' : 'none',
    });

    if (mtgErr) throw mtgErr;
    return person;
  },

  async updatePerson(
    id: string,
    patch: Partial<Omit<Person, 'id' | 'createdAt' | 'photoUrl'>>
  ): Promise<void> {
    const sb = getSupabaseClient();
    const payload: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    if (patch.name !== undefined) payload.name = patch.name.trim();
    if (patch.company !== undefined) payload.company = patch.company?.trim() || null;
    if (patch.jobTitle !== undefined) payload.job_title = patch.jobTitle?.trim() || null;
    if (patch.email !== undefined) payload.email = patch.email?.trim() || null;
    if (patch.phone !== undefined) payload.phone = patch.phone?.trim() || null;
    if (patch.socialLinks !== undefined) payload.social_links = patch.socialLinks;
    if (patch.tags !== undefined) payload.tags = patch.tags;

    const { error } = await sb.from('people').update(payload).eq('id', id);
    if (error) throw error;
  },

  async deletePerson(id: string): Promise<void> {
    const sb = getSupabaseClient();
    const { error } = await sb.from('people').delete().eq('id', id);
    if (error) throw error;
  },

  async addMeeting(input: {
    personId: string;
    eventId: string;
    metAt: string;
    notes: string;
    tags: string[];
    followUpAction?: string;
    followUpDate?: string;
    followUpStatus?: FollowUpStatus;
  }): Promise<Meeting> {
    const sb = getSupabaseClient();
    const followUpAction = input.followUpAction?.trim() || null;
    const { data, error } = await sb
      .from('meetings')
      .insert({
        person_id: input.personId,
        event_id: input.eventId,
        met_at: input.metAt,
        notes: input.notes.trim(),
        tags: input.tags,
        follow_up_action: followUpAction,
        follow_up_date: input.followUpDate || null,
        follow_up_status: followUpAction ? input.followUpStatus ?? 'pending' : 'none',
      })
      .select()
      .single();

    if (error) throw error;
    return mapMeeting(data as DbMeetingRow);
  },

  async toggleFollowUp(meetingId: string): Promise<void> {
    const sb = getSupabaseClient();
    const { data, error: fetchErr } = await sb
      .from('meetings')
      .select('follow_up_status')
      .eq('id', meetingId)
      .single();
    if (fetchErr) throw fetchErr;

    const nextStatus: FollowUpStatus =
      data.follow_up_status === 'completed' ? 'pending' : 'completed';
    const { error } = await sb
      .from('meetings')
      .update({ follow_up_status: nextStatus })
      .eq('id', meetingId);
    if (error) throw error;
  },

  async deleteMeeting(meetingId: string): Promise<void> {
    const sb = getSupabaseClient();
    const { error } = await sb.from('meetings').delete().eq('id', meetingId);
    if (error) throw error;
  },

  async restoreDemo(): Promise<void> {
    const sb = getSupabaseClient();
    await this.clearAll();

    const eventIdMap = new Map<string, string>();
    for (const evt of DEMO_DATASET.events) {
      const created = await this.createEvent({
        name: evt.name,
        location: evt.location,
        date: evt.date,
        description: evt.description,
        isActive: evt.isActive,
      });
      eventIdMap.set(evt.id, created.id);
    }

    const personIdMap = new Map<string, string>();
    for (const p of DEMO_DATASET.people) {
      const { data, error } = await sb
        .from('people')
        .insert({
          name: p.name,
          company: p.company ?? null,
          job_title: p.jobTitle ?? null,
          email: p.email ?? null,
          phone: p.phone ?? null,
          social_links: p.socialLinks,
          tags: p.tags,
        })
        .select('id')
        .single();
      if (error) throw error;
      personIdMap.set(p.id, data.id);
    }

    for (const m of DEMO_DATASET.meetings) {
      const personId = personIdMap.get(m.personId);
      const eventId = eventIdMap.get(m.eventId);
      if (!personId || !eventId) continue;
      await this.addMeeting({
        personId,
        eventId,
        metAt: m.metAt,
        notes: m.notes,
        tags: m.tags,
        followUpAction: m.followUpAction,
        followUpDate: m.followUpDate,
        followUpStatus: m.followUpStatus,
      });
    }
  },

  async clearAll(): Promise<void> {
    const sb = getSupabaseClient();
    await sb.from('meetings').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await sb.from('people').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await sb.from('events').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  },
};
