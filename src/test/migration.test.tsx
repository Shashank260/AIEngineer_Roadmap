import Dexie from 'dexie';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '@/App';
import {
  LearningJourneyDB,
  exportDatabasePayload,
} from '@/db/database';
import { useAppStore } from '@/store/useAppStore';

async function seedV1Database(dbName: string) {
  const v1 = new Dexie(dbName);
  v1.version(1).stores({
    topics: 'id, moduleId, nextReviewDate, completedAt',
    modules: 'id',
    studySessions: 'id, topicId, studyDate, submitted',
    dailyWork: 'id, date, topicId',
    settings: 'id',
    weeklyReviews: 'id, weekStart, savedAt',
    timerState: 'id, topicId, status',
  });
  await v1.open();

  const legacyTopics = Array.from({ length: 100 }, (_, i) => ({
    id: i + 1,
    moduleId: i < 6 ? 1 : 2,
    title:
      i === 0
        ? 'How LLMs work: next-token prediction, tokens, embeddings and model architecture'
        : `Legacy Topic ${i + 1}`,
    learned: i === 0,
    explained: i === 0,
    demonstrated: i === 0,
    explanationNote: i === 0 ? 'V1 explanation for tokens and embeddings' : '',
    codeLink: i === 0 ? 'https://github.com/user/v1-topic1' : '',
    notes: i === 0 ? 'Detailed v1 study notes' : '',
    minutesSpent: i === 0 ? 75 : 0,
    secondsSpent: i === 0 ? 4500 : 0,
    daysSpent: i === 0 ? 2 : 0,
    completedAt: i === 0 ? '2026-12-01T10:00:00.000Z' : null,
    difficultyAtCompletion: i === 0 ? 2 : null,
    reviewStage: i === 0 ? 1 : 0,
    nextReviewDate: i === 0 ? '2026-12-04' : null,
    lastReviewedAt: i === 0 ? '2026-12-02T09:00:00.000Z' : null,
  }));

  await v1.table('topics').bulkPut(legacyTopics);
  await v1.table('modules').bulkPut([
    {
      id: 1,
      name: 'Module 1 — LLM Fundamentals',
      milestoneText: 'Explain tokens',
      milestoneDone: true,
    },
    {
      id: 2,
      name: 'Module 2 — Building with LLM APIs',
      milestoneText: 'Small app',
      milestoneDone: false,
    },
  ]);
  await v1.table('settings').put({
    id: 'default',
    startDate: '2026-11-01',
    targetTopicsPerWeek: 6,
    language: 'kn',
    theme: 'light',
    remindersEnabled: false,
    reminderTime: '20:00',
    weeklyReviewWeekday: 0,
    onboardingCompleted: true,
  });
  await v1.table('studySessions').put({
    id: 'v1-sess-1',
    topicId: 1,
    startedAt: 1700000000000,
    endedAt: 1700004500000,
    durationSeconds: 4500,
    studyDate: '2026-12-01',
    submitted: true,
  });

  v1.close();
}

