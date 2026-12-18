import { useCallback, useEffect, useRef, useState } from 'react';

export type PomodoroMode = 'focus' | 'break';

export const FOCUS_SECONDS = 25 * 60;
export const BREAK_SECONDS = 5 * 60;

function playGentleChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
    osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.18); // G5
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.62);
  } catch {
    // Ignore audio errors if browser blocks autoplay
  }
}

export function usePomodoroTimer() {
  const [mode, setMode] = useState<PomodoroMode>('focus');
  const [secondsLeft, setSecondsLeft] = useState<number>(FOCUS_SECONDS);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [completedMode, setCompletedMode] = useState<PomodoroMode | null>(null);
  const [completedFocusCount, setCompletedFocusCount] = useState<number>(0);

  const modeRef = useRef<PomodoroMode>(mode);
  modeRef.current = mode;

  useEffect(() => {
    if (!isRunning) return;

    const intervalId = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          const finished = modeRef.current;
          setCompletedMode(finished);
          if (finished === 'focus') {
            setCompletedFocusCount((c) => c + 1);
          }
          playGentleChime();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [isRunning]);

  const start = useCallback(() => {
    setCompletedMode(null);
    setSecondsLeft((prev) => {
      if (prev === 0) {
        return modeRef.current === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS;
      }
      return prev;
    });
    setIsRunning(true);
  }, []);

  const pause = useCallback(() => {
    setIsRunning(false);
  }, []);

  const reset = useCallback(() => {
    setIsRunning(false);
    setCompletedMode(null);
    setSecondsLeft(modeRef.current === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS);
  }, []);

  const switchMode = useCallback((nextMode: PomodoroMode) => {
    setIsRunning(false);
    setCompletedMode(null);
    setMode(nextMode);
    setSecondsLeft(nextMode === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS);
  }, []);

  const dismissCompleted = useCallback(() => {
    setCompletedMode(null);
  }, []);

  return {
    mode,
    secondsLeft,
    isRunning,
    completedMode,
    completedFocusCount,
    start,
    pause,
    reset,
    switchMode,
    dismissCompleted,
  };
}
