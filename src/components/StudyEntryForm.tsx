import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Clock, Calendar } from 'lucide-react';
import { StudySession, StudySessionInput } from '../types/study';
import {
  calculateDurationFromTimes,
  formatDuration,
  getTodayISO,
} from '../utils/dateAndStats';

interface StudyEntryFormProps {
  existingSubjects: string[];
  initialSession?: StudySession;
  prefillSubject?: string;
  onSave: (input: StudySessionInput) => void;
  onCancel?: () => void;
  onNavigateAfterSave?: (target: 'history' | 'dashboard') => void;
  mode?: 'create' | 'edit';
}

type DurationInputMode = 'times' | 'manual';

interface FormErrors {
  subject?: string;
  topic?: string;
  date?: string;
  startTime?: string;
  endTime?: string;
  duration?: string;
  revisionDate?: string;
}

const DEFAULT_SUGGESTED_SUBJECTS = [
  'Mathematics',
  'Computer Science',
  'Physics',
  'Biology',
  'Chemistry',
  'History',
  'Literature',
  'Economics',
];

export function StudyEntryForm({
  existingSubjects,
  initialSession,
  prefillSubject,
  onSave,
  onCancel,
  onNavigateAfterSave,
  mode = 'create',
}: StudyEntryFormProps) {
  const initialMode: DurationInputMode =
    initialSession && !initialSession.startTime && !initialSession.endTime
      ? 'manual'
      : 'times';

  const [subject, setSubject] = useState(
    initialSession?.subject ?? prefillSubject ?? ''
  );
  const [topic, setTopic] = useState(initialSession?.topic ?? '');
  const [date, setDate] = useState(initialSession?.date ?? getTodayISO());
  const [durationMode, setDurationMode] = useState<DurationInputMode>(initialMode);
  const [startTime, setStartTime] = useState(initialSession?.startTime ?? '09:00');
  const [endTime, setEndTime] = useState(initialSession?.endTime ?? '10:00');
  const [manualHours, setManualHours] = useState(
    initialSession ? String(Math.floor(initialSession.durationMinutes / 60)) : '1'
  );
  const [manualMinutes, setManualMinutes] = useState(
    initialSession ? String(initialSession.durationMinutes % 60) : '0'
  );
  const [revisionDate, setRevisionDate] = useState(
    initialSession?.revisionDate ?? ''
  );
  const [notes, setNotes] = useState(initialSession?.notes ?? '');
  const [errors, setErrors] = useState<FormErrors>({});
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  useEffect(() => {
    if (prefillSubject && mode === 'create') {
      setSubject(prefillSubject);
    }
  }, [prefillSubject, mode]);

  const subjectSuggestions = Array.from(
    new Set([...existingSubjects, ...DEFAULT_SUGGESTED_SUBJECTS])
  ).sort((a, b) => a.localeCompare(b));

  const computedMinutesFromTimes = calculateDurationFromTimes(startTime, endTime);
  const parsedManualMinutes =
    (Number(manualHours) || 0) * 60 + (Number(manualMinutes) || 0);

  const validate = (): { valid: boolean; durationMinutes: number } => {
    const nextErrors: FormErrors = {};

    if (!subject.trim()) {
      nextErrors.subject = 'Please enter a subject name.';
    } else if (subject.trim().length > 80) {
      nextErrors.subject = 'Subject name should be 80 characters or fewer.';
    }

    if (!topic.trim()) {
      nextErrors.topic = 'Please enter the topic you studied.';
    } else if (topic.trim().length > 140) {
      nextErrors.topic = 'Topic should be 140 characters or fewer.';
    }

    if (!date) {
      nextErrors.date = 'Please select the study date.';
    }

    let finalDuration = 0;

    if (durationMode === 'times') {
      if (!startTime) {
        nextErrors.startTime = 'Please enter a start time.';
      }
      if (!endTime) {
        nextErrors.endTime = 'Please enter an end time.';
      }
      if (startTime && endTime) {
        const diff = calculateDurationFromTimes(startTime, endTime);
        if (diff <= 0) {
          nextErrors.endTime =
            'End time must be later than start time (positive duration required).';
        } else {
          finalDuration = diff;
        }
      }
    } else {
      const h = Number(manualHours);
      const m = Number(manualMinutes);
      if (
        manualHours === '' &&
        manualMinutes === ''
      ) {
        nextErrors.duration = 'Please enter hours or minutes studied.';
      } else if (
        Number.isNaN(h) ||
        Number.isNaN(m) ||
        h < 0 ||
        m < 0 ||
        !Number.isInteger(h) ||
        !Number.isInteger(m)
      ) {
        nextErrors.duration =
          'Hours and minutes must be whole non-negative numbers.';
      } else {
        const total = h * 60 + m;
        if (total <= 0) {
          nextErrors.duration =
            'Study duration must be greater than 0 minutes.';
        } else if (total > 1440) {
          nextErrors.duration =
            'A single study session cannot exceed 24 hours (1440 minutes).';
        } else {
          finalDuration = total;
        }
      }
    }

    if (revisionDate && date && revisionDate < date) {
      nextErrors.revisionDate =
        'Revision date cannot be earlier than the study session date.';
    }

    setErrors(nextErrors);
    return {
      valid: Object.keys(nextErrors).length === 0,
      durationMinutes: finalDuration,
    };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedMessage(null);

    const { valid, durationMinutes } = validate();
    if (!valid) return;

    const payload: StudySessionInput = {
      subject: subject.trim(),
      topic: topic.trim(),
      date,
      startTime: durationMode === 'times' ? startTime : undefined,
      endTime: durationMode === 'times' ? endTime : undefined,
      durationMinutes,
      revisionDate: revisionDate || undefined,
      notes: notes.trim() || undefined,
    };

    onSave(payload);

    if (mode === 'create') {
      setSavedMessage(
        `Saved "${payload.subject}: ${payload.topic}" (${formatDuration(payload.durationMinutes)}) to your study history.`
      );
      setTopic('');
      setNotes('');
      setRevisionDate('');
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {savedMessage && (
        <div
          role="status"
          className="flex flex-col gap-3 rounded-xl border border-emerald-200 bg-emerald-50/80 p-4 text-emerald-900 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2
              className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-semibold">Study session recorded</p>
              <p className="text-sm text-emerald-800">{savedMessage}</p>
            </div>
          </div>
          {onNavigateAfterSave && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onNavigateAfterSave('history')}
                className="min-h-[36px] rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 whitespace-nowrap shrink-0"
              >
                View History
              </button>
              <button
                type="button"
                onClick={() => onNavigateAfterSave('dashboard')}
                className="min-h-[36px] rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 whitespace-nowrap shrink-0"
              >
                Dashboard
              </button>
            </div>
          )}
        </div>
      )}

      {Object.keys(errors).length > 0 && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-900"
        >
          <AlertCircle
            className="mt-0.5 h-5 w-5 shrink-0 text-rose-600"
            aria-hidden="true"
          />
          <div className="text-sm">
            <p className="font-semibold">Please fix the highlighted fields</p>
            <p className="text-rose-700">
              Ensure subject, topic, date, and a positive study duration are entered.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div>
          <label
            htmlFor={`subject-${mode}`}
            className="mb-1.5 block text-sm font-medium text-[#16192C]"
          >
            Subject name <span className="text-rose-600">*</span>
          </label>
          <input
            id={`subject-${mode}`}
            type="text"
            list={`subject-suggestions-${mode}`}
            value={subject}
            onChange={(e) => {
              setSubject(e.target.value);
              if (errors.subject) setErrors((prev) => ({ ...prev, subject: undefined }));
            }}
            placeholder="e.g., Mathematics, Computer Science"
            className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#16192C] placeholder:text-[#8E93AE] transition-colors focus:outline-none focus:ring-2 ${
              errors.subject
                ? 'border-rose-400 focus:ring-rose-200'
                : 'border-[#DCD8EC] focus:border-[#4F46E5] focus:ring-[#4F46E5]/20'
            }`}
          />
          <datalist id={`subject-suggestions-${mode}`}>
            {subjectSuggestions.map((item) => (
              <option key={item} value={item} />
            ))}
          </datalist>
          {errors.subject && (
            <p className="mt-1.5 text-xs font-medium text-rose-600">
              {errors.subject}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor={`topic-${mode}`}
            className="mb-1.5 block text-sm font-medium text-[#16192C]"
          >
            Topic studied <span className="text-rose-600">*</span>
          </label>
          <input
            id={`topic-${mode}`}
            type="text"
            value={topic}
            onChange={(e) => {
              setTopic(e.target.value);
              if (errors.topic) setErrors((prev) => ({ ...prev, topic: undefined }));
            }}
            placeholder="e.g., Linear Eigenvalues, Graph Traversal"
            className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#16192C] placeholder:text-[#8E93AE] transition-colors focus:outline-none focus:ring-2 ${
              errors.topic
                ? 'border-rose-400 focus:ring-rose-200'
                : 'border-[#DCD8EC] focus:border-[#4F46E5] focus:ring-[#4F46E5]/20'
            }`}
          />
          {errors.topic && (
            <p className="mt-1.5 text-xs font-medium text-rose-600">
              {errors.topic}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div>
          <label
            htmlFor={`date-${mode}`}
            className="mb-1.5 block text-sm font-medium text-[#16192C]"
          >
            Study date <span className="text-rose-600">*</span>
          </label>
          <div className="relative">
            <input
              id={`date-${mode}`}
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                if (errors.date) setErrors((prev) => ({ ...prev, date: undefined }));
              }}
              className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#16192C] tabular-nums transition-colors focus:outline-none focus:ring-2 ${
                errors.date
                  ? 'border-rose-400 focus:ring-rose-200'
                  : 'border-[#DCD8EC] focus:border-[#4F46E5] focus:ring-[#4F46E5]/20'
              }`}
            />
          </div>
          {errors.date && (
            <p className="mt-1.5 text-xs font-medium text-rose-600">
              {errors.date}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor={`revision-date-${mode}`}
            className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-[#16192C]"
          >
            <Calendar className="h-3.5 w-3.5 text-[#6366F1]" aria-hidden="true" />
            <span>Planned revision date</span>
            <span className="text-xs font-normal text-[#6F7490]">(optional)</span>
          </label>
          <input
            id={`revision-date-${mode}`}
            type="date"
            value={revisionDate}
            onChange={(e) => {
              setRevisionDate(e.target.value);
              if (errors.revisionDate) {
                setErrors((prev) => ({ ...prev, revisionDate: undefined }));
              }
            }}
            className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#16192C] tabular-nums transition-colors focus:outline-none focus:ring-2 ${
              errors.revisionDate
                ? 'border-rose-400 focus:ring-rose-200'
                : 'border-[#DCD8EC] focus:border-[#4F46E5] focus:ring-[#4F46E5]/20'
            }`}
          />
          {errors.revisionDate ? (
            <p className="mt-1.5 text-xs font-medium text-rose-600">
              {errors.revisionDate}
            </p>
          ) : (
            <p className="mt-1 text-xs text-[#6F7490]">
              Powers smart reminders when a topic is due for review.
            </p>
          )}
        </div>
      </div>

      {/* Duration or Start/End Time */}
      <div className="rounded-xl border border-[#E5E2F2] bg-[#FAF9FD] p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-[#4F46E5]" aria-hidden="true" />
            <span className="text-sm font-semibold text-[#16192C]">
              Time & Duration
            </span>
          </div>

          <div
            role="group"
            aria-label="Duration entry mode"
            className="inline-flex rounded-lg border border-[#E5E2F2] bg-white p-1"
          >
            <button
              type="button"
              onClick={() => {
                setDurationMode('times');
                setErrors((prev) => ({
                  ...prev,
                  duration: undefined,
                  startTime: undefined,
                  endTime: undefined,
                }));
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                durationMode === 'times'
                  ? 'bg-[#4F46E5] text-white'
                  : 'text-[#4B506B] hover:text-[#16192C]'
              }`}
            >
              Start & End Time
            </button>
            <button
              type="button"
              onClick={() => {
                setDurationMode('manual');
                setErrors((prev) => ({
                  ...prev,
                  duration: undefined,
                  startTime: undefined,
                  endTime: undefined,
                }));
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                durationMode === 'manual'
                  ? 'bg-[#4F46E5] text-white'
                  : 'text-[#4B506B] hover:text-[#16192C]'
              }`}
            >
              Enter Duration
            </button>
          </div>
        </div>

        {durationMode === 'times' ? (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor={`start-time-${mode}`}
                className="mb-1.5 block text-xs font-medium text-[#4B506B]"
              >
                Start time <span className="text-rose-600">*</span>
              </label>
              <input
                id={`start-time-${mode}`}
                type="time"
                value={startTime}
                onChange={(e) => {
                  setStartTime(e.target.value);
                  if (errors.startTime || errors.endTime) {
                    setErrors((prev) => ({
                      ...prev,
                      startTime: undefined,
                      endTime: undefined,
                    }));
                  }
                }}
                className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#16192C] tabular-nums focus:outline-none focus:ring-2 ${
                  errors.startTime
                    ? 'border-rose-400 focus:ring-rose-200'
                    : 'border-[#DCD8EC] focus:border-[#4F46E5] focus:ring-[#4F46E5]/20'
                }`}
              />
              {errors.startTime && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {errors.startTime}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor={`end-time-${mode}`}
                className="mb-1.5 block text-xs font-medium text-[#4B506B]"
              >
                End time <span className="text-rose-600">*</span>
              </label>
              <input
                id={`end-time-${mode}`}
                type="time"
                value={endTime}
                onChange={(e) => {
                  setEndTime(e.target.value);
                  if (errors.endTime) {
                    setErrors((prev) => ({ ...prev, endTime: undefined }));
                  }
                }}
                className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-[#16192C] tabular-nums focus:outline-none focus:ring-2 ${
                  errors.endTime
                    ? 'border-rose-400 focus:ring-rose-200'
                    : 'border-[#DCD8EC] focus:border-[#4F46E5] focus:ring-[#4F46E5]/20'
                }`}
              />
              {errors.endTime && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {errors.endTime}
                </p>
              )}
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-medium text-[#4B506B]">
                Calculated duration
              </span>
              <div
                className={`flex h-[42px] items-center rounded-xl border px-3.5 text-sm font-semibold tabular-nums ${
                  computedMinutesFromTimes > 0
                    ? 'border-[#DCD8EC] bg-white text-[#4F46E5]'
                    : 'border-rose-200 bg-rose-50 text-rose-700'
                }`}
              >
                {computedMinutesFromTimes > 0
                  ? `${formatDuration(computedMinutesFromTimes)} (${computedMinutesFromTimes} min)`
                  : 'Invalid range'}
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-4">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor={`hours-${mode}`}
                  className="mb-1.5 block text-xs font-medium text-[#4B506B]"
                >
                  Hours
                </label>
                <input
                  id={`hours-${mode}`}
                  type="number"
                  min={0}
                  max={24}
                  step={1}
                  value={manualHours}
                  onChange={(e) => {
                    setManualHours(e.target.value);
                    if (errors.duration) {
                      setErrors((prev) => ({ ...prev, duration: undefined }));
                    }
                  }}
                  className="w-full rounded-xl border border-[#DCD8EC] bg-white px-3.5 py-2.5 text-sm text-[#16192C] tabular-nums focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/20"
                />
              </div>

              <div>
                <label
                  htmlFor={`minutes-${mode}`}
                  className="mb-1.5 block text-xs font-medium text-[#4B506B]"
                >
                  Minutes
                </label>
                <input
                  id={`minutes-${mode}`}
                  type="number"
                  min={0}
                  max={59}
                  step={1}
                  value={manualMinutes}
                  onChange={(e) => {
                    setManualMinutes(e.target.value);
                    if (errors.duration) {
                      setErrors((prev) => ({ ...prev, duration: undefined }));
                    }
                  }}
                  className="w-full rounded-xl border border-[#DCD8EC] bg-white px-3.5 py-2.5 text-sm text-[#16192C] tabular-nums focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/20"
                />
              </div>

              <div className="col-span-2 sm:col-span-1">
                <span className="mb-1.5 block text-xs font-medium text-[#4B506B]">
                  Total duration
                </span>
                <div
                  className={`flex h-[42px] items-center rounded-xl border px-3.5 text-sm font-semibold tabular-nums ${
                    parsedManualMinutes > 0 && parsedManualMinutes <= 1440
                      ? 'border-[#DCD8EC] bg-white text-[#4F46E5]'
                      : 'border-rose-200 bg-rose-50 text-rose-700'
                  }`}
                >
                  {parsedManualMinutes > 0
                    ? `${formatDuration(parsedManualMinutes)} (${parsedManualMinutes} min)`
                    : 'Must be > 0m'}
                </div>
              </div>
            </div>
            {errors.duration && (
              <p className="mt-2 text-xs font-medium text-rose-600">
                {errors.duration}
              </p>
            )}
          </div>
        )}
      </div>

      <div>
        <label
          htmlFor={`notes-${mode}`}
          className="mb-1.5 block text-sm font-medium text-[#16192C]"
        >
          Study notes{' '}
          <span className="text-xs font-normal text-[#6F7490]">(optional)</span>
        </label>
        <textarea
          id={`notes-${mode}`}
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Key takeaways, pages covered, or questions to revisit next time..."
          className="w-full rounded-xl border border-[#DCD8EC] bg-white px-3.5 py-2.5 text-sm text-[#16192C] placeholder:text-[#8E93AE] transition-colors focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/20"
        />
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[42px] rounded-xl border border-[#E5E2F2] bg-white px-4 py-2 text-sm font-medium text-[#373B53] transition-colors hover:bg-[#F7F6FC] whitespace-nowrap shrink-0"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          className="min-h-[42px] rounded-xl bg-[#4F46E5] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#4338CA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5] whitespace-nowrap shrink-0"
        >
          {mode === 'edit' ? 'Save Changes' : 'Save Study Session'}
        </button>
      </div>
    </form>
  );
}
