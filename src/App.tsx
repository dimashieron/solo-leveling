import React, { useState, useEffect } from 'react';
import { I18nProvider, useI18n } from './lib/i18n';
import { HunterProfile, Quest, Achievement, ActivityLog, HunterAssessment, RankType } from './types';
import {
  getProfile,
  saveProfile,
  getDailyQuests,
  saveDailyQuests,
  getAchievements,
  saveAchievement,
  getActivityLogs,
  checkDailyReset,
  getTodayDateString,
  exportDataJSON,
  importDataJSON,
  resetAllData,
} from './lib/db';
import {
  generateDailyQuests,
  getExpForNextLevel,
  getRankFromLevel,
} from './lib/progression';

// Components
import { Header } from './components/Header';
import { BottomNav, TabType } from './components/BottomNav';
import { SystemNotificationModal } from './components/SystemNotificationModal';
import { LevelUpModal } from './components/LevelUpModal';
import { QuestCompleteModal } from './components/QuestCompleteModal';
import { ExerciseTrackerModal } from './components/ExerciseTrackerModal';
import { StudyTimerModal } from './components/StudyTimerModal';

// Pages
import { OnboardingPage } from './pages/OnboardingPage';
import { HomePage } from './pages/HomePage';
import { QuestPage } from './pages/QuestPage';
import { StatsPage } from './pages/StatsPage';
import { ProfilePage } from './pages/ProfilePage';
import { AchievementsPage } from './pages/AchievementsPage';
import { SettingsPage } from './pages/SettingsPage';

