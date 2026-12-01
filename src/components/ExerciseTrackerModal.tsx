import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Dumbbell, Plus, Minus, Play, Pause, RotateCcw, Check, X, Clock } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { Quest } from '../types';

interface SetHistory {
  setNum: number;
  reps: number;
  completed: boolean;
}

interface ExerciseTrackerModalProps {
  isOpen: boolean;
  quest: Quest | null;
  onClose: () => void;
  onFinishWorkout: (completedSetsCount: number, totalReps: number) => void;
}

export const ExerciseTrackerModal: React.FC<ExerciseTrackerModalProps> = ({
  isOpen,
  quest,
  onClose,
  onFinishWorkout,
}) => {
  const { t } = useI18n();

  const [currentSet, setCurrentSet] = useState<number>(1);
  const [currentReps, setCurrentReps] = useState<number>(10);
  const [history, setHistory] = useState<SetHistory[]>([]);

  // Rest Timer state (default 45s rest between sets)
  const [restSeconds, setRestSeconds] = useState<number>(45);
  const [isResting, setIsResting] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  const totalSets = quest?.workoutSets || 4;
  const targetReps = quest?.workoutRepsPerSet || 10;
  const exerciseName = quest?.workoutExercise || 'Push Up';

  useEffect(() => {
    if (quest) {
      setCurrentReps(quest.workoutRepsPerSet || 10);
      setCurrentSet(1);
      setHistory([]);
      setIsResting(false);
      setRestSeconds(45);
    }
  }, [quest]);

  // Rest timer interval
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isResting && !isPaused && restSeconds > 0) {
      timer = setInterval(() => {
        setRestSeconds((prev) => prev - 1);
      }, 1000);
    } else if (restSeconds === 0 && isResting) {
      setIsResting(false);
      if (currentSet < totalSets) {
        setCurrentSet((prev) => prev + 1);
      }
    }
    return () => clearInterval(timer);
  }, [isResting, isPaused, restSeconds, currentSet, totalSets]);

  if (!isOpen || !quest) return null;

  const handleCompleteSet = () => {
    const newHistory = [...history, { setNum: currentSet, reps: currentReps, completed: true }];
    setHistory(newHistory);

    if (currentSet < totalSets) {
      setIsResting(true);
      setRestSeconds(45);
      setIsPaused(false);
    } else {
      // Completed all sets!
      const totalRepsDone = newHistory.reduce((acc, h) => acc + h.reps, 0);
      onFinishWorkout(newHistory.length, totalRepsDone);
    }
  };

  const formatRestTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="w-full max-w-sm rounded-xl bg-slate-950 text-slate-100 border border-purple-500/50 shadow-[0_0_35px_rgba(168,85,247,0.4)] overflow-hidden flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="px-5 py-4 system-panel-header flex items-center justify-between border-b border-purple-500/30">
            <div className="flex items-center gap-2.5">
              <Dumbbell className="w-5 h-5 text-purple-400" />
              <div>
                <h3 className="font-extrabold text-sm tracking-wide text-slate-100">{exerciseName}</h3>
                <span className="text-[10px] text-purple-300 font-medium">
                  {t('target_reps')}: {targetReps} REPS × {totalSets} SETS
                </span>
              </div>
            </div>
            <button onClick={onClose} className="p-1 rounded text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-5 space-y-5 overflow-y-auto">
            {/* Rest Timer or Active Workout view */}
            {isResting ? (
              <div className="p-6 rounded-xl bg-purple-950/40 border border-purple-500/50 text-center space-y-4 shadow-[inset_0_0_20px_rgba(139,92,246,0.15)]">
                <div className="flex items-center justify-center gap-2 text-purple-300 text-xs font-black uppercase tracking-widest">
                  <Clock className="w-4 h-4 animate-spin" />
                  <span>{t('rest_timer')}</span>
                </div>
                <div className="text-5xl font-black text-purple-200 system-glow-text font-mono">
                  {formatRestTime(restSeconds)}
                </div>
                <div className="flex items-center justify-center gap-3 pt-2">
                  <button
                    onClick={() => setIsPaused(!isPaused)}
                    className="p-3 rounded-full bg-purple-600 hover:bg-purple-500 text-white font-bold"
                  >
                    {isPaused ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
                  </button>
                  <button
                    onClick={() => {
                      setIsResting(false);
                      if (currentSet < totalSets) setCurrentSet((prev) => prev + 1);
                    }}
                    className="py-2 px-4 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold"
                  >
                    Skip Rest
                  </button>
                </div>
              </div>
            ) : (
              /* Reps Counter & Set Status */
              <div className="space-y-4">
                <div className="text-center">
                  <span className="text-xs font-extrabold text-purple-400 tracking-wider uppercase">
                    {t('set_progress')} {currentSet} / {totalSets}
                  </span>
                </div>

                <div className="p-5 rounded-xl bg-slate-900/90 border border-purple-500/30 flex items-center justify-between">
                  <button
                    onClick={() => setCurrentReps((r) => Math.max(1, r - 1))}
                    className="w-12 h-12 rounded-lg bg-slate-800 hover:bg-slate-700 text-purple-300 flex items-center justify-center border border-slate-700 active:scale-95 transition-transform"
                  >
                    <Minus className="w-6 h-6" />
                  </button>

                  <div className="text-center">
                    <div className="text-5xl font-black text-slate-100">{currentReps}</div>
                    <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-widest">
                      {t('workout_reps')}
                    </div>
                  </div>

                  <button
                    onClick={() => setCurrentReps((r) => r + 1)}
                    className="w-12 h-12 rounded-lg bg-purple-900/60 hover:bg-purple-800/80 text-purple-200 flex items-center justify-center border border-purple-500/50 active:scale-95 transition-transform shadow-[0_0_12px_rgba(168,85,247,0.3)]"
                  >
                    <Plus className="w-6 h-6" />
                  </button>
                </div>

                <button
                  onClick={handleCompleteSet}
                  className="w-full py-3.5 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-xs tracking-wider uppercase shadow-[0_0_20px_rgba(147,51,234,0.5)] transition-all flex items-center justify-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  <span>{currentSet === totalSets ? t('finish_workout') : t('complete_set')}</span>
                </button>
              </div>
            )}

            {/* Set History */}
            {history.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-slate-800">
                <div className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">
                  {t('workout_history')}
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {history.map((h, i) => (
                    <div
                      key={i}
                      className="p-2 rounded bg-purple-950/40 border border-purple-500/30 text-center"
                    >
                      <div className="text-[9px] text-purple-400 font-bold">Set {h.setNum}</div>
                      <div className="text-xs font-black text-slate-200">{h.reps} reps</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
