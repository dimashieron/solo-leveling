import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, Award, Zap, ShieldAlert, CheckCircle2, X } from 'lucide-react';
import { useI18n } from '../lib/i18n';

interface SystemNotificationModalProps {
  isOpen: boolean;
  type: 'penalty' | 'achievement' | 'general' | 'info';
  title?: string;
  message?: string;
  details?: React.ReactNode;
  onClose: () => void;
}

export const SystemNotificationModal: React.FC<SystemNotificationModalProps> = ({
  isOpen,
  type,
  title,
  message,
  details,
  onClose,
}) => {
  const { t } = useI18n();

  if (!isOpen) return null;

  const isPenalty = type === 'penalty';
  const borderColor = isPenalty ? 'border-red-500 shadow-[0_0_30px_rgba(239,68,68,0.5)]' : 'border-purple-500 shadow-[0_0_30px_rgba(139,92,246,0.5)]';
  const headerBg = isPenalty
    ? 'bg-gradient-to-r from-red-950/80 via-red-900/40 to-slate-950 border-b border-red-500/40'
    : 'bg-gradient-to-r from-purple-950/80 via-indigo-900/40 to-slate-950 border-b border-purple-500/40';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.85, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className={`w-full max-w-sm rounded-lg bg-slate-950/95 text-slate-100 overflow-hidden border ${borderColor}`}
        >
          {/* Header Bar */}
          <div className={`px-4 py-3 flex items-center justify-between ${headerBg}`}>
            <div className="flex items-center gap-2">
              {isPenalty ? (
                <ShieldAlert className="w-5 h-5 text-red-400 animate-pulse" />
              ) : type === 'achievement' ? (
                <Award className="w-5 h-5 text-amber-400 animate-bounce" />
              ) : (
                <Zap className="w-5 h-5 text-purple-400 animate-pulse" />
              )}
              <span className="font-extrabold text-xs tracking-widest uppercase text-slate-200">
                {t('system_notification')}
              </span>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Content Body */}
          <div className="p-5 space-y-4">
            <h3 className={`text-lg font-black tracking-wide ${isPenalty ? 'text-red-400 system-glow-text' : 'text-purple-300 system-glow-text'}`}>
              {title || (isPenalty ? t('penalty_title') : t('system_notification'))}
            </h3>

            {message && <p className="text-xs leading-relaxed text-slate-300">{message}</p>}

            {details && <div className="p-3 rounded-md bg-slate-900/90 border border-slate-800 text-xs">{details}</div>}

            <button
              onClick={onClose}
              className={`w-full py-2.5 px-4 rounded font-bold text-xs tracking-wider uppercase transition-all duration-200 ${
                isPenalty
                  ? 'bg-red-600 hover:bg-red-500 text-white shadow-[0_0_15px_rgba(239,68,68,0.4)]'
                  : 'bg-purple-600 hover:bg-purple-500 text-white shadow-[0_0_15px_rgba(147,51,234,0.4)]'
              }`}
            >
              {t('dismiss')}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
