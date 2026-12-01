import React from 'react';
import { motion } from 'motion/react';
import { Zap, Swords, Shield, Activity, Dumbbell, Droplets, Footprints, Brain, Moon, CheckCircle2, Circle, Flame, Target } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { HunterProfile, Quest } from '../types';
import { getExpForNextLevel, getRankBadgeBg } from '../lib/progression';

interface HomePageProps {
  profile: HunterProfile;
  quests: Quest[];
  onToggleQuest: (questId: string) => void;
  onOpenQuestTracker: (quest: Quest) => void;
  onNavigateToTab: (tab: 'quest' | 'stats' | 'profile') => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  profile,
  quests,
  onToggleQuest,
  onOpenQuestTracker,
  onNavigateToTab,
}) => {
  const { t, formatNumber } = useI18n();

  // Determine greeting
  const hour = new Date().getHours();
  const greetingKey = hour < 12 ? 'greeting_morning' : hour < 18 ? 'greeting_afternoon' : 'greeting_evening';

  const expNeeded = getExpForNextLevel(profile.level);
  const expPercent = Math.min(100, Math.round((profile.exp / expNeeded) * 100));

  const completedQuestsCount = quests.filter((q) => q.completed).length;
  const totalQuestsCount = quests.length;

  // Calculate 4 progress category metrics
  const workoutQuest = quests.find((q) => q.type === 'workout');
  const waterQuest = quests.find((q) => q.type === 'water');
  const stepsQuest = quests.find((q) => q.type === 'steps');

  const questProgressPercent = totalQuestsCount > 0 ? Math.min(100, Math.round((completedQuestsCount / totalQuestsCount) * 100)) : 0;
  const workoutProgressPercent = workoutQuest && workoutQuest.target > 0 ? Math.min(100, Math.round((workoutQuest.current / workoutQuest.target) * 100)) : 0;
  const habitProgressPercent = waterQuest && waterQuest.target > 0 ? Math.min(100, Math.round((waterQuest.current / waterQuest.target) * 100)) : 0;
  const recoveryProgressPercent = stepsQuest && stepsQuest.target > 0 ? Math.min(100, Math.round((stepsQuest.current / stepsQuest.target) * 100)) : 0;

  return (
    <div className="space-y-5 pb-20 pt-2 px-4 max-w-md mx-auto">
      {/* Greeting Banner */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs font-semibold text-slate-400">{t(greetingKey)},</span>
          <h2 className="text-xl font-extrabold text-white tracking-wide">{profile.name}</h2>
        </div>
        <div className={`px-2.5 py-1 rounded-lg border text-xs font-black uppercase ${getRankBadgeBg(profile.rank)}`}>
          Rank {profile.rank}
        </div>
      </div>

      {/* Level Card */}
      <div className="system-card rounded-xl p-5 border border-purple-500/40 relative overflow-hidden shadow-[0_0_25px_rgba(139,92,246,0.2)]">
        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-600/10 rounded-full blur-2xl pointer-events-none" />

        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-purple-900/60 border border-purple-400/50 flex items-center justify-center">
              <Zap className="w-5 h-5 text-purple-300" />
            </div>
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t('level')}</div>
              <div className="text-2xl font-black text-purple-200 system-glow-text">
                LEVEL {profile.level}
              </div>
            </div>
          </div>

          <div className="text-right">
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{t('exp')}</div>
            <div className="text-xs font-black text-slate-200">
              {formatNumber(profile.exp)} / {formatNumber(expNeeded)}
            </div>
          </div>
        </div>

        {/* EXP Bar */}
        <div className="space-y-1">
          <div className="h-2.5 w-full rounded-full bg-slate-900 border border-purple-500/30 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${expPercent}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="h-full bg-gradient-to-r from-purple-600 via-indigo-500 to-purple-400 shadow-[0_0_12px_rgba(168,85,247,0.8)]"
            />
          </div>
          <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
            <span>Progress: {expPercent}%</span>
            <span>+{expNeeded - profile.exp} EXP to next level</span>
          </div>
        </div>
      </div>

      {/* 5 Stats Grid - Designed like the user's reference screenshot */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-black tracking-wider uppercase text-slate-300">HUNTER STATS</h3>
          <button
            onClick={() => onNavigateToTab('stats')}
            className="text-[11px] font-bold text-purple-400 hover:text-purple-300 flex items-center gap-1"
          >
            <span>Details</span>
            <span>➔</span>
          </button>
        </div>

        <div className="grid grid-cols-5 gap-1 sm:gap-1.5">
          {[
            { key: 'str', label: 'STR', val: profile.stats.str, icon: Flame, color: 'text-orange-400', badgeBg: 'bg-orange-950/60 border-orange-500/40' },
            { key: 'agi', label: 'AGI', val: profile.stats.agi, icon: Zap, color: 'text-teal-400', badgeBg: 'bg-teal-950/60 border-teal-500/40' },
            { key: 'vit', label: 'VIT', val: profile.stats.vit, icon: Shield, color: 'text-amber-400', badgeBg: 'bg-amber-950/60 border-amber-500/40' },
            { key: 'int', label: 'INT', val: profile.stats.int, icon: Brain, color: 'text-sky-400', badgeBg: 'bg-sky-950/60 border-sky-500/40' },
            { key: 'disc', label: 'DIS', val: profile.stats.disc, icon: Target, color: 'text-purple-400', badgeBg: 'bg-purple-950/60 border-purple-500/40' },
          ].map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.key}
                className="px-1 py-2 sm:p-2.5 rounded-xl bg-[#12131C] border border-slate-800/80 flex flex-col justify-between items-center sm:items-start text-center sm:text-left shadow-sm hover:border-slate-700 transition-all min-w-0"
              >
                {/* Icon Pill & Label */}
                <div className="flex items-center justify-center sm:justify-start gap-1 min-w-0 w-full">
                  <div className={`w-3.5 h-3.5 sm:w-4.5 sm:h-4.5 rounded-full ${s.badgeBg} border flex items-center justify-center shrink-0`}>
                    <Icon className={`w-2 h-2 sm:w-2.5 sm:h-2.5 ${s.color}`} />
                  </div>
                  <span className="text-[10px] sm:text-[11px] font-black text-slate-200 tracking-tight truncate">{s.label}</span>
                </div>
                {/* Stat Value */}
                <div className="text-sm sm:text-base font-black text-white text-center sm:text-left w-full mt-1">{s.val}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Today's Progress Rings - Minimalist Circular Gauges from User Screenshot */}
      <div className="space-y-3 pt-1">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black text-white tracking-wide">
            {t('todays_progress')}
          </h3>
          <button
            onClick={() => onNavigateToTab('quest')}
            className="text-xs font-bold text-slate-400 hover:text-slate-200 flex items-center gap-1 transition-colors"
          >
            <span>{t('view_all')}</span>
            <span className="text-slate-500">&gt;</span>
          </button>
        </div>

        <div className="grid grid-cols-4 gap-2 pt-1">
          {[
            { label: 'Quest', pct: questProgressPercent },
            { label: 'Workout', pct: workoutProgressPercent },
            { label: 'Habit', pct: habitProgressPercent },
            { label: 'Recovery', pct: recoveryProgressPercent },
          ].map((item, i) => {
            const radius = 18;
            const circumference = 2 * Math.PI * radius;
            const strokeDashoffset = circumference - (item.pct / 100) * circumference;

            return (
              <div
                key={i}
                className="flex flex-col items-center justify-center space-y-1.5 group cursor-pointer"
                onClick={() => onNavigateToTab('quest')}
              >
                {/* Circular Progress Ring */}
                <div className="relative w-14 h-14 flex items-center justify-center">
                  <svg className="w-14 h-14 -rotate-90" viewBox="0 0 44 44">
                    {/* Background Ring Track */}
                    <circle
                      cx="22"
                      cy="22"
                      r={radius}
                      className="stroke-slate-800/90"
                      strokeWidth="4"
                      fill="transparent"
                    />
                    {/* Active Purple Arc */}
                    <circle
                      cx="22"
                      cy="22"
                      r={radius}
                      className="stroke-purple-500 transition-all duration-700 ease-out"
                      strokeWidth="4"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                      strokeLinecap="round"
                      fill="transparent"
                    />
                  </svg>
                  {/* Center Percentage */}
                  <span className="absolute text-xs font-black text-white tracking-tight">{item.pct}%</span>
                </div>

                {/* Text Label Below Ring */}
                <span className="text-xs font-semibold text-slate-300 group-hover:text-purple-300 transition-colors">
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Today's Quests Preview */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Swords className="w-4 h-4 text-purple-400" />
            <h3 className="text-xs font-black tracking-wider uppercase text-purple-200">
              {t('todays_quests')}
            </h3>
          </div>
          <div className="text-xs font-black text-purple-400">
            {completedQuestsCount} / {totalQuestsCount} {t('completed')}
          </div>
        </div>

        <div className="space-y-2">
          {quests.map((quest) => {
            const isWorkout = quest.type === 'workout';
            const isStudy = quest.type === 'study';

            return (
              <div
                key={quest.id}
                onClick={() => {
                  if (!quest.completed) {
                    onToggleQuest(quest.id);
                  }
                }}
                className={`p-3.5 rounded-lg border transition-all select-none ${
                  quest.completed
                    ? 'bg-slate-950/60 border-slate-800 opacity-75 cursor-default'
                    : 'bg-slate-900/90 border-purple-500/30 hover:border-purple-500/60 hover:bg-slate-900 cursor-pointer'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="text-purple-400 hover:text-purple-300 transition-colors shrink-0">
                      {quest.completed ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                      ) : (
                        <Circle className="w-5 h-5 text-slate-600" />
                      )}
                    </div>

                    <div>
                      <div
                        className={`text-xs font-bold ${
                          quest.completed ? 'line-through text-slate-400' : 'text-slate-200'
                        }`}
                      >
                        {t(quest.titleKey)}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {quest.current} / {quest.target} {quest.unit}
                      </div>
                    </div>
                  </div>

                  {(isWorkout || isStudy) && !quest.completed && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenQuestTracker(quest);
                      }}
                      className="py-1 px-2.5 rounded bg-purple-900/60 hover:bg-purple-800 border border-purple-500/40 text-[10px] font-extrabold text-purple-300 uppercase tracking-wider shrink-0"
                    >
                      Action
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
