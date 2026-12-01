import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { Sparkles, ChevronUp, Shield } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { RankType } from '../types';
import { getRankBadgeBg } from '../lib/progression';

interface LevelUpModalProps {
  isOpen: boolean;
  oldLevel: number;
  newLevel: number;
  rank: RankType;
  onClose: () => void;
}

export const LevelUpModal: React.FC<LevelUpModalProps> = ({
  isOpen,
  oldLevel,
  newLevel,
  rank,
  onClose,
}) => {
  const { t } = useI18n();

  useEffect(() => {
    if (isOpen) {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#A855F7', '#C084FC', '#38BDF8', '#F59E0B'],
      });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.7, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 30 }}
          className="w-full max-w-sm rounded-xl bg-slate-950 text-slate-100 overflow-hidden border border-purple-500/60 shadow-[0_0_40px_rgba(168,85,247,0.5)] p-6 text-center space-y-5"
        >
          {/* Animated Glow Icon */}
          <div className="relative mx-auto w-20 h-20 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full bg-purple-600/30 blur-xl animate-pulse" />
            <div className="relative z-10 w-16 h-16 rounded-full bg-gradient-to-tr from-purple-800 to-indigo-600 border border-purple-400 flex items-center justify-center shadow-[0_0_20px_rgba(168,85,247,0.6)]">
              <ChevronUp className="w-10 h-10 text-white animate-bounce" />
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-xs font-black tracking-widest text-purple-400 uppercase">
              {t('system_notification')}
            </span>
            <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-300 via-purple-100 to-indigo-300 system-glow-text">
              {t('level_up')}
            </h2>
            <p className="text-xs text-slate-300 pt-1">{t('level_up_desc')}</p>
          </div>

          {/* Level Numbers Badge */}
          <div className="py-3 px-4 rounded-lg bg-slate-900/90 border border-purple-500/30 flex items-center justify-around">
            <div className="text-center">
              <div className="text-[10px] text-slate-400 uppercase tracking-wider">{t('level')}</div>
              <div className="text-xl font-extrabold text-slate-400">{oldLevel}</div>
            </div>
            <div className="text-purple-400 text-lg font-bold">➔</div>
            <div className="text-center">
              <div className="text-[10px] text-purple-300 uppercase tracking-wider">{t('level')}</div>
              <div className="text-2xl font-black text-purple-300 system-glow-text">{newLevel}</div>
            </div>
          </div>

          {/* Rank Badge */}
          <div className="flex items-center justify-center gap-2">
            <Shield className="w-4 h-4 text-purple-400" />
            <span className="text-xs text-slate-400">{t('rank')}:</span>
            <span className={`px-2.5 py-0.5 rounded text-xs font-black border ${getRankBadgeBg(rank)}`}>
              Rank {rank}
            </span>
          </div>

          <button
            onClick={onClose}
            className="w-full py-3 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs tracking-wider uppercase shadow-[0_0_20px_rgba(147,51,234,0.5)] transition-all"
          >
            {t('enter_system')}
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