function AppContent() {
  const { t } = useI18n();

  // Core State
  const [loading, setLoading] = useState<boolean>(true);
  const [profile, setProfile] = useState<HunterProfile | null>(null);
  const [quests, setQuests] = useState<Quest[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);

  // Navigation State
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [currentView, setCurrentView] = useState<'main' | 'achievements' | 'settings'>('main');

  // Modals State
  const [activeWorkoutQuest, setActiveWorkoutQuest] = useState<Quest | null>(null);
  const [activeStudyQuest, setActiveStudyQuest] = useState<Quest | null>(null);

  const [levelUpData, setLevelUpData] = useState<{ oldLevel: number; newLevel: number; rank: RankType } | null>(null);
  const [questCompleteData, setQuestCompleteData] = useState<{ expEarned: number; goldEarned: number } | null>(null);
  const [notificationData, setNotificationData] = useState<{
    isOpen: boolean;
    type: 'penalty' | 'achievement' | 'general';
    title?: string;
    message?: string;
  }>({ isOpen: false, type: 'general' });

  // Load Initial Data from IndexedDB
  useEffect(() => {
    async function init() {
      try {
        let loadedProfile = await getProfile();
        let loadedAchievements = await getAchievements();
        let loadedLogs = await getActivityLogs();

        if (loadedProfile) {
          // Perform Daily Check & Penalty calculation if new day
          const resetResult = await checkDailyReset(loadedProfile);
          loadedProfile = resetResult.profile;
          setQuests(resetResult.quests);

          // If penalty notice exists, show notification!
          if (loadedProfile.penaltyNotice) {
            setNotificationData({
              isOpen: true,
              type: 'penalty',
              title: t('penalty_title'),
              message: t('penalty_desc'),
            });
          }
        }

        setProfile(loadedProfile);
        setAchievements(loadedAchievements);
        setActivityLogs(loadedLogs);
      } catch (err) {
        console.error('Failed to initialize app state:', err);
      } finally {
        setLoading(false);
      }
    }

    init();
  }, []);

  // Check Achievement Unlocks
  const evaluateAchievements = async (p: HunterProfile, currentQuests: Quest[]) => {
    const updatedAchievements = [...achievements];
    let hasUnlockedAny = false;

    for (let i = 0; i < updatedAchievements.length; i++) {
      const ach = updatedAchievements[i];
      if (ach.unlocked) continue;

      let currentVal = 0;

      switch (ach.id) {
        case 'ach_streak_1':
          if (p.currentStreak >= 1) currentVal = 1;
          break;
        case 'ach_streak_3':
          currentVal = p.currentStreak;
          break;
        case 'ach_streak_7':
          currentVal = p.currentStreak;
          break;
        case 'ach_streak_14':
          currentVal = p.currentStreak;
          break;
        case 'ach_streak_30':
          currentVal = p.currentStreak;
          break;
        case 'ach_level_5':
          currentVal = p.level;
          break;
        case 'ach_rank_d':
          if (p.level >= 10) currentVal = 10;
          break;
        case 'ach_rank_c':
          if (p.level >= 20) currentVal = 20;
          break;
        case 'ach_rank_b':
          if (p.level >= 35) currentVal = 35;
          break;
        case 'ach_rank_a':
          if (p.level >= 50) currentVal = 50;
          break;
        case 'ach_rank_s':
          if (p.level >= 75) currentVal = 75;
          break;
        case 'ach_workout_first':
          currentVal = p.totalWorkouts;
          break;
        default:
          break;
      }

      ach.progress = currentVal;
      if (currentVal >= ach.target && !ach.unlocked) {
        ach.unlocked = true;
        ach.unlockedAt = new Date().toISOString();
        hasUnlockedAny = true;
        await saveAchievement(ach);

        // Notify user
        setNotificationData({
          isOpen: true,
          type: 'achievement',
          title: t('achievement_unlocked'),
          message: `${ach.titleKey} (+${ach.expReward} EXP)`,
        });

        // Award EXP
        p.exp += ach.expReward;
      }
    }

    if (hasUnlockedAny) {
      setAchievements(updatedAchievements);
    }
  };

  // Helper to add EXP & check level up
  const addExpAndCheckLevelUp = async (expAmount: number, goldAmount: number, currentP: HunterProfile) => {
    let newProfile = { ...currentP };
    let oldLevel = newProfile.level;

    newProfile.exp += expAmount;
    newProfile.gold += goldAmount;

    let neededExp = getExpForNextLevel(newProfile.level);

    while (newProfile.exp >= neededExp) {
      newProfile.exp -= neededExp;
      newProfile.level += 1;
      neededExp = getExpForNextLevel(newProfile.level);
    }

    if (newProfile.level > oldLevel) {
      newProfile.rank = getRankFromLevel(newProfile.level);
      setLevelUpData({
        oldLevel,
        newLevel: newProfile.level,
        rank: newProfile.rank,
      });
    }

    setProfile(newProfile);
    await saveProfile(newProfile);
    await evaluateAchievements(newProfile, quests);
  };

  // Onboarding Complete
  const handleCompleteOnboarding = async (name: string, assessment: HunterAssessment) => {
    const today = getTodayDateString();

    const initialProfile: HunterProfile = {
      id: 'hunter_1',
      name,
      avatar: 'default',
      level: 1,
      exp: 0,
      gold: 0,
      crystal: 0,
      rank: 'E',
      bodyWeight: 70,
      height: 175,
      memberSince: today,
      goal: assessment.primaryGoal,
      sleepTargetTime: '21:00',
      waterTargetMl: 2000,
      language: 'id',
      notificationsEnabled: true,
      lastActiveDate: today,
      currentStreak: 0,
      longestStreak: 0,
      totalWorkouts: 0,
      questsCompletedTotal: 0,
      assessment,
      stats: {
        str: 10,
        agi: 10,
        vit: 10,
        int: 10,
        disc: 10,
      },
      todayStatGains: {},
      workoutRotationIndex: 0,
    };

    const initialQuests = generateDailyQuests(initialProfile);

    await saveProfile(initialProfile);
    await saveDailyQuests(initialQuests);

    setProfile(initialProfile);
    setQuests(initialQuests);
  };

  // Toggle Quest Completion (One-way completion)
  const handleToggleQuest = async (questId: string) => {
    if (!profile) return;

    const targetQuest = quests.find((q) => q.id === questId);
    if (!targetQuest || targetQuest.completed) return; // Cannot uncomplete once finished

    const updatedQuests = quests.map((q) => {
      if (q.id === questId) {
        return {
          ...q,
          completed: true,
          current: q.target,
        };
      }
      return q;
    });

    setQuests(updatedQuests);
    await saveDailyQuests(updatedQuests);

    // Just completed this quest!
    let updatedProfile = { ...profile };
    updatedProfile.questsCompletedTotal += 1;

      // Update today's stat gain
      const statName = targetQuest.statType;
      const statAmt = targetQuest.statAmount;
      updatedProfile.stats[statName] += statAmt;
      updatedProfile.todayStatGains[statName] = (updatedProfile.todayStatGains[statName] || 0) + statAmt;

      // Check if ALL daily quests completed
      const allCompleted = updatedQuests.every((q) => q.completed);
      if (allCompleted) {
        updatedProfile.currentStreak += 1;
        if (updatedProfile.currentStreak > updatedProfile.longestStreak) {
          updatedProfile.longestStreak = updatedProfile.currentStreak;
        }
      }

      setQuestCompleteData({ expEarned: targetQuest.expReward, goldEarned: targetQuest.goldReward });
      await addExpAndCheckLevelUp(targetQuest.expReward, targetQuest.goldReward, updatedProfile);
  };

  // Update Quest Progress incrementally (e.g. water +250ml, steps count)
  const handleUpdateQuestProgress = async (questId: string, addedAmount: number) => {
    if (!profile) return;

    const originalQuest = quests.find((q) => q.id === questId);
    if (!originalQuest) return;
    const wasAlreadyCompleted = originalQuest.completed;

    let targetQuest: Quest | null = null;

    const updatedQuests = quests.map((q) => {
      if (q.id === questId) {
        const newCurrent = q.current + addedAmount;
        const isCompleted = newCurrent >= q.target;
        targetQuest = { ...q, current: newCurrent, completed: isCompleted };
        return targetQuest;
      }
      return q;
    });

    setQuests(updatedQuests);
    await saveDailyQuests(updatedQuests);

    // If it just completed for the first time
    if (targetQuest && (targetQuest as Quest).completed && !wasAlreadyCompleted) {
      const q = targetQuest as Quest;
      let updatedProfile = { ...profile };
      updatedProfile.questsCompletedTotal += 1;

      // Update today's stat gain
      const statName = q.statType;
      const statAmt = q.statAmount;
      updatedProfile.stats[statName] += statAmt;
      updatedProfile.todayStatGains[statName] = (updatedProfile.todayStatGains[statName] || 0) + statAmt;

      // Check if ALL daily quests completed
      const allCompleted = updatedQuests.every((item) => item.completed);
      if (allCompleted) {
        updatedProfile.currentStreak += 1;
        if (updatedProfile.currentStreak > updatedProfile.longestStreak) {
          updatedProfile.longestStreak = updatedProfile.currentStreak;
        }
      }

      setQuestCompleteData({ expEarned: q.expReward, goldEarned: q.goldReward });
      await addExpAndCheckLevelUp(q.expReward, q.goldReward, updatedProfile);
    }
  };

  // Workout Finish
  const handleFinishWorkout = async (completedSetsCount: number, totalReps: number) => {
    if (!activeWorkoutQuest || !profile) return;

    await handleToggleQuest(activeWorkoutQuest.id);

    let updatedProfile = { ...profile };
    updatedProfile.totalWorkouts += 1;
    setProfile(updatedProfile);
    await saveProfile(updatedProfile);

    setActiveWorkoutQuest(null);
  };

  // Study Finish
  const handleFinishStudy = async (completedMinutes: number) => {
    if (!activeStudyQuest || !profile) return;

    await handleUpdateQuestProgress(activeStudyQuest.id, completedMinutes);
    setActiveStudyQuest(null);
  };

  // Data Export/Import/Reset Handlers
  const handleExportData = async () => {
    const jsonStr = await exportDataJSON();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SYSTEM_Hunter_Backup_${getTodayDateString()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportData = async (jsonString: string) => {
    const success = await importDataJSON(jsonString);
    if (success) {
      const p = await getProfile();
      const q = await getDailyQuests();
      const ach = await getAchievements();
      setProfile(p);
      setQuests(q);
      setAchievements(ach);
      setCurrentView('main');
      alert('Import berhasil!');
    } else {
      alert('Gagal mengimpor file backup.');
    }
  };

  const handleResetProgress = async () => {
    await resetAllData();
    setProfile(null);
    setQuests([]);
    setCurrentView('main');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0A0F] text-slate-100 flex items-center justify-center p-4">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-bold text-purple-300 uppercase tracking-wider">
            Initializing System Core...
          </p>
        </div>
      </div>
    );
  }

  // If no profile, show Onboarding
  if (!profile) {
    return <OnboardingPage onCompleteOnboarding={handleCompleteOnboarding} />;
  }

  const uncompletedCount = quests.filter((q) => !q.completed).length;

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-slate-100 font-sans selection:bg-purple-900 selection:text-white">
      {/* Header */}
      <Header
        hunterName={profile.name}
        rank={profile.rank}
        level={profile.level}
        avatar={profile.avatar}
        onOpenSettings={() => setCurrentView('settings')}
      />

      {/* View Switcher */}
      {currentView === 'settings' ? (
        <SettingsPage
          profile={profile}
          onSaveProfile={async (updated) => {
            setProfile(updated);
            await saveProfile(updated);
          }}
          onExportData={handleExportData}
          onImportData={handleImportData}
          onResetProgress={handleResetProgress}
          onBack={() => setCurrentView('main')}
        />
      ) : currentView === 'achievements' ? (
        <AchievementsPage achievements={achievements} onBack={() => setCurrentView('main')} />
      ) : (
        <main>
          {activeTab === 'home' && (
            <HomePage
              profile={profile}
              quests={quests}
              onToggleQuest={handleToggleQuest}
              onOpenQuestTracker={(q) => {
                if (q.type === 'workout') setActiveWorkoutQuest(q);
                else if (q.type === 'study') setActiveStudyQuest(q);
              }}
              onNavigateToTab={(tab) => setActiveTab(tab)}
            />
          )}

          {activeTab === 'quest' && (
            <QuestPage
              quests={quests}
              onToggleQuest={handleToggleQuest}
              onUpdateQuestProgress={handleUpdateQuestProgress}
              onOpenWorkoutTracker={(q) => setActiveWorkoutQuest(q)}
              onOpenStudyTimer={(q) => setActiveStudyQuest(q)}
            />
          )}

          {activeTab === 'stats' && <StatsPage profile={profile} activityLogs={activityLogs} />}

          {activeTab === 'profile' && (
            <ProfilePage
              profile={profile}
              achievements={achievements}
              onOpenAchievements={() => setCurrentView('achievements')}
              onOpenSettings={() => setCurrentView('settings')}
              onUpdateProfile={async (updated) => {
                setProfile(updated);
                await saveProfile(updated);
              }}
            />
          )}
        </main>
      )}

      {/* Bottom Navigation */}
      {currentView === 'main' && (
        <BottomNav
          activeTab={activeTab}
          onTabChange={(tab) => setActiveTab(tab)}
          uncompletedQuestCount={uncompletedCount}
        />
      )}

      {/* Modals */}
      <ExerciseTrackerModal
        isOpen={!!activeWorkoutQuest}
        quest={activeWorkoutQuest}
        onClose={() => setActiveWorkoutQuest(null)}
        onFinishWorkout={handleFinishWorkout}
      />

      <StudyTimerModal
        isOpen={!!activeStudyQuest}
        quest={activeStudyQuest}
        onClose={() => setActiveStudyQuest(null)}
        onFinishStudy={handleFinishStudy}
      />

      <LevelUpModal
        isOpen={!!levelUpData}
        oldLevel={levelUpData?.oldLevel || 1}
        newLevel={levelUpData?.newLevel || 2}
        rank={levelUpData?.rank || 'E'}
        onClose={() => setLevelUpData(null)}
      />

      <QuestCompleteModal
        isOpen={!!questCompleteData}
        expEarned={questCompleteData?.expEarned || 100}
        goldEarned={questCompleteData?.goldEarned || 20}
        onClose={() => setQuestCompleteData(null)}
      />

      <SystemNotificationModal
        isOpen={notificationData.isOpen}
        type={notificationData.type}
        title={notificationData.title}
        message={notificationData.message}
        onClose={() => setNotificationData((prev) => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <AppContent />
    </I18nProvider>
  );
}
