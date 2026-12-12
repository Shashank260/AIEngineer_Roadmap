import type { Language, ProofType, Tier } from '@/types/models';

export interface Translations {
  appName: string;
  appSubtitle: string;
  nav: {
    today: string;
    roadmap: string;
    review: string;
    more: string;
    openSidebar: string;
    closeSidebar: string;
  };
  common: {
    loading: string;
    save: string;
    saved: string;
    cancel: string;
    close: string;
    confirm: string;
    delete: string;
    edit: string;
    done: string;
    back: string;
    previous: string;
    next: string;
    topic: string;
    days: string;
    minutes: string;
    hours: string;
    seconds: string;
    noData: string;
    optional: string;
    offlineBadge: string;
    copied: string;
    info: string;
  };
  onboarding: {
    title: string;
    subtitle: string;
    startDateLabel: string;
    weeklyTargetLabel: string;
    weeklyTargetHelper: string;
    languageLabel: string;
    beginButton: string;
    sequentialPromise: string;
  };
  tiers: Record<Tier, string>;
  today: {
    nextAiTopic: string;
    nextSweTopic: string;
    allTrackCompleted: string;
    higherPriority: string;
    continueBtn: string;
    stopwatchBtn: string;
    weeklyProgress: string;
    estimatedCompletion: string;
    estimatedAfterTwoWeeks: string;
    estimatedNoRateYet: string;
    estimatedNote: string;
    paceAhead: string;
    paceOnTrack: string;
    paceBehind: string;
    readinessHeading: string;
    interviewReadiness: string;
    jobReadiness: string;
    ratingsGuideHint: string;
    showBreakdown: string;
    hideBreakdown: string;
    dueReviewsCard: string;
    openReviews: string;
    todayStudyTime: string;
    totalStudyTime: string;
    distinctStudyDays: string;
    backupLastDays: string;
    backupToday: string;
    backupNever: string;
    backupReminderBanner: string;
    exportNow: string;
    prjHint: string;
  };
  checkpoints: {
    heading: string;
    learned: string;
    learnedHint: string;
    explained: string;
    explainedHint: string;
    explainedPlaceholder: string;
    explainedRequiredError: string;
    proofLabels: Record<ProofType, string>;
    proofPlaceholders: Record<ProofType, string>;
    proofRequiredError: string;
    completeBadge: string;
    incompleteBadge: string;
    completionSuccessTitle: string;
    completionSuccessBody: string;
  };
  difficultyModal: {
    title: string;
    subtitle: string;
    easy: string;
    easyHint: string;
    moderate: string;
    moderateHint: string;
    difficult: string;
    difficultHint: string;
  };
  timer: {
    heading: string;
    activeForTopic: string;
    running: string;
    paused: string;
    readyToSubmit: string;
    startStudying: string;
    pause: string;
    resume: string;
    stop: string;
    submitWork: string;
    discardSession: string;
    discardConfirm: string;
    workNoteLabel: string;
    workNotePlaceholder: string;
    submittedSuccess: string;
    alreadySubmitted: string;
    activeElsewhereTitle: string;
    activeElsewhereBody: string;
    goToActiveTimerTopic: string;
    unfinishedSessionTitle: string;
    unfinishedSessionBody: string;
    resumeFromNow: string;
    endAtLastActive: string;
    lastActiveAtLabel: string;
    elapsedAtLastActiveLabel: string;
    noLimitNote: string;
    sessionTooShort: string;
  };
  roadmap: {
    title: string;
    searchPlaceholder: string;
    filters: {
      all: string;
      incomplete: string;
      completed: string;
      reviewsDue: string;
      essential: string;
      fresherCore: string;
    };
    sortLabel: string;
    sortOrder: string;
    sortImportance: string;
    milestoneHeading: string;
    milestonePlaceholder: string;
    milestoneSave: string;
    noMatchingTopics: string;
    clearFilters: string;
    nextBadge: string;
    optionalBadge: string;
    reviewDueBadge: string;
    completedCount: string;
    prjNote: string;
    keyboardHintsTitle: string;
    keyboardHintsBody: string;
    selectTopicPrompt: string;
  };
  topicDetail: {
    backToRoadmap: string;
    accumulatedTime: string;
    studyDaysCount: string;
    personalNotes: string;
    notesPlaceholder: string;
    showNotes: string;
    hideNotes: string;
    continueAnotherDay: string;
    continueAnotherDaySaved: string;
    alreadyKnowButton: string;
    alreadyKnowHint: string;
    alreadyKnowApplied: string;
    alreadyKnowBadge: string;
    prereqHeading: string;
    prereqContinueAnyway: string;
    volatileNotice: string;
    rawRatingsLabel: string;
    timeSplitTitle: string;
    timeSplitItems: string[];
    copyTutorPrompt: string;
    tutorPromptCopied: string;
    difficultyRecorded: string;
    nextReviewLabel: string;
    graduatedReviewLabel: string;
    sessionsForTopic: string;
    noSessionsForTopic: string;
  };
  review: {
    title: string;
    subtitle: string;
    dailyLimitNote: string;
    remainingToday: string;
    carriedOverNote: string;
    dailyCapReachedTitle: string;
    dailyCapReachedBody: string;
    emptyState: string;
    emptyStateSubtext: string;
    promptAloud: string;
    revealNotes: string;
    hideNotes: string;
    yourExplanation: string;
    yourCodeRef: string;
    yourNotes: string;
    noNotesRecorded: string;
    stageLabel: string;
    forgot: string;
    forgotHint: string;
    difficult: string;
    difficultHint: string;
    easy: string;
    easyHint: string;
    easyFinalHint: string;
    upcomingTitle: string;
    noUpcoming: string;
    weeklyReviewTab: string;
    spacedReviewTab: string;
  };
  weeklyReview: {
    title: string;
    subtitle: string;
    weekOf: string;
    completedThisWeek: string;
    focusMinutesThisWeek: string;
    whatILearned: string;
    whatILearnedPlaceholder: string;
    whatWasDifficult: string;
    whatWasDifficultPlaceholder: string;
    nextWeekGoal: string;
    nextWeekGoalPlaceholder: string;
    saveReview: string;
    savedSuccess: string;
    pastReviews: string;
    noPastReviews: string;
    scheduledDayNote: string;
  };
  more: {
    title: string;
    preferencesSection: string;
    startDate: string;
    weeklyTarget: string;
    language: string;
    theme: string;
    darkTheme: string;
    lightTheme: string;
    systemTheme: string;
    goalModeLabel: string;
    goalBoth: string;
    goalInterview: string;
    goalJob: string;
    weeklyReviewDay: string;
    ratingsSection: string;
    ratingsSubtitle: string;
    resetRatings: string;
    interviewShort: string;
    jobShort: string;
    curriculumImportSection: string;
    curriculumImportBtn: string;
    curriculumDiffTitle: string;
    curriculumDiffSummary: string;
    curriculumApplyBtn: string;
    curriculumImportSuccess: string;
    curriculumImportError: string;
    remindersSection: string;
    remindersToggle: string;
    reminderTime: string;
    reminderLimitation: string;
    notificationPermissionDenied: string;
    notificationUnsupported: string;
    testReminderButton: string;
    reminderBodyActive: string;
    reminderBodyReviews: string;
    backupSection: string;
    exportJson: string;
    importJson: string;
    importDialogTitle: string;
    importDialogBody: string;
    importMerge: string;
    importOverwrite: string;
    importSuccess: string;
    importErrorInvalid: string;
    weeklyReviewsSection: string;
    studyLogSection: string;
    dangerSection: string;
    deleteAllData: string;
    deleteStep1Title: string;
    deleteStep1Body: string;
    deleteStep1Confirm: string;
    deleteStep2Title: string;
    deleteStep2Body: string;
    deleteStep2Placeholder: string;
    deleteStep2Confirm: string;
    deleteSuccess: string;
    weekdays: string[];
  };
  migration: {
    bannerTitle: string;
    bannerBody: string;
    exportJson: string;
    completeMigration: string;
    exportedNotice: string;
  };
  archive: {
    sectionTitle: string;
    sectionSubtitle: string;
    searchPlaceholder: string;
    empty: string;
    completedLabel: string;
    inProgressLabel: string;
    onlyWithNotes: string;
    linkFromOldButton: string;
    pickerTitle: string;
    pickerSubtitle: string;
    copyIntoTopic: string;
    copiedNotice: string;
    noExplanation: string;
    noCodeLink: string;
    noNotes: string;
    explanationLabel: string;
    codeLabel: string;
    notesLabel: string;
    readOnlyBadge: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  kn: {
    appName: 'AI ಕಲಿಕಾ ಪಯಣ',
    appSubtitle: 'ವೈಯಕ್ತಿಕ AI ಎಂಜಿನಿಯರಿಂಗ್ ಕಲಿಕಾ ಟ್ರ್ಯಾಕರ್',
    nav: {
      today: 'ಮುಖಪುಟ',
      roadmap: 'ಕಲಿಕಾ ಪಟ್ಟಿ',
      review: 'ಪುನರಾವಲೋಕನ',
      more: 'ಇನ್ನಷ್ಟು',
      openSidebar: 'ಸೈಡ್ ಪ್ಯಾನೆಲ್ ತೆರೆಯಿರಿ',
      closeSidebar: 'ಸೈಡ್ ಪ್ಯಾನೆಲ್ ಮುಚ್ಚಿ',
    },
    common: {
      loading: 'ಲೋಡ್ ಆಗುತ್ತಿದೆ...',
      save: 'ಉಳಿಸಿ',
      saved: 'ಉಳಿಸಲಾಗಿದೆ',
      cancel: 'ರದ್ದುಮಾಡಿ',
      close: 'ಮುಚ್ಚಿ',
      confirm: 'ದೃಢೀಕರಿಸಿ',
      delete: 'ಅಳಿಸಿ',
      edit: 'ತಿದ್ದುಪಡಿ',
      done: 'ಮುಗಿದಿದೆ',
      back: 'ಹಿಂದೆ',
      previous: 'ಹಿಂದಿನದು',
      next: 'ಮುಂದಿನದು',
      topic: 'ವಿಷಯ',
      days: 'ದಿನಗಳು',
      minutes: 'ನಿಮಿಷ',
      hours: 'ಗಂಟೆ',
      seconds: 'ಸೆಕೆಂಡ್',
      noData: 'ಮಾಹಿತಿ ಇಲ್ಲ',
      optional: 'ಐಚ್ಛಿಕ',
      offlineBadge: 'ಆಫ್‌ಲೈನ್ ಮೋಡ್ — ಎಲ್ಲಾ ಡೇಟಾ ನಿಮ್ಮ ಸಾಧನದಲ್ಲೇ ಸುರಕ್ಷಿತವಾಗಿದೆ',
      copied: 'ನಕಲಿಸಲಾಗಿದೆ',
      info: 'ಮಾಹಿತಿ',
    },
    onboarding: {
      title: 'AI ಕಲಿಕಾ ಪಯಣಕ್ಕೆ ಸ್ವಾಗತ',
      subtitle:
        'AI, SWE ಮತ್ತು ಪ್ರಾಜೆಕ್ಟ್ ಹಾದಿಯಲ್ಲಿ ನಿಮ್ಮದೇ ವೇಗದಲ್ಲಿ ಕಲಿಯಿರಿ. ಎಲ್ಲಾ ಡೇಟಾ ನಿಮ್ಮ ಸಾಧನದಲ್ಲೇ ಉಳಿಯುತ್ತದೆ.',
      startDateLabel: 'ಕಲಿಕೆ ಪ್ರಾರಂಭಿಸುವ ದಿನಾಂಕ',
      weeklyTargetLabel: 'ವಾರಕ್ಕೆ ಗುರಿ ವಿಷಯಗಳು',
      weeklyTargetHelper: 'ಇದು ಯೋಜನಾ ಮಾರ್ಗದರ್ಶಿ ಮಾತ್ರ, ಗಡುವು ಅಲ್ಲ.',
      languageLabel: 'ಆ್ಯಪ್ ಭಾಷೆ',
      beginButton: 'ಪ್ರಾರಂಭಿಸಿ',
      sequentialPromise:
        'AI ಮತ್ತು SWE ಎರಡು ಹಾದಿಗಳಲ್ಲಿ ಸಮಾನಾಂತರವಾಗಿ ಮುಂದುವರಿಯಬಹುದು.',
    },
    tiers: {
      essential: 'ಅತ್ಯಗತ್ಯ',
      important: 'ಮುಖ್ಯ',
      extra: 'ಹೆಚ್ಚುವರಿ',
    },
    today: {
      nextAiTopic: 'ಮುಂದಿನ AI ವಿಷಯ',
      nextSweTopic: 'ಮುಂದಿನ SWE ವಿಷಯ',
      allTrackCompleted: 'ಈ ಹಾದಿಯ ಎಲ್ಲಾ ವಿಷಯಗಳು ಪೂರ್ಣಗೊಂಡಿವೆ.',
      higherPriority: 'ಹೆಚ್ಚು ಪ್ರಾಮುಖ್ಯ',
      continueBtn: 'ಮುಂದುವರಿಸಿ',
      stopwatchBtn: 'ಸ್ಟಾಪ್‌ವಾಚ್',
      weeklyProgress: 'ಈ ವಾರ {done}/{target} ವಿಷಯ',
      estimatedCompletion: 'ಅಂದಾಜು ಪೂರ್ಣಗೊಳ್ಳುವ ದಿನಾಂಕ',
      estimatedAfterTwoWeeks: '2 ವಾರಗಳ ಡೇಟಾ ನಂತರ ಅಂದಾಜು ಕಾಣಿಸುತ್ತದೆ.',
      estimatedNoRateYet: 'ಅಂದಾಜು ತೋರಿಸಲು ಕಳೆದ 4 ವಾರಗಳಲ್ಲಿ ಕನಿಷ್ಠ ಒಂದು ವಿಷಯ ಮುಗಿಸಿ.',
      estimatedNote: 'ಕಳೆದ 4 ವಾರಗಳ ಸರಾಸರಿ ವೇಗದ ಆಧಾರದ ಮೇಲೆ.',
      paceAhead: 'ಯೋಜನೆಗಿಂತ {n} ವಿಷಯ ಮುಂದೆ',
      paceOnTrack: 'ಯೋಜನೆಯಂತೆ',
      paceBehind: 'ಯೋಜನೆಗಿಂತ {n} ವಿಷಯ ಹಿಂದೆ. ಇಂದು ಒಂದನ್ನು ಮುಗಿಸಿದರೆ ಸಾಕು.',
      readinessHeading: 'ಉದ್ಯೋಗ ಸಿದ್ಧತೆ',
      interviewReadiness: 'ಸಂದರ್ಶನ ಸಿದ್ಧತೆ %',
      jobReadiness: 'ಕೆಲಸ ಸಿದ್ಧತೆ %',
      ratingsGuideHint: 'ರೇಟಿಂಗ್‌ಗಳು ಮಾರ್ಗದರ್ಶಿ ಮಾತ್ರ, ಬದಲಿಸಬಹುದು',
      showBreakdown: 'ಲೆವೆಲ್ ವಿವರ ನೋಡಿ',
      hideBreakdown: 'ಲೆವೆಲ್ ವಿವರ ಮುಚ್ಚಿ',
      dueReviewsCard: 'ಇಂದಿನ ಪುನರಾವಲೋಕನ ({count})',
      openReviews: 'ಪುನರಾವಲೋಕನ ತೆರೆಯಿರಿ',
      todayStudyTime: 'ಇಂದಿನ ಕಲಿಕಾ ಸಮಯ',
      totalStudyTime: 'ಒಟ್ಟು ಸಮಯ',
      distinctStudyDays: 'ಕಲಿತ ದಿನಗಳು',
      backupLastDays: 'ಕೊನೆಯ ಬ್ಯಾಕಪ್: {n} ದಿನ ಹಿಂದೆ',
      backupToday: 'ಕೊನೆಯ ಬ್ಯಾಕಪ್: ಇಂದು',
      backupNever: 'ಇನ್ನೂ ಬ್ಯಾಕಪ್ ರಫ್ತು ಮಾಡಿಲ್ಲ',
      backupReminderBanner: '7 ದಿನಗಳಿಂದ ಬ್ಯಾಕಪ್ ತೆಗೆದಿಲ್ಲ. ಸುರಕ್ಷತೆಗಾಗಿ JSON ರಫ್ತು ಮಾಡಿ.',
      exportNow: 'ಈಗ ರಫ್ತು ಮಾಡಿ',
      prjHint: 'ಪ್ರಾಜೆಕ್ಟ್ ಬೇಗ ಶುರು ಮಾಡಿ, ಕೊನೆಯಲ್ಲಿ ಮುಗಿಸಿ.',
    },
    checkpoints: {
      heading: '3 ಹಂತಗಳು',
      learned: 'ಕಲಿತೆ',
      learnedHint: 'ಈ ವಿಷಯವನ್ನು ಓದಿ ಅರ್ಥಮಾಡಿಕೊಂಡಿದ್ದೇನೆ.',
      explained: 'ನನ್ನ ಮಾತಿನಲ್ಲಿ ವಿವರಿಸಿದೆ',
      explainedHint: 'ಕೆಳಗೆ ನಿಮ್ಮ ಮಾತಿನಲ್ಲಿ ಚಿಕ್ಕ ವಿವರಣೆ ಬರೆಯಿರಿ.',
      explainedPlaceholder: 'ಮುಖ್ಯ ಕಲ್ಪನೆಯನ್ನು ನಿಮ್ಮದೇ ಮಾತಿನಲ್ಲಿ ಬರೆಯಿರಿ...',
      explainedRequiredError: 'ಮೊದಲು ನಿಮ್ಮ ಮಾತಿನಲ್ಲಿ ವಿವರಣೆ ಬರೆಯಿರಿ.',
      proofLabels: {
        code: 'ಕೋಡ್‌ನಲ್ಲಿ ತೋರಿಸಿದೆ',
        design: 'ವಿನ್ಯಾಸ ದಾಖಲೆ ಮಾಡಿದೆ',
        deploy: 'ಡೆಪ್ಲಾಯ್ ಮಾಡಿ ತೋರಿಸಿದೆ',
        writeup: 'ಬರೆದು ಮುಗಿಸಿದೆ',
        project: 'ಪ್ರಾಜೆಕ್ಟ್ ಪೂರ್ಣ',
      },
      proofPlaceholders: {
        code: 'ಕೋಡ್ ಲಿಂಕ್ ಅಥವಾ ಫೈಲ್ ಹೆಸರು (ಉದಾ: ./labs/s01.py)',
        design: 'ಡಾಕ್ಯುಮೆಂಟ್ ಅಥವಾ ಡಯಾಗ್ರಾಮ್ ಲಿಂಕ್',
        deploy: 'ಲೈವ್ URL ಅಥವಾ ರನ್‌ಬುಕ್ ಲಿಂಕ್',
        writeup: 'ಲಿಂಕ್ ಅಥವಾ ಬರೆದ ಪಠ್ಯವನ್ನು ಇಲ್ಲಿ ಪೇಸ್ಟ್ ಮಾಡಿ',
        project: 'Repo URL (ಮತ್ತು ಲೈವ್ URL ಇದ್ದರೆ ಸೇರಿಸಿ)',
      },
      proofRequiredError: 'ಮೊದಲು ಪ್ರೂಫ್ ಲಿಂಕ್ ಅಥವಾ ವಿವರವನ್ನು ನಮೂದಿಸಿ.',
      completeBadge: 'ಪೂರ್ಣ',
      incompleteBadge: 'ಬಾಕಿ',
      completionSuccessTitle: 'ವಿಷಯ ಪೂರ್ಣಗೊಂಡಿದೆ',
      completionSuccessBody: 'ಎಲ್ಲಾ ಮೂರು ಹಂತಗಳು ಪೂರ್ಣಗೊಂಡಿವೆ.',
    },
    difficultyModal: {
      title: 'ಎಷ್ಟು ಕಷ್ಟವಾಗಿತ್ತು?',
      subtitle: 'ಪುನರಾವಲೋಕನ ವೇಳಾಪಟ್ಟಿಗೆ ಇದು ಸಹಾಯ ಮಾಡುತ್ತದೆ.',
      easy: 'ಸುಲಭ',
      easyHint: 'ಚೆನ್ನಾಗಿ ಅರ್ಥವಾಯಿತು',
      moderate: 'ಸರಿ',
      moderateHint: 'ಸ್ವಲ್ಪ ಅಭ್ಯಾಸ ಬೇಕಾಯಿತು',
      difficult: 'ಕಷ್ಟ',
      difficultHint: 'ಹೆಚ್ಚು ಸಮಯ ತೆಗೆದುಕೊಂಡಿತು',
    },
    timer: {
      heading: 'ಸ್ಟಾಪ್‌ವಾಚ್',
      activeForTopic: 'ವಿಷಯ {id} ಕ್ಕೆ ಚಾಲನೆಯಲ್ಲಿದೆ',
      running: 'ನಡೆಯುತ್ತಿದೆ',
      paused: 'ವಿರಾಮ',
      readyToSubmit: 'ಸಲ್ಲಿಕೆಗೆ ಸಿದ್ಧ',
      startStudying: 'ಸ್ಟಾಪ್‌ವಾಚ್ ಪ್ರಾರಂಭಿಸಿ',
      pause: 'ವಿರಾಮ',
      resume: 'ಮುಂದುವರಿಸಿ',
      stop: 'ನಿಲ್ಲಿಸಿ',
      submitWork: 'ಇಂದಿನ ಕೆಲಸ ಸಲ್ಲಿಸಿ',
      discardSession: 'ರದ್ದುಮಾಡಿ',
      discardConfirm: 'ಈ ಸಲ್ಲಿಸದ ಸೆಷನ್ ತೆಗೆದುಹಾಕಬೇಕೆ?',
      workNoteLabel: 'ಕೆಲಸದ ಟಿಪ್ಪಣಿ (ಐಚ್ಛಿಕ)',
      workNotePlaceholder: 'ಇಂದು ಏನು ಅಭ್ಯಾಸ ಮಾಡಿದಿರಿ?',
      submittedSuccess: 'ಕಲಿಕಾ ಸಮಯ ದಾಖಲಾಗಿದೆ.',
      alreadySubmitted: 'ಈ ಸೆಷನ್ ಈಗಾಗಲೇ ಸಲ್ಲಿಸಲಾಗಿದೆ.',
      activeElsewhereTitle: 'ಮತ್ತೊಂದು ವಿಷಯದಲ್ಲಿ ಸ್ಟಾಪ್‌ವಾಚ್ ನಡೆಯುತ್ತಿದೆ',
      activeElsewhereBody: 'ವಿಷಯ {id} ಕ್ಕೆ ಸ್ಟಾಪ್‌ವಾಚ್ ಸಕ್ರಿಯವಾಗಿದೆ.',
      goToActiveTimerTopic: 'ವಿಷಯ {id} ಕ್ಕೆ ಹೋಗಿ',
      unfinishedSessionTitle: 'ಅಪೂರ್ಣ ಸೆಷನ್ ಕಂಡುಬಂದಿದೆ',
      unfinishedSessionBody:
        'ವಿಷಯ {id} ಕ್ಕೆ ಅಪೂರ್ಣ ಸೆಷನ್ ಇದೆ. ಮುಂದುವರಿಸಬೇಕೆ ಅಥವಾ ಕೊನೆಯ ಸಕ್ರಿಯ ಸಮಯದಲ್ಲಿ ನಿಲ್ಲಿಸಬೇಕೆ?',
      resumeFromNow: 'ಮುಂದುವರಿಸಿ',
      endAtLastActive: 'ಕೊನೆಯ ಸಕ್ರಿಯ ಸಮಯದಲ್ಲಿ ನಿಲ್ಲಿಸಿ',
      lastActiveAtLabel: 'ಕೊನೆಯ ಸಕ್ರಿಯ ಸಮಯ',
      elapsedAtLastActiveLabel: 'ಆ ಸಮಯದವರೆಗಿನ ಅವಧಿ',
      noLimitNote: 'ಸಮಯ ಮಿತಿ ಇಲ್ಲದ ಮುಕ್ತ ಸ್ಟಾಪ್‌ವಾಚ್.',
      sessionTooShort: 'ಕನಿಷ್ಠ 1 ಸೆಕೆಂಡ್ ಅವಧಿ ಇರಬೇಕು.',
    },
    roadmap: {
      title: 'ಕಲಿಕಾ ಪಟ್ಟಿ',
      searchPlaceholder: 'ವಿಷಯದ ID ಅಥವಾ ಹೆಸರು ಹುಡುಕಿ...',
      filters: {
        all: 'ಎಲ್ಲಾ',
        incomplete: 'ಬಾಕಿ',
        completed: 'ಪೂರ್ಣ',
        reviewsDue: 'ಪುನರಾವಲೋಕನ ಬೇಕು',
        essential: 'ಅತ್ಯಗತ್ಯ',
        fresherCore: 'ಫ್ರೆಶರ್ ಕೋರ್ ಹಾದಿ',
      },
      sortLabel: 'ಜೋಡಣೆ',
      sortOrder: 'ಕ್ರಮ',
      sortImportance: 'ಪ್ರಾಮುಖ್ಯತೆ',
      milestoneHeading: 'ಮಾಡ್ಯೂಲ್ ಮೈಲಿಗಲ್ಲು',
      milestonePlaceholder: 'ಮೈಲಿಗಲ್ಲು ಗುರಿ...',
      milestoneSave: 'ಉಳಿಸಿ',
      noMatchingTopics: 'ಈ ಹುಡುಕಾಟಕ್ಕೆ ಯಾವುದೇ ವಿಷಯ ಸಿಗಲಿಲ್ಲ.',
      clearFilters: 'ಫಿಲ್ಟರ್ ತೆರವುಗೊಳಿಸಿ',
      nextBadge: 'ಮುಂದಿನದು',
      optionalBadge: 'ಐಚ್ಛಿಕ',
      reviewDueBadge: 'ಪುನರಾವಲೋಕನ',
      completedCount: '{done}/{total}',
      prjNote: 'ಪ್ರಾಜೆಕ್ಟ್ ಬೇಗ ಶುರು ಮಾಡಿ, ಕೊನೆಯಲ್ಲಿ ಮುಗಿಸಿ.',
      keyboardHintsTitle: 'ಕೀಬೋರ್ಡ್ ಶಾರ್ಟ್‌ಕಟ್‌ಗಳು',
      keyboardHintsBody:
        '"/" ಹುಡುಕಾಟ, "j"/"k" ಮೇಲಕ್ಕೆ/ಕೆಳಕ್ಕೆ, Enter ತೆರೆಯಲು, "t" ಸ್ಟಾಪ್‌ವಾಚ್.',
      selectTopicPrompt: 'ವಿವರ ನೋಡಲು ಎಡಗಡೆಯಿಂದ ವಿಷಯವನ್ನು ಆರಿಸಿ.',
    },
    topicDetail: {
      backToRoadmap: 'ಕಲಿಕಾ ಪಟ್ಟಿಗೆ ಹಿಂದಿರುಗಿ',
      accumulatedTime: 'ಒಟ್ಟು ಸಮಯ',
      studyDaysCount: 'ಕಲಿತ ದಿನಗಳು',
      personalNotes: 'ಟಿಪ್ಪಣಿಗಳು',
      notesPlaceholder: 'ಮುಖ್ಯ ಅಂಶಗಳು ಅಥವಾ ಪ್ರಶ್ನೆಗಳನ್ನು ಬರೆಯಿರಿ...',
      showNotes: 'ಟಿಪ್ಪಣಿ ತೆರೆಯಿರಿ',
      hideNotes: 'ಟಿಪ್ಪಣಿ ಮುಚ್ಚಿ',
      continueAnotherDay: 'ಇನ್ನೊಂದು ದಿನ',
      continueAnotherDaySaved: 'ದಿನಗಳ ಸಂಖ್ಯೆ +1 ಸೇರಿಸಲಾಗಿದೆ.',
      alreadyKnowButton: 'ಈಗಾಗಲೇ ಗೊತ್ತು',
      alreadyKnowHint:
        'ನಿಮಗೆ ಈಗಾಗಲೇ ಗೊತ್ತಿರಬಹುದು. ವಿವರಣೆ ಮತ್ತು ಪ್ರೂಫ್ ಕೊಟ್ಟು ಮುಗಿಸಬಹುದು.',
      alreadyKnowApplied: 'ಈಗಾಗಲೇ ಗೊತ್ತು ಎಂದು ಗುರುತಿಸಲಾಗಿದೆ (ಪುನರಾವಲೋಕನ +3 ದಿನ).',
      alreadyKnowBadge: 'ಈಗಾಗಲೇ ಗೊತ್ತು',
      prereqHeading: 'ಮೊದಲು ಇವುಗಳನ್ನು ಮಾಡಿ:',
      prereqContinueAnyway: 'ಆದರೂ ಮುಂದುವರಿಸಿ',
      volatileNotice:
        'ಈ ವಿಷಯದ ಲೈಬ್ರರಿ ಬೇಗ ಬದಲಾಗುತ್ತದೆ. ಕೋಡ್ ಬರೆಯುವ ಮೊದಲು ಅಧಿಕೃತ ಡಾಕ್ಸ್ ನೋಡಿ.',
      rawRatingsLabel: 'ಸಂ {I} · ಕೆ {J}',
      timeSplitTitle: 'ಸೂಚಿತ ಸಮಯ ವಿಭಜನೆ',
      timeSplitItems: [
        '10 ನಿಮಿಷ — ಈಗಾಗಲೇ ಗೊತ್ತಿರುವುದನ್ನು ಬರೆಯಿರಿ',
        '30 ನಿಮಿಷ — ಚಾಟ್ ಟ್ಯೂಟರ್ ಜೊತೆ ಕಲಿಯಿರಿ',
        '90 ನಿಮಿಷ — ಕೋಡ್ ಅಥವಾ ಪ್ರೂಫ್ ಮಾಡಿ',
        '15 ನಿಮಿಷ — ನಿಮ್ಮ ಮಾತಿನಲ್ಲಿ ವಿವರಣೆ ಬರೆಯಿರಿ',
        '5 ನಿಮಿಷ — ಸಮಯ ಮತ್ತು ಟಿಪ್ಪಣಿ ದಾಖಲಿಸಿ',
      ],
      copyTutorPrompt: 'ವಿಷಯದ ವಿವರ ನಕಲಿಸಿ',
      tutorPromptCopied: 'ವಿಷಯದ ವಿವರ ನಕಲಿಸಲಾಗಿದೆ.',
      difficultyRecorded: 'ಕಷ್ಟದ ಮಟ್ಟ',
      nextReviewLabel: 'ಮುಂದಿನ ಪುನರಾವಲೋಕನ',
      graduatedReviewLabel: 'ಎಲ್ಲಾ ಪುನರಾವಲೋಕನ ಹಂತಗಳು ಪೂರ್ಣ',
      sessionsForTopic: 'ದಾಖಲಾದ ಸೆಷನ್‌ಗಳು',
      noSessionsForTopic: 'ಇನ್ನೂ ಯಾವುದೇ ಸೆಷನ್ ದಾಖಲಾಗಿಲ್ಲ.',
    },
    review: {
      title: 'ಪುನರಾವಲೋಕನ',
      subtitle: 'ದಿನಕ್ಕೆ ಗರಿಷ್ಠ 5 ವಿಷಯಗಳ ಸ್ಪೇಸ್ಡ್ ರಿಪಿಟಿಷನ್.',
      dailyLimitNote: 'ಹೆಚ್ಚುವರಿ ಬಾಕಿ ವಿಷಯಗಳು ಹಳೆಯ ಕ್ರಮದಲ್ಲಿ ನಾಳೆಗೆ ಸಾಗುತ್ತವೆ.',
      remainingToday: 'ಇಂದು ಬಾಕಿ: {count}',
      carriedOverNote: 'ಒಟ್ಟು {total} ಬಾಕಿ ಇರುವುದರಲ್ಲಿ ಇಂದಿನ 5 ತೋರಿಸಲಾಗುತ್ತಿದೆ.',
      dailyCapReachedTitle: 'ಇಂದಿನ 5 ಪುನರಾವಲೋಕನಗಳು ಪೂರ್ಣ',
      dailyCapReachedBody: 'ಉಳಿದ {remaining} ವಿಷಯಗಳು ನಾಳೆಗೆ ಸಾಗುತ್ತವೆ.',
      emptyState: 'ಇಂದು ಪುನರಾವಲೋಕನ ಇಲ್ಲ',
      emptyStateSubtext: 'ಎಲ್ಲಾ ನಿಗದಿತ ಪುನರಾವಲೋಕನಗಳು ಪೂರ್ಣವಾಗಿವೆ.',
      promptAloud: 'ಗಟ್ಟಿಯಾಗಿ ವಿವರಿಸಿ, ನಂತರ ನಿಮ್ಮ ಟಿಪ್ಪಣಿ ಪರಿಶೀಲಿಸಿ.',
      revealNotes: 'ವಿವರಣೆ ಮತ್ತು ಪ್ರೂಫ್ ನೋಡಿ',
      hideNotes: 'ಟಿಪ್ಪಣಿ ಮುಚ್ಚಿ',
      yourExplanation: 'ನಿಮ್ಮ ವಿವರಣೆ',
      yourCodeRef: 'ಪ್ರೂಫ್',
      yourNotes: 'ಟಿಪ್ಪಣಿಗಳು',
      noNotesRecorded: 'ಟಿಪ್ಪಣಿ ಇಲ್ಲ',
      stageLabel: 'ಹಂತ {stage} / 4',
      forgot: 'ಮರೆತೆ',
      forgotHint: 'ಹಂತ 0 · ನಾಳೆ (+1 ದಿನ)',
      difficult: 'ಕಷ್ಟವಾಯಿತು',
      difficultHint: 'ಇದೇ ಹಂತ · +3 ದಿನ',
      easy: 'ಸುಲಭ',
      easyHint: 'ಮುಂದಿನ ಹಂತ (+{days} ದಿನ)',
      easyFinalHint: 'ಕೊನೆಯ ಹಂತ ಪೂರ್ಣ',
      upcomingTitle: 'ಮುಂಬರುವ ಪುನರಾವಲೋಕನಗಳು',
      noUpcoming: 'ಮುಂಬರುವ ಪುನರಾವಲೋಕನಗಳಿಲ್ಲ.',
      weeklyReviewTab: 'ವಾರದ ವಿಮರ್ಶೆ',
      spacedReviewTab: 'ದಿನನಿತ್ಯದ ಪುನರಾವಲೋಕನ',
    },
    weeklyReview: {
      title: 'ವಾರದ ವಿಮರ್ಶೆ',
      subtitle: 'ಈ ವಾರದ ಕಲಿಕೆಯ ಶಾಂತ ಅವಲೋಕನ.',
      weekOf: 'ವಾರದ ಪ್ರಾರಂಭ: {date}',
      completedThisWeek: 'ಈ ವಾರ ಪೂರ್ಣಗೊಂಡ ವಿಷಯಗಳು',
      focusMinutesThisWeek: 'ಈ ವಾರದ ಕಲಿಕಾ ನಿಮಿಷಗಳು',
      whatILearned: 'ಈ ವಾರ ಕಲಿತದ್ದು',
      whatILearnedPlaceholder: 'ಮುಖ್ಯ ಅಂಶಗಳು...',
      whatWasDifficult: 'ಕಷ್ಟವಾದದ್ದು',
      whatWasDifficultPlaceholder: 'ಸಮಯ ತೆಗೆದುಕೊಂಡ ವಿಷಯಗಳು...',
      nextWeekGoal: 'ಮುಂದಿನ ವಾರದ ಗುರಿ',
      nextWeekGoalPlaceholder: 'ಮುಂದಿನ ವಾರದ ಯೋಜನೆ...',
      saveReview: 'ವಾರದ ವಿಮರ್ಶೆ ಉಳಿಸಿ',
      savedSuccess: 'ವಾರದ ವಿಮರ್ಶೆ ಉಳಿಸಲಾಗಿದೆ.',
      pastReviews: 'ಹಿಂದಿನ ವಾರದ ವಿಮರ್ಶೆಗಳು',
      noPastReviews: 'ಇನ್ನೂ ಯಾವುದೇ ವಾರದ ವಿಮರ್ಶೆ ಇಲ್ಲ.',
      scheduledDayNote: 'ವಾರದ ದಿನ: {day}',
    },
    more: {
      title: 'ಇನ್ನಷ್ಟು',
      preferencesSection: 'ಆದ್ಯತೆಗಳು',
      startDate: 'ಪ್ರಾರಂಭದ ದಿನಾಂಕ',
      weeklyTarget: 'ವಾರಕ್ಕೆ ಗುರಿ ವಿಷಯಗಳು',
      language: 'ಭಾಷೆ',
      theme: 'ಥೀಮ್',
      darkTheme: 'ಡಾರ್ಕ್',
      lightTheme: 'ಲೈಟ್',
      systemTheme: 'ಸಿಸ್ಟಮ್',
      goalModeLabel: 'ಗುರಿ ಮೋಡ್',
      goalBoth: 'ಎರಡೂ',
      goalInterview: 'ಸಂದರ್ಶನ',
      goalJob: 'ಕೆಲಸ',
      weeklyReviewDay: 'ವಾರದ ವಿಮರ್ಶೆ ದಿನ',
      ratingsSection: 'ರೇಟಿಂಗ್',
      ratingsSubtitle: 'ರೇಟಿಂಗ್‌ಗಳು ಮಾರ್ಗದರ್ಶಿ ಮಾತ್ರ, ಬದಲಿಸಬಹುದು',
      resetRatings: 'ಡೀಫಾಲ್ಟ್‌ಗೆ ಮರುಹೊಂದಿಸಿ',
      interviewShort: 'ಸಂ (I)',
      jobShort: 'ಕೆ (J)',
      curriculumImportSection: 'ಪಠ್ಯಕ್ರಮ ನಿರ್ವಹಣೆ',
      curriculumImportBtn: 'ಪಠ್ಯಕ್ರಮ ಆಮದು',
      curriculumDiffTitle: 'ಪಠ್ಯಕ್ರಮ ಬದಲಾವಣೆ ವಿವರ',
      curriculumDiffSummary:
        'ಹೊಸದು: {added}, ಹೆಸರು ಬದಲಾದವು: {renamed}, ತೆಗೆದವು: {removed}, ಬದಲಾಗದವು: {unchanged}',
      curriculumApplyBtn: 'ಪಠ್ಯಕ್ರಮ ಅನ್ವಯಿಸಿ',
      curriculumImportSuccess: 'ಹೊಸ ಪಠ್ಯಕ್ರಮ ಆಮದು ಮಾಡಲಾಗಿದೆ (ಪ್ರಗತಿ ಉಳಿಸಲಾಗಿದೆ).',
      curriculumImportError: 'ಅಮಾನ್ಯ curriculum.json ಫೈಲ್.',
      remindersSection: 'ಜ್ಞಾಪನೆಗಳು',
      remindersToggle: 'ದೈನಂದಿನ ಜ್ಞಾಪನೆ',
      reminderTime: 'ಸಮಯ',
      reminderLimitation:
        'ಆ್ಯಪ್ ತೆರೆದಿರುವಾಗ ಅಥವಾ ಬ್ರೌಸರ್ ಅನುಮತಿಸಿದಾಗ ಮಾತ್ರ ಸ್ಥಳೀಯ ಜ್ಞಾಪನೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ.',
      notificationPermissionDenied: 'ಅಧಿಸೂಚನೆ ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ.',
      notificationUnsupported: 'ಈ ಬ್ರೌಸರ್ Notification API ಬೆಂಬಲಿಸುವುದಿಲ್ಲ.',
      testReminderButton: 'ಪರೀಕ್ಷಾ ಜ್ಞಾಪನೆ',
      reminderBodyActive: 'ಮುಂದಿನ ವಿಷಯ {id}: {title}',
      reminderBodyReviews: 'ಇಂದು {count} ಪುನರಾವಲೋಕನಗಳು ಬಾಕಿ ಇವೆ.',
      backupSection: 'ಬ್ಯಾಕಪ್ (JSON)',
      exportJson: 'JSON ರಫ್ತು ಮಾಡಿ',
      importJson: 'JSON ಆಮದು ಮಾಡಿ',
      importDialogTitle: 'ಬ್ಯಾಕಪ್ ಆಮದು ವಿಧಾನ',
      importDialogBody:
        'ಈ ಬ್ಯಾಕಪ್‌ನಲ್ಲಿ {topics} ವಿಷಯಗಳು ಮತ್ತು {sessions} ಸೆಷನ್‌ಗಳಿವೆ.',
      importMerge: 'ಪ್ರಸ್ತುತ ಡೇಟಾದೊಂದಿಗೆ ವಿಲೀನಗೊಳಿಸಿ',
      importOverwrite: 'ಎಲ್ಲಾ ಪ್ರಸ್ತುತ ಡೇಟಾವನ್ನು ಬದಲಾಯಿಸಿ',
      importSuccess: 'ಬ್ಯಾಕಪ್ ಆಮದು ಮಾಡಲಾಗಿದೆ.',
      importErrorInvalid: 'ಅಮಾನ್ಯ JSON ಬ್ಯಾಕಪ್ ಫೈಲ್.',
      weeklyReviewsSection: 'ಉಳಿಸಿದ ವಾರದ ವಿಮರ್ಶೆಗಳು',
      studyLogSection: 'ದಿನವಾರು ಕಲಿಕಾ ಇತಿಹಾಸ',
      dangerSection: 'ಡೇಟಾ ತೆರವು',
      deleteAllData: 'ಎಲ್ಲಾ ಡೇಟಾ ಅಳಿಸಿ',
      deleteStep1Title: 'ಎಲ್ಲಾ ಡೇಟಾ ಅಳಿಸಬೇಕೆ?',
      deleteStep1Body:
        'ಎಲ್ಲಾ ಟಿಪ್ಪಣಿಗಳು, ಪ್ರೂಫ್ ಮತ್ತು ಟೈಮರ್ ದಾಖಲೆಗಳು ಶಾಶ್ವತವಾಗಿ ಅಳಿಸಲ್ಪಡುತ್ತವೆ.',
      deleteStep1Confirm: 'ಮುಂದುವರಿಸಿ',
      deleteStep2Title: 'ಅಂತಿಮ ದೃಢೀಕರಣ',
      deleteStep2Body: 'ಖಚಿತಪಡಿಸಲು DELETE ಎಂದು ಟೈಪ್ ಮಾಡಿ:',
      deleteStep2Placeholder: 'DELETE',
      deleteStep2Confirm: 'ಶಾಶ್ವತವಾಗಿ ಅಳಿಸಿ',
      deleteSuccess: 'ಎಲ್ಲಾ ಡೇಟಾ ತೆರವುಗೊಳಿಸಲಾಗಿದೆ.',
      weekdays: [
        'ಭಾನುವಾರ',
        'ಸೋಮವಾರ',
        'ಮಂಗಳವಾರ',
        'ಬುಧವಾರ',
        'ಗುರುವಾರ',
        'ಶುಕ್ರವಾರ',
        'ಶನಿವಾರ',
      ],
    },
    migration: {
      bannerTitle: 'ಮೊದಲು ಬ್ಯಾಕಪ್ ರಫ್ತು ಮಾಡಿ',
      bannerBody:
        'ನಿಮ್ಮ ಹಳೆಯ ಪ್ರಗತಿಯನ್ನು "ಹಳೆಯ ಪಯಣ" ಆರ್ಕೈವ್‌ನಲ್ಲಿ ಸುರಕ್ಷಿತವಾಗಿ ಉಳಿಸಲಾಗಿದೆ.',
      exportJson: 'JSON ರಫ್ತು ಮಾಡಿ',
      completeMigration: 'ಸರಿ, ಮುಂದುವರಿಸಿ',
      exportedNotice: 'ಬ್ಯಾಕಪ್ JSON ಡೌನ್‌ಲೋಡ್ ಆಗಿದೆ.',
    },
    archive: {
      sectionTitle: 'ಹಳೆಯ ಪಯಣ',
      sectionSubtitle: 'ಹಿಂದಿನ ಆವೃತ್ತಿಯಿಂದ ಸುರಕ್ಷಿತವಾಗಿ ಉಳಿಸಲಾದ ದಾಖಲೆಗಳು (ಓದಲು ಮಾತ್ರ).',
      searchPlaceholder: 'ಹಳೆಯ ವಿಷಯಗಳು ಅಥವಾ ಟಿಪ್ಪಣಿ ಹುಡುಕಿ...',
      empty: 'ಹಳೆಯ ಪಯಣದಲ್ಲಿ ಯಾವುದೇ ದಾಖಲೆಗಳಿಲ್ಲ.',
      completedLabel: 'ಪೂರ್ಣಗೊಂಡಿದೆ',
      inProgressLabel: 'ಬಾಕಿ / ಪ್ರಗತಿಯಲ್ಲಿದೆ',
      onlyWithNotes: 'ಟಿಪ್ಪಣಿ ಇರುವವು ಮಾತ್ರ',
      linkFromOldButton: 'ಹಳೆಯ ಪ್ರಗತಿಯಿಂದ ಜೋಡಿಸಿ',
      pickerTitle: 'ಹಳೆಯ ಪ್ರಗತಿಯಿಂದ ಜೋಡಿಸಿ',
      pickerSubtitle: 'ಹಳೆಯ ವಿಷಯವನ್ನು ಆರಿಸಿ ವಿವರಣೆ, ಕೋಡ್ ಲಿಂಕ್ ಮತ್ತು ಟಿಪ್ಪಣಿ ನಕಲಿಸಿ.',
      copyIntoTopic: 'ಈ ವಿಷಯಕ್ಕೆ ನಕಲಿಸಿ',
      copiedNotice: 'ಹಳೆಯ ವಿಷಯದಿಂದ ವಿವರಣೆ, ಕೋಡ್ ಮತ್ತು ಟಿಪ್ಪಣಿಗಳನ್ನು ನಕಲಿಸಲಾಗಿದೆ.',
      noExplanation: 'ವಿವರಣೆ ಇಲ್ಲ',
      noCodeLink: 'ಕೋಡ್ ಲಿಂಕ್ ಇಲ್ಲ',
      noNotes: 'ಟಿಪ್ಪಣಿ ಇಲ್ಲ',
      explanationLabel: 'ವಿವರಣೆ',
      codeLabel: 'ಕೋಡ್ ಲಿಂಕ್',
      notesLabel: 'ಟಿಪ್ಪಣಿ',
      readOnlyBadge: 'ಓದಲು ಮಾತ್ರ',
    },
  },
  en: {
    appName: 'AI Learning Journey',
    appSubtitle: 'Personal AI Engineering learning tracker',
    nav: {
      today: 'Home',
      roadmap: 'Roadmap',
      review: 'Review',
      more: 'More',
      openSidebar: 'Open side panel',
      closeSidebar: 'Close side panel',
    },
    common: {
      loading: 'Loading...',
      save: 'Save',
      saved: 'Saved',
      cancel: 'Cancel',
      close: 'Close',
      confirm: 'Confirm',
      delete: 'Delete',
      edit: 'Edit',
      done: 'Done',
      back: 'Back',
      previous: 'Previous',
      next: 'Next',
      topic: 'Topic',
      days: 'days',
      minutes: 'min',
      hours: 'hr',
      seconds: 'sec',
      noData: 'No data',
      optional: 'Optional',
      offlineBadge: 'Offline ready — all data stays on your device',
      copied: 'Copied',
      info: 'Info',
    },
    onboarding: {
      title: 'Welcome to AI Learning Journey',
      subtitle:
        'Move across AI, SWE, and Portfolio tracks at your own pace. All data stays locally on your device.',
      startDateLabel: 'Start date',
      weeklyTargetLabel: 'Weekly topic target',
      weeklyTargetHelper: 'A calm planning guide, never a deadline.',
      languageLabel: 'Interface language',
      beginButton: 'Start learning',
      sequentialPromise:
        'Study AI and SWE in parallel while prioritizing by interview and job weights.',
    },
    tiers: {
      essential: 'Essential',
      important: 'Important',
      extra: 'Extra',
    },
    today: {
      nextAiTopic: 'Next AI topic',
      nextSweTopic: 'Next SWE topic',
      allTrackCompleted: 'All topics in this track are completed.',
      higherPriority: 'Higher priority',
      continueBtn: 'Continue',
      stopwatchBtn: 'Stopwatch',
      weeklyProgress: 'This week {done}/{target} topics',
      estimatedCompletion: 'Estimated completion',
      estimatedAfterTwoWeeks: 'Available after 2 weeks of data.',
      estimatedNoRateYet: 'Complete at least one topic in the last 4 weeks to estimate.',
      estimatedNote: 'Based on your actual average over the last 4 weeks.',
      paceAhead: '{n} topics ahead',
      paceOnTrack: 'On track',
      paceBehind: '{n} topics behind. One topic today is enough.',
      readinessHeading: 'Job Readiness',
      interviewReadiness: 'Interview readiness',
      jobReadiness: 'Job readiness',
      ratingsGuideHint: 'Ratings are guides only and can be edited',
      showBreakdown: 'Per-level breakdown',
      hideBreakdown: 'Hide breakdown',
      dueReviewsCard: 'Due reviews today ({count})',
      openReviews: 'Open reviews',
      todayStudyTime: "Today's study time",
      totalStudyTime: 'Total time',
      distinctStudyDays: 'Study days',
      backupLastDays: 'Last backup: {n} days ago',
      backupToday: 'Last backup: today',
      backupNever: 'No backup exported yet',
      backupReminderBanner: 'No backup in 7+ days. Export a JSON copy for safekeeping.',
      exportNow: 'Export now',
      prjHint: 'Start projects early, finish them later.',
    },
    checkpoints: {
      heading: '3 completion checkpoints',
      learned: 'Learned',
      learnedHint: 'I have studied and understood this topic.',
      explained: 'Explained',
      explainedHint: 'Write a short explanation in your own words below.',
      explainedPlaceholder: 'Summarize the core mental model in your own words...',
      explainedRequiredError: 'Write your explanation note first.',
      proofLabels: {
        code: 'Demonstrated in code',
        design: 'Documented design',
        deploy: 'Deployed and verified',
        writeup: 'Completed write-up',
        project: 'Project complete',
      },
      proofPlaceholders: {
        code: 'Code link or file name (e.g. ./labs/s01.py)',
        design: 'Design doc or diagram link',
        deploy: 'Live URL or runbook link',
        writeup: 'Link or pasted write-up text',
        project: 'Repo URL (plus live URL if applicable)',
      },
      proofRequiredError: 'Provide your proof link or text first.',
      completeBadge: 'Complete',
      incompleteBadge: 'In progress',
      completionSuccessTitle: 'Topic completed',
      completionSuccessBody: 'All three checkpoints are complete.',
    },
    difficultyModal: {
      title: 'How difficult was it?',
      subtitle: 'Helps tune your spaced-repetition schedule.',
      easy: 'Easy',
      easyHint: 'Clear and comfortable',
      moderate: 'Moderate',
      moderateHint: 'Took steady focus',
      difficult: 'Difficult',
      difficultHint: 'Took extra effort',
    },
    timer: {
      heading: 'Stopwatch',
      activeForTopic: 'Running for Topic {id}',
      running: 'Running',
      paused: 'Paused',
      readyToSubmit: 'Ready to submit',
      startStudying: 'Start stopwatch',
      pause: 'Pause',
      resume: 'Resume',
      stop: 'Stop',
      submitWork: "Submit today's work",
      discardSession: 'Discard',
      discardConfirm: 'Discard this unsubmitted session?',
      workNoteLabel: 'Work note (optional)',
      workNotePlaceholder: 'What did you build or practice?',
      submittedSuccess: 'Study session saved.',
      alreadySubmitted: 'This session was already submitted.',
      activeElsewhereTitle: 'Stopwatch active on another topic',
      activeElsewhereBody: 'Stopwatch is active on Topic {id}.',
      goToActiveTimerTopic: 'Go to Topic {id}',
      unfinishedSessionTitle: 'Unfinished session found',
      unfinishedSessionBody:
        'An unfinished session for Topic {id} is still open. Resume or end at last active time?',
      resumeFromNow: 'Resume',
      endAtLastActive: 'End at last active time',
      lastActiveAtLabel: 'Last active at',
      elapsedAtLastActiveLabel: 'Elapsed until last active',
      noLimitNote: 'Open-ended manual stopwatch — no countdown or limits.',
      sessionTooShort: 'Record at least 1 second before submitting.',
    },
    roadmap: {
      title: 'Roadmap',
      searchPlaceholder: 'Search by topic ID or title...',
      filters: {
        all: 'All',
        incomplete: 'Incomplete',
        completed: 'Completed',
        reviewsDue: 'Reviews due',
        essential: 'Essential',
        fresherCore: 'Fresher Core',
      },
      sortLabel: 'Sort',
      sortOrder: 'Order',
      sortImportance: 'Importance',
      milestoneHeading: 'Module milestone',
      milestonePlaceholder: 'Describe module milestone...',
      milestoneSave: 'Save',
      noMatchingTopics: 'No topics match your filters.',
      clearFilters: 'Clear filters',
      nextBadge: 'Next',
      optionalBadge: 'Optional',
      reviewDueBadge: 'Review due',
      completedCount: '{done}/{total}',
      prjNote: 'Start projects early, finish them later.',
      keyboardHintsTitle: 'Keyboard shortcuts',
      keyboardHintsBody:
        '"/" search, "j"/"k" move rows, Enter open, "t" toggle stopwatch.',
      selectTopicPrompt: 'Select a topic from the list to view details.',
    },
    topicDetail: {
      backToRoadmap: 'Back to Roadmap',
      accumulatedTime: 'Time spent',
      studyDaysCount: 'Study days',
      personalNotes: 'Notes',
      notesPlaceholder: 'Key takeaways, links, or questions...',
      showNotes: 'Show notes',
      hideNotes: 'Hide notes',
      continueAnotherDay: 'Another day',
      continueAnotherDaySaved: 'Added +1 study day.',
      alreadyKnowButton: 'Already know',
      alreadyKnowHint:
        'You may already know this. Add your explanation and proof to finish.',
      alreadyKnowApplied: 'Marked as already known (review in +3 days).',
      alreadyKnowBadge: 'Already known',
      prereqHeading: 'Do these first:',
      prereqContinueAnyway: 'Continue anyway',
      volatileNotice:
        'This library changes frequently. Check official docs before writing code.',
      rawRatingsLabel: 'I {I} · J {J}',
      timeSplitTitle: 'Suggested time split',
      timeSplitItems: [
        '10 min — what I know',
        '30 min — learn in chat',
        '90 min — code or build proof',
        '15 min — write my explanation',
        '5 min — log session',
      ],
      copyTutorPrompt: 'Copy topic brief',
      tutorPromptCopied: 'Topic brief copied.',
      difficultyRecorded: 'Difficulty',
      nextReviewLabel: 'Next review',
      graduatedReviewLabel: 'All review stages completed',
      sessionsForTopic: 'Submitted sessions',
      noSessionsForTopic: 'No study sessions submitted yet.',
    },
    review: {
      title: 'Review',
      subtitle: 'Spaced repetition capped at 5 reviews per day.',
      dailyLimitNote: 'Extra overdue items carry forward oldest first.',
      remainingToday: 'Due today: {count}',
      carriedOverNote: 'Showing 5 today out of {total} due items.',
      dailyCapReachedTitle: 'Daily 5-review limit reached',
      dailyCapReachedBody: '{remaining} remaining topic(s) carry forward tomorrow.',
      emptyState: 'No reviews due today.',
      emptyStateSubtext: 'All scheduled reviews are up to date.',
      promptAloud: 'Explain it aloud, then check your notes.',
      revealNotes: 'Reveal explanation & proof',
      hideNotes: 'Hide notes',
      yourExplanation: 'Your explanation',
      yourCodeRef: 'Proof',
      yourNotes: 'Notes',
      noNotesRecorded: 'No notes recorded',
      stageLabel: 'Stage {stage} of 4',
      forgot: 'Forgot',
      forgotHint: 'Stage 0 · tomorrow (+1d)',
      difficult: 'Difficult',
      difficultHint: 'Same stage · +3 days',
      easy: 'Easy',
      easyHint: 'Next stage (+{days} days)',
      easyFinalHint: 'Finish final stage',
      upcomingTitle: 'Upcoming reviews',
      noUpcoming: 'No upcoming scheduled reviews.',
      weeklyReviewTab: 'Weekly Review',
      spacedReviewTab: 'Spaced Reviews',
    },
    weeklyReview: {
      title: 'Weekly Review',
      subtitle: 'A calm reflection on your week of learning.',
      weekOf: 'Week starting {date}',
      completedThisWeek: 'Completed this week',
      focusMinutesThisWeek: 'Study minutes this week',
      whatILearned: 'What I learned',
      whatILearnedPlaceholder: 'Key takeaways...',
      whatWasDifficult: 'What was difficult',
      whatWasDifficultPlaceholder: 'Topics or blockers...',
      nextWeekGoal: "Next week's goal",
      nextWeekGoalPlaceholder: 'Focus for next week...',
      saveReview: 'Save weekly review',
      savedSuccess: 'Weekly review saved.',
      pastReviews: 'Saved weekly reviews',
      noPastReviews: 'No weekly reviews saved yet.',
      scheduledDayNote: 'Weekly day: {day}',
    },
    more: {
      title: 'More',
      preferencesSection: 'Preferences',
      startDate: 'Start date',
      weeklyTarget: 'Weekly topic target',
      language: 'Language',
      theme: 'Theme',
      darkTheme: 'Dark',
      lightTheme: 'Light',
      systemTheme: 'System',
      goalModeLabel: 'Goal mode',
      goalBoth: 'Both',
      goalInterview: 'Interview',
      goalJob: 'Job',
      weeklyReviewDay: 'Weekly review weekday',
      ratingsSection: 'Ratings',
      ratingsSubtitle: 'Ratings are guides only and can be edited',
      resetRatings: 'Reset to defaults',
      interviewShort: 'I',
      jobShort: 'J',
      curriculumImportSection: 'Curriculum',
      curriculumImportBtn: 'Import curriculum',
      curriculumDiffTitle: 'Curriculum diff summary',
      curriculumDiffSummary:
        'Added: {added}, Renamed: {renamed}, Removed: {removed}, Unchanged: {unchanged}',
      curriculumApplyBtn: 'Apply curriculum',
      curriculumImportSuccess: 'Curriculum updated while preserving progress.',
      curriculumImportError: 'Invalid curriculum.json file.',
      remindersSection: 'Reminders',
      remindersToggle: 'Daily reminder',
      reminderTime: 'Reminder time',
      reminderLimitation:
        'Local browser notifications only fire while the app is open or background execution is allowed.',
      notificationPermissionDenied: 'Notification permission denied.',
      notificationUnsupported: 'Notification API is unsupported here.',
      testReminderButton: 'Test reminder',
      reminderBodyActive: 'Next topic {id}: {title}',
      reminderBodyReviews: '{count} review(s) due today.',
      backupSection: 'Backup (JSON)',
      exportJson: 'Export JSON',
      importJson: 'Import JSON',
      importDialogTitle: 'Choose import mode',
      importDialogBody:
        'Backup contains {topics} topics and {sessions} sessions.',
      importMerge: 'Merge with current data',
      importOverwrite: 'Overwrite current data',
      importSuccess: 'Backup imported.',
      importErrorInvalid: 'Invalid JSON backup file.',
      weeklyReviewsSection: 'Saved weekly reviews',
      studyLogSection: 'Daily study history',
      dangerSection: 'Reset data',
      deleteAllData: 'Delete all data',
      deleteStep1Title: 'Delete all data?',
      deleteStep1Body:
        'This permanently erases all notes, proofs, sessions, and archive records.',
      deleteStep1Confirm: 'Continue',
      deleteStep2Title: 'Final confirmation',
      deleteStep2Body: 'Type DELETE below to confirm:',
      deleteStep2Placeholder: 'DELETE',
      deleteStep2Confirm: 'Permanently delete',
      deleteSuccess: 'All data cleared.',
      weekdays: [
        'Sunday',
        'Monday',
        'Tuesday',
        'Wednesday',
        'Thursday',
        'Friday',
        'Saturday',
      ],
    },
    migration: {
      bannerTitle: 'Export a backup first',
      bannerBody:
        'Your previous progress has been safely preserved in the Old Journey archive.',
      exportJson: 'Export JSON',
      completeMigration: 'Continue',
      exportedNotice: 'Backup JSON downloaded.',
    },
    archive: {
      sectionTitle: 'Old Journey (Archive)',
      sectionSubtitle:
        'Read-only learning records preserved from the previous version.',
      searchPlaceholder: 'Search archived topics or notes...',
      empty: 'No archived records found.',
      completedLabel: 'Completed',
      inProgressLabel: 'In progress',
      onlyWithNotes: 'Only with notes',
      linkFromOldButton: 'Link from old progress',
      pickerTitle: 'Link from old progress',
      pickerSubtitle:
        'Pick an archived topic to copy its explanation, code link, and notes.',
      copyIntoTopic: 'Copy into this topic',
      copiedNotice: 'Copied notes from archived topic.',
      noExplanation: 'No explanation',
      noCodeLink: 'No code link',
      noNotes: 'No notes',
      explanationLabel: 'Explanation',
      codeLabel: 'Code link',
      notesLabel: 'Notes',
      readOnlyBadge: 'Read-only',
    },
  },
};

export function formatMessage(
  template: string,
  vars: Record<string, string | number>,
): string {
  return Object.entries(vars).reduce(
    (acc, [key, value]) => acc.replaceAll(`{${key}}`, String(value)),
    template,
  );
}
