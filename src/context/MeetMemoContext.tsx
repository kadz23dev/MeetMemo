import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { apiClient } from '../services/apiClient';
import {
  clearAllDatabaseTables,
  ensureInitialSeed,
  restoreDemoDataset,
} from '../services/database';
import {
  createEventRecord,
  deleteEventRecord,
  listEvents,
  setActiveEventRecord,
  updateEventRecord,
} from '../services/eventService';
import {
  createMeetingRecord,
  deleteMeetingRecord,
  listMeetings,
  toggleMeetingFollowUp,
} from '../services/meetingService';
import {
  createPersonWithMeeting,
  deletePersonRecord,
  listPeople,
  updatePersonRecord,
} from '../services/personService';
import { getAllPhotoUrlMap, savePhotoBlob } from '../services/photoService';
import { searchPeopleWithFuse } from '../services/searchService';
import { isSupabaseConfigured, supabaseService } from '../services/supabaseService';
import type {
  EnrichedMeeting,
  EventItem,
  FollowUpStatus,
  Meeting,
  Person,
  SearchResultItem,
} from '../types/meetmemo';

export type BackendEngine = 'supabase' | 'sqlite' | 'indexeddb';

interface MeetMemoState {
  events: EventItem[];
  people: Person[];
  meetings: Meeting[];
}

export interface CreateEventInput {
  name: string;
  location: string;
  date: string;
  description?: string;
  isActive?: boolean;
}

export interface CreateConnectionInput {
  name: string;
  company?: string;
  jobTitle?: string;
  email?: string;
  phone?: string;
  socialLinks: Person['socialLinks'];
  tags: string[];
  photoBlob?: Blob;
  eventId: string;
  metAt: string;
  notes: string;
  followUpAction?: string;
  followUpDate?: string;
  followUpStatus?: FollowUpStatus;
}

export interface AddMeetingInput {
  personId: string;
  eventId: string;
  metAt: string;
  notes: string;
  tags: string[];
  followUpAction?: string;
  followUpDate?: string;
  followUpStatus?: FollowUpStatus;
}

interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'error' | 'info';
}

interface MeetMemoContextValue {
  events: EventItem[];
  people: Person[];
  meetings: Meeting[];
  isLoading: boolean;
  backendEngine: BackendEngine;
  activeEvent: EventItem | undefined;
  enrichedMeetings: EnrichedMeeting[];
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  notify: (text: string, tone?: ToastMessage['tone']) => void;
  createEvent: (input: CreateEventInput) => Promise<EventItem>;
  updateEvent: (id: string, patch: Partial<CreateEventInput>) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
  setActiveEvent: (id: string) => Promise<void>;
  createConnection: (input: CreateConnectionInput) => Promise<Person>;
  updatePerson: (id: string, patch: Partial<Omit<Person, 'id' | 'createdAt' | 'photoUrl'>>) => Promise<void>;
  deletePerson: (id: string) => Promise<void>;
  addMeeting: (input: AddMeetingInput) => Promise<Meeting>;
  toggleFollowUpStatus: (meetingId: string) => Promise<void>;
  deleteMeeting: (meetingId: string) => Promise<void>;
  searchConnections: (
    query: string,
    filters?: { eventId?: string; dateQuery?: string }
  ) => SearchResultItem[];
  resetDemoData: () => Promise<void>;
  clearAllData: () => Promise<void>;
}

const MeetMemoContext = createContext<MeetMemoContextValue | null>(null);

async function checkSqliteApiAvailable(): Promise<boolean> {
  try {
    const res = await fetch('/api/health');
    if (!res.ok) return false;
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) return false;
    const json = (await res.json()) as { ok?: boolean };
    return Boolean(json.ok);
  } catch {
    return false;
  }
}

