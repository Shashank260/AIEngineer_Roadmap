import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { OnboardingView } from '@/components/OnboardingView';
import { UnfinishedSessionModal } from '@/components/UnfinishedSessionModal';
import { TRANSLATIONS } from '@/i18n/translations';
import { MorePage } from '@/pages/MorePage';
import { ReviewPage } from '@/pages/ReviewPage';
import { RoadmapPage } from '@/pages/RoadmapPage';
import { TodayPage } from '@/pages/TodayPage';
import { TopicDetailPage } from '@/pages/TopicDetailPage';
import { applyDocumentPreferences, useAppStore } from '@/store/useAppStore';

export function App() {
  const initialized = useAppStore((s) => s.initialized);
  const settings = useAppStore((s) => s.settings);
  const initialize = useAppStore((s) => s.initialize);

  useEffect(() => {
    void initialize();
  }, [initialize]);

  useEffect(() => {
    if (settings.theme !== 'system' || typeof window === 'undefined' || !window.matchMedia) {
      return;
    }
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => applyDocumentPreferences(settings.language, 'system');
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, [settings.theme, settings.language]);

  if (!initialized) {
    const t = TRANSLATIONS[settings.language];
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-foreground">
        <p className="text-base text-muted-foreground">{t.common.loading}</p>
      </div>
    );
  }

  if (!settings.onboardingCompleted) {
    return <OnboardingView />;
  }

  return (
    <BrowserRouter>
      <UnfinishedSessionModal />
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<TodayPage />} />
          <Route path="/roadmap" element={<RoadmapPage />} />
          <Route path="/topic/:id" element={<TopicDetailPage />} />
          <Route path="/review" element={<ReviewPage />} />
          <Route path="/more" element={<MorePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