describe('Safe Dexie v1 -> v3 migration and archive', () => {
  beforeEach(() => {
    sessionStorage.clear();
    localStorage.clear();
    window.history.pushState({}, '', '/');
  });

  it('preserves every old topic record in archive while migrating active topics to curriculum.json IDs', async () => {
    const dbName = `mig-v3-${Math.random().toString(36).slice(2)}`;
    await seedV1Database(dbName);

    const upgraded = new LearningJourneyDB(dbName);
    await upgraded.open();

    // All 100 old topics preserved in archive
    const archived = await upgraded.archive.toArray();
    expect(archived).toHaveLength(100);
    const a1 = archived.find((a) => a.id === 1)!;
    expect(a1.explanationNote).toBe('V1 explanation for tokens and embeddings');
    expect(a1.codeLink).toBe('https://github.com/user/v1-topic1');
    expect(a1.notes).toBe('Detailed v1 study notes');
    expect(a1.secondsSpent).toBe(4500);

    // Active topics migrated to new string IDs (A01..A66, S01..S40, P01..P09)
    const activeTopics = await upgraded.topics.toArray();
    expect(activeTopics).toHaveLength(115);
    expect(activeTopics.some((t) => t.id === 'A01')).toBe(true);
    expect(activeTopics.some((t) => t.id === 'S01')).toBe(true);
    expect(activeTopics.some((t) => t.id === 'P01')).toBe(true);

    // Pre-migration backup banner flag is set
    const settings = await upgraded.settings.get('default');
    expect(settings?.legacyMigrationBannerPending).toBe(true);

    // Backup export includes archive
    const backup = await exportDatabasePayload(upgraded);
    expect(backup.data.archive).toHaveLength(100);

    // Copy from archived topic 1 into new topic A01
    await useAppStore.getState().initialize(upgraded);
    const copied = await useAppStore
      .getState()
      .copyFromArchivedTopic('A01', 1, upgraded);
    expect(copied).toBe(true);
    const a01 = useAppStore.getState().topics.find((t) => t.id === 'A01')!;
    expect(a01.explanationNote).toBe('V1 explanation for tokens and embeddings');
    expect(a01.proofLink).toBe('https://github.com/user/v1-topic1');
    expect(a01.notes).toBe('Detailed v1 study notes');

    await upgraded.delete();
  });

  it('renders pre-migration banner, "ಹಳೆಯ ಪಯಣ" in More, and "ಹಳೆಯ ಪ್ರಗತಿಯಿಂದ ಜೋಡಿಸಿ" on Topic Detail', async () => {
    const dbName = 'ai-kalika-payana-db';
    const tmp = new LearningJourneyDB(dbName);
    await tmp.delete();
    await seedV1Database(dbName);

    const { db } = await import('@/db/database');
    await db.close();
    await db.open();
    useAppStore.setState({ initialized: false, loading: true });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('ಮೊದಲು ಬ್ಯಾಕಪ್ ರಫ್ತು ಮಾಡಿ')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: 'ಸರಿ, ಮುಂದುವರಿಸಿ' }));
    await waitFor(() => {
      expect(
        screen.queryByText('ಮೊದಲು ಬ್ಯಾಕಪ್ ರಫ್ತು ಮಾಡಿ'),
      ).not.toBeInTheDocument();
    });

    // Continue onto A01 and link from archived topic 1
    fireEvent.click(screen.getAllByRole('link', { name: 'ಮುಂದುವರಿಸಿ' })[0]);
    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: 'ಹಳೆಯ ಪ್ರಗತಿಯಿಂದ ಜೋಡಿಸಿ' }),
      ).toBeInTheDocument();
    });
    fireEvent.click(
      screen.getByRole('button', { name: 'ಹಳೆಯ ಪ್ರಗತಿಯಿಂದ ಜೋಡಿಸಿ' }),
    );
    await waitFor(() => {
      expect(
        screen.getByText(
          'How LLMs work: next-token prediction, tokens, embeddings and model architecture',
        ),
      ).toBeInTheDocument();
    });
    fireEvent.click(
      screen.getByText(
        'How LLMs work: next-token prediction, tokens, embeddings and model architecture',
      ),
    );
    fireEvent.click(screen.getByRole('button', { name: 'ಈ ವಿಷಯಕ್ಕೆ ನಕಲಿಸಿ' }));
    await waitFor(() => {
      expect(
        screen.getByText(
          'ಹಳೆಯ ವಿಷಯದಿಂದ ವಿವರಣೆ, ಕೋಡ್ ಮತ್ತು ಟಿಪ್ಪಣಿಗಳನ್ನು ನಕಲಿಸಲಾಗಿದೆ.',
        ),
      ).toBeInTheDocument();
    });

    // More > ಹಳೆಯ ಪಯಣ search
    fireEvent.click(screen.getAllByRole('link', { name: 'ಇನ್ನಷ್ಟು' })[0]);
    await waitFor(() => {
      expect(screen.getByText('ಹಳೆಯ ಪಯಣ')).toBeInTheDocument();
    });
    const searchInput = screen.getByPlaceholderText(
      'ಹಳೆಯ ವಿಷಯಗಳು ಅಥವಾ ಟಿಪ್ಪಣಿ ಹುಡುಕಿ...',
    );
    fireEvent.change(searchInput, { target: { value: 'embeddings' } });
    expect(
      screen.getByText('V1 explanation for tokens and embeddings'),
    ).toBeInTheDocument();
  });
});
