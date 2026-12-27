import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const DEFAULT_DB_PATH = path.resolve(process.cwd(), 'data', 'meetmemo.sqlite');

export function openMeetMemoDb(dbPath = DEFAULT_DB_PATH) {
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS events (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      location TEXT NOT NULL,
      date TEXT NOT NULL,
      description TEXT,
      isActive INTEGER NOT NULL DEFAULT 0,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS photos (
      id TEXT PRIMARY KEY,
      data BLOB NOT NULL,
      mimeType TEXT NOT NULL,
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS people (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      company TEXT,
      jobTitle TEXT,
      email TEXT,
      phone TEXT,
      socialLinks TEXT NOT NULL DEFAULT '[]',
      tags TEXT NOT NULL DEFAULT '[]',
      photoId TEXT REFERENCES photos(id) ON DELETE SET NULL,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS meetings (
      id TEXT PRIMARY KEY,
      personId TEXT NOT NULL REFERENCES people(id) ON DELETE CASCADE,
      eventId TEXT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
      metAt TEXT NOT NULL,
      notes TEXT NOT NULL,
      tags TEXT NOT NULL DEFAULT '[]',
      photoIds TEXT NOT NULL DEFAULT '[]',
      followUpAction TEXT,
      followUpDate TEXT,
      followUpStatus TEXT NOT NULL DEFAULT 'none',
      createdAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  return db;
}

export const SEED_DATA = {
  events: [
    {
      id: 'evt-codex-mumbai',
      name: 'Codex Community Meetup — Mumbai',
      location: 'Mumbai, India',
      date: '2026-12-27',
      description:
        'Annual Codex builders & AI engineers meetup in Lower Parel covering agentic workflows, dev tools, and product design.',
      isActive: true,
      createdAt: '2026-12-27T09:00:00.000Z',
      updatedAt: '2026-12-27T09:00:00.000Z',
    },
    {
      id: 'evt-saas-blr',
      name: 'SaaS Builders Summit — Bengaluru',
      location: 'Bengaluru, India',
      date: '2026-12-12',
      description:
        'Founders, product engineers, and infra leads sharing lessons on scaling developer SaaS.',
      isActive: false,
      createdAt: '2026-12-12T10:00:00.000Z',
      updatedAt: '2026-12-12T10:00:00.000Z',
    },
  ],
  people: [
    {
      id: 'per-rahul',
      name: 'Rahul Sharma',
      company: 'VectorStack AI',
      jobTitle: 'AI Engineer',
      email: 'rahul.sharma@example.com',
      phone: '+91 98201 44120',
      socialLinks: [
        { platform: 'github', url: 'https://github.com/rahulsharma-ai' },
        { platform: 'linkedin', url: 'https://linkedin.com/in/rahulsharma-ai' },
      ],
      tags: ['Agentic AI', 'RAG', 'Python', 'Collaboration'],
      createdAt: '2026-12-27T11:15:00.000Z',
      updatedAt: '2026-12-27T11:15:00.000Z',
    },
    {
      id: 'per-ananya',
      name: 'Ananya Patel',
      company: 'Studio Kora',
      jobTitle: 'Product Designer',
      email: 'ananya.patel@example.com',
      socialLinks: [
        { platform: 'linkedin', url: 'https://linkedin.com/in/ananyapatel-design' },
        { platform: 'x', url: 'https://x.com/ananyadesigns' },
        { platform: 'website', url: 'https://ananyapatel.design' },
      ],
      tags: ['Portfolio', 'Design Systems', 'UX Review'],
      createdAt: '2026-12-27T12:10:00.000Z',
      updatedAt: '2026-12-27T12:10:00.000Z',
    },
    {
      id: 'per-arjun',
      name: 'Arjun Mehta',
      company: 'CloudPulse',
      jobTitle: 'DevOps Engineer',
      email: 'arjun.mehta@example.com',
      phone: '+91 98190 77312',
      socialLinks: [
        { platform: 'github', url: 'https://github.com/arjunmehta-ops' },
        { platform: 'linkedin', url: 'https://linkedin.com/in/arjunmehta-devops' },
      ],
      tags: ['Kubernetes', 'Cloud Deployment', 'Terraform'],
      createdAt: '2026-12-27T13:20:00.000Z',
      updatedAt: '2026-12-27T13:20:00.000Z',
    },
    {
      id: 'per-priya',
      name: 'Priya Shah',
      company: 'MedScribe Health',
      jobTitle: 'Startup Founder',
      email: 'priya@medscribe.example.com',
      socialLinks: [
        { platform: 'linkedin', url: 'https://linkedin.com/in/priyashah-founder' },
        { platform: 'x', url: 'https://x.com/priyashah_in' },
      ],
      tags: ['Startup Founder', 'Healthcare AI', 'Seed Stage'],
      createdAt: '2026-12-27T14:05:00.000Z',
      updatedAt: '2026-12-27T14:05:00.000Z',
    },
    {
      id: 'per-rohan',
      name: 'Rohan Desai',
      company: 'FinScale Labs',
      jobTitle: 'Senior Software Engineer',
      email: 'rohan.desai@example.com',
      socialLinks: [
        { platform: 'github', url: 'https://github.com/rohandesai' },
        { platform: 'linkedin', url: 'https://linkedin.com/in/rohandesai-swe' },
      ],
      tags: ['Resume Referral', 'TypeScript', 'Backend'],
      createdAt: '2026-12-27T15:30:00.000Z',
      updatedAt: '2026-12-27T15:30:00.000Z',
    },
  ],
  meetings: [
    {
      id: 'mtg-1',
      personId: 'per-rahul',
      eventId: 'evt-codex-mumbai',
      metAt: '2026-12-27',
      notes:
        'Discussed agentic AI and RAG evaluation pipelines over coffee. Interested in collaborating on an open-source weekend project.',
      tags: ['Agentic AI', 'RAG', 'Collaboration'],
      followUpAction: 'Send GitHub repo link for our RAG eval harness',
      followUpDate: '2026-12-29',
      followUpStatus: 'pending',
      createdAt: '2026-12-27T11:20:00.000Z',
    },
    {
      id: 'mtg-2',
      personId: 'per-ananya',
      eventId: 'evt-codex-mumbai',
      metAt: '2026-12-27',
      notes:
        'Met at lunch near the main stage. Discussed portfolio design and storytelling for case studies. Offered to review my portfolio next week.',
      tags: ['Portfolio', 'Design Review'],
      followUpAction: 'Share portfolio URL for her 15-min feedback review',
      followUpDate: '2026-12-30',
      followUpStatus: 'pending',
      createdAt: '2026-12-27T12:15:00.000Z',
    },
    {
      id: 'mtg-3',
      personId: 'per-arjun',
      eventId: 'evt-codex-mumbai',
      metAt: '2026-12-27',
      notes:
        'Chatted after the infra lightning talk about Kubernetes autoscaling, Karpenter, and zero-downtime cloud deployment.',
      tags: ['Kubernetes', 'Cloud Deployment'],
      followUpStatus: 'none',
      createdAt: '2026-12-27T13:25:00.000Z',
    },
    {
      id: 'mtg-4',
      personId: 'per-priya',
      eventId: 'evt-codex-mumbai',
      metAt: '2026-12-27',
      notes:
        'Building AI-powered healthcare triage tools for clinics. Looking for early engineering hires and pilot clinics in Mumbai.',
      tags: ['Startup Founder', 'Healthcare AI'],
      followUpAction: 'Introduce her to Dr. Kulkarni for clinic pilot',
      followUpDate: '2027-01-03',
      followUpStatus: 'pending',
      createdAt: '2026-12-27T14:10:00.000Z',
    },
    {
      id: 'mtg-5',
      personId: 'per-rohan',
      eventId: 'evt-codex-mumbai',
      metAt: '2026-12-27',
      notes:
        'Spoke during the networking break about TypeScript monorepos. Offered a resume referral for platform engineering roles at FinScale.',
      tags: ['Resume Referral', 'TypeScript'],
      followUpAction: 'Email updated resume and portfolio link',
      followUpDate: '2026-12-28',
      followUpStatus: 'pending',
      createdAt: '2026-12-27T15:35:00.000Z',
    },
    {
      id: 'mtg-6',
      personId: 'per-rahul',
      eventId: 'evt-saas-blr',
      metAt: '2026-12-12',
      notes:
        'First met briefly at the LLM tooling panel in Bengaluru. Mentioned he was relocating to Mumbai later in December.',
      tags: ['LLM Tooling', 'Panel'],
      followUpStatus: 'completed',
      followUpAction: 'Connect on LinkedIn',
      followUpDate: '2026-12-13',
      createdAt: '2026-12-12T16:00:00.000Z',
    },
  ],
};

export function seedDatabase(db, force = false) {
  if (!force) {
    const seeded = db.prepare("SELECT value FROM meta WHERE key = 'seeded'").get();
    if (seeded) return;
  }

  db.exec('BEGIN');
  try {
    if (force) {
      db.exec('DELETE FROM meetings; DELETE FROM people; DELETE FROM events; DELETE FROM photos;');
    }

    const insertEvent = db.prepare(
      `INSERT OR IGNORE INTO events (id, name, location, date, description, isActive, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const e of SEED_DATA.events) {
      insertEvent.run(
        e.id,
        e.name,
        e.location,
        e.date,
        e.description ?? null,
        e.isActive ? 1 : 0,
        e.createdAt,
        e.updatedAt
      );
    }

    const insertPerson = db.prepare(
      `INSERT OR IGNORE INTO people (id, name, company, jobTitle, email, phone, socialLinks, tags, photoId, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const p of SEED_DATA.people) {
      insertPerson.run(
        p.id,
        p.name,
        p.company ?? null,
        p.jobTitle ?? null,
        p.email ?? null,
        p.phone ?? null,
        JSON.stringify(p.socialLinks),
        JSON.stringify(p.tags),
        null,
        p.createdAt,
        p.updatedAt
      );
    }

    const insertMeeting = db.prepare(
      `INSERT OR IGNORE INTO meetings (id, personId, eventId, metAt, notes, tags, photoIds, followUpAction, followUpDate, followUpStatus, createdAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const m of SEED_DATA.meetings) {
      insertMeeting.run(
        m.id,
        m.personId,
        m.eventId,
        m.metAt,
        m.notes,
        JSON.stringify(m.tags),
        '[]',
        m.followUpAction ?? null,
        m.followUpDate ?? null,
        m.followUpStatus,
        m.createdAt
      );
    }

    db.prepare("INSERT OR REPLACE INTO meta (key, value) VALUES ('seeded', '1')").run();
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}
