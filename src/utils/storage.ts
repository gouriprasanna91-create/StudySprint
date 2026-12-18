import { StudySession, WeeklyGoalSettings } from '../types/study';
import { addDaysISO, getTodayISO } from './dateAndStats';

const SESSIONS_STORAGE_KEY = 'studysprint_sessions_v1';
const GOALS_STORAGE_KEY = 'studysprint_goals_v1';
const INITIALIZED_STORAGE_KEY = 'studysprint_initialized_v1';

export function createSampleSessions(todayISO: string = getTodayISO()): StudySession[] {
  const nowIso = new Date().toISOString();
  const samples: StudySession[] = [
    {
      id: 'sample-1',
      subject: 'Computer Science',
      topic: 'Binary Search Trees & Traversal',
      date: todayISO,
      startTime: '09:00',
      endTime: '10:30',
      durationMinutes: 90,
      revisionDate: addDaysISO(todayISO, 2),
      notes: 'Practiced inorder, preorder, and balanced insertion problems.',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'sample-2',
      subject: 'Mathematics',
      topic: 'Integration by Parts',
      date: addDaysISO(todayISO, -1),
      startTime: '14:00',
      endTime: '15:15',
      durationMinutes: 75,
      revisionDate: addDaysISO(todayISO, 1),
      notes: 'Completed 12 practice integrals from Chapter 5.',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'sample-3',
      subject: 'Biology',
      topic: 'Cellular Respiration & ATP Cycle',
      date: addDaysISO(todayISO, -2),
      startTime: '16:30',
      endTime: '17:30',
      durationMinutes: 60,
      notes: 'Created summary flashcards for glycolysis and Krebs cycle.',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'sample-4',
      subject: 'Computer Science',
      topic: 'Dynamic Programming Fundamentals',
      date: addDaysISO(todayISO, -3),
      startTime: '10:00',
      endTime: '11:45',
      durationMinutes: 105,
      notes: 'Solved memoization exercises for knapsack and coin change.',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'sample-5',
      subject: 'Physics',
      topic: 'Electromagnetic Induction & Faraday Law',
      date: addDaysISO(todayISO, -6),
      startTime: '15:00',
      endTime: '16:20',
      durationMinutes: 80,
      revisionDate: addDaysISO(todayISO, -1),
      notes: 'Review derivation of induced EMF before next quiz.',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'sample-6',
      subject: 'History',
      topic: 'Industrial Revolution Urban Reforms',
      date: addDaysISO(todayISO, -8),
      startTime: '18:00',
      endTime: '18:50',
      durationMinutes: 50,
      notes: 'Outlined primary source essay arguments.',
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];
  return samples;
}

export function loadSessions(): StudySession[] {
  try {
    const raw = localStorage.getItem(SESSIONS_STORAGE_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }

    const alreadyInitialized = localStorage.getItem(INITIALIZED_STORAGE_KEY);
    if (!alreadyInitialized) {
      const seeded = createSampleSessions();
      localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(seeded));
      localStorage.setItem(INITIALIZED_STORAGE_KEY, 'true');
      return seeded;
    }

    return [];
  } catch {
    return [];
  }
}

export function saveSessions(sessions: StudySession[]): void {
  try {
    localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(sessions));
    localStorage.setItem(INITIALIZED_STORAGE_KEY, 'true');
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadGoalSettings(): WeeklyGoalSettings {
  try {
    const raw = localStorage.getItem(GOALS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (
        parsed &&
        typeof parsed.weeklyTargetHours === 'number' &&
        parsed.weeklyTargetHours > 0
      ) {
        return parsed;
      }
    }
  } catch {
    // Fallback to default
  }
  return {
    weeklyTargetHours: 12,
    updatedAt: new Date().toISOString(),
  };
}

export function saveGoalSettings(settings: WeeklyGoalSettings): void {
  try {
    localStorage.setItem(GOALS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage errors gracefully
  }
}
