import React, { useState } from 'react';
import { Award, Lock, CheckCircle2, Shield, ArrowLeft } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { Achievement, AchievementCategory, AchievementTier } from '../types';

interface AchievementsPageProps {
  achievements: Achievement[];
  onBack: () => void;
}

export const AchievementsPage: React.FC<AchievementsPageProps> = ({ achievements, onBack }) => {
  const { t } = useI18n();

  const [selectedCategory, setSelectedCategory] = useState<AchievementCategory | 'all'>('all');

  const categories: { id: AchievementCategory | 'all'; labelKey: string }[] = [
    { id: 'all', labelKey: 'Semua' },
    { id: 'consistency', labelKey: 'cat_consistency' },
    { id: 'level', labelKey: 'cat_level' },
    { id: 'combat', labelKey: 'cat_combat' },
    { id: 'recovery', labelKey: 'cat_recovery' },
    { id: 'mind', labelKey: 'cat_mind' },
    { id: 'secret', labelKey: 'cat_secret' },
  ];

  const filteredAchievements = achievements.filter((ach) => {
    if (selectedCategory === 'all') return true;
    return ach.category === selectedCategory;
  });

  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const totalCount = achievements.length;

  const getTierColor = (tier: AchievementTier) => {
    switch (tier) {
      case 'platinum':
        return 'border-cyan-400 bg-cyan-950/40 text-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.4)]';
      case 'gold':
        return 'border-amber-400 bg-amber-950/40 text-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.4)]';
      case 'silver':
        return 'border-slate-300 bg-slate-800/60 text-slate-200';
      case 'bronze':
        return 'border-amber-700 bg-amber-950/20 text-amber-500';
    }
  };

  return (
    <div className="space-y-5 pb-24 pt-2 px-4 max-w-md mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white flex items-center gap-1.5 text-xs font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali</span>
        </button>

        <div className="text-right">
          <div className="text-[10px] font-extrabold text-purple-400 uppercase tracking-widest">
            {t('achievements')}
          </div>
          <div className="text-sm font-black text-white">
            {unlockedCount} / {totalCount} {t('completed')}
          </div>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`py-1.5 px-3 rounded-full text-[11px] font-bold whitespace-nowrap transition-all ${
              selectedCategory === cat.id
                ? 'bg-purple-600 text-white shadow-[0_0_10px_rgba(168,85,247,0.5)]'
                : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-slate-200'
            }`}
          >
            {cat.labelKey === 'Semua' ? 'Semua' : t(cat.labelKey)}
          </button>
        ))}
      </div>

      {/* Grid of Achievement Badges */}
      <div className="grid grid-cols-1 gap-3">
        {filteredAchievements.map((ach) => {
          const isUnlocked = ach.unlocked;
          const progressPct = Math.min(100, Math.round((ach.progress / ach.target) * 100));

          return (
            <div
              key={ach.id}
              className={`p-3.5 rounded-xl border transition-all ${
                isUnlocked
                  ? 'bg-slate-950/90 border-purple-500/50 shadow-[0_0_15px_rgba(139,92,246,0.15)]'
                  : 'bg-slate-950/40 border-slate-800/80 opacity-60'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div
                    className={`w-10 h-10 rounded-lg border flex items-center justify-center ${getTierColor(
                      ach.tier
                    )}`}
                  >
                    {isUnlocked ? (
                      <Award className="w-5 h-5 animate-pulse" />
                    ) : (
                      <Lock className="w-5 h-5 text-slate-500" />
                    )}
                  </div>

                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <h4
                        className={`text-xs font-black tracking-wide ${
                          isUnlocked ? 'text-purple-200' : 'text-slate-400'
                        }`}
                      >
                        {ach.titleKey}
                      </h4>
                      <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded border border-slate-800 text-slate-400">
                        {ach.tier}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-tight">{ach.descKey}</p>
                  </div>
                </div>

                <div className="text-right whitespace-nowrap">
                  <span className="text-[11px] font-extrabold text-amber-400">
                    +{ach.expReward} EXP
                  </span>
                </div>
              </div>

              {/* Progress bar for locked ones */}
              {!isUnlocked && (
                <div className="mt-2.5 pt-2 border-t border-slate-900 space-y-1">
                  <div className="flex items-center justify-between text-[9px] font-mono text-slate-500">
                    <span>Progress</span>
                    <span>
                      {ach.progress} / {ach.target}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-900 overflow-hidden">
                    <div
                      className="h-full bg-purple-600 rounded-full"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
