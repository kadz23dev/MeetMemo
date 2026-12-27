import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MeetMemoProvider } from './context/MeetMemoContext';
import { AppLayout } from './components/layout/AppLayout';
import { DashboardPage } from './pages/DashboardPage';
import { EventsPage } from './pages/EventsPage';
import { NewEventPage } from './pages/NewEventPage';
import { EventDetailPage } from './pages/EventDetailPage';
import { PeoplePage } from './pages/PeoplePage';
import { NewConnectionPage } from './pages/NewConnectionPage';
import { PersonDetailPage } from './pages/PersonDetailPage';
import { SearchPage } from './pages/SearchPage';
import { FollowUpsPage } from './pages/FollowUpsPage';
import { SettingsPage } from './pages/SettingsPage';

export function App() {
  return (
    <MeetMemoProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/events/new" element={<NewEventPage />} />
            <Route path="/events/:id" element={<EventDetailPage />} />
            <Route path="/people" element={<PeoplePage />} />
            <Route path="/people/new" element={<NewConnectionPage />} />
            <Route path="/people/:id" element={<PersonDetailPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/follow-ups" element={<FollowUpsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </MeetMemoProvider>
  );
}

export default App;
