export type SocialPlatform =
  | 'linkedin'
  | 'github'
  | 'instagram'
  | 'x'
  | 'website';

export interface SocialLink {
  platform: SocialPlatform;
  url: string;
}

export type FollowUpStatus = 'none' | 'pending' | 'completed';

export interface EventItem {
  id: string;
  name: string;
  location: string;
  date: string; // YYYY-MM-DD
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Person {
  id: string;
  name: string;
  company?: string;
  jobTitle?: string;
  email?: string;
  phone?: string;
  socialLinks: SocialLink[];
  tags: string[];
  photoId?: string;
  photoUrl?: string; // Resolved object URL or data URL for UI rendering
  createdAt: string;
  updatedAt: string;
}

export interface Meeting {
  id: string;
  personId: string;
  eventId: string;
  metAt: string; // ISO date or YYYY-MM-DD
  notes: string;
  tags: string[];
  photoIds?: string[];
  followUpAction?: string;
  followUpDate?: string; // YYYY-MM-DD
  followUpStatus: FollowUpStatus;
  createdAt: string;
}

export interface PhotoRecord {
  id: string;
  blob: Blob;
  mimeType: string;
  createdAt: string;
}

export interface EnrichedMeeting extends Meeting {
  person: Person;
  event: EventItem;
}

export interface SearchResultItem {
  person: Person;
  matchedMeetings: EnrichedMeeting[];
  matchReasons: string[];
  score: number;
}
