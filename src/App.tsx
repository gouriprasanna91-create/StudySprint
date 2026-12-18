import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  History,
  LayoutDashboard,
  Menu,
  Plus,
  PlusCircle,
  Target,
  Timer,
  X,
} from 'lucide-react';
import { DashboardView } from './components/DashboardView';
import { FocusTimerView } from './components/FocusTimerView';
import { GoalsView } from './components/GoalsView';
import { HistoryView } from './components/HistoryView';
import { StudyEntryForm } from './components/StudyEntryForm';
import { usePomodoroTimer } from './hooks/usePomodoroTimer';
import {
  NavView,
  StudySession,
  StudySessionInput,
  WeeklyGoalSettings,
} from './types/study';
import {
  computeStudyStats,
  formatHoursDecimal,
  generateSmartAlerts,
  getTodayISO,
} from './utils/dateAndStats';
import {
  createSampleSessions,
  loadGoalSettings,
  loadSessions,
  saveGoalSettings,
  saveSessions,
} from './utils/storage';

const NAV_ITEMS: {
  id: NavView;
  label: string;
  title: string;
  subtitle: string;
  icon: typeof LayoutDashboard;
}[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    title: 'Study Dashboard',
    subtitle: 'Track weekly progress, subject distribution, and smart revision alerts.',
    icon: LayoutDashboard,
  },
  {
    id: 'add',
    label: 'Add Study Entry',
    title: 'Log Study Session',
    subtitle: 'Record a completed study block with automatic duration calculation.',
    icon: PlusCircle,
  },
  {
    id: 'history',
    label: 'History',
    title: 'Study History',
    subtitle: 'Search, filter, edit, or remove your saved study sessions.',
    icon: History,
  },
  {
    id: 'goals',
    label: 'Goals',
    title: 'Weekly Study Goals',
    subtitle: 'Set your weekly target hours and review subject consistency.',
    icon: Target,
  },
  {
    id: 'timer',
    label: 'Focus Timer',
    title: 'Pomodoro Focus Timer',
    subtitle: 'Stay focused with 25-minute study sprints and 5-minute breaks.',
    icon: Timer,
  },
];

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `ss-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function formatMiniClock(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function App() {
  const [activeView, setActiveView] = useState<NavView>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [prefillSubject, setPrefillSubject] = useState<string | undefined>(
    undefined
  );

  const [sessions, setSessions] = useState<StudySession[]>(() => loadSessions());
  const [goalSettings, setGoalSettings] = useState<WeeklyGoalSettings>(() =>
    loadGoalSettings()
  );

  const pomodoro = usePomodoroTimer();

  useEffect(() => {
    saveSessions(sessions);
  }, [sessions]);

  useEffect(() => {
    saveGoalSettings(goalSettings);
  }, [goalSettings]);

  const todayISO = getTodayISO();

  const stats = useMemo(
    () => computeStudyStats(sessions, goalSettings.weeklyTargetHours, todayISO),
    [sessions, goalSettings.weeklyTargetHours, todayISO]
  );

  const alerts = useMemo(
    () => generateSmartAlerts(sessions, goalSettings.weeklyTargetHours, todayISO),
    [sessions, goalSettings.weeklyTargetHours, todayISO]
  );

  const handleNavigate = (view: NavView, nextPrefillSubject?: string) => {
    setPrefillSubject(nextPrefillSubject);
    setActiveView(view);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddSession = (input: StudySessionInput) => {
    const now = new Date().toISOString();
    const newSession: StudySession = {
      id: generateId(),
      ...input,
      createdAt: now,
      updatedAt: now,
    };
    setSessions((prev) => [newSession, ...prev]);
    setPrefillSubject(undefined);
  };

  const handleUpdateSession = (id: string, input: StudySessionInput) => {
    const now = new Date().toISOString();
    setSessions((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              ...input,
              updatedAt: now,
            }
          : item
      )
    );
  };

  const handleDeleteSession = (id: string) => {
    setSessions((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearAllSessions = () => {
    setSessions([]);
  };

  const handleLoadSampleData = () => {
    const samples = createSampleSessions(getTodayISO());
    setSessions(samples);
  };

  const handleUpdateWeeklyGoal = (hours: number) => {
    setGoalSettings({
      weeklyTargetHours: hours,
      updatedAt: new Date().toISOString(),
    });
  };

  const currentNavMeta =
    NAV_ITEMS.find((item) => item.id === activeView) || NAV_ITEMS[0];

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col justify-between p-5">
      <div>
        {/* Brand Wordmark */}
        <div className="flex items-center gap-2.5 px-2 pb-6">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#4F46E5] to-[#7C3AED] text-white shadow-xs">
            <BookOpen className="h-5 w-5" aria-hidden="true" />
          </div>
          <span className="font-display text-lg font-bold tracking-tight text-[#16192C] whitespace-nowrap shrink-0">
            StudySprint
          </span>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Primary navigation" className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex w-full min-h-[42px] items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#EEF0FF] text-[#4338CA] font-semibold'
                    : 'text-[#4B506B] hover:bg-[#F7F6FC] hover:text-[#16192C]'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-[#4F46E5]' : 'text-[#6F7490]'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </span>

                {item.id === 'history' && sessions.length > 0 && (
                  <span className="font-mono text-xs text-[#6F7490] tabular-nums">
                    {sessions.length}
                  </span>
                )}

                {item.id === 'timer' && pomodoro.isRunning && (
                  <span className="font-mono text-xs font-semibold text-[#4F46E5] tabular-nums">
                    {formatMiniClock(pomodoro.secondsLeft)}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Weekly Snapshot */}
      <div className="rounded-xl border border-[#E5E2F2] bg-[#FAF9FD] p-4">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-[#4B506B]">Weekly Goal</span>
          <span className="font-mono font-semibold text-[#4F46E5] tabular-nums">
            {stats.rawWeeklyPct}%
          </span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E8E4F6]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] transition-all duration-300"
            style={{ width: `${stats.weeklyProgressPct}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-[#5B607B] tabular-nums">
          {formatHoursDecimal(stats.weeklyMinutes)} /{' '}
          {goalSettings.weeklyTargetHours.toFixed(1)} hrs this week
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7F6FC] text-[#16192C]">
      {/* Desktop Sidebar */}
      <aside className="hidden border-r border-[#E5E2F2] bg-white lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-64 lg:flex-col">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Top Header */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-[#E5E2F2] bg-white/95 px-4 backdrop-blur-xs lg:hidden">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[#373B53] hover:bg-[#F2EFFB]"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              handleNavigate('dashboard');
            }}
            className="font-display text-base font-bold tracking-tight text-[#16192C] whitespace-nowrap shrink-0"
          >
            StudySprint
          </a>
        </div>

        <button
          type="button"
          onClick={() => handleNavigate('add')}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#4F46E5] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#4338CA] whitespace-nowrap shrink-0"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Log Session</span>
        </button>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-[#16192C]/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 flex w-72 max-w-[82vw] flex-col bg-white shadow-xl">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation menu"
              className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-lg text-[#5B607B] hover:bg-[#F2EFFB]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
            {renderSidebarContent()}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="lg:pl-64">
        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {/* Page Header */}
          <div className="mb-6 flex flex-col gap-4 border-b border-[#E5E2F2] pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-[#16192C] sm:text-3xl">
                {currentNavMeta.title}
              </h1>
              <p className="mt-1 text-sm text-[#5B607B]">
                {currentNavMeta.subtitle}
              </p>
            </div>

            {activeView !== 'add' && (
              <button
                type="button"
                onClick={() => handleNavigate('add')}
                className="hidden min-h-[42px] items-center gap-2 rounded-xl bg-[#4F46E5] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#4338CA] sm:inline-flex whitespace-nowrap shrink-0"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add Study Entry</span>
              </button>
            )}
          </div>

          {/* Active View */}
          {activeView === 'dashboard' && (
            <DashboardView
              sessions={sessions}
              stats={stats}
              weeklyTargetHours={goalSettings.weeklyTargetHours}
              alerts={alerts}
              onNavigate={handleNavigate}
              onUpdateWeeklyGoal={handleUpdateWeeklyGoal}
            />
          )}

          {activeView === 'add' && (
            <div className="mx-auto max-w-3xl rounded-2xl border border-[#E5E2F2] bg-white p-6 shadow-xs sm:p-8">
              <StudyEntryForm
                mode="create"
                existingSubjects={stats.uniqueSubjects}
                prefillSubject={prefillSubject}
                onSave={handleAddSession}
                onNavigateAfterSave={(target) => handleNavigate(target)}
              />
            </div>
          )}

          {activeView === 'history' && (
            <HistoryView
              sessions={sessions}
              uniqueSubjects={stats.uniqueSubjects}
              onUpdateSession={handleUpdateSession}
              onDeleteSession={handleDeleteSession}
              onClearAllSessions={handleClearAllSessions}
              onLoadSampleData={handleLoadSampleData}
              onGoToAdd={() => handleNavigate('add')}
            />
          )}

          {activeView === 'goals' && (
            <GoalsView
              weeklyTargetHours={goalSettings.weeklyTargetHours}
              stats={stats}
              onUpdateWeeklyGoal={handleUpdateWeeklyGoal}
              onGoToAddForSubject={(subj) => handleNavigate('add', subj)}
            />
          )}

          {activeView === 'timer' && (
            <FocusTimerView
              mode={pomodoro.mode}
              secondsLeft={pomodoro.secondsLeft}
              isRunning={pomodoro.isRunning}
              completedMode={pomodoro.completedMode}
              completedFocusCount={pomodoro.completedFocusCount}
              existingSubjects={stats.uniqueSubjects}
              prefillSubject={prefillSubject}
              onStart={pomodoro.start}
              onPause={pomodoro.pause}
              onReset={pomodoro.reset}
              onSwitchMode={pomodoro.switchMode}
              onDismissCompleted={pomodoro.dismissCompleted}
              onLogFocusSession={handleAddSession}
            />
          )}
        </main>
      </div>
    </div>
  );
}
