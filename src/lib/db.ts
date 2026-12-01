import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { HunterProfile, Quest, Achievement, ActivityLog } from '../types';
import { INITIAL_ACHIEVEMENTS } from './achievements';
import { generateDailyQuests, getExpForNextLevel, getRankFromLevel } from './progression';

interface SystemDB extends DBSchema {
  profile: {
    key: string;
    value: HunterProfile;
  };
  dailyQuests: {
    key: string;
    value: Quest[];
  };
  achievements: {
    key: string;
    value: Achievement;
  };
  activityLogs: {
    key: string; // date YYYY-MM-DD
    value: ActivityLog;
  };
}

const DB_NAME = 'system_hunter_db';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<SystemDB>> | null = null;

export const getDB = () => {
  if (!dbPromise) {
    dbPromise = openDB<SystemDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('profile')) {
          db.createObjectStore('profile');
        }
        if (!db.objectStoreNames.contains('dailyQuests')) {
          db.createObjectStore('dailyQuests');
        }
        if (!db.objectStoreNames.contains('achievements')) {
          db.createObjectStore('achievements', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('activityLogs')) {
          db.createObjectStore('activityLogs', { keyPath: 'date' });
        }
      },
    });
  }
  return dbPromise;
};

// --- PROFILE STORAGE ---
export const getProfile = async (): Promise<HunterProfile | null> => {
  try {
    const db = await getDB();
    const profile = await db.get('profile', 'hunter');
    return profile || null;
  } catch (err) {
    console.error('Error fetching profile:', err);
    return null;
  }
};

export const saveProfile = async (profile: HunterProfile): Promise<void> => {
  try {
    const db = await getDB();
    await db.put('profile', profile, 'hunter');
  } catch (err) {
    console.error('Error saving profile:', err);
  }
};

// --- DAILY QUESTS ---
export const getDailyQuests = async (): Promise<Quest[]> => {
  try {
    const db = await getDB();
    const quests = await db.get('dailyQuests', 'active_day');
    return quests || [];
  } catch (err) {
    console.error('Error fetching quests:', err);
    return [];
  }
};

export const saveDailyQuests = async (quests: Quest[]): Promise<void> => {
  try {
    const db = await getDB();
    await db.put('dailyQuests', quests, 'active_day');
  } catch (err) {
    console.error('Error saving quests:', err);
  }
};

// --- ACHIEVEMENTS ---
export const getAchievements = async (): Promise<Achievement[]> => {
  try {
    const db = await getDB();
    const list = await db.getAll('achievements');
    if (!list || list.length === 0) {
      // Seed initial achievements
      const tx = db.transaction('achievements', 'readwrite');
      for (const ach of INITIAL_ACHIEVEMENTS) {
        await tx.store.put(ach);
      }
      await tx.done;
      return INITIAL_ACHIEVEMENTS;
    }
    return list;
  } catch (err) {
    console.error('Error fetching achievements:', err);
    return INITIAL_ACHIEVEMENTS;
  }
};

export const saveAchievement = async (achievement: Achievement): Promise<void> => {
  try {
    const db = await getDB();
    await db.put('achievements', achievement);
  } catch (err) {
    console.error('Error saving achievement:', err);
  }
};

// --- ACTIVITY LOGS ---
export const getActivityLogs = async (): Promise<ActivityLog[]> => {
  try {
    const db = await getDB();
    return await db.getAll('activityLogs');
  } catch (err) {
    console.error('Error fetching activity logs:', err);
    return [];
  }
};

export const saveActivityLog = async (log: ActivityLog): Promise<void> => {
  try {
    const db = await getDB();
    await db.put('activityLogs', log);
  } catch (err) {
    console.error('Error saving activity log:', err);
  }
};