export const MeetMemoProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<MeetMemoState>({
    events: [],
    people: [],
    meetings: [],
  });
  const [isLoading, setIsLoading] = useState(true);
  const [backendEngine, setBackendEngine] = useState<BackendEngine>(
    isSupabaseConfigured ? 'supabase' : 'indexeddb'
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const engineRef = useRef<BackendEngine>(isSupabaseConfigured ? 'supabase' : 'indexeddb');

  const reloadState = useCallback(async () => {
    const engine = engineRef.current;
    if (engine === 'supabase') {
      const data = await supabaseService.fetchState();
      setState(data);
      return;
    }

    if (engine === 'sqlite') {
      const data = await apiClient.fetchState();
      setState(data);
      return;
    }

    const [events, rawPeople, meetings, photoUrls] = await Promise.all([
      listEvents(),
      listPeople(),
      listMeetings(),
      getAllPhotoUrlMap(),
    ]);

    const people = rawPeople.map((p) => ({
      ...p,
      photoUrl: p.photoId ? photoUrls.get(p.photoId) : undefined,
    }));

    setState({ events, people, meetings });
  }, []);

  useEffect(() => {
    let mounted = true;
    let unsubscribeRealtime: (() => void) | undefined;

    (async () => {
      try {
        if (isSupabaseConfigured) {
          engineRef.current = 'supabase';
          if (mounted) setBackendEngine('supabase');
          const initial = await supabaseService.fetchState();
          if (initial.events.length === 0 && initial.people.length === 0) {
            await supabaseService.restoreDemo();
          }
          if (mounted) {
            await reloadState();
          }
          unsubscribeRealtime = supabaseService.subscribeRealtime(() => {
            if (mounted) void reloadState();
          });
        } else {
          const hasApi = await checkSqliteApiAvailable();
          const chosen: BackendEngine = hasApi ? 'sqlite' : 'indexeddb';
          engineRef.current = chosen;
          if (mounted) setBackendEngine(chosen);
          if (!hasApi) {
            await ensureInitialSeed();
          }
          if (mounted) {
            await reloadState();
          }
        }
      } finally {
        if (mounted) setIsLoading(false);
      }
    })();

    return () => {
      mounted = false;
      if (unsubscribeRealtime) unsubscribeRealtime();
    };
  }, [reloadState]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback((text: string, tone: ToastMessage['tone'] = 'success') => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev, { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const activeEvent = useMemo(
    () => state.events.find((e) => e.isActive) ?? state.events[0],
    [state.events]
  );

  const enrichedMeetings = useMemo<EnrichedMeeting[]>(() => {
    const personMap = new Map(state.people.map((p) => [p.id, p]));
    const eventMap = new Map(state.events.map((e) => [e.id, e]));
    return state.meetings
      .map((m) => {
        const person = personMap.get(m.personId);
        const event = eventMap.get(m.eventId);
        if (!person || !event) return null;
        return { ...m, person, event };
      })
      .filter((x): x is EnrichedMeeting => x !== null)
      .sort((a, b) => b.metAt.localeCompare(a.metAt));
  }, [state.events, state.meetings, state.people]);

  const createEvent = useCallback(
    async (input: CreateEventInput): Promise<EventItem> => {
      const engine = engineRef.current;
      const created =
        engine === 'supabase'
          ? await supabaseService.createEvent(input)
          : engine === 'sqlite'
            ? await apiClient.createEvent(input)
            : await createEventRecord(input);
      await reloadState();
      return created;
    },
    [reloadState]
  );

  const updateEvent = useCallback(
    async (id: string, patch: Partial<CreateEventInput>) => {
      const engine = engineRef.current;
      if (engine === 'supabase') {
        await supabaseService.updateEvent(id, patch);
      } else if (engine === 'sqlite') {
        await apiClient.updateEvent(id, patch);
      } else {
        await updateEventRecord(id, patch);
      }
      await reloadState();
    },
    [reloadState]
  );

  const deleteEvent = useCallback(
    async (id: string) => {
      const engine = engineRef.current;
      if (engine === 'supabase') {
        await supabaseService.deleteEvent(id);
      } else if (engine === 'sqlite') {
        await apiClient.deleteEvent(id);
      } else {
        await deleteEventRecord(id);
      }
      await reloadState();
    },
    [reloadState]
  );

  const setActiveEvent = useCallback(
    async (id: string) => {
      const engine = engineRef.current;
      if (engine === 'supabase') {
        await supabaseService.activateEvent(id);
      } else if (engine === 'sqlite') {
        await apiClient.activateEvent(id);
      } else {
        await setActiveEventRecord(id);
      }
      await reloadState();
    },
    [reloadState]
  );

  const createConnection = useCallback(
    async (input: CreateConnectionInput): Promise<Person> => {
      const engine = engineRef.current;
      if (engine === 'supabase') {
        const person = await supabaseService.createConnection(input);
        await reloadState();
        return person;
      }
      if (engine === 'sqlite') {
        const person = await apiClient.createConnection(input);
        await reloadState();
        return person;
      }

      let photoId: string | undefined;
      if (input.photoBlob) {
        const savedPhoto = await savePhotoBlob(input.photoBlob);
        photoId = savedPhoto.id;
      }

      const { person } = await createPersonWithMeeting({
        name: input.name,
        company: input.company,
        jobTitle: input.jobTitle,
        email: input.email,
        phone: input.phone,
        socialLinks: input.socialLinks,
        tags: input.tags,
        photoId,
        eventId: input.eventId,
        metAt: input.metAt,
        notes: input.notes,
        followUpAction: input.followUpAction,
        followUpDate: input.followUpDate,
        followUpStatus: input.followUpStatus,
      });

      await reloadState();
      return person;
    },
    [reloadState]
  );

  const updatePerson = useCallback(
    async (id: string, patch: Partial<Omit<Person, 'id' | 'createdAt' | 'photoUrl'>>) => {
      const engine = engineRef.current;
      if (engine === 'supabase') {
        await supabaseService.updatePerson(id, patch);
      } else if (engine === 'sqlite') {
        await apiClient.updatePerson(id, patch);
      } else {
        await updatePersonRecord(id, patch);
      }
      await reloadState();
    },
    [reloadState]
  );

  const deletePerson = useCallback(
    async (id: string) => {
      const engine = engineRef.current;
      if (engine === 'supabase') {
        await supabaseService.deletePerson(id);
      } else if (engine === 'sqlite') {
        await apiClient.deletePerson(id);
      } else {
        await deletePersonRecord(id);
      }
      await reloadState();
    },
    [reloadState]
  );

  const addMeeting = useCallback(
    async (input: AddMeetingInput): Promise<Meeting> => {
      const engine = engineRef.current;
      const created =
        engine === 'supabase'
          ? await supabaseService.addMeeting(input)
          : engine === 'sqlite'
            ? await apiClient.addMeeting(input)
            : await createMeetingRecord(input);
      await reloadState();
      return created;
    },
    [reloadState]
  );

  const toggleFollowUpStatus = useCallback(
    async (meetingId: string) => {
      const engine = engineRef.current;
      if (engine === 'supabase') {
        await supabaseService.toggleFollowUp(meetingId);
      } else if (engine === 'sqlite') {
        await apiClient.toggleFollowUp(meetingId);
      } else {
        await toggleMeetingFollowUp(meetingId);
      }
      await reloadState();
    },
    [reloadState]
  );

  const deleteMeeting = useCallback(
    async (meetingId: string) => {
      const engine = engineRef.current;
      if (engine === 'supabase') {
        await supabaseService.deleteMeeting(meetingId);
      } else if (engine === 'sqlite') {
        await apiClient.deleteMeeting(meetingId);
      } else {
        await deleteMeetingRecord(meetingId);
      }
      await reloadState();
    },
    [reloadState]
  );

  const searchConnections = useCallback(
    (
      query: string,
      filters?: { eventId?: string; dateQuery?: string }
    ): SearchResultItem[] => {
      return searchPeopleWithFuse(state.people, enrichedMeetings, query, filters);
    },
    [enrichedMeetings, state.people]
  );

  const resetDemoData = useCallback(async () => {
    const engine = engineRef.current;
    if (engine === 'supabase') {
      await supabaseService.restoreDemo();
    } else if (engine === 'sqlite') {
      await apiClient.restoreDemo();
    } else {
      await restoreDemoDataset();
    }
    await reloadState();
    notify('Demo dataset restored (Codex Community Meetup — Mumbai)', 'info');
  }, [notify, reloadState]);

  const clearAllData = useCallback(async () => {
    const engine = engineRef.current;
    if (engine === 'supabase') {
      await supabaseService.clearAll();
    } else if (engine === 'sqlite') {
      await apiClient.clearAll();
    } else {
      await clearAllDatabaseTables();
    }
    await reloadState();
    notify('All MeetMemo database records cleared', 'info');
  }, [notify, reloadState]);

  const value = useMemo<MeetMemoContextValue>(
    () => ({
      events: state.events,
      people: state.people,
      meetings: state.meetings,
      isLoading,
      backendEngine,
      activeEvent,
      enrichedMeetings,
      toasts,
      dismissToast,
      notify,
      createEvent,
      updateEvent,
      deleteEvent,
      setActiveEvent,
      createConnection,
      updatePerson,
      deletePerson,
      addMeeting,
      toggleFollowUpStatus,
      deleteMeeting,
      searchConnections,
      resetDemoData,
      clearAllData,
    }),
    [
      activeEvent,
      addMeeting,
      backendEngine,
      clearAllData,
      createConnection,
      createEvent,
      deleteEvent,
      deleteMeeting,
      deletePerson,
      dismissToast,
      enrichedMeetings,
      isLoading,
      notify,
      resetDemoData,
      searchConnections,
      setActiveEvent,
      state.events,
      state.meetings,
      state.people,
      toasts,
      toggleFollowUpStatus,
      updateEvent,
      updatePerson,
    ]
  );

  return <MeetMemoContext.Provider value={value}>{children}</MeetMemoContext.Provider>;
};

export function useMeetMemo(): MeetMemoContextValue {
  const ctx = useContext(MeetMemoContext);
  if (!ctx) {
    throw new Error('useMeetMemo must be used within MeetMemoProvider');
  }
  return ctx;
}
