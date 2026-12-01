import React, { useState } from 'react';
import { Swords, Droplets, Footprints, Dumbbell, Brain, Moon, Plus, CheckCircle2, Circle, Coins, Zap } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { Quest } from '../types';

interface QuestPageProps {
  quests: Quest[];
  onToggleQuest: (questId: string) => void;
  onUpdateQuestProgress: (questId: string, addedAmount: number) => void;
  onOpenWorkoutTracker: (quest: Quest) => void;
  onOpenStudyTimer: (quest: Quest) => void;
}

export const QuestPage: React.FC<QuestPageProps> = ({
  quests,
  onToggleQuest,
  onUpdateQuestProgress,
  onOpenWorkoutTracker,
  onOpenStudyTimer,
}) => {
  const { t, formatNumber } = useI18n();

  const [stepInputValue, setStepInputValue] = useState<string>('');

  const completedCount = quests.filter((q) => q.completed).length;
  const totalCount = quests.length;

  const totalExpReward = quests.reduce((acc, q) => acc + q.expReward, 0);
  const totalGoldReward = quests.reduce((acc, q) => acc + q.goldReward, 0);

  // Group quests by category
  const combatQuests = quests.filter((q) => q.category === 'COMBAT');
  const recoveryQuests = quests.filter((q) => q.category === 'RECOVERY');
  const mindQuests = quests.filter((q) => q.category === 'MIND');

  const handleStepSubmit = (questId: string, e: React.FormEvent) => {
    e.preventDefault();
    const val = parseInt(stepInputValue, 10);
    if (!isNaN(val) && val > 0) {
      onUpdateQuestProgress(questId, val);
      setStepInputValue('');
    }
  };

  const renderQuestCard = (quest: Quest) => {
    const isWorkout = quest.type === 'workout';
    const isWater = quest.type === 'water';
    const isSteps = quest.type === 'steps';
    const isStudy = quest.type === 'study';
    const isSleep = quest.type === 'sleep';

    return (
      <div
        key={quest.id}
        onClick={() => {
          if (!quest.completed) {
            onToggleQuest(quest.id);
          }
        }}
        className={`p-4 rounded-xl border transition-all select-none ${
          quest.completed
            ? 'bg-slate-950/70 border-slate-800 opacity-80 cursor-default'
            : 'bg-slate-900/90 border-purple-500/30 hover:border-purple-500/60 shadow-[0_4px_15px_rgba(0,0,0,0.4)] cursor-pointer'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 text-purple-400 shrink-0">
              {quest.completed ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              ) : (
                <Circle className="w-5 h-5 text-slate-600" />
              )}
            </div>

            <div className="space-y-1">
              <div
                className={`text-sm font-black ${
                  quest.completed ? 'line-through text-slate-400' : 'text-slate-100'
                }`}
              >
                {t(quest.titleKey)}
              </div>
              <p className="text-xs text-slate-400 leading-snug">{t(quest.descKey)}</p>

              {/* Progress Count */}
              <div className="pt-1 flex items-center gap-3 text-xs font-bold font-mono">
                <span className="text-purple-300">
                  {formatNumber(quest.current)} / {formatNumber(quest.target)} {quest.unit}
                </span>
                <span className="text-slate-500">•</span>
                <span className="text-amber-400">+{quest.expReward} EXP</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Controls for specific quest types */}
        {!quest.completed && (
          <div className="mt-3 pt-3 border-t border-slate-800/80">
            {isWater && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onUpdateQuestProgress(quest.id, 250);
                  }}
                  className="flex-1 py-2 px-3 rounded bg-purple-950/80 hover:bg-purple-900 border border-purple-500/40 text-xs font-bold text-purple-200 flex items-center justify-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t('quick_add_water')}</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onUpdateQuestProgress(quest.id, 500);
                  }}
                  className="flex-1 py-2 px-3 rounded bg-purple-950/80 hover:bg-purple-900 border border-purple-500/40 text-xs font-bold text-purple-200 flex items-center justify-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t('quick_add_water_large')}</span>
                </button>
              </div>
            )}

            {isSteps && (
              <form
                onSubmit={(e) => {
                  e.stopPropagation();
                  handleStepSubmit(quest.id, e);
                }}
                onClick={(e) => e.stopPropagation()}
                className="flex items-center gap-2"
              >
                <input
                  type="number"
                  value={stepInputValue}
                  onChange={(e) => setStepInputValue(e.target.value)}
                  placeholder={t('input_steps_placeholder')}
                  className="flex-1 py-2 px-3 rounded bg-slate-950 border border-slate-800 text-xs text-white outline-none focus:border-purple-500"
                />
                <button
                  type="submit"
                  className="py-2 px-3 rounded bg-purple-600 hover:bg-purple-500 text-xs font-bold text-white shadow-[0_0_10px_rgba(168,85,247,0.4)]"
                >
                  {t('confirm_steps')}
                </button>
              </form>
            )}

            {isWorkout && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenWorkoutTracker(quest);
                }}
                className="w-full py-2.5 rounded bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-xs font-black tracking-wider text-white uppercase shadow-[0_0_15px_rgba(147,51,234,0.4)] flex items-center justify-center gap-2"
              >
                <Dumbbell className="w-4 h-4" />
                <span>{t('start_workout')}</span>
              </button>
            )}

            {isStudy && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenStudyTimer(quest);
                }}
                className="w-full py-2.5 rounded bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-xs font-black tracking-wider text-white uppercase shadow-[0_0_15px_rgba(147,51,234,0.4)] flex items-center justify-center gap-2"
              >
                <Brain className="w-4 h-4" />
                <span>{t('start_study')}</span>
              </button>
            )}

            {isSleep && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleQuest(quest.id);
                }}
                className="w-full py-2.5 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-200 flex items-center justify-center gap-2"
              >
                <Moon className="w-4 h-4 text-purple-400" />
                <span>{t('confirm_sleep')}</span>
              </button>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6 pb-24 pt-2 px-4 max-w-md mx-auto">
      {/* Rewards Header Banner */}
      <div className="system-card rounded-xl p-4 border border-purple-500/40 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Swords className="w-5 h-5 text-purple-400" />
            <h2 className="text-sm font-extrabold tracking-wider uppercase text-purple-200">DAILY QUESTS</h2>
          </div>
          <span className="text-xs font-black text-purple-300">
            {completedCount} / {totalCount} {t('completed')}
          </span>
        </div>

        <div className="flex items-center justify-around py-2 rounded-lg bg-slate-950/80 border border-slate-800">
          <div className="flex items-center gap-1.5 text-xs font-bold text-purple-300">
            <Zap className="w-4 h-4 text-purple-400" />
            <span>+{totalExpReward} EXP</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
            <Coins className="w-4 h-4 text-amber-400" />
            <span>+{totalGoldReward} Gold</span>
          </div>
        </div>
      </div>

      {/* COMBAT Section */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 border-b border-purple-500/30 pb-1">
          <Dumbbell className="w-4 h-4 text-rose-400" />
          <h3 className="text-xs font-black tracking-widest text-rose-400 uppercase">
            {t('quest_category_combat')}
          </h3>
        </div>
        <div className="space-y-3">{combatQuests.map(renderQuestCard)}</div>
      </div>

      {/* RECOVERY Section */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 border-b border-purple-500/30 pb-1">
          <Droplets className="w-4 h-4 text-sky-400" />
          <h3 className="text-xs font-black tracking-widest text-sky-400 uppercase">
            {t('quest_category_recovery')}
          </h3>
        </div>
        <div className="space-y-3">{recoveryQuests.map(renderQuestCard)}</div>
      </div>

      {/* MIND Section */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 border-b border-purple-500/30 pb-1">
          <Brain className="w-4 h-4 text-purple-400" />
          <h3 className="text-xs font-black tracking-widest text-purple-400 uppercase">
            {t('quest_category_mind')}
          </h3>
        </div>
        <div className="space-y-3">{mindQuests.map(renderQuestCard)}</div>
      </div>
    </div>
  );
};
