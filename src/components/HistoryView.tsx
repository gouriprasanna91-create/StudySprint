import { useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  Edit3,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { StudySession, StudySessionInput } from '../types/study';
import {
  addDaysISO,
  formatDisplayDate,
  formatDuration,
  formatTime12h,
  getCurrentWeekBounds,
  getTodayISO,
} from '../utils/dateAndStats';
import { ConfirmModal } from './ConfirmModal';
import { EditSessionModal } from './EditSessionModal';

interface HistoryViewProps {
  sessions: StudySession[];
  uniqueSubjects: string[];
  onUpdateSession: (id: string, input: StudySessionInput) => void;
  onDeleteSession: (id: string) => void;
  onClearAllSessions: () => void;
  onLoadSampleData: () => void;
  onGoToAdd: () => void;
}

export function HistoryView({
  sessions,
  uniqueSubjects,
  onUpdateSession,
  onDeleteSession,
  onClearAllSessions,
  onLoadSampleData,
  onGoToAdd,
}: HistoryViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [editingSession, setEditingSession] = useState<StudySession | null>(null);
  const [pendingDelete, setPendingDelete] = useState<StudySession | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const todayISO = getTodayISO();
  const { mondayISO, sundayISO } = getCurrentWeekBounds(todayISO);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    subjectFilter !== 'all' ||
    dateFrom !== '' ||
    dateTo !== '';

  const clearFilters = () => {
    setSearchQuery('');
    setSubjectFilter('all');
    setDateFrom('');
    setDateTo('');
  };

  const applyDatePreset = (preset: 'all' | 'week' | '30days') => {
    if (preset === 'all') {
      setDateFrom('');
      setDateTo('');
    } else if (preset === 'week') {
      setDateFrom(mondayISO);
      setDateTo(sundayISO);
    } else {
      setDateFrom(addDaysISO(todayISO, -29));
      setDateTo(todayISO);
    }
  };

  const sortedAndFiltered = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return [...sessions]
      .sort((a, b) => {
        if (b.date !== a.date) return b.date.localeCompare(a.date);
        const aTime = a.startTime || '00:00';
        const bTime = b.startTime || '00:00';
        if (bTime !== aTime) return bTime.localeCompare(aTime);
        return b.createdAt.localeCompare(a.createdAt);
      })
      .filter((session) => {
        if (
          subjectFilter !== 'all' &&
          session.subject.trim().toLowerCase() !== subjectFilter.toLowerCase()
        ) {
          return false;
        }
        if (dateFrom && session.date < dateFrom) return false;
        if (dateTo && session.date > dateTo) return false;
        if (query) {
          const haystack =
            `${session.subject} ${session.topic} ${session.notes || ''}`.toLowerCase();
          if (!haystack.includes(query)) return false;
        }
        return true;
      });
  }, [sessions, searchQuery, subjectFilter, dateFrom, dateTo]);

  const filteredMinutes = useMemo(
    () => sortedAndFiltered.reduce((acc, s) => acc + s.durationMinutes, 0),
    [sortedAndFiltered]
  );

  if (sessions.length === 0) {
    return (
      <div className="rounded-2xl border border-[#E5E2F2] bg-white p-8 text-center shadow-xs sm:p-12">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F2EFFB] text-[#4F46E5]">
          <BookOpen className="h-7 w-7" aria-hidden="true" />
        </div>
        <h2 className="mt-4 font-display text-xl font-semibold text-[#16192C]">
          No study sessions recorded yet
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#5B607B]">
          Log your first study session to build your revision history, track weekly goals, and unlock smart study alerts.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onGoToAdd}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#4F46E5] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#4338CA] whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add First Study Entry</span>
          </button>
          <button
            type="button"
            onClick={onLoadSampleData}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#E5E2F2] bg-white px-4 py-2.5 text-sm font-medium text-[#373B53] transition-colors hover:bg-[#F7F6FC] whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Load Sample Sessions</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Search and Filter Controls */}
      <section
        aria-label="Search and filter study history"
        className="rounded-2xl border border-[#E5E2F2] bg-white p-5 shadow-xs"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          <div className="md:col-span-5">
            <label
              htmlFor="history-search"
              className="mb-1.5 block text-xs font-medium text-[#4B506B]"
            >
              Search subject or topic
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7B809B]"
                aria-hidden="true"
              />
              <input
                id="history-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by subject, topic, or notes..."
                className="w-full rounded-xl border border-[#DCD8EC] bg-white py-2.5 pl-10 pr-3.5 text-sm text-[#16192C] placeholder:text-[#8E93AE] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/20"
              />
            </div>
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor="subject-filter"
              className="mb-1.5 block text-xs font-medium text-[#4B506B]"
            >
              Subject
            </label>
            <select
              id="subject-filter"
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="w-full rounded-xl border border-[#DCD8EC] bg-white px-3.5 py-2.5 text-sm text-[#16192C] focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/20"
            >
              <option value="all">All Subjects</option>
              {uniqueSubjects.map((subj) => (
                <option key={subj} value={subj}>
                  {subj}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3 md:col-span-4">
            <div>
              <label
                htmlFor="date-from"
                className="mb-1.5 block text-xs font-medium text-[#4B506B]"
              >
                From date
              </label>
              <input
                id="date-from"
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="w-full rounded-xl border border-[#DCD8EC] bg-white px-3 py-2.5 text-sm text-[#16192C] tabular-nums focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/20"
              />
            </div>
            <div>
              <label
                htmlFor="date-to"
                className="mb-1.5 block text-xs font-medium text-[#4B506B]"
              >
                To date
              </label>
              <input
                id="date-to"
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="w-full rounded-xl border border-[#DCD8EC] bg-white px-3 py-2.5 text-sm text-[#16192C] tabular-nums focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/20"
              />
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#EFEBF9] pt-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[#5B607B]">Quick range:</span>
            <button
              type="button"
              onClick={() => applyDatePreset('all')}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                !dateFrom && !dateTo
                  ? 'bg-[#EEF0FF] text-[#4338CA]'
                  : 'text-[#4B506B] hover:bg-[#F7F6FC]'
              }`}
            >
              All Time
            </button>
            <button
              type="button"
              onClick={() => applyDatePreset('week')}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                dateFrom === mondayISO && dateTo === sundayISO
                  ? 'bg-[#EEF0FF] text-[#4338CA]'
                  : 'text-[#4B506B] hover:bg-[#F7F6FC]'
              }`}
            >
              This Week
            </button>
            <button
              type="button"
              onClick={() => applyDatePreset('30days')}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                dateFrom === addDaysISO(todayISO, -29) && dateTo === todayISO
                  ? 'bg-[#EEF0FF] text-[#4338CA]'
                  : 'text-[#4B506B] hover:bg-[#F7F6FC]'
              }`}
            >
              Last 30 Days
            </button>
          </div>

          <div className="flex items-center gap-3">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E5E2F2] bg-[#FAF9FD] px-3 py-1.5 text-xs font-medium text-[#373B53] transition-colors hover:bg-[#F2EFFB] whitespace-nowrap shrink-0"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear Filters</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setConfirmClearAll(true)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50 whitespace-nowrap shrink-0"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear All History</span>
            </button>
          </div>
        </div>
      </section>

      {/* Summary bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-sm text-[#4B506B]">
        <p className="tabular-nums">
          Showing <span className="font-semibold text-[#16192C]">{sortedAndFiltered.length}</span> of{' '}
          <span className="font-semibold text-[#16192C]">{sessions.length}</span>{' '}
          {sessions.length === 1 ? 'session' : 'sessions'}
          <span aria-hidden="true" className="mx-2 text-[#B8B4CC]">
            ·
          </span>
          Total shown:{' '}
          <span className="font-semibold text-[#4F46E5]">
            {formatDuration(filteredMinutes)}
          </span>
        </p>
      </div>

      {/* Filtered Empty State */}
      {sortedAndFiltered.length === 0 ? (
        <div className="rounded-2xl border border-[#E5E2F2] bg-white p-8 text-center shadow-xs">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#F2EFFB] text-[#6366F1]">
            <Search className="h-5 w-5" aria-hidden="true" />
          </div>
          <h3 className="mt-3 font-display text-lg font-semibold text-[#16192C]">
            No matching study sessions found
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#5B607B]">
            Try adjusting your search keywords, subject filter, or date range to see your recorded sessions.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-5 inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#4338CA]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            <span>Clear Filters</span>
          </button>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-hidden rounded-2xl border border-[#E5E2F2] bg-white shadow-xs md:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[#EFEBF9] bg-[#FAF9FD] text-xs font-semibold text-[#4B506B]">
                  <th className="px-5 py-3.5">Subject & Topic</th>
                  <th className="px-4 py-3.5">Date</th>
                  <th className="px-4 py-3.5">Time Window</th>
                  <th className="px-4 py-3.5 text-right">Duration</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEBF9] text-sm">
                {sortedAndFiltered.map((session) => (
                  <tr
                    key={session.id}
                    className="transition-colors hover:bg-[#FAF9FD]"
                  >
                    <td className="px-5 py-4 align-top">
                      <div className="font-semibold text-[#16192C]">
                        {session.topic}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[#5B607B]">
                        <span className="font-medium text-[#4F46E5]">
                          {session.subject}
                        </span>
                        {session.revisionDate && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 text-[#6B46C1]">
                              <Calendar className="h-3 w-3" aria-hidden="true" />
                              Revise {formatDisplayDate(session.revisionDate)}
                            </span>
                          </>
                        )}
                      </div>
                      {session.notes && (
                        <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-[#5B607B]">
                          {session.notes}
                        </p>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 align-top text-sm text-[#373B53] tabular-nums">
                      {formatDisplayDate(session.date)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 align-top text-xs text-[#5B607B] tabular-nums">
                      {session.startTime && session.endTime
                        ? `${formatTime12h(session.startTime)} – ${formatTime12h(session.endTime)}`
                        : 'Logged directly'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-right align-top font-mono text-sm font-semibold text-[#16192C] tabular-nums">
                      {formatDuration(session.durationMinutes)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right align-top">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditingSession(session)}
                          aria-label={`Edit ${session.subject} ${session.topic}`}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E5E2F2] bg-white px-2.5 py-1.5 text-xs font-medium text-[#373B53] transition-colors hover:bg-[#F2EFFB] hover:text-[#4F46E5]"
                        >
                          <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDelete(session)}
                          aria-label={`Delete ${session.subject} ${session.topic}`}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E5E2F2] bg-white px-2.5 py-1.5 text-xs font-medium text-rose-600 transition-colors hover:border-rose-200 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List */}
          <div className="space-y-3 md:hidden">
            {sortedAndFiltered.map((session) => (
              <article
                key={session.id}
                className="rounded-2xl border border-[#E5E2F2] bg-white p-4 shadow-xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-[#4F46E5]">
                      {session.subject}
                    </p>
                    <h3 className="mt-0.5 font-display text-base font-semibold text-[#16192C]">
                      {session.topic}
                    </h3>
                  </div>
                  <span className="font-mono text-sm font-semibold text-[#16192C] tabular-nums whitespace-nowrap shrink-0">
                    {formatDuration(session.durationMinutes)}
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#5B607B] tabular-nums">
                  <span>{formatDisplayDate(session.date)}</span>
                  {session.startTime && session.endTime && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>
                        {formatTime12h(session.startTime)} –{' '}
                        {formatTime12h(session.endTime)}
                      </span>
                    </>
                  )}
                  {session.revisionDate && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#6B46C1]">
                        Revise {formatDisplayDate(session.revisionDate)}
                      </span>
                    </>
                  )}
                </div>

                {session.notes && (
                  <p className="mt-2 text-xs leading-relaxed text-[#5B607B]">
                    {session.notes}
                  </p>
                )}

                <div className="mt-3.5 flex items-center justify-end gap-2 border-t border-[#EFEBF9] pt-3">
                  <button
                    type="button"
                    onClick={() => setEditingSession(session)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E5E2F2] bg-white px-3.5 py-2 text-xs font-medium text-[#373B53] hover:bg-[#F2EFFB]"
                  >
                    <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingDelete(session)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E5E2F2] bg-white px-3.5 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      <EditSessionModal
        session={editingSession}
        existingSubjects={uniqueSubjects}
        onSave={onUpdateSession}
        onClose={() => setEditingSession(null)}
      />

      <ConfirmModal
        isOpen={Boolean(pendingDelete)}
        title="Delete Study Session?"
        message={
          pendingDelete
            ? `Are you sure you want to delete "${pendingDelete.subject} – ${pendingDelete.topic}" (${formatDuration(pendingDelete.durationMinutes)})? This will update your dashboard statistics.`
            : ''
        }
        confirmLabel="Delete Session"
        onConfirm={() => {
          if (pendingDelete) {
            onDeleteSession(pendingDelete.id);
          }
          setPendingDelete(null);
        }}
        onCancel={() => setPendingDelete(null)}
      />

      <ConfirmModal
        isOpen={confirmClearAll}
        title="Clear All Study History?"
        message="This will permanently remove all saved study sessions from this browser. Your weekly goal setting will be kept."
        confirmLabel="Clear All"
        onConfirm={() => {
          onClearAllSessions();
          setConfirmClearAll(false);
        }}
        onCancel={() => setConfirmClearAll(false)}
      />
    </div>
  );
}
