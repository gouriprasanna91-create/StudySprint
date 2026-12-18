import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Coffee,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Timer,
} from 'lucide-react';
import {
  BREAK_SECONDS,
  FOCUS_SECONDS,
  PomodoroMode,
} from '../hooks/usePomodoroTimer';
import { StudySessionInput } from '../types/study';
import { getTodayISO } from '../utils/dateAndStats';

interface FocusTimerViewProps {
  mode: PomodoroMode;
  secondsLeft: number;
  isRunning: boolean;
  completedMode: PomodoroMode | null;
  completedFocusCount: number;
  existingSubjects: string[];
  prefillSubject?: string;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  onSwitchMode: (mode: PomodoroMode) => void;
  onDismissCompleted: () => void;
  onLogFocusSession: (input: StudySessionInput) => void;
}

function formatClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function FocusTimerView({
  mode,
  secondsLeft,
  isRunning,
  completedMode,
  completedFocusCount,
  existingSubjects,
  prefillSubject,
  onStart,
  onPause,
  onReset,
  onSwitchMode,
  onDismissCompleted,
  onLogFocusSession,
}: FocusTimerViewProps) {
  const [sprintSubject, setSprintSubject] = useState(prefillSubject || '');
  const [sprintTopic, setSprintTopic] = useState('');
  const [loggedSprintNotice, setLoggedSprintNotice] = useState(false);

  useEffect(() => {
    if (prefillSubject) {
      setSprintSubject(prefillSubject);
    }
  }, [prefillSubject]);

  const totalForMode = mode === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS;
  const progress = Math.min(
    1,
    Math.max(0, (totalForMode - secondsLeft) / totalForMode)
  );
  const radius = 104;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  const isFocus = mode === 'focus';

  const handleSaveSprintToHistory = () => {
    const subj = sprintSubject.trim() || 'Focused Study';
    const top = sprintTopic.trim() || '25-Minute Pomodoro Sprint';
    onLogFocusSession({
      subject: subj,
      topic: top,
      date: getTodayISO(),
      durationMinutes: 25,
      notes: 'Completed using the StudySprint Pomodoro Focus Timer.',
    });
    setLoggedSprintNotice(true);
    onDismissCompleted();
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Completion Banner */}
      {completedMode && (
        <div
          role="status"
          className="flex flex-col gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-950 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2
              className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
              aria-hidden="true"
            />
            <div>
              <h2 className="font-display text-base font-semibold">
                {completedMode === 'focus'
                  ? '25-minute focus sprint complete!'
                  : '5-minute break complete!'}
              </h2>
              <p className="mt-0.5 text-sm text-emerald-800">
                {completedMode === 'focus'
                  ? 'Great work. Take a 5-minute break or log this sprint to your study history.'
                  : 'Refreshed and ready? Switch back to Focus Mode for your next sprint.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {completedMode === 'focus' ? (
              <>
                <button
                  type="button"
                  onClick={handleSaveSprintToHistory}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800 whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Log 25m Session</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSwitchMode('break')}
                  className="min-h-[38px] rounded-xl border border-emerald-300 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 whitespace-nowrap"
                >
                  Start 5m Break
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => onSwitchMode('focus')}
                className="min-h-[38px] rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 whitespace-nowrap"
              >
                Start 25m Focus
              </button>
            )}
          </div>
        </div>
      )}

      {loggedSprintNotice && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-[#DCD8EC] bg-[#EEF0FF] px-4 py-3 text-sm text-[#312E81]"
        >
          <span>
            25-minute focus sprint saved to your study history and dashboard.
          </span>
          <button
            type="button"
            onClick={() => setLoggedSprintNotice(false)}
            className="text-xs font-semibold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Timer Card */}
      <section
        aria-label="Pomodoro Focus Timer"
        className="rounded-2xl border border-[#E5E2F2] bg-white p-6 shadow-xs sm:p-8"
      >
        <div className="flex flex-col items-center justify-between gap-4 border-b border-[#EFEBF9] pb-5 sm:flex-row">
          <div className="flex items-center gap-2.5">
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                isFocus
                  ? 'bg-[#EEF0FF] text-[#4F46E5]'
                  : 'bg-[#F2EFFB] text-[#7C3AED]'
              }`}
            >
              {isFocus ? (
                <Timer className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Coffee className="h-5 w-5" aria-hidden="true" />
              )}
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-[#16192C]">
                {isFocus ? 'Focus Mode (25 Minutes)' : 'Break Mode (5 Minutes)'}
              </h2>
              <p className="text-xs text-[#5B607B]">
                {isFocus
                  ? 'Deep work block without distractions'
                  : 'Step away, stretch, and rest your eyes'}
              </p>
            </div>
          </div>

          {/* Mode Selector */}
          <div
            role="group"
            aria-label="Timer mode"
            className="inline-flex rounded-xl border border-[#E5E2F2] bg-[#FAF9FD] p-1"
          >
            <button
              type="button"
              onClick={() => {
                setLoggedSprintNotice(false);
                onSwitchMode('focus');
              }}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isFocus
                  ? 'bg-[#4F46E5] text-white shadow-xs'
                  : 'text-[#4B506B] hover:text-[#16192C]'
              }`}
            >
              Focus · 25m
            </button>
            <button
              type="button"
              onClick={() => {
                setLoggedSprintNotice(false);
                onSwitchMode('break');
              }}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                !isFocus
                  ? 'bg-[#7C3AED] text-white shadow-xs'
                  : 'text-[#4B506B] hover:text-[#16192C]'
              }`}
            >
              Break · 5m
            </button>
          </div>
        </div>

        {/* Circular Timer Display */}
        <div className="my-8 flex flex-col items-center">
          <div className="relative flex h-60 w-60 items-center justify-center">
            <svg className="h-full w-full -rotate-90" viewBox="0 0 240 240">
              <circle
                cx="120"
                cy="120"
                r={radius}
                fill="none"
                stroke="#EFEBF9"
                strokeWidth="12"
              />
              <circle
                cx="120"
                cy="120"
                r={radius}
                fill="none"
                stroke={isFocus ? '#4F46E5' : '#7C3AED'}
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-[stroke-dashoffset] duration-300"
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span
                className={`text-xs font-semibold ${
                  isFocus ? 'text-[#4F46E5]' : 'text-[#7C3AED]'
                }`}
              >
                {isFocus ? 'Focus Session' : 'Short Break'}
              </span>
              <span
                aria-live="off"
                className="mt-1 font-mono text-5xl font-bold tracking-tight text-[#16192C] tabular-nums"
              >
                {formatClock(secondsLeft)}
              </span>
              <span className="mt-1.5 text-xs text-[#6F7490] tabular-nums">
                {isRunning
                  ? 'Running'
                  : secondsLeft === 0
                    ? 'Finished'
                    : secondsLeft === totalForMode
                      ? 'Ready to start'
                      : 'Paused'}
              </span>
            </div>
          </div>

          {/* Controls */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {!isRunning ? (
              <button
                type="button"
                onClick={() => {
                  setLoggedSprintNotice(false);
                  onStart();
                }}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors whitespace-nowrap shrink-0 ${
                  isFocus
                    ? 'bg-[#4F46E5] hover:bg-[#4338CA]'
                    : 'bg-[#7C3AED] hover:bg-[#6D28D9]'
                }`}
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                <span>
                  {secondsLeft < totalForMode && secondsLeft > 0
                    ? 'Resume'
                    : 'Start'}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onPause}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#DCD8EC] bg-[#FAF9FD] px-6 py-2.5 text-sm font-semibold text-[#16192C] transition-colors hover:bg-[#F2EFFB] whitespace-nowrap shrink-0"
              >
                <Pause className="h-4 w-4" aria-hidden="true" />
                <span>Pause</span>
              </button>
            )}

            <button
              type="button"
              onClick={onReset}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#E5E2F2] bg-white px-5 py-2.5 text-sm font-medium text-[#373B53] transition-colors hover:bg-[#F7F6FC] whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Optional Sprint Context */}
        <div className="border-t border-[#EFEBF9] pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-[#16192C]">
              Current Sprint Focus (optional)
            </h3>
            <span className="text-xs text-[#5B607B] tabular-nums">
              Focus sprints completed today: {completedFocusCount}
            </span>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="timer-subject"
                className="mb-1 block text-xs font-medium text-[#4B506B]"
              >
                Subject
              </label>
              <input
                id="timer-subject"
                type="text"
                list="timer-subjects-list"
                value={sprintSubject}
                onChange={(e) => setSprintSubject(e.target.value)}
                placeholder="e.g., Physics"
                className="w-full rounded-xl border border-[#DCD8EC] bg-white px-3.5 py-2 text-sm text-[#16192C] placeholder:text-[#8E93AE] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/20"
              />
              <datalist id="timer-subjects-list">
                {existingSubjects.map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
            </div>
            <div>
              <label
                htmlFor="timer-topic"
                className="mb-1 block text-xs font-medium text-[#4B506B]"
              >
                Topic
              </label>
              <input
                id="timer-topic"
                type="text"
                value={sprintTopic}
                onChange={(e) => setSprintTopic(e.target.value)}
                placeholder="e.g., Practice Problem Set 3"
                className="w-full rounded-xl border border-[#DCD8EC] bg-white px-3.5 py-2 text-sm text-[#16192C] placeholder:text-[#8E93AE] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/20"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
