import { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Bell,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Clock,
  Plus,
  Target,
  TrendingUp,
} from 'lucide-react';
import { NavView, SmartAlert, StudySession } from '../types/study';
import {
  StudyStats,
  formatDisplayDate,
  formatDuration,
  formatHoursDecimal,
  formatShortDate,
  getCurrentWeekBounds,
  getTodayISO,
} from '../utils/dateAndStats';

interface DashboardViewProps {
  sessions: StudySession[];
  stats: StudyStats;
  weeklyTargetHours: number;
  alerts: SmartAlert[];
  onNavigate: (view: NavView, prefillSubject?: string) => void;
  onUpdateWeeklyGoal: (hours: number) => void;
}

export function DashboardView({
  sessions,
  stats,
  weeklyTargetHours,
  alerts,
  onNavigate,
  onUpdateWeeklyGoal,
}: DashboardViewProps) {
  const [hoveredDayIndex, setHoveredDayIndex] = useState<number | null>(null);
  const [isQuickEditingGoal, setIsQuickEditingGoal] = useState(false);
  const [quickGoalInput, setQuickGoalInput] = useState(String(weeklyTargetHours));
  const [quickGoalError, setQuickGoalError] = useState<string | null>(null);

  const todayISO = getTodayISO();
  const { mondayISO, sundayISO } = getCurrentWeekBounds(todayISO);

  const dailyTargetHours = weeklyTargetHours / 7;
  const maxDayHours = Math.max(
    dailyTargetHours * 1.15,
    ...stats.dailyBreakdown.map((d) => d.hours),
    2
  );

  const activeDayPoint =
    hoveredDayIndex !== null
      ? stats.dailyBreakdown[hoveredDayIndex]
      : stats.dailyBreakdown.find((d) => d.isToday) || stats.dailyBreakdown[0];

  const recentSessions = [...sessions]
    .sort((a, b) => {
      if (b.date !== a.date) return b.date.localeCompare(a.date);
      return b.createdAt.localeCompare(a.createdAt);
    })
    .slice(0, 4);

  const weeklyHoursNum = stats.weeklyMinutes / 60;
  const remainingHours = Math.max(0, weeklyTargetHours - weeklyHoursNum);

  const handleQuickGoalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(quickGoalInput);
    if (Number.isNaN(val) || val <= 0 || val > 120) {
      setQuickGoalError('Enter a valid weekly goal between 0.5 and 120 hours.');
      return;
    }
    setQuickGoalError(null);
    onUpdateWeeklyGoal(Number(val.toFixed(1)));
    setIsQuickEditingGoal(false);
  };

  return (
    <div className="space-y-6">
      {/* KPI Summary Strip */}
      <section
        aria-label="Study overview statistics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <div className="rounded-2xl border border-[#E5E2F2] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#5B607B]">
              Total Study Hours
            </span>
            <Clock className="h-4 w-4 text-[#4F46E5]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-[#16192C] tabular-nums">
            {formatHoursDecimal(stats.totalMinutes)} hrs
          </p>
          <p className="mt-1 text-xs text-[#6F7490] tabular-nums">
            {formatDuration(stats.totalMinutes)} logged overall
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5E2F2] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#5B607B]">
              Total Study Sessions
            </span>
            <BookOpen className="h-4 w-4 text-[#7C3AED]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-[#16192C] tabular-nums">
            {stats.totalSessions}
          </p>
          <p className="mt-1 text-xs text-[#6F7490] tabular-nums">
            Across {stats.uniqueSubjects.length}{' '}
            {stats.uniqueSubjects.length === 1 ? 'subject' : 'subjects'}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5E2F2] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#5B607B]">
              This Week&apos;s Progress
            </span>
            <TrendingUp className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-[#16192C] tabular-nums">
            {formatHoursDecimal(stats.weeklyMinutes)} hrs
          </p>
          <p className="mt-1 text-xs text-[#6F7490] tabular-nums">
            {stats.weeklySessions}{' '}
            {stats.weeklySessions === 1 ? 'session' : 'sessions'} this week
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5E2F2] bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#5B607B]">
              Weekly Study Goal
            </span>
            <Target className="h-4 w-4 text-[#6366F1]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-[#16192C] tabular-nums">
            {weeklyTargetHours.toFixed(1)} hrs
          </p>
          <button
            type="button"
            onClick={() => {
              setQuickGoalInput(String(weeklyTargetHours));
              setQuickGoalError(null);
              setIsQuickEditingGoal((prev) => !prev);
            }}
            className="mt-1 text-xs font-medium text-[#4F46E5] hover:text-[#4338CA] hover:underline"
          >
            {isQuickEditingGoal ? 'Close quick edit' : 'Update target'}
          </button>
        </div>
      </section>

      {/* Weekly Progress Bar Section */}
      <section
        aria-label="Weekly goal progress"
        className="rounded-2xl border border-[#E5E2F2] bg-white p-5 shadow-xs sm:p-6"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-base font-semibold text-[#16192C]">
                Weekly Goal Progress
              </h2>
              <span className="text-xs text-[#6F7490] tabular-nums">
                {formatShortDate(mondayISO)} – {formatShortDate(sundayISO)}
              </span>
            </div>
            <p className="mt-1 text-sm text-[#4B506B] tabular-nums">
              {weeklyHoursNum >= weeklyTargetHours ? (
                <span className="font-medium text-emerald-700">
                  Target achieved ({formatHoursDecimal(stats.weeklyMinutes)} of{' '}
                  {weeklyTargetHours.toFixed(1)} hrs completed)
                </span>
              ) : (
                <>
                  <span className="font-semibold text-[#16192C]">
                    {formatHoursDecimal(stats.weeklyMinutes)} hrs
                  </span>{' '}
                  completed of {weeklyTargetHours.toFixed(1)} hrs goal{' '}
                  <span aria-hidden="true" className="mx-1 text-[#B8B4CC]">
                    ·
                  </span>{' '}
                  {remainingHours.toFixed(1)} hrs remaining
                </>
              )}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono text-lg font-bold text-[#4F46E5] tabular-nums">
              {stats.rawWeeklyPct}%
            </span>
            <button
              type="button"
              onClick={() => onNavigate('goals')}
              className="min-h-[38px] rounded-xl border border-[#E5E2F2] bg-[#FAF9FD] px-3.5 py-1.5 text-xs font-medium text-[#373B53] transition-colors hover:bg-[#F2EFFB] whitespace-nowrap shrink-0"
            >
              Manage Goals
            </button>
          </div>
        </div>

        <div
          role="progressbar"
          aria-valuenow={stats.weeklyProgressPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Weekly study goal completion"
          className="mt-4 h-3.5 w-full overflow-hidden rounded-full bg-[#EFEBF9]"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#4F46E5] via-[#6366F1] to-[#7C3AED] transition-all duration-300"
            style={{ width: `${stats.weeklyProgressPct}%` }}
          />
        </div>

        {isQuickEditingGoal && (
          <form
            onSubmit={handleQuickGoalSubmit}
            className="mt-4 flex flex-col gap-3 rounded-xl border border-[#E5E2F2] bg-[#FAF9FD] p-4 sm:flex-row sm:items-end"
          >
            <div className="flex-1">
              <label
                htmlFor="quick-goal-hours"
                className="mb-1 block text-xs font-medium text-[#4B506B]"
              >
                Weekly study goal (hours)
              </label>
              <input
                id="quick-goal-hours"
                type="number"
                min={0.5}
                max={120}
                step={0.5}
                value={quickGoalInput}
                onChange={(e) => setQuickGoalInput(e.target.value)}
                className="w-full max-w-[200px] rounded-xl border border-[#DCD8EC] bg-white px-3 py-2 text-sm text-[#16192C] tabular-nums focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/20"
              />
              {quickGoalError && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {quickGoalError}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="min-h-[38px] rounded-xl bg-[#4F46E5] px-4 py-2 text-xs font-semibold text-white hover:bg-[#4338CA] whitespace-nowrap shrink-0"
              >
                Save Goal
              </button>
              <button
                type="button"
                onClick={() => setIsQuickEditingGoal(false)}
                className="min-h-[38px] rounded-xl border border-[#E5E2F2] bg-white px-3.5 py-2 text-xs font-medium text-[#373B53] hover:bg-[#F7F6FC] whitespace-nowrap shrink-0"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Charts Row: Weekly Chart + Subject Distribution */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Weekly Study Bar Chart */}
        <section
          aria-label="Weekly study hours chart"
          className="rounded-2xl border border-[#E5E2F2] bg-white p-5 shadow-xs sm:p-6 lg:col-span-7"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-semibold text-[#16192C]">
                Weekly Study Activity
              </h2>
              <p className="mt-0.5 text-xs text-[#5B607B]">
                Daily study hours from Monday to Sunday compared to your{' '}
                <span className="font-medium text-[#4F46E5] tabular-nums">
                  {dailyTargetHours.toFixed(1)}h/day
                </span>{' '}
                pace
              </p>
            </div>

            {activeDayPoint && (
              <div className="rounded-xl border border-[#EFEBF9] bg-[#FAF9FD] px-3 py-1.5 text-right">
                <p className="text-xs font-medium text-[#4B506B]">
                  {activeDayPoint.dayLabel}, {activeDayPoint.shortDate}
                  {activeDayPoint.isToday ? ' (Today)' : ''}
                </p>
                <p className="font-mono text-xs font-semibold text-[#4F46E5] tabular-nums">
                  {formatDuration(activeDayPoint.minutes)} ·{' '}
                  {activeDayPoint.sessionsCount}{' '}
                  {activeDayPoint.sessionsCount === 1 ? 'session' : 'sessions'}
                </p>
              </div>
            )}
          </div>

          <div className="mt-5">
            {stats.weeklyMinutes === 0 && sessions.length === 0 ? (
              <div className="flex h-56 flex-col items-center justify-center rounded-xl border border-dashed border-[#DCD8EC] bg-[#FAF9FD] px-4 text-center">
                <p className="text-sm font-medium text-[#373B53]">
                  No study activity logged this week yet
                </p>
                <p className="mt-1 text-xs text-[#6F7490]">
                  Add a session to see your Monday–Sunday study bars appear here.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('add')}
                  className="mt-4 inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#4F46E5] px-4 py-2 text-xs font-semibold text-white hover:bg-[#4338CA]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Log Session</span>
                </button>
              </div>
            ) : (
              <div className="w-full overflow-x-auto">
                <svg
                  viewBox="0 0 560 220"
                  className="h-56 w-full min-w-[340px]"
                  role="img"
                  aria-label="Bar chart showing study hours for Monday through Sunday"
                >
                  {/* Horizontal gridlines */}
                  {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                    const y = 175 - ratio * 140;
                    const labelVal = (maxDayHours * ratio).toFixed(1);
                    return (
                      <g key={ratio}>
                        <line
                          x1="44"
                          y1={y}
                          x2="544"
                          y2={y}
                          stroke="#EFEBF9"
                          strokeWidth="1"
                        />
                        <text
                          x="36"
                          y={y + 4}
                          textAnchor="end"
                          className="fill-[#7B809B] text-[10px] font-mono tabular-nums"
                        >
                          {labelVal}h
                        </text>
                      </g>
                    );
                  })}

                  {/* Daily pace reference line */}
                  {dailyTargetHours <= maxDayHours && (
                    <g>
                      <line
                        x1="44"
                        y1={175 - (dailyTargetHours / maxDayHours) * 140}
                        x2="544"
                        y2={175 - (dailyTargetHours / maxDayHours) * 140}
                        stroke="#7C3AED"
                        strokeWidth="1.5"
                        strokeDasharray="4 4"
                      />
                    </g>
                  )}

                  {/* Bars */}
                  {stats.dailyBreakdown.map((day, idx) => {
                    const slotWidth = 500 / 7;
                    const barWidth = 36;
                    const x = 44 + idx * slotWidth + (slotWidth - barWidth) / 2;
                    const rawHeight = (day.hours / maxDayHours) * 140;
                    const barHeight = day.minutes > 0 ? Math.max(6, rawHeight) : 3;
                    const y = 175 - barHeight;
                    const isHovered = hoveredDayIndex === idx;

                    const fillColor =
                      day.minutes === 0
                        ? '#E9E5F5'
                        : day.isToday || isHovered
                          ? '#4F46E5'
                          : '#818CF8';

                    return (
                      <g
                        key={day.iso}
                        tabIndex={0}
                        role="button"
                        aria-label={`${day.dayLabel} ${day.shortDate}: ${formatDuration(day.minutes)}`}
                        onMouseEnter={() => setHoveredDayIndex(idx)}
                        onMouseLeave={() => setHoveredDayIndex(null)}
                        onFocus={() => setHoveredDayIndex(idx)}
                        onBlur={() => setHoveredDayIndex(null)}
                        className="cursor-pointer outline-none"
                      >
                        {/* Invisible hover hit area */}
                        <rect
                          x={44 + idx * slotWidth}
                          y={20}
                          width={slotWidth}
                          height={180}
                          fill="transparent"
                        />
                        <rect
                          x={x}
                          y={y}
                          width={barWidth}
                          height={barHeight}
                          rx={6}
                          fill={fillColor}
                        />
                        {day.minutes > 0 && (
                          <text
                            x={x + barWidth / 2}
                            y={y - 6}
                            textAnchor="middle"
                            className="fill-[#373B53] text-[10px] font-mono font-medium tabular-nums"
                          >
                            {day.hours.toFixed(1)}h
                          </text>
                        )}
                        <text
                          x={x + barWidth / 2}
                          y={196}
                          textAnchor="middle"
                          className={`text-[11px] font-medium ${
                            day.isToday
                              ? 'fill-[#4F46E5] font-semibold'
                              : 'fill-[#5B607B]'
                          }`}
                        >
                          {day.dayLabel}
                        </text>
                        <text
                          x={x + barWidth / 2}
                          y={211}
                          textAnchor="middle"
                          className="fill-[#8E93AE] text-[9px] tabular-nums"
                        >
                          {day.shortDate}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            )}
          </div>
        </section>

        {/* Subject-wise Distribution */}
        <section
          aria-label="Subject-wise study distribution"
          className="rounded-2xl border border-[#E5E2F2] bg-white p-5 shadow-xs sm:p-6 lg:col-span-5"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-[#16192C]">
                Subject Distribution
              </h2>
              <p className="mt-0.5 text-xs text-[#5B607B]">
                Share of total recorded study time
              </p>
            </div>
            <span className="text-xs font-medium text-[#5B607B] tabular-nums">
              {stats.subjectBreakdown.length}{' '}
              {stats.subjectBreakdown.length === 1 ? 'subject' : 'subjects'}
            </span>
          </div>

          {stats.subjectBreakdown.length === 0 ? (
            <div className="mt-5 flex h-56 flex-col items-center justify-center rounded-xl border border-dashed border-[#DCD8EC] bg-[#FAF9FD] px-4 text-center">
              <p className="text-sm font-medium text-[#373B53]">
                No subjects recorded yet
              </p>
              <p className="mt-1 text-xs text-[#6F7490]">
                Subject hours and percentages calculate automatically once sessions are saved.
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {/* Proportional Stacked Bar */}
              <div
                aria-hidden="true"
                className="flex h-3 w-full overflow-hidden rounded-full bg-[#EFEBF9]"
              >
                {stats.subjectBreakdown.map((subj) => (
                  <div
                    key={subj.subject}
                    style={{
                      width: `${Math.max(4, subj.sharePct)}%`,
                      backgroundColor: subj.color,
                    }}
                    title={`${subj.subject}: ${subj.sharePct}%`}
                  />
                ))}
              </div>

              <div className="max-h-[210px] space-y-3 overflow-y-auto pr-1">
                {stats.subjectBreakdown.map((subj) => (
                  <div key={subj.subject} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          aria-hidden="true"
                          className="h-2.5 w-2.5 shrink-0 rounded-xs"
                          style={{ backgroundColor: subj.color }}
                        />
                        <span className="truncate font-medium text-[#16192C]">
                          {subj.subject}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-[#5B607B] tabular-nums whitespace-nowrap shrink-0">
                        <span className="font-mono font-semibold text-[#16192C]">
                          {formatDuration(subj.totalMinutes)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{subj.sharePct}%</span>
                      </div>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F2EFFB]">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${subj.sharePct}%`,
                          backgroundColor: subj.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* F6: Smart Study Alerts + Recent Sessions */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Smart Study Alerts */}
        <section
          aria-label="Smart study alerts"
          className="rounded-2xl border border-[#E5E2F2] bg-white p-5 shadow-xs sm:p-6 lg:col-span-7"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EEF0FF] text-[#4F46E5]">
                <Bell className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-base font-semibold text-[#16192C]">
                  Smart Study Alerts
                </h2>
                <p className="text-xs text-[#5B607B]">
                  Live reminders based on your study gaps, revision dates, and weekly goal
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {alerts.map((alert) => {
              const styleMap = {
                warning: {
                  container: 'border-rose-200 bg-rose-50/60',
                  iconBg: 'bg-rose-100 text-rose-700',
                  tag: 'Attention needed',
                  tagText: 'text-rose-700',
                  Icon: AlertCircle,
                },
                attention: {
                  container: 'border-amber-200 bg-amber-50/60',
                  iconBg: 'bg-amber-100 text-amber-700',
                  tag: alert.kind === 'subject' ? 'Subject reminder' : 'Date reminder',
                  tagText: 'text-amber-800',
                  Icon: CalendarClock,
                },
                positive: {
                  container: 'border-emerald-200 bg-emerald-50/60',
                  iconBg: 'bg-emerald-100 text-emerald-700',
                  tag: 'On track',
                  tagText: 'text-emerald-800',
                  Icon: CheckCircle2,
                },
                neutral: {
                  container: 'border-[#E5E2F2] bg-[#FAF9FD]',
                  iconBg: 'bg-[#EEF0FF] text-[#4F46E5]',
                  tag: 'Getting started',
                  tagText: 'text-[#4F46E5]',
                  Icon: Bell,
                },
              }[alert.severity];

              const IconComp = styleMap.Icon;

              return (
                <article
                  key={alert.id}
                  className={`rounded-xl border p-4 ${styleMap.container}`}
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex items-start gap-3">
                      <div
                        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${styleMap.iconBg}`}
                      >
                        <IconComp className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div>
                        <p className={`text-xs font-semibold ${styleMap.tagText}`}>
                          {styleMap.tag}
                        </p>
                        <h3 className="mt-0.5 text-sm font-semibold text-[#16192C]">
                          {alert.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#4B506B]">
                          {alert.message}
                        </p>
                      </div>
                    </div>

                    {alert.actionLabel && alert.actionTarget && (
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate(alert.actionTarget!, alert.prefillSubject)
                        }
                        className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 self-start rounded-lg border border-[#DCD8EC] bg-white px-3 py-1.5 text-xs font-semibold text-[#373B53] transition-colors hover:bg-[#F2EFFB] hover:text-[#4F46E5] whitespace-nowrap"
                      >
                        <span>{alert.actionLabel}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Recent Study Sessions */}
        <section
          aria-label="Recent study sessions"
          className="rounded-2xl border border-[#E5E2F2] bg-white p-5 shadow-xs sm:p-6 lg:col-span-5"
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-semibold text-[#16192C]">
                Recent Sessions
              </h2>
              <p className="text-xs text-[#5B607B]">
                Your latest logged study blocks
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="text-xs font-semibold text-[#4F46E5] hover:text-[#4338CA] hover:underline whitespace-nowrap shrink-0"
            >
              View all
            </button>
          </div>

          {recentSessions.length === 0 ? (
            <div className="mt-5 rounded-xl border border-dashed border-[#DCD8EC] bg-[#FAF9FD] p-6 text-center">
              <p className="text-sm font-medium text-[#373B53]">
                No sessions yet
              </p>
              <p className="mt-1 text-xs text-[#6F7490]">
                Your recent sessions will appear here as soon as you record one.
              </p>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-[#EFEBF9]">
              {recentSessions.map((session) => (
                <li
                  key={session.id}
                  className="flex items-start justify-between gap-3 py-3 first:pt-1 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#16192C]">
                      {session.topic}
                    </p>
                    <p className="mt-0.5 text-xs text-[#5B607B] tabular-nums">
                      <span className="font-medium text-[#4F46E5]">
                        {session.subject}
                      </span>
                      <span aria-hidden="true" className="mx-1.5">
                        ·
                      </span>
                      <span>{formatDisplayDate(session.date)}</span>
                    </p>
                  </div>
                  <span className="font-mono text-xs font-semibold text-[#16192C] tabular-nums whitespace-nowrap shrink-0">
                    {formatDuration(session.durationMinutes)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
