import { SmartAlert, StudySession } from '../types/study';

export const SUBJECT_PALETTE = [
  '#4F46E5', // Indigo Blue
  '#7C3AED', // Subtle Purple
  '#2563EB', // Royal Blue
  '#8B5CF6', // Soft Lavender-Violet
  '#0EA5E9', // Sky Blue
  '#6366F1', // Periwinkle Indigo
  '#A855F7', // Orchid Purple
  '#3B82F6', // Bright Blue
];

export function formatLocalISO(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayISO(): string {
  return formatLocalISO(new Date());
}

export function parseLocalDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDaysISO(iso: string, deltaDays: number): string {
  const dt = parseLocalDate(iso);
  dt.setDate(dt.getDate() + deltaDays);
  return formatLocalISO(dt);
}

export function daysBetween(fromISO: string, toISO: string): number {
  const from = parseLocalDate(fromISO);
  const to = parseLocalDate(toISO);
  return Math.round((to.getTime() - from.getTime()) / 86400000);
}

export function formatDisplayDate(iso: string): string {
  if (!iso) return '';
  const dt = parseLocalDate(iso);
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDate(iso: string): string {
  if (!iso) return '';
  const dt = parseLocalDate(iso);
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function getCurrentWeekBounds(todayISO: string): {
  mondayISO: string;
  sundayISO: string;
  daysLeftIncludingToday: number;
} {
  const today = parseLocalDate(todayISO);
  const dayOfWeek = today.getDay(); // 0=Sun, 1=Mon ... 6=Sat
  const offsetFromMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const mondayISO = addDaysISO(todayISO, offsetFromMonday);
  const sundayISO = addDaysISO(mondayISO, 6);
  const daysLeftIncludingToday = daysBetween(todayISO, sundayISO) + 1;
  return { mondayISO, sundayISO, daysLeftIncludingToday };
}

export interface WeekDayPoint {
  iso: string;
  dayLabel: string;
  shortDate: string;
  minutes: number;
  hours: number;
  sessionsCount: number;
  isToday: boolean;
}

export interface SubjectSummary {
  subject: string;
  totalMinutes: number;
  hours: number;
  sessionsCount: number;
  sharePct: number;
  lastStudiedDate: string;
  color: string;
}

export interface StudyStats {
  totalMinutes: number;
  totalSessions: number;
  weeklyMinutes: number;
  weeklySessions: number;
  weeklyProgressPct: number;
  rawWeeklyPct: number;
  dailyBreakdown: WeekDayPoint[];
  subjectBreakdown: SubjectSummary[];
  uniqueSubjects: string[];
}

export function calculateDurationFromTimes(startTime: string, endTime: string): number {
  if (!startTime || !endTime) return 0;
  const [sh, sm] = startTime.split(':').map(Number);
  const [eh, em] = endTime.split(':').map(Number);
  if ([sh, sm, eh, em].some((n) => Number.isNaN(n))) return 0;
  const startTotal = sh * 60 + sm;
  const endTotal = eh * 60 + em;
  return endTotal - startTotal;
}

export function formatDuration(minutes: number): string {
  const safe = Math.max(0, Math.round(minutes));
  const hrs = Math.floor(safe / 60);
  const mins = safe % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

export function formatHoursDecimal(minutes: number): string {
  return (Math.max(0, minutes) / 60).toFixed(1);
}

export function formatTime12h(hhmm?: string): string {
  if (!hhmm) return '';
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return hhmm;
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

export function computeStudyStats(
  sessions: StudySession[],
  weeklyTargetHours: number,
  todayISO: string = getTodayISO()
): StudyStats {
  const { mondayISO, sundayISO } = getCurrentWeekBounds(todayISO);

  let totalMinutes = 0;
  let weeklyMinutes = 0;
  let weeklySessions = 0;

  const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const dailyMap = new Map<string, { minutes: number; sessionsCount: number }>();

  for (let i = 0; i < 7; i++) {
    const iso = addDaysISO(mondayISO, i);
    dailyMap.set(iso, { minutes: 0, sessionsCount: 0 });
  }

  const subjectMap = new Map<
    string,
    { subject: string; totalMinutes: number; sessionsCount: number; lastStudiedDate: string }
  >();

  for (const session of sessions) {
    totalMinutes += session.durationMinutes;

    if (session.date >= mondayISO && session.date <= sundayISO) {
      weeklyMinutes += session.durationMinutes;
      weeklySessions += 1;
      const existingDay = dailyMap.get(session.date);
      if (existingDay) {
        existingDay.minutes += session.durationMinutes;
        existingDay.sessionsCount += 1;
      }
    }

    const key = session.subject.trim().toLowerCase();
    const existingSubj = subjectMap.get(key);
    if (existingSubj) {
      existingSubj.totalMinutes += session.durationMinutes;
      existingSubj.sessionsCount += 1;
      if (session.date > existingSubj.lastStudiedDate) {
        existingSubj.lastStudiedDate = session.date;
      }
    } else {
      subjectMap.set(key, {
        subject: session.subject.trim(),
        totalMinutes: session.durationMinutes,
        sessionsCount: 1,
        lastStudiedDate: session.date,
      });
    }
  }

  const dailyBreakdown: WeekDayPoint[] = [];
  for (let i = 0; i < 7; i++) {
    const iso = addDaysISO(mondayISO, i);
    const data = dailyMap.get(iso) || { minutes: 0, sessionsCount: 0 };
    dailyBreakdown.push({
      iso,
      dayLabel: dayNames[i],
      shortDate: formatShortDate(iso),
      minutes: data.minutes,
      hours: Number((data.minutes / 60).toFixed(2)),
      sessionsCount: data.sessionsCount,
      isToday: iso === todayISO,
    });
  }

  const sortedSubjects = Array.from(subjectMap.values()).sort(
    (a, b) => b.totalMinutes - a.totalMinutes
  );

  const subjectBreakdown: SubjectSummary[] = sortedSubjects.map((item, idx) => ({
    subject: item.subject,
    totalMinutes: item.totalMinutes,
    hours: Number((item.totalMinutes / 60).toFixed(1)),
    sessionsCount: item.sessionsCount,
    sharePct: totalMinutes > 0 ? Math.round((item.totalMinutes / totalMinutes) * 100) : 0,
    lastStudiedDate: item.lastStudiedDate,
    color: SUBJECT_PALETTE[idx % SUBJECT_PALETTE.length],
  }));

  const targetMinutes = Math.max(1, weeklyTargetHours * 60);
  const rawWeeklyPct = Math.round((weeklyMinutes / targetMinutes) * 100);
  const weeklyProgressPct = Math.min(100, rawWeeklyPct);

  const uniqueSubjects = subjectBreakdown
    .map((s) => s.subject)
    .sort((a, b) => a.localeCompare(b));

  return {
    totalMinutes,
    totalSessions: sessions.length,
    weeklyMinutes,
    weeklySessions,
    weeklyProgressPct,
    rawWeeklyPct,
    dailyBreakdown,
    subjectBreakdown,
    uniqueSubjects,
  };
}

export function generateSmartAlerts(
  sessions: StudySession[],
  weeklyTargetHours: number,
  todayISO: string = getTodayISO()
): SmartAlert[] {
  const alerts: SmartAlert[] = [];

  if (sessions.length === 0) {
    alerts.push({
      id: 'empty-subject-alert',
      kind: 'subject',
      severity: 'neutral',
      title: 'Subject Gap Tracking Ready',
      message:
        'You have not logged any study sessions yet. Once you add your subjects, StudySprint will remind you whenever a subject has not been reviewed recently.',
      actionLabel: 'Log First Session',
      actionTarget: 'add',
    });

    alerts.push({
      id: 'empty-goal-alert',
      kind: 'goal',
      severity: 'neutral',
      title: `Weekly Target Set to ${weeklyTargetHours} hrs`,
      message:
        'Add your first study entry or optional revision date to start tracking daily momentum and approaching deadlines.',
      actionLabel: 'Adjust Weekly Goal',
      actionTarget: 'goals',
    });

    return alerts;
  }

  // 1. Subject-based reminder (check gap since last studied date)
  const subjectLastDate = new Map<string, { display: string; lastDate: string }>();
  for (const s of sessions) {
    const key = s.subject.trim().toLowerCase();
    const existing = subjectLastDate.get(key);
    if (!existing || s.date > existing.lastDate) {
      subjectLastDate.set(key, { display: s.subject.trim(), lastDate: s.date });
    }
  }

  const subjectGaps = Array.from(subjectLastDate.values())
    .map((item) => ({
      ...item,
      gapDays: daysBetween(item.lastDate, todayISO),
    }))
    .filter((item) => item.gapDays >= 0)
    .sort((a, b) => b.gapDays - a.gapDays);

  const neglected = subjectGaps.filter((s) => s.gapDays >= 4);

  if (neglected.length > 0) {
    const top = neglected[0];
    const extraNote =
      neglected.length > 1
        ? ` (${neglected.length} subjects have been inactive for 4+ days, including ${neglected[1].display}).`
        : '.';
    alerts.push({
      id: `subject-gap-${top.display}`,
      kind: 'subject',
      severity: top.gapDays >= 7 ? 'warning' : 'attention',
      title: `${top.display} Needs a Review`,
      message: `You haven't studied ${top.display} in ${top.gapDays} days (last session on ${formatDisplayDate(top.lastDate)})${extraNote} A short 25-minute review can keep concepts fresh.`,
      actionLabel: `Log ${top.display}`,
      actionTarget: 'add',
      prefillSubject: top.display,
    });
  } else if (subjectGaps.length > 0) {
    const oldest = subjectGaps[0];
    alerts.push({
      id: 'subject-balanced',
      kind: 'subject',
      severity: 'positive',
      title: 'Balanced Subject Coverage',
      message: `Great consistency — every active subject (${subjectGaps.length} total) has been studied within the last ${Math.max(1, oldest.gapDays)} day${oldest.gapDays === 1 ? '' : 's'}.`,
      actionLabel: 'View History',
      actionTarget: 'history',
    });
  }

  // 2. Date-based reminder: check revision dates (missed or approaching within 3 days)
  const revisionCandidates = sessions
    .filter((s) => Boolean(s.revisionDate))
    .map((s) => ({
      session: s,
      diff: daysBetween(todayISO, s.revisionDate as string),
    }))
    .sort((a, b) => a.diff - b.diff);

  const missedRevisions = revisionCandidates.filter((r) => r.diff < 0);
  const upcomingRevisions = revisionCandidates.filter((r) => r.diff >= 0 && r.diff <= 3);

  if (missedRevisions.length > 0) {
    const firstMissed = missedRevisions[0];
    const daysLate = Math.abs(firstMissed.diff);
    alerts.push({
      id: `missed-revision-${firstMissed.session.id}`,
      kind: 'date',
      severity: 'warning',
      title: `Missed Revision: ${firstMissed.session.subject}`,
      message: `Your planned revision for "${firstMissed.session.topic}" was ${daysLate} day${daysLate === 1 ? '' : 's'} ago (${formatDisplayDate(firstMissed.session.revisionDate!)}). Consider reviewing it today or updating its date.`,
      actionLabel: 'Review in History',
      actionTarget: 'history',
    });
  } else if (upcomingRevisions.length > 0) {
    const nextRev = upcomingRevisions[0];
    const whenText =
      nextRev.diff === 0
        ? 'today'
        : nextRev.diff === 1
          ? 'tomorrow'
          : `in ${nextRev.diff} days`;
    alerts.push({
      id: `upcoming-revision-${nextRev.session.id}`,
      kind: 'date',
      severity: 'attention',
      title: `Upcoming Revision ${nextRev.diff === 0 ? 'Today' : 'Soon'}`,
      message: `You scheduled a revision for ${nextRev.session.subject} – "${nextRev.session.topic}" ${whenText} (${formatDisplayDate(nextRev.session.revisionDate!)}).`,
      actionLabel: 'Start Focus Timer',
      actionTarget: 'timer',
      prefillSubject: nextRev.session.subject,
    });
  }

  // 3. Weekly Goal date-based pacing alert
  const stats = computeStudyStats(sessions, weeklyTargetHours, todayISO);
  const { daysLeftIncludingToday, sundayISO } = getCurrentWeekBounds(todayISO);
  const weeklyHoursDone = stats.weeklyMinutes / 60;
  const remainingHours = Math.max(0, weeklyTargetHours - weeklyHoursDone);

  if (weeklyHoursDone >= weeklyTargetHours) {
    alerts.push({
      id: 'weekly-goal-met',
      kind: 'goal',
      severity: 'positive',
      title: 'Weekly Study Goal Reached',
      message: `You've logged ${weeklyHoursDone.toFixed(1)} hrs this week, achieving your ${weeklyTargetHours} hr target ahead of ${formatShortDate(sundayISO)}.`,
      actionLabel: 'View Goals',
      actionTarget: 'goals',
    });
  } else {
    const urgency: SmartAlert['severity'] =
      daysLeftIncludingToday <= 2 && remainingHours > 1.5 ? 'warning' : 'attention';
    const dailyPaceNeeded = (remainingHours / Math.max(1, daysLeftIncludingToday)).toFixed(1);
    alerts.push({
      id: 'weekly-goal-pace',
      kind: 'goal',
      severity: urgency,
      title: `${remainingHours.toFixed(1)} hrs Left for Weekly Goal`,
      message: `With ${daysLeftIncludingToday} day${daysLeftIncludingToday === 1 ? '' : 's'} remaining until Sunday (${formatShortDate(sundayISO)}), averaging ${dailyPaceNeeded} hrs/day will hit your ${weeklyTargetHours} hr target.`,
      actionLabel: 'Log Study Time',
      actionTarget: 'add',
    });
  }

  return alerts;
}
