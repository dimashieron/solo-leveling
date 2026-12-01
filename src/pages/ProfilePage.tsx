import React from 'react';
import { Award, User, Flame, Dumbbell, Swords, Calendar, Scale, Ruler, ChevronRight, Activity } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { HunterProfile, Achievement } from '../types';
import { getRankBadgeBg } from '../lib/progression';

interface ProfilePageProps {
  profile: HunterProfile;
  achievements: Achievement[];
  onOpenAchievements: () => void;
  onOpenSettings: () => void;
  onUpdateProfile: (updatedProfile: HunterProfile) => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({
  profile,
  achievements,
  onOpenAchievements,
  onOpenSettings,
}) => {
  const { t, formatDate } = useI18n();

  const unlockedAchievementsCount = achievements.filter((a) => a.unlocked).length;

  const isCustomImage = profile.avatar && (profile.avatar.startsWith('data:image') || profile.avatar.startsWith('http'));

  // Calculate BMI cleanly
  const heightM = profile.height ? profile.height / 100 : 0;
  const bmiVal = heightM > 0 && profile.bodyWeight ? (profile.bodyWeight / (heightM * heightM)).toFixed(1) : '-';
  
  let bmiCategory = 'Normal';
  const numericBmi = parseFloat(bmiVal);
  if (!isNaN(numericBmi)) {
    if (numericBmi < 18.5) bmiCategory = 'Underweight';
    else if (numericBmi <= 24.9) bmiCategory = 'Ideal';
    else if (numericBmi <= 29.9) bmiCategory = 'Overweight';
    else bmiCategory = 'Obese';
  }

  return (
    <div className="space-y-5 pb-24 pt-2 px-4 max-w-md mx-auto">
      {/* Profile Header Card */}
      <div className="system-card rounded-xl p-5 border border-purple-500/40 text-center space-y-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-600/10 rounded-full blur-2xl pointer-events-none" />

        {/* Clean Avatar Circle (Display Only) */}
        <div className="relative mx-auto w-24 h-24 flex items-center justify-center select-none">
          <div className="absolute inset-0 rounded-full bg-purple-600/30 blur-md pointer-events-none" />
          
          <div className="relative z-10 w-22 h-22 rounded-full bg-slate-950 border-2 border-purple-400 overflow-hidden flex items-center justify-center shadow-[0_0_20px_rgba(168,85,247,0.4)]">
            {isCustomImage ? (
              <img
                src={profile.avatar}
                alt={profile.name}
                className="w-full h-full object-cover rounded-full"
              />
            ) : (
              <User className="w-11 h-11 text-purple-300" />
            )}
          </div>
        </div>

        <div className="space-y-1">
          <h2 className="text-xl font-black text-white">{profile.name}</h2>
          <div className="flex items-center justify-center gap-2 pt-0.5">
            <span className={`px-2.5 py-0.5 rounded text-xs font-black border ${getRankBadgeBg(profile.rank)}`}>
              Rank {profile.rank}
            </span>
            <span className="text-xs font-bold text-purple-300">Level {profile.level}</span>
          </div>
        </div>
      </div>

      {/* HUNTER SUMMARY Grid */}
      <div className="space-y-2">
        <h3 className="text-xs font-black tracking-wider uppercase text-purple-300">
          {t('hunter_summary')}
        </h3>

        <div className="grid grid-cols-2 gap-3">
          <div className="p-3.5 rounded-xl bg-slate-950 border border-purple-500/20 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-amber-950/80 border border-amber-500/30 flex items-center justify-center shrink-0">
              <Flame className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase">{t('current_streak')}</div>
              <div className="text-sm font-black text-amber-300">{profile.currentStreak} {t('days')}</div>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950 border border-purple-500/20 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-purple-950/80 border border-purple-500/30 flex items-center justify-center shrink-0">
              <Dumbbell className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase">{t('total_workouts')}</div>
              <div className="text-sm font-black text-purple-300">{profile.totalWorkouts} {t('sessions')}</div>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950 border border-purple-500/20 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-950/80 border border-emerald-500/30 flex items-center justify-center shrink-0">
              <Swords className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase">{t('total_quests_completed')}</div>
              <div className="text-sm font-black text-emerald-300">{profile.questsCompletedTotal}</div>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950 border border-purple-500/20 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-sky-950/80 border border-sky-500/30 flex items-center justify-center shrink-0">
              <Calendar className="w-5 h-5 text-sky-400" />
            </div>
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase">{t('member_since')}</div>
              <div className="text-xs font-black text-sky-300">{formatDate(profile.memberSince)}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Body Stats - Perfectly Aligned Symmetrical Grid */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-black tracking-wider uppercase text-purple-300">
            {t('body_composition')}
          </h3>
          <button
            onClick={onOpenSettings}
            className="text-[11px] font-bold text-purple-400 hover:text-purple-300"
          >
            {t('edit')} ➔
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {/* Weight */}
          <div className="p-3 rounded-xl bg-slate-950 border border-purple-500/20 text-center space-y-1">
            <div className="w-7 h-7 mx-auto rounded-lg bg-purple-950/80 border border-purple-500/30 flex items-center justify-center">
              <Scale className="w-4 h-4 text-purple-400" />
            </div>
            <div className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
              {t('body_weight')}
            </div>
            <div className="text-sm font-black text-white">{profile.bodyWeight} <span className="text-xs font-normal text-slate-400">kg</span></div>
          </div>

          {/* Height */}
          <div className="p-3 rounded-xl bg-slate-950 border border-purple-500/20 text-center space-y-1">
            <div className="w-7 h-7 mx-auto rounded-lg bg-purple-950/80 border border-purple-500/30 flex items-center justify-center">
              <Ruler className="w-4 h-4 text-purple-400" />
            </div>
            <div className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
              {t('height')}
            </div>
            <div className="text-sm font-black text-white">{profile.height} <span className="text-xs font-normal text-slate-400">cm</span></div>
          </div>

          {/* BMI */}
          <div className="p-3 rounded-xl bg-slate-950 border border-purple-500/20 text-center space-y-1">
            <div className="w-7 h-7 mx-auto rounded-lg bg-indigo-950/80 border border-indigo-500/30 flex items-center justify-center">
              <Activity className="w-4 h-4 text-indigo-400" />
            </div>
            <div className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
              BMI ({bmiCategory})
            </div>
            <div className="text-sm font-black text-indigo-300">{bmiVal}</div>
          </div>
        </div>
        <p className="text-[10px] text-slate-500 text-center italic pt-0.5">
          * {t('bmi_formula_note')}
        </p>
      </div>

      {/* Achievements Entry Card */}
      <button
        onClick={onOpenAchievements}
        className="w-full p-4 rounded-xl bg-slate-900/90 border border-purple-500/40 hover:border-purple-500/70 transition-all flex items-center justify-between text-left shadow-[0_0_15px_rgba(139,92,246,0.15)]"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-purple-950/80 border border-purple-500/50 flex items-center justify-center">
            <Award className="w-5 h-5 text-amber-400 animate-pulse" />
          </div>
          <div>
            <h4 className="text-xs font-black text-white tracking-wide">{t('achievements')}</h4>
            <span className="text-[10px] font-bold text-purple-300">
              {unlockedAchievementsCount} / {achievements.length} {t('unlocked')}
            </span>
          </div>
        </div>
        <ChevronRight className="w-5 h-5 text-slate-400" />
      </button>
    </div>
  );
};
