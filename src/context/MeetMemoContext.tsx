import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiClient } from '../services/apiClient';
import { searchPeopleWithFuse } from '../services/searchService';
import type {
  EnrichedMeeting,
  EventItem,
  FollowUpStatus,
  Meeting,
  Person,
  SearchResultItem,
} from '../types/meetmemo';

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

export const MeetMemoProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<MeetMemoState>({
    events: [],
    people: [],
    meetings: [],
  });
  const [isLoading, setIsLoading] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const reloadFromServer = useCallback(async () => {
    const data = await apiClient.fetchState();
    setState(data);
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await apiClient.fetchState();
        if (mounted) setState(data);
      } finally {
        if (mounted) setIsLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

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
      const created = await apiClient.createEvent(input);
      await reloadFromServer();
      return created;
    },
    [reloadFromServer]
  );

  const updateEvent = useCallback(
    async (id: string, patch: Partial<CreateEventInput>) => {
      await apiClient.updateEvent(id, patch);
      await reloadFromServer();
    },
    [reloadFromServer]
  );

  const deleteEvent = useCallback(
    async (id: string) => {
      await apiClient.deleteEvent(id);
      await reloadFromServer();
    },
    [reloadFromServer]
  );

  const setActiveEvent = useCallback(
    async (id: string) => {
      await apiClient.activateEvent(id);
      await reloadFromServer();
    },
    [reloadFromServer]
  );

  const createConnection = useCallback(
    async (input: CreateConnectionInput): Promise<Person> => {
      const person = await apiClient.createConnection(input);
      await reloadFromServer();
      return person;
    },
    [reloadFromServer]
  );

  const updatePerson = useCallback(
    async (id: string, patch: Partial<Omit<Person, 'id' | 'createdAt' | 'photoUrl'>>) => {
      await apiClient.updatePerson(id, patch);
      await reloadFromServer();
    },
    [reloadFromServer]
  );

  const deletePerson = useCallback(
    async (id: string) => {
      await apiClient.deletePerson(id);
      await reloadFromServer();
    },
    [reloadFromServer]
  );

  const addMeeting = useCallback(
    async (input: AddMeetingInput): Promise<Meeting> => {
      const created = await apiClient.addMeeting(input);
      await reloadFromServer();
      return created;
    },
    [reloadFromServer]
  );

  const toggleFollowUpStatus = useCallback(
    async (meetingId: string) => {
      await apiClient.toggleFollowUp(meetingId);
      await reloadFromServer();
    },
    [reloadFromServer]
  );

  const deleteMeeting = useCallback(
    async (meetingId: string) => {
      await apiClient.deleteMeeting(meetingId);
      await reloadFromServer();
    },
    [reloadFromServer]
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
    await apiClient.restoreDemo();
    await reloadFromServer();
    notify('Demo dataset restored (Codex Community Meetup — Mumbai)', 'info');
  }, [notify, reloadFromServer]);

  const clearAllData = useCallback(async () => {
    await apiClient.clearAll();
    await reloadFromServer();
    notify('All MeetMemo database records cleared', 'info');
  }, [notify, reloadFromServer]);

  const value = useMemo<MeetMemoContextValue>(
    () => ({
      events: state.events,
      people: state.people,
      meetings: state.meetings,
      isLoading,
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
