import React, { useState } from 'react';
import { Database, RotateCcw, ShieldCheck, Trash2 } from 'lucide-react';
import { useMeetMemo } from '../context/MeetMemoContext';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { ConfirmModal } from '../components/ui/ConfirmModal';

const engineLabels = {
  supabase: 'Supabase Realtime (Cloud Postgres)',
  sqlite: 'Local SQLite API (data/meetmemo.sqlite)',
  indexeddb: 'Browser IndexedDB (Local Fallback)',
};

export const SettingsPage: React.FC = () => {
  const { people, events, meetings, backendEngine, resetDemoData, clearAllData } = useMeetMemo();
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-zinc-950 uppercase">
          Settings & Data
        </h1>
        <p className="text-sm font-medium text-zinc-700 mt-0.5">
          Manage your local IndexedDB workspace and review privacy practices.
        </p>
      </div>

      <section className="nb-card rounded-md p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Database className="h-4 w-4 text-zinc-950 stroke-[2.5]" aria-hidden="true" />
            <h2 className="text-sm font-extrabold uppercase text-zinc-950">
              Active Database Engine
            </h2>
          </div>
          <Badge tone={backendEngine === 'supabase' ? 'emerald' : 'indigo'}>
            {engineLabels[backendEngine]}
          </Badge>
        </div>

        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="rounded-md bg-sky-200 border-2 border-zinc-950 p-3 shadow-[2px_2px_0px_#09090b]">
            <div className="text-xl font-extrabold font-mono text-zinc-950">{events.length}</div>
            <div className="text-xs font-bold uppercase text-zinc-900">Events</div>
          </div>
          <div className="rounded-md bg-violet-200 border-2 border-zinc-950 p-3 shadow-[2px_2px_0px_#09090b]">
            <div className="text-xl font-extrabold font-mono text-zinc-950">{people.length}</div>
            <div className="text-xs font-bold uppercase text-zinc-900">Connections</div>
          </div>
          <div className="rounded-md bg-yellow-300 border-2 border-zinc-950 p-3 shadow-[2px_2px_0px_#09090b]">
            <div className="text-xl font-extrabold font-mono text-zinc-950">{meetings.length}</div>
            <div className="text-xs font-bold uppercase text-zinc-900">Meetings</div>
          </div>
        </div>

        <div className="pt-2 flex flex-wrap gap-2.5">
          <Button variant="secondary" onClick={resetDemoData}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Restore Codex Demo Dataset</span>
          </Button>
          <Button variant="danger" onClick={() => setConfirmClear(true)}>
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Clear All Data</span>
          </Button>
        </div>
      </section>

      <section className="nb-card rounded-md bg-emerald-100 p-5 space-y-3">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="h-5 w-5 text-zinc-950" aria-hidden="true" />
          <h2 className="text-sm font-extrabold uppercase text-zinc-950">
            Privacy-by-Default Notice
          </h2>
        </div>
        <ul className="space-y-2 text-xs font-medium text-zinc-900 leading-relaxed list-disc pl-4">
          <li>
            All contacts, meeting notes, and compressed photographs stay locally in your browser
            IndexedDB. No data is transmitted to external servers or AI APIs.
          </li>
          <li>Clearing your browser site data will remove locally stored memories.</li>
          <li>
            Always ask for consent before capturing or storing someone&apos;s photograph. MeetMemo
            does not run facial recognition.
          </li>
        </ul>
      </section>

      <ConfirmModal
        open={confirmClear}
        title="Clear All Local Data?"
        description="This will remove all events, connections, and meeting notes from this browser. You can restore the demo dataset anytime from Settings."
        confirmLabel="Clear Everything"
        onConfirm={async () => {
          await clearAllData();
          setConfirmClear(false);
        }}
        onCancel={() => setConfirmClear(false)}
      />
    </div>
  );
};
