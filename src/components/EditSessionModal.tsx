import { useEffect } from 'react';
import { X } from 'lucide-react';
import { StudySession, StudySessionInput } from '../types/study';
import { StudyEntryForm } from './StudyEntryForm';

interface EditSessionModalProps {
  session: StudySession | null;
  existingSubjects: string[];
  onSave: (id: string, updated: StudySessionInput) => void;
  onClose: () => void;
}

export function EditSessionModal({
  session,
  existingSubjects,
  onSave,
  onClose,
}: EditSessionModalProps) {
  useEffect(() => {
    if (!session) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [session, onClose]);

  if (!session) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#16192C]/40 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-session-title"
      onClick={onClose}
    >
      <div
        className="my-8 w-full max-w-2xl rounded-2xl border border-[#E5E2F2] bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between border-b border-[#EFEBF9] pb-4">
          <div>
            <h2
              id="edit-session-title"
              className="font-display text-lg font-semibold text-[#16192C]"
            >
              Edit Study Session
            </h2>
            <p className="text-xs text-[#5B607B]">
              Update subject, topic, timing, or notes — dashboard metrics update immediately.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close edit modal"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#5B607B] transition-colors hover:bg-[#F2EFFB] hover:text-[#16192C]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <StudyEntryForm
          mode="edit"
          initialSession={session}
          existingSubjects={existingSubjects}
          onSave={(input) => {
            onSave(session.id, input);
            onClose();
          }}
          onCancel={onClose}
        />
      </div>
    </div>
  );
}
