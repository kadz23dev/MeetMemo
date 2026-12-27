import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  CalendarDays,
  CheckCircle2,
  Home,
  LayoutDashboard,
  Plus,
  Radio,
  Search,
  Settings,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { useMeetMemo } from '../../context/MeetMemoContext';

const desktopNav = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/events', label: 'Events', icon: CalendarDays },
  { to: '/people', label: 'Connections', icon: Users },
  { to: '/search', label: 'Search', icon: Search },
  { to: '/follow-ups', label: 'Follow-ups', icon: CheckCircle2 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export const AppLayout: React.FC = () => {
  const { activeEvent, enrichedMeetings, toasts, dismissToast } = useMeetMemo();
  const navigate = useNavigate();

  const pendingFollowUpsCount = enrichedMeetings.filter(
    (m) => m.followUpStatus === 'pending'
  ).length;

  return (
    <div className="min-h-screen bg-[#FAF7F0] text-zinc-950 flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-white border-r-2 border-zinc-950 z-30">
        <div className="px-5 h-16 flex items-center gap-2.5 border-b-2 border-zinc-950 bg-yellow-300">
          <div className="h-9 w-9 rounded-md bg-zinc-950 text-yellow-300 flex items-center justify-center border-2 border-zinc-950 shrink-0">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="text-base font-extrabold tracking-tight text-zinc-950 leading-none uppercase">
              MeetMemo
            </div>
            <div className="text-[11px] font-bold text-zinc-800 mt-1 truncate">
              People, not profiles
            </div>
          </div>
        </div>

        <div className="p-3.5 border-b-2 border-zinc-950 bg-[#FAF7F0]">
          <button
            type="button"
            onClick={() => navigate('/people/new')}
            className="w-full min-h-10 rounded-md bg-violet-400 hover:bg-violet-300 text-zinc-950 text-sm font-extrabold px-3.5 py-2 flex items-center justify-center gap-2 border-2 border-zinc-950 shadow-[3px_3px_0px_#09090b] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[5px_5px_0px_#09090b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_#09090b] transition-all duration-100"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            <span>Quick Capture</span>
          </button>
        </div>

        <nav aria-label="Primary navigation" className="flex-1 px-3 py-3 space-y-1 overflow-y-auto">
          {desktopNav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-md px-3 py-2.5 text-sm font-bold border-2 transition-all duration-100 ${
                    isActive
                      ? 'bg-yellow-300 text-zinc-950 border-zinc-950 shadow-[3px_3px_0px_#09090b]'
                      : 'text-zinc-800 border-transparent hover:border-zinc-950 hover:bg-zinc-100'
                  }`
                }
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0 stroke-[2.25]" aria-hidden="true" />
                  <span>{item.label}</span>
                </span>
                {item.to === '/follow-ups' && pendingFollowUpsCount > 0 && (
                  <span className="rounded-sm bg-zinc-950 text-yellow-300 px-2 py-0.5 text-[11px] font-mono font-bold">
                    {pendingFollowUpsCount}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Active Event Footer Card */}
        <div className="p-3.5 border-t-2 border-zinc-950 bg-[#FAF7F0]">
          {activeEvent ? (
            <button
              type="button"
              onClick={() => navigate(`/events/${activeEvent.id}`)}
              className="w-full text-left rounded-md border-2 border-zinc-950 bg-emerald-200 hover:bg-emerald-300 p-3 shadow-[3px_3px_0px_#09090b] transition-colors"
            >
              <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-zinc-950">
                <Radio className="h-3 w-3" aria-hidden="true" />
                <span>Active Event</span>
              </div>
              <div className="mt-1 text-xs font-extrabold text-zinc-950 truncate">
                {activeEvent.name}
              </div>
              <div className="text-[11px] font-medium text-zinc-800 truncate mt-0.5">
                {activeEvent.location}
              </div>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate('/events/new')}
              className="w-full text-left rounded-md border-2 border-dashed border-zinc-950 bg-white hover:bg-yellow-100 p-3 text-xs font-bold text-zinc-900 transition-colors"
            >
              No active event. Click to create one.
            </button>
          )}
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="md:hidden sticky top-0 z-30 bg-yellow-300 border-b-2 border-zinc-950 px-4 h-14 flex items-center justify-between gap-3">
        <NavLink to="/" className="flex items-center gap-2 min-w-0">
          <div className="h-7 w-7 rounded-md bg-zinc-950 text-yellow-300 flex items-center justify-center shrink-0">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          </div>
          <span className="font-extrabold text-sm text-zinc-950 uppercase tracking-tight truncate">
            MeetMemo
          </span>
        </NavLink>

        <div className="flex items-center gap-2 min-w-0">
          {activeEvent && (
            <button
              type="button"
              onClick={() => navigate(`/events/${activeEvent.id}`)}
              className="inline-flex items-center gap-1.5 rounded-sm bg-white border-2 border-zinc-950 px-2 py-0.5 text-[11px] font-bold text-zinc-950 max-w-[165px] truncate shadow-[2px_2px_0px_#09090b]"
            >
              <span className="h-2 w-2 rounded-full bg-emerald-500 border border-zinc-950 shrink-0" />
              <span className="truncate">{activeEvent.name}</span>
            </button>
          )}
          <NavLink
            to="/settings"
            aria-label="Settings"
            className="p-2 rounded-md border-2 border-zinc-950 bg-white text-zinc-950 shadow-[2px_2px_0px_#09090b]"
          >
            <Settings className="h-4 w-4" />
          </NavLink>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 md:pl-64 pb-24 md:pb-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-6">
          <Outlet />
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t-2 border-zinc-950 px-2 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 items-center h-16">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-0.5 min-h-11 text-[11px] font-bold ${
                isActive ? 'text-zinc-950 underline decoration-2 underline-offset-4' : 'text-zinc-600'
              }`
            }
          >
            <Home className="h-5 w-5" aria-hidden="true" />
            <span>Home</span>
          </NavLink>

          <NavLink
            to="/events"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-0.5 min-h-11 text-[11px] font-bold ${
                isActive ? 'text-zinc-950 underline decoration-2 underline-offset-4' : 'text-zinc-600'
              }`
            }
          >
            <CalendarDays className="h-5 w-5" aria-hidden="true" />
            <span>Events</span>
          </NavLink>

          <div className="flex items-center justify-center">
            <NavLink
              to="/people/new"
              aria-label="Add connection"
              className="h-11 w-11 rounded-md bg-yellow-300 hover:bg-yellow-400 text-zinc-950 border-2 border-zinc-950 shadow-[3px_3px_0px_#09090b] flex items-center justify-center active:translate-x-0.5 active:translate-y-0.5"
            >
              <Plus className="h-5 w-5 stroke-[2.5]" aria-hidden="true" />
            </NavLink>
          </div>

          <NavLink
            to="/people"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-0.5 min-h-11 text-[11px] font-bold ${
                isActive ? 'text-zinc-950 underline decoration-2 underline-offset-4' : 'text-zinc-600'
              }`
            }
          >
            <Users className="h-5 w-5" aria-hidden="true" />
            <span>People</span>
          </NavLink>

          <NavLink
            to="/search"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-0.5 min-h-11 text-[11px] font-bold ${
                isActive ? 'text-zinc-950 underline decoration-2 underline-offset-4' : 'text-zinc-600'
              }`
            }
          >
            <Search className="h-5 w-5" aria-hidden="true" />
            <span>Search</span>
          </NavLink>
        </div>
      </nav>

      {/* Toast Notifications */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed bottom-20 md:bottom-5 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100%-2rem)] sm:w-auto"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`flex items-center justify-between gap-3 rounded-md border-2 border-zinc-950 px-4 py-3 text-sm font-bold shadow-[4px_4px_0px_#09090b] ${
                toast.tone === 'error'
                  ? 'bg-rose-300 text-zinc-950'
                  : toast.tone === 'info'
                    ? 'bg-yellow-300 text-zinc-950'
                    : 'bg-emerald-300 text-zinc-950'
              }`}
            >
              <span>{toast.text}</span>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="p-1 rounded-sm hover:bg-black/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
