import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Zap, Activity, ArrowRight, CheckCircle2, User } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { HunterAssessment, GoalType, HunterProfile } from '../types';
import { getRankFromLevel, getRankBadgeBg } from '../lib/progression';

interface OnboardingPageProps {
  onCompleteOnboarding: (profileName: string, assessment: HunterAssessment) => void;
}

export const OnboardingPage: React.FC<OnboardingPageProps> = ({ onCompleteOnboarding }) => {
  const { t } = useI18n();

  const [step, setStep] = useState<'splash' | 'assessment' | 'result'>('splash');
  const [progress, setProgress] = useState<number>(0);

  // Form states
  const [hunterName, setHunterName] = useState<string>('Sung Jin-Woo');
  const [pushUpsMax, setPushUpsMax] = useState<HunterAssessment['pushUpsMax']>('6-10');
  const [pullUpsMax, setPullUpsMax] = useState<HunterAssessment['pullUpsMax']>('1');
  const [squatsMax, setSquatsMax] = useState<HunterAssessment['squatsMax']>('11-20');
  const [dailyStepsAvg, setDailyStepsAvg] = useState<HunterAssessment['dailyStepsAvg']>('5000-8000');
  const [sleepTime, setSleepTime] = useState<string>('22:00');
  const [primaryGoal, setPrimaryGoal] = useState<GoalType>('muscle_gain');

  // Splash progress animation
  useEffect(() => {
    if (step === 'splash') {
      const timer = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            clearInterval(timer);
            setTimeout(() => setStep('assessment'), 500);
            return 100;
          }
          return prev + 10;
        });
      }, 150);
      return () => clearInterval(timer);
    }
  }, [step]);

  const handleSubmitAssessment = (e: React.FormEvent) => {
    e.preventDefault();
    setStep('result');
  };

  const handleStartHunterJourney = () => {
    const assessment: HunterAssessment = {
      pushUpsMax,
      pullUpsMax,
      squatsMax,
      dailyStepsAvg,
      sleepTime,
      primaryGoal,
    };
    onCompleteOnboarding(hunterName || 'Hunter', assessment);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-slate-100 flex flex-col justify-center items-center p-4 max-w-md mx-auto">
      <AnimatePresence mode="wait">
        {step === 'splash' && (
          <motion.div
            key="splash"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full text-center space-y-8"
          >
            <div className="relative mx-auto w-28 h-28 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full bg-purple-600/30 blur-2xl animate-pulse" />
              <div className="relative z-10 w-24 h-24 rounded-2xl bg-slate-950 border-2 border-purple-500/60 flex items-center justify-center shadow-[0_0_30px_rgba(168,85,247,0.5)] p-2">
                <img src="/solo-leveling-logo.png" alt="Solo Leveling System" className="w-full h-full object-contain" />
              </div>
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-purple-300 via-indigo-200 to-purple-400 system-glow-text">
                SYSTEM
              </h1>
              <p className="text-xs font-semibold text-slate-400 tracking-wide px-4">
                {t('system_searching')}
              </p>
            </div>

            {/* Progress Bar */}
            <div className="space-y-2 max-w-xs mx-auto">
              <div className="h-2 w-full rounded-full bg-slate-900 border border-purple-500/30 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-purple-600 to-indigo-500 transition-all duration-300 shadow-[0_0_10px_rgba(168,85,247,0.8)]"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="text-[10px] font-mono text-purple-400 font-bold">{progress}%</div>
            </div>
          </motion.div>
        )}

        {step === 'assessment' && (
          <motion.div
            key="assessment"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full system-card rounded-xl p-6 border border-purple-500/30 space-y-6"
          >
            <div className="border-b border-purple-500/30 pb-3 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-black tracking-widest text-purple-400 uppercase">
                  {t('system_notification')}
                </span>
                <h2 className="text-lg font-black text-slate-100">Hunter Capability Assessment</h2>
              </div>
              <Zap className="w-5 h-5 text-purple-400" />
            </div>

            <form onSubmit={handleSubmitAssessment} className="space-y-4">
              {/* Hunter Name */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-purple-400" />
                  <span>{t('hunter_name')}</span>
                </label>
                <input
                  type="text"
                  value={hunterName}
                  onChange={(e) => setHunterName(e.target.value)}
                  className="w-full py-2.5 px-3 rounded bg-slate-950 border border-slate-800 focus:border-purple-500 text-xs text-white outline-none"
                  placeholder="Sung Jin-Woo"
                  required
                />
              </div>

              {/* Push ups max */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">{t('q_pushups')}</label>
                <select
                  value={pushUpsMax}
                  onChange={(e) => setPushUpsMax(e.target.value as any)}
                  className="w-full py-2.5 px-3 rounded bg-slate-950 border border-slate-800 focus:border-purple-500 text-xs text-slate-200 outline-none"
                >
                  <option value="0">0 (Belum bisa / 0 reps)</option>
                  <option value="1-5">1 – 5 reps</option>
                  <option value="6-10">6 – 10 reps</option>
                  <option value="11-20">11 – 20 reps</option>
                  <option value="21-30">21 – 30 reps</option>
                  <option value="30+">30+ reps</option>
                </select>
              </div>

              {/* Pull ups max */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">{t('q_pullups')}</label>
                <select
                  value={pullUpsMax}
                  onChange={(e) => setPullUpsMax(e.target.value as any)}
                  className="w-full py-2.5 px-3 rounded bg-slate-950 border border-slate-800 focus:border-purple-500 text-xs text-slate-200 outline-none"
                >
                  <option value="0">Belum bisa (0 reps)</option>
                  <option value="1">1 rep</option>
                  <option value="2-3">2 – 3 reps</option>
                  <option value="4-5">4 – 5 reps</option>
                  <option value="6+">6+ reps</option>
                </select>
              </div>

              {/* Squats max */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">{t('q_squats')}</label>
                <select
                  value={squatsMax}
                  onChange={(e) => setSquatsMax(e.target.value as any)}
                  className="w-full py-2.5 px-3 rounded bg-slate-950 border border-slate-800 focus:border-purple-500 text-xs text-slate-200 outline-none"
                >
                  <option value="0">0 – 5 reps</option>
                  <option value="1-10">6 – 10 reps</option>
                  <option value="11-20">11 – 20 reps</option>
                  <option value="21-35">21 – 35 reps</option>
                  <option value="35+">35+ reps</option>
                </select>
              </div>

              {/* Daily Steps */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">{t('q_steps')}</label>
                <select
                  value={dailyStepsAvg}
                  onChange={(e) => setDailyStepsAvg(e.target.value as any)}
                  className="w-full py-2.5 px-3 rounded bg-slate-950 border border-slate-800 focus:border-purple-500 text-xs text-slate-200 outline-none"
                >
                  <option value="<3000">&lt; 3.000 langkah</option>
                  <option value="3000-5000">3.000 – 5.000 langkah</option>
                  <option value="5000-8000">5.000 – 8.000 langkah</option>
                  <option value="8000+">&gt; 8.000 langkah</option>
                </select>
              </div>

              {/* Primary Goal */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">{t('q_goal')}</label>
                <select
                  value={primaryGoal}
                  onChange={(e) => setPrimaryGoal(e.target.value as any)}
                  className="w-full py-2.5 px-3 rounded bg-slate-950 border border-slate-800 focus:border-purple-500 text-xs text-slate-200 outline-none"
                >
                  <option value="fat_loss">{t('goal_fat_loss')}</option>
                  <option value="muscle_gain">{t('goal_muscle_gain')}</option>
                  <option value="healthy_lifestyle">{t('goal_healthy_lifestyle')}</option>
                  <option value="discipline">{t('goal_discipline')}</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold text-xs tracking-wider uppercase shadow-[0_0_20px_rgba(147,51,234,0.5)] transition-all flex items-center justify-center gap-2 pt-2"
              >
                <span>Process Assessment</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}

        {step === 'result' && (
          <motion.div
            key="result"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="w-full system-card rounded-xl p-6 border border-purple-500/50 shadow-[0_0_35px_rgba(168,85,247,0.4)] text-center space-y-6"
          >
            <div className="space-y-2">
              <span className="text-[10px] font-black tracking-widest text-purple-400 uppercase">
                {t('system_notification')}
              </span>
              <h2 className="text-2xl font-black text-purple-200 system-glow-text">
                {t('hunter_created')}
              </h2>
            </div>

            <div className="p-4 rounded-lg bg-slate-950 border border-purple-500/30 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-xs text-slate-400 font-bold">{t('hunter_name')}:</span>
                <span className="text-sm font-extrabold text-white">{hunterName}</span>
              </div>

              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-xs text-slate-400 font-bold">{t('rank')}:</span>
                <span className={`px-2.5 py-0.5 rounded text-xs font-black border ${getRankBadgeBg('E')}`}>
                  E-Rank
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-xs text-slate-400 font-bold">{t('potential')}:</span>
                <span className="text-xs font-bold text-purple-300">Class S Potential (Awakened)</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 font-bold">{t('difficulty')}:</span>
                <span className="text-xs font-bold text-amber-400">Adaptive (Scales with Level)</span>
              </div>
            </div>

            <button
              onClick={handleStartHunterJourney}
              className="w-full py-3.5 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-xs tracking-widest uppercase shadow-[0_0_20px_rgba(147,51,234,0.6)] transition-all flex items-center justify-center gap-2"
            >
              <span>{t('enter_system')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
