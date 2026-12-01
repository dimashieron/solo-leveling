import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { CheckCircle2, Zap, Coins, Sparkles } from 'lucide-react';
import { useI18n } from '../lib/i18n';

interface QuestCompleteModalProps {
  isOpen: boolean;
  expEarned: number;
  goldEarned: number;
  statGained?: { name: string; amount: number };
  onClose: () => void;
}

export const QuestCompleteModal: React.FC<QuestCompleteModalProps> = ({
  isOpen,
  expEarned,
  goldEarned,
  statGained,
  onClose,
}) => {
  const { t } = useI18n();

  useEffect(() => {
    if (isOpen) {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#A855F7', '#38BDF8', '#F59E0B'],
      });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.8, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.85, y: 20 }}
          className="w-full max-w-sm rounded-xl bg-slate-950 text-slate-100 border border-purple-500/50 shadow-[0_0_35px_rgba(168,85,247,0.4)] p-6 text-center space-y-5"
        >
          <div className="mx-auto w-16 h-16 rounded-full bg-purple-900/40 border border-purple-500 flex items-center justify-center shadow-[0_0_20px_rgba(168,85,247,0.5)]">
            <CheckCircle2 className="w-10 h-10 text-purple-300" />
          </div>

          <div className="space-y-1">
            <span className="text-[10px] font-black tracking-widest text-purple-400 uppercase">
              {t('system_notification')}
            </span>
            <h2 className="text-2xl font-black text-purple-200 system-glow-text">
              {t('mission_accomplished')}
            </h2>
          </div>

          <div className="p-4 rounded-lg bg-slate-900/90 border border-purple-500/20 space-y-3">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              {t('rewards_received')}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-2.5 rounded bg-slate-950 border border-purple-500/30 flex items-center justify-center gap-2">
                <Zap className="w-4 h-4 text-purple-400" />
                <span className="text-sm font-extrabold text-purple-300">+{expEarned} EXP</span>
              </div>
              <div className="p-2.5 rounded bg-slate-950 border border-amber-500/30 flex items-center justify-center gap-2">
                <Coins className="w-4 h-4 text-amber-400" />
                <span className="text-sm font-extrabold text-amber-300">+{goldEarned} Gold</span>
              </div>
            </div>

            {statGained && (
              <div className="pt-1 flex items-center justify-center gap-2 text-xs font-bold text-emerald-400">
                <Sparkles className="w-3.5 h-3.5" />
                <span>
                  +{statGained.amount} {statGained.name}
                </span>
              </div>
            )}
          </div>

          <button
            onClick={onClose}
            className="w-full py-3 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs tracking-wider uppercase shadow-[0_0_15px_rgba(147,51,234,0.4)] transition-all"
          >
            {t('claim_reward')}
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
