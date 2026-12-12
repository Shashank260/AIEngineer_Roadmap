import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '@/App';
import { buildTopicBrief } from '@/components/TopicDetailView';
import { createInitialTopics } from '@/data/curriculum';
import { db } from '@/db/database';
import { useAppStore } from '@/store/useAppStore';

describe('App UI integration: tracks, soft prerequisites, ratings, dark theme & stopwatch', () => {
  beforeEach(async () => {
    vi.restoreAllMocks();
    sessionStorage.clear();
    localStorage.clear();
    window.history.pushState({}, '', '/');
    await db.delete();
    await db.open();
    useAppStore.setState({ initialized: false, loading: true });
  });

  it('launches in Kannada dark mode, shows AI & SWE hero cards, switches language/theme, and shows dismissible soft prereqs without locking', async () => {
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('AI ಕಲಿಕಾ ಪಯಣಕ್ಕೆ ಸ್ವಾಗತ')).toBeInTheDocument();
    });

    // Dark theme is default
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    // Complete onboarding
    fireEvent.click(screen.getByRole('button', { name: 'ಪ್ರಾರಂಭಿಸಿ' }));

    // Home shows parallel hero cards: Next AI & Next SWE + weekly 0/5
    await waitFor(() => {
      expect(screen.getByText('ಮುಂದಿನ AI ವಿಷಯ')).toBeInTheDocument();
      expect(screen.getByText('ಮುಂದಿನ SWE ವಿಷಯ')).toBeInTheDocument();
      expect(screen.getByText('ಈ ವಾರ 0/5 ವಿಷಯ')).toBeInTheDocument();
    });

    // Switch language to English
    fireEvent.click(screen.getAllByRole('button', { name: 'English' })[0]);
    await waitFor(() => {
      expect(screen.getByText('Next AI topic')).toBeInTheDocument();
      expect(screen.getByText('Next SWE topic')).toBeInTheDocument();
    });

    // Switch theme to Light in More
    fireEvent.click(screen.getAllByRole('link', { name: 'More' })[0]);
    await waitFor(() => {
      expect(screen.getByText('Preferences')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: 'Light' }));
    await waitFor(() => {
      expect(document.documentElement.classList.contains('dark')).toBe(false);
    });

    // Open Roadmap and click S09 (has soft prerequisite S08) -> NOT locked, opens with dismissible notice!
    fireEvent.click(screen.getAllByRole('link', { name: 'Roadmap' })[0]);
    await waitFor(() => {
      expect(screen.getByRole('tab', { name: /SWE/ })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('tab', { name: /SWE/ }));
    fireEvent.click(screen.getByText(/Backend Depth/));

    await waitFor(() => {
      expect(
        screen.getByText('Migrations and async SQLAlchemy'),
      ).toBeInTheDocument();
    });
    fireEvent.click(screen.getByText('Migrations and async SQLAlchemy'));

    await waitFor(() => {
      expect(screen.getByText('Do these first:')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: 'Continue anyway' }));
    await waitFor(() => {
      expect(screen.queryByText('Do these first:')).not.toBeInTheDocument();
    });
  });

  it('supports stopwatch submission, tutor prompt copy, and Already Know flow', async () => {
    let fakeNow = 1_700_000_000_000;
    vi.spyOn(Date, 'now').mockImplementation(() => fakeNow);

    render(<App />);
    await waitFor(() => {
      expect(screen.getByText('AI ಕಲಿಕಾ ಪಯಣಕ್ಕೆ ಸ್ವಾಗತ')).toBeInTheDocument();
    });

    fireEvent.click(screen.getAllByRole('button', { name: 'English' })[0]);
    fireEvent.click(screen.getByRole('button', { name: 'Start learning' }));

    await waitFor(() => {
      expect(screen.getByText('Next AI topic')).toBeInTheDocument();
    });

    // Start stopwatch from Home
    fireEvent.click(screen.getAllByRole('button', { name: 'Stopwatch' })[0]);
    await waitFor(() => {
      expect(screen.getByTestId('timer-display')).toBeInTheDocument();
    });
    act(() => {
      fakeNow += 65_000;
    });
    fireEvent.click(screen.getByRole('button', { name: 'Stop' }));
    await waitFor(() => {
      expect(screen.getByTestId('timer-stopped-display')).toHaveTextContent(
        '00:01:05',
      );
    });
    fireEvent.click(
      screen.getByRole('button', { name: "Submit today's work" }),
    );
    await waitFor(() => {
      expect(screen.getByText('Study session saved.')).toBeInTheDocument();
    });

    // Open A01 via Continue -> shows suggestKnown hint, Copy tutor prompt, and Already know
    fireEvent.click(screen.getAllByRole('link', { name: 'Continue' })[0]);
    await waitFor(() => {
      expect(
        screen.getByText(
          'You may already know this. Add your explanation and proof to finish.',
        ),
      ).toBeInTheDocument();
    });

    fireEvent.click(
      screen.getByRole('button', { name: 'Copy topic brief' }),
    );
    await waitFor(() => {
      expect(screen.getByText('Topic brief copied.')).toBeInTheDocument();
    });

    // Fill explanation & writeup proof and click Already know
    fireEvent.change(screen.getByLabelText('Explained'), {
      target: { value: 'Next-token prediction over embeddings.' },
    });
    fireEvent.change(screen.getByLabelText('Completed write-up'), {
      target: { value: 'My concise summary of transformer inference.' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Already know' }));

    await waitFor(() => {
      expect(
        screen.getByText('Marked as already known (review in +3 days).'),
      ).toBeInTheDocument();
    });
    expect(
      useAppStore.getState().topics.find((t) => t.id === 'A01')?.knownAlready,
    ).toBe(true);

    // Verify concise topic brief has topics list, deliverables, outcomes, prerequisites, and no full prompt
    const allTopics = createInitialTopics();
    const a25 = allTopics.find((t) => t.id === 'A25')!;
    const brief = buildTopicBrief(a25, 'RAG', allTopics);
    expect(brief).toContain('Topic: A25 — Build a basic RAG pipeline with LangChain');
    expect(brief).toContain('Topics to cover:');
    expect(brief).toContain('Deliverables:');
    expect(brief).toContain('Expected outcome:');
    expect(brief).toContain('Prerequisites: A19');
    expect(brief).not.toContain('You are my tutor');
  });
});
