export interface StudySession {
  id: string;
  subject: string;
  topic: string;
  date: string; // YYYY-MM-DD (local date)
  startTime?: string; // HH:MM (24-hour)
  endTime?: string; // HH:MM (24-hour)
  durationMinutes: number;
  revisionDate?: string; // Optional YYYY-MM-DD target revision date
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StudySessionInput {
  subject: string;
  topic: string;
  date: string;
  startTime?: string;
  endTime?: string;
  durationMinutes: number;
  revisionDate?: string;
  notes?: string;
}

export interface WeeklyGoalSettings {
  weeklyTargetHours: number;
  updatedAt: string;
}

export type AlertSeverity = 'warning' | 'attention' | 'positive' | 'neutral';

export interface SmartAlert {
  id: string;
  kind: 'subject' | 'date' | 'goal';
  severity: AlertSeverity;
  title: string;
  message: string;
  actionLabel?: string;
  actionTarget?: 'add' | 'history' | 'goals' | 'timer';
  prefillSubject?: string;
}

export type NavView = 'dashboard' | 'add' | 'history' | 'goals' | 'timer';
