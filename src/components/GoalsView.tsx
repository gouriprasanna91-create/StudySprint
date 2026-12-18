import { useEffect, useState } from 'react';
import { CheckCircle2, Target, Calendar, TrendingUp } from 'lucide-react';
import { StudyStats, daysBetween, formatDisplayDate, formatDuration, formatHoursDecimal, formatShortDate, getCurrentWeekBounds, getTodayISO } from '../utils/dateAndStats';

interface GoalsViewProps {
  weeklyTargetHours: number;
  stats: StudyStats;
  onUpdateWeeklyGoal: (hours: number) => void;
  onGoToAddForSubject: (subject: string) => void;
}

const PRESET_GOALS = [8, 12, 16, 20, 25];

export function GoalsView({
  weeklyTargetHours,
  stats,
  onUpdateWeeklyGoal,
  onGoToAddForSubject,
}: GoalsViewProps) {
  const [goalInput, setGoalInput] = useState(String(weeklyTargetHours));
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    setGoalInput(String(weeklyTargetHours));
  }, [weeklyTargetHours]);

  const todayISO = getTodayISO();
  const { mondayISO, sundayISO, daysLeftIncludingToday } =
    getCurrentWeekBounds(todayISO);

  const weeklyHoursDone = stats.weeklyMinutes / 60;
  const remainingHours = Math.max(0, weeklyTargetHours - weeklyHoursDone);
  const dailyPaceNeeded = remainingHours / Math.max(1, daysLeftIncludingToday);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedNotice(null);
    const parsed = Number(goalInput);
    if (Number.isNaN(parsed) || parsed <= 0) {
      setError('Weekly study goal must be greater than 0 hours.');
      return;
    }
    if (parsed > 120) {
      setError('Weekly study goal cannot exceed 120 hours.');
      return;
    }
    const normalized = Number(parsed.toFixed(1));
    setError(null);
    onUpdateWeeklyGoal(normalized);
    setSavedNotice(`Weekly study goal updated to ${normalized.toFixed(1)} hours.`);
  };

  return (
    <div className="space-y-6">
      {/* Goal Editor & Live Status */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section
          aria-label="Update weekly study goal"
          className="rounded-2xl border border-[#E5E2F2] bg-white p-6 shadow-xs lg:col-span-5"
        >
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EEF0FF] text-[#4F46E5]">
              <Target className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-[#16192C]">
                Set Weekly Study Goal
              </h2>
              <p className="text-xs text-[#5B607B]">
                Adjust your target hours for Monday–Sunday
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="weekly-goal-input"
                className="mb-1.5 block text-sm font-medium text-[#16192C]"
              >
                Target hours per week
              </label>
              <div className="flex items-center gap-3">
                <input
                  id="weekly-goal-input"
                  type="number"
                  min={0.5}
                  max={120}
                  step={0.5}
                  value={goalInput}
                  onChange={(e) => {
                    setGoalInput(e.target.value);
                    setError(null);
                    setSavedNotice(null);
                  }}
                  className={`w-36 rounded-xl border bg-white px-3.5 py-2.5 font-mono text-base font-semibold text-[#16192C] tabular-nums focus:outline-none focus:ring-2 ${
                    error
                      ? 'border-rose-400 focus:ring-rose-200'
                      : 'border-[#DCD8EC] focus:border-[#4F46E5] focus:ring-[#4F46E5]/20'
                  }`}
                />
                <span className="text-sm text-[#5B607B]">hours / week</span>
              </div>
              {error && (
                <p className="mt-1.5 text-xs font-medium text-rose-600">
                  {error}
                </p>
              )}
            </div>

            <div>
              <span className="mb-2 block text-xs font-medium text-[#5B607B]">
                Quick presets
              </span>
              <div className="flex flex-wrap gap-2">
                {PRESET_GOALS.map((hrs) => (
                  <button
                    key={hrs}
                    type="button"
                    onClick={() => {
                      setGoalInput(String(hrs));
                      setError(null);
                      setSavedNotice(null);
                    }}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium tabular-nums transition-colors ${
                      Number(goalInput) === hrs
                        ? 'border-[#4F46E5] bg-[#EEF0FF] text-[#4338CA]'
                        : 'border-[#E5E2F2] bg-[#FAF9FD] text-[#373B53] hover:bg-[#F2EFFB]'
                    }`}
                  >
                    {hrs} hrs
                  </button>
                ))}
              </div>
            </div>

            {savedNotice && (
              <div
                role="status"
                className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                <span>{savedNotice}</span>
              </div>
            )}

            <button
              type="submit"
              className="min-h-[42px] w-full rounded-xl bg-[#4F46E5] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#4338CA]"
            >
              Update Weekly Goal
            </button>
          </form>
        </section>

        {/* Current Week Progress Card */}
        <section
          aria-label="Current week target breakdown"
          className="rounded-2xl border border-[#E5E2F2] bg-white p-6 shadow-xs lg:col-span-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-semibold text-[#16192C]">
                Current Week Standing
              </h2>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#5B607B] tabular-nums">
                <Calendar className="h-3.5 w-3.5 text-[#6366F1]" aria-hidden="true" />
                <span>
                  {formatShortDate(mondayISO)} – {formatShortDate(sundayISO)}
                </span>
              </p>
            </div>
            <span className="font-mono text-2xl font-bold text-[#4F46E5] tabular-nums">
              {stats.rawWeeklyPct}%
            </span>
          </div>

          <div
            role="progressbar"
            aria-valuenow={stats.weeklyProgressPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Weekly goal completion percentage"
            className="mt-5 h-4 w-full overflow-hidden rounded-full bg-[#EFEBF9]"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#4F46E5] via-[#6366F1] to-[#7C3AED] transition-all duration-300"
              style={{ width: `${stats.weeklyProgressPct}%` }}
            />
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-[#EFEBF9] bg-[#FAF9FD] p-4">
              <span className="text-xs text-[#5B607B]">Logged This Week</span>
              <p className="mt-1 font-display text-xl font-bold text-[#16192C] tabular-nums">
                {formatHoursDecimal(stats.weeklyMinutes)} hrs
              </p>
              <p className="mt-0.5 text-xs text-[#6F7490] tabular-nums">
                {stats.weeklySessions}{' '}
                {stats.weeklySessions === 1 ? 'session' : 'sessions'}
              </p>
            </div>

            <div className="rounded-xl border border-[#EFEBF9] bg-[#FAF9FD] p-4">
              <span className="text-xs text-[#5B607B]">Remaining</span>
              <p className="mt-1 font-display text-xl font-bold text-[#16192C] tabular-nums">
                {remainingHours.toFixed(1)} hrs
              </p>
              <p className="mt-0.5 text-xs text-[#6F7490] tabular-nums">
                {daysLeftIncludingToday}{' '}
                {daysLeftIncludingToday === 1 ? 'day' : 'days'} left in week
              </p>
            </div>

            <div className="rounded-xl border border-[#EFEBF9] bg-[#FAF9FD] p-4">
              <span className="text-xs text-[#5B607B]">Suggested Daily Pace</span>
              <p className="mt-1 font-display text-xl font-bold text-[#4F46E5] tabular-nums">
                {weeklyHoursDone >= weeklyTargetHours
                  ? 'Goal met'
                  : `${dailyPaceNeeded.toFixed(1)} hrs/day`}
              </p>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-[#6F7490]">
                <TrendingUp className="h-3 w-3" aria-hidden="true" />
                <span>Target average: {(weeklyTargetHours / 7).toFixed(1)}h/day</span>
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Subject-wise Focus Summary */}
      <section
        aria-label="Subject focus breakdown"
        className="rounded-2xl border border-[#E5E2F2] bg-white p-6 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-semibold text-[#16192C]">
              Subject Consistency & Totals
            </h2>
            <p className="text-xs text-[#5B607B]">
              Total time, session count, and recency calculated from your saved records
            </p>
          </div>
        </div>

        {stats.subjectBreakdown.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-[#DCD8EC] bg-[#FAF9FD] p-6 text-center text-sm text-[#5B607B]">
            No study records saved yet. Log a study session to see your subject breakdown here.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#EFEBF9] text-xs font-semibold text-[#4B506B]">
                  <th className="py-3 pr-4">Subject</th>
                  <th className="px-4 py-3 text-right">Sessions</th>
                  <th className="px-4 py-3 text-right">Total Time</th>
                  <th className="px-4 py-3 text-right">Share</th>
                  <th className="px-4 py-3">Last Studied</th>
                  <th className="py-3 pl-4 text-right">Quick Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEBF9]">
                {stats.subjectBreakdown.map((subj) => {
                  const gap = daysBetween(subj.lastStudiedDate, todayISO);
                  return (
                    <tr key={subj.subject} className="hover:bg-[#FAF9FD]">
                      <td className="py-3.5 pr-4 font-semibold text-[#16192C]">
                        <div className="flex items-center gap-2.5">
                          <span
                            aria-hidden="true"
                            className="h-2.5 w-2.5 shrink-0 rounded-xs"
                            style={{ backgroundColor: subj.color }}
                          />
                          <span>{subj.subject}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right text-[#4B506B] tabular-nums">
                        {subj.sessionsCount}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono font-semibold text-[#16192C] tabular-nums">
                        {formatDuration(subj.totalMinutes)}
                      </td>
                      <td className="px-4 py-3.5 text-right text-[#4B506B] tabular-nums">
                        {subj.sharePct}%
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#5B607B] tabular-nums">
                        {formatDisplayDate(subj.lastStudiedDate)}
                        {gap >= 4 && (
                          <span className="ml-1.5 font-medium text-amber-700">
                            ({gap}d ago)
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 pl-4 text-right">
                        <button
                          type="button"
                          onClick={() => onGoToAddForSubject(subj.subject)}
                          className="rounded-lg border border-[#E5E2F2] bg-white px-3 py-1.5 text-xs font-medium text-[#4F46E5] transition-colors hover:bg-[#F2EFFB] whitespace-nowrap shrink-0"
                        >
                          Log session
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
