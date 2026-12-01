import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Brain, Play, Pause, RotateCcw, Check, X, Sparkles } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { Quest } from '../types';

interface StudyTimerModalProps {
  isOpen: boolean;
  quest: Quest | null;
  onClose: () => void;
  onFinishStudy: (completedMinutes: number) => void;
}

export const StudyTimerModal: React.FC<StudyTimerModalProps> = ({
  isOpen,
  quest,
  onClose,
  onFinishStudy,
}) => {
  const { t } = useI18n();

  const targetMinutes = quest?.target || 30;
  const [secondsLeft, setSecondsLeft] = useState<number>(targetMinutes * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);

  useEffect(() => {
    if (quest) {
      setSecondsLeft(quest.target * 60);
      setIsRunning(false);
    }
  }, [quest]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRunning && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft((prev) => prev - 1);
      }, 1000);
    } else if (secondsLeft === 0 && isRunning) {
      setIsRunning(false);
    }
    return () => clearInterval(interval);
  }, [isRunning, secondsLeft]);

  if (!isOpen || !quest) return null;

  const totalSeconds = targetMinutes * 60;
  const elapsedSeconds = totalSeconds - secondsLeft;
  const elapsedMinutes = Math.min(targetMinutes, Math.ceil(elapsedSeconds / 60));

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const progressPercent = Math.min(100, Math.round(((totalSeconds - secondsLeft) / totalSeconds) * 100));

  const handleFinish = () => {
    setIsRunning(false);
    onFinishStudy(elapsedMinutes > 0 ? elapsedMinutes : targetMinutes);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="w-full max-w-sm rounded-xl bg-slate-950 text-slate-100 border border-purple-500/50 shadow-[0_0_35px_rgba(168,85,247,0.4)] overflow-hidden"
        >
          {/* Header */}
          <div className="px-5 py-4 system-panel-header flex items-center justify-between border-b border-purple-500/30">
            <div className="flex items-center gap-2.5">
              <Brain className="w-5 h-5 text-purple-400" />
              <div>
                <h3 className="font-extrabold text-sm tracking-wide text-slate-100">{t('study_timer')}</h3>
                <span className="text-[10px] text-purple-300 font-medium">
                  TARGET: {targetMinutes} MINS (+INT)
                </span>
              </div>
            </div>
            <button onClick={onClose} className="p-1 rounded text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 text-center space-y-6">
            {/* Ambient Timer Ring */}
            <div className="relative mx-auto w-44 h-44 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border-4 border-slate-900" />
              <div
                className="absolute inset-0 rounded-full border-4 border-purple-500/80 shadow-[0_0_20px_rgba(168,85,247,0.5)] transition-all duration-300"
                style={{
                  clipPath: `circle(${progressPercent}% at 50% 50%)`,
                }}
              />
              <div className="relative z-10 space-y-1">
                <div className="text-4xl font-black font-mono text-purple-200 system-glow-text">
                  {formatTime(secondsLeft)}
                </div>
                <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                  {progressPercent}% {t('completed')}
                </div>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-center gap-4">
              <button
                onClick={() => setIsRunning(!isRunning)}
                className="w-14 h-14 rounded-full bg-purple-600 hover:bg-purple-500 text-white flex items-center justify-center shadow-[0_0_20px_rgba(147,51,234,0.5)] active:scale-95 transition-all"
              >
                {isRunning ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
              </button>
              <button
                onClick={() => {
                  setIsRunning(false);
                  setSecondsLeft(targetMinutes * 60);
                }}
                className="w-12 h-12 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center border border-slate-700 active:scale-95 transition-all"
                title="Reset Timer"
              >
                <RotateCcw className="w-5 h-5" />
              </button>
            </div>

            <button
              onClick={handleFinish}
              className="w-full py-3 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold text-xs tracking-wider uppercase shadow-[0_0_15px_rgba(147,51,234,0.4)] transition-all flex items-center justify-center gap-2"
            >
              <Check className="w-4 h-4" />
              <span>{t('finish_session')}</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
