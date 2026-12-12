import { Route, Routes } from 'react-router-dom';
import { AppHeader } from '@/components/layout/AppHeader';
import { BottomNav } from '@/components/layout/BottomNav';
import { ScrollToTop, Toast } from '@/components/layout/Toast';
import { HomePage } from '@/pages/HomePage';
import { LinesPage } from '@/pages/LinesPage';
import { LineDetailPage } from '@/pages/LineDetailPage';
import { MapPage } from '@/pages/MapPage';
import { PlannerPage } from '@/pages/PlannerPage';
import { AlertsPage } from '@/pages/AlertsPage';
import { FavoritesPage } from '@/pages/FavoritesPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { StopDetailPage } from '@/pages/StopDetailPage';
import { NotFoundPage } from '@/pages/NotFoundPage';

export default function App() {
  return (
    <div className="app-frame-bg flex min-h-full justify-center">
      <div className="relative flex h-[100dvh] w-full max-w-lg flex-col overflow-hidden bg-bg shadow-frame sm:my-4 sm:h-[calc(100dvh-2rem)] sm:rounded-[2rem] sm:border sm:border-white/40 dark:sm:border-white/10">
        <AppHeader />
        <ScrollToTop />

        <main
          id="app-scroll"
          className="flex-1 overflow-y-auto overflow-x-hidden scrollbar-thin"
        >
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/lines" element={<LinesPage />} />
            <Route path="/lines/:lineId" element={<LineDetailPage />} />
            <Route path="/map" element={<MapPage />} />
            <Route path="/planner" element={<PlannerPage />} />
            <Route path="/alerts" element={<AlertsPage />} />
            <Route path="/favorites" element={<FavoritesPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/stops/:stopId" element={<StopDetailPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>

        <BottomNav />
        <Toast />
      </div>
    </div>
  );
}
