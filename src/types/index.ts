export type RankType = 'E' | 'D' | 'C' | 'B' | 'A' | 'S';

export type GoalType = 'fat_loss' | 'muscle_gain' | 'healthy_lifestyle' | 'discipline';

export type QuestCategory = 'COMBAT' | 'RECOVERY' | 'MIND';

export type QuestType = 'workout' | 'water' | 'steps' | 'study' | 'sleep';

export type WorkoutRotation = 'Push' | 'Pull' | 'Legs' | 'Rest';

export interface HunterStats {
  str: number;
  agi: number;
  vit: number;
  int: number;
  disc: number;
}

export interface HunterAssessment {
  pushUpsMax: '0' | '1-5' | '6-10' | '11-20' | '21-30' | '30+';
  pullUpsMax: '0' | '1' | '2-3' | '4-5' | '6+';
  squatsMax: '0' | '1-10' | '11-20' | '21-35' | '35+';
  dailyStepsAvg: '<3000' | '3000-5000' | '5000-8000' | '8000+';
  sleepTime: string;
  primaryGoal: GoalType;
}

export interface PenaltyNotice {
  date: string;
  questsFailed: number;
  expDeducted: number;
  demoted: boolean;
  oldLevel: number;
  newLevel: number;
}

export interface HunterProfile {
  id: string;
  name: string;
  avatar: string; // avatar identifier or icon string
  level: number;
  exp: number;
  gold: number;
  crystal: number;
  rank: RankType;
  bodyWeight: number; // kg
  height: number; // cm
  memberSince: string;
  goal: GoalType;
  sleepTargetTime: string; // e.g. "21:00"
  waterTargetMl: number; // e.g. 2000
  language: 'id' | 'en';
  notificationsEnabled: boolean;
  lastActiveDate: string; // YYYY-MM-DD
  currentStreak: number;
  longestStreak: number;
  totalWorkouts: number;
  questsCompletedTotal: number;
  assessment?: HunterAssessment;
  stats: HunterStats;
  todayStatGains: Partial<HunterStats>;
  workoutRotationIndex: number; // 0: Push, 1: Pull, 2: Legs, 3: Rest
  penaltyNotice?: PenaltyNotice | null;
}

export interface Quest {
  id: string;
  titleKey: string;
  descKey: string;
  category: QuestCategory;
  type: QuestType;
  target: number;
  current: number;
  unit: string;
  completed: boolean;
  expReward: number;
  goldReward: number;
  statType: keyof HunterStats;
  statAmount: number;
  workoutRotation?: WorkoutRotation;
  workoutExercise?: string;
  workoutSets?: number;
  workoutRepsPerSet?: number;
  workoutCurrentSet?: number;
}

export type AchievementCategory = 'consistency' | 'level' | 'combat' | 'recovery' | 'mind' | 'secret';

export type AchievementTier = 'bronze' | 'silver' | 'gold' | 'platinum';

export interface Achievement {
  id: string;
  titleKey: string;
  descKey: string;
  category: AchievementCategory;
  tier: AchievementTier;
  expReward: number;
  progress: number;
  target: number;
  unlocked: boolean;
  unlockedAt?: string;
}

export interface ActivityLog {
  date: string; // YYYY-MM-DD
  questsCompleted: number;
  questsTotal: number;
  expEarned: number;
  workoutDone: boolean;
  waterIntakeMl: number;
  stepsCount: number;
  studyMinutes: number;
  sleepOnTime: boolean;
}
