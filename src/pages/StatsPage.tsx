import React, { useState } from 'react';
import { RadarChart } from '../components/RadarChart';
import { useI18n } from '../lib/i18n';
import { HunterProfile, ActivityLog } from '../types';
import { BarChart3, TrendingUp, History, Shield, Flame, Dumbbell, Swords, Zap, Brain, Target } from 'lucide-react';

interface StatsPageProps {
  profile: HunterProfile;
  activityLogs: ActivityLog[];
}

export const StatsPage: React.FC<StatsPageProps> = ({ profile, activityLogs }) => {
  const { t, formatDate } = useI18n();
  const [activeTab, setActiveTab] = useState<'overview' | 'growth' | 'record'>('overview');

  const statList = [
    { key: 'str', label: t('stat_str'), val: profile.stats.str, boost: profile.todayStatGains.str || 0, color: 'text-rose-400', icon: Flame },
    { key: 'agi', label: t('stat_agi'), val: profile.stats.agi, boost: profile.todayStatGains.agi || 0, color: 'text-amber-400', icon: Zap },
    { key: 'vit', label: t('stat_vit'), val: profile.stats.vit, boost: profile.todayStatGains.vit || 0, color: 'text-emerald-400', icon: Shield },
    { key: 'int', label: t('stat_int'), val: profile.stats.int, boost: profile.todayStatGains.int || 0, color: 'text-sky-400', icon: Brain },
    { key: 'disc', label: t('stat_disc'), val: profile.stats.disc, boost: profile.todayStatGains.disc || 0, color: 'text-purple-400', icon: Target },
  ];

  return (
    <div className="space-y-5 pb-24 pt-2 px-4 max-w-md mx-auto">
      {/* Sub Tabs */}
      <div className="p-1 rounded-xl bg-slate-950 border border-purple-500/30 grid grid-cols-3 gap-1">
        {[
          { id: 'overview', label: t('tab_overview'), icon: BarChart3 },
          { id: 'growth', label: t('tab_growth'), icon: TrendingUp },
          { id: 'record', label: t('tab_record'), icon: History },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-2 px-3 rounded-lg text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all ${
                isActive
                  ? 'bg-purple-600 text-white shadow-[0_0_12px_rgba(168,85,247,0.5)]'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-5">
          {/* Radar Chart Container */}
          <div className="system-card rounded-xl p-4 border border-purple-500/40 text-center space-y-2">
            <h3 className="text-xs font-black tracking-wider uppercase text-purple-200">
              {t('radar_chart_title')}
            </h3>
            <RadarChart stats={profile.stats} />
          </div>

          {/* Detailed Stat List with Today's Boost */}
          <div className="space-y-3">
            <h3 className="text-xs font-black tracking-wider uppercase text-purple-300">
              {t('stat_changes_today')}
            </h3>

            <div className="space-y-2">
              {statList.map((s) => {
                const Icon = s.icon;
                return (
                  <div
                    key={s.key}
                    className="p-3.5 rounded-lg bg-slate-950/90 border border-purple-500/20 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2">
                      <Icon className={`w-4 h-4 ${s.color}`} />
                      <span className={`text-xs font-black ${s.color}`}>{s.label}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-black text-white">{s.val}</span>
                      {s.boost > 0 && (
                        <span className="text-xs font-extrabold text-emerald-400 bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-500/30">
                          +{s.boost}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'growth' && (
        <div className="space-y-4">
          <div className="system-card rounded-xl p-4 border border-purple-500/40 space-y-3">
            <h3 className="text-xs font-black tracking-wider uppercase text-purple-200">
              {t('weekly_exp_growth')}
            </h3>

            {/* Simple SVG Bar chart of recent activity logs */}
            {activityLogs.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                {t('no_growth_logs')}
              </div>
            ) : (
              <div className="space-y-2 pt-2">
                {activityLogs.slice(-7).map((log) => {
                  const maxExp = 1000;
                  const pct = Math.min(100, Math.round((log.expEarned / maxExp) * 100));
                  return (
                    <div key={log.date} className="space-y-1">
                      <div className="flex justify-between text-[10px] font-mono text-slate-400">
                        <span>{formatDate(log.date)}</span>
                        <span className="text-purple-300 font-bold">+{log.expEarned} EXP</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-900 overflow-hidden border border-purple-500/20">
                        <div
                          className="h-full bg-gradient-to-r from-purple-600 to-indigo-500 rounded-full"
                          style={{ width: `${Math.max(5, pct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'record' && (
        <div className="space-y-4">
          {/* Summary Metric Cards */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 rounded-xl bg-slate-950 border border-purple-500/30 flex items-center gap-3">
              <Flame className="w-8 h-8 text-amber-400" />
              <div>
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t('longest_streak')}</div>
                <div className="text-lg font-black text-amber-300">{profile.longestStreak} {t('days')}</div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-purple-500/30 flex items-center gap-3">
              <Dumbbell className="w-8 h-8 text-purple-400" />
              <div>
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t('total_workouts')}</div>
                <div className="text-lg font-black text-purple-300">{profile.totalWorkouts} {t('sessions')}</div>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-purple-500/30 flex items-center gap-3">
            <Swords className="w-8 h-8 text-emerald-400" />
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t('total_quests_completed')}</div>
              <div className="text-lg font-black text-emerald-300">{profile.questsCompletedTotal} {t('nav_quest')}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