// Helper function to format YYYY-MM-DD in local time
export const getTodayDateString = (): string => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// --- DAILY CHECK & PENALTY ENGINE ---
export const checkDailyReset = async (profile: HunterProfile): Promise<{ profile: HunterProfile; quests: Quest[] }> => {
  const today = getTodayDateString();
  const lastActive = profile.lastActiveDate;

  let currentProfile = { ...profile };
  let currentQuests = await getDailyQuests();

  if (!lastActive) {
    // First setup
    currentProfile.lastActiveDate = today;
    currentQuests = generateDailyQuests(currentProfile);
    await saveProfile(currentProfile);
    await saveDailyQuests(currentQuests);
    return { profile: currentProfile, quests: currentQuests };
  }

  if (lastActive !== today) {
    // A new day has passed! Calculate penalty for uncompleted quests on the previous day
    const uncompleted = currentQuests.filter((q) => !q.completed);
    let penaltyNotice = null;

    if (uncompleted.length > 0) {
      let totalPenaltyExp = 0;
      uncompleted.forEach((q) => {
        totalPenaltyExp += Math.round(q.expReward * 0.5); // 50% penalty
      });

      let newExp = currentProfile.exp - totalPenaltyExp;
      let newLevel = currentProfile.level;
      let oldLevel = currentProfile.level;
      let demoted = false;

      while (newExp < 0 && newLevel > 1) {
        newLevel -= 1;
        demoted = true;
        const prevLevelNeededExp = getExpForNextLevel(newLevel);
        newExp = prevLevelNeededExp + newExp;
      }

      if (newExp < 0) newExp = 0; // level 1 minimum 0 exp

      currentProfile.level = newLevel;
      currentProfile.exp = newExp;
      currentProfile.rank = getRankFromLevel(newLevel);
      currentProfile.currentStreak = 0; // Streak broken!

      penaltyNotice = {
        date: today,
        questsFailed: uncompleted.length,
        expDeducted: totalPenaltyExp,
        demoted,
        oldLevel,
        newLevel,
      };
    }

    // Save previous day log
    const prevLog: ActivityLog = {
      date: lastActive,
      questsCompleted: currentQuests.filter((q) => q.completed).length,
      questsTotal: currentQuests.length,
      expEarned: currentQuests.filter((q) => q.completed).reduce((acc, q) => acc + q.expReward, 0),
      workoutDone: currentQuests.some((q) => q.type === 'workout' && q.completed),
      waterIntakeMl: currentQuests.find((q) => q.type === 'water')?.current || 0,
      stepsCount: currentQuests.find((q) => q.type === 'steps')?.current || 0,
      studyMinutes: currentQuests.find((q) => q.type === 'study')?.current || 0,
      sleepOnTime: currentQuests.find((q) => q.type === 'sleep')?.completed || false,
    };
    await saveActivityLog(prevLog);

    // Rotate workout index for new day
    currentProfile.workoutRotationIndex = (currentProfile.workoutRotationIndex + 1) % 4;
    currentProfile.lastActiveDate = today;
    currentProfile.todayStatGains = {};
    currentProfile.penaltyNotice = penaltyNotice;

    // Generate fresh daily quests
    currentQuests = generateDailyQuests(currentProfile);

    await saveProfile(currentProfile);
    await saveDailyQuests(currentQuests);
  }

  return { profile: currentProfile, quests: currentQuests };
};

// --- EXPORT & IMPORT DATA ---
export const exportDataJSON = async (): Promise<string> => {
  const profile = await getProfile();
  const quests = await getDailyQuests();
  const achievements = await getAchievements();
  const logs = await getActivityLogs();

  const data = {
    version: 1,
    exportedAt: new Date().toISOString(),
    profile,
    quests,
    achievements,
    logs,
  };

  return JSON.stringify(data, null, 2);
};

export const importDataJSON = async (jsonString: string): Promise<boolean> => {
  try {
    const data = JSON.parse(jsonString);
    if (!data || !data.profile) return false;

    const db = await getDB();

    if (data.profile) await saveProfile(data.profile);
    if (data.quests) await saveDailyQuests(data.quests);

    if (data.achievements && Array.isArray(data.achievements)) {
      const tx = db.transaction('achievements', 'readwrite');
      for (const ach of data.achievements) {
        await tx.store.put(ach);
      }
      await tx.done;
    }

    if (data.logs && Array.isArray(data.logs)) {
      const tx = db.transaction('activityLogs', 'readwrite');
      for (const log of data.logs) {
        await tx.store.put(log);
      }
      await tx.done;
    }

    return true;
  } catch (err) {
    console.error('Failed to import JSON data:', err);
    return false;
  }
};

export const resetAllData = async (): Promise<void> => {
  const db = await getDB();
  await db.clear('profile');
  await db.clear('dailyQuests');
  await db.clear('achievements');
  await db.clear('activityLogs');
};
