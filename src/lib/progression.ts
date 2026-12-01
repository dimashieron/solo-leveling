import {
  RankType,
  HunterAssessment,
  Quest,
  WorkoutRotation,
  HunterStats,
  HunterProfile
} from '../types';

export const getExpForNextLevel = (level: number): number => {
  return 500 + level * 150;
};

export const getRankFromLevel = (level: number): RankType => {
  if (level >= 75) return 'S';
  if (level >= 50) return 'A';
  if (level >= 35) return 'B';
  if (level >= 20) return 'C';
  if (level >= 10) return 'D';
  return 'E';
};

export const getRankBorderColor = (rank: RankType): string => {
  switch (rank) {
    case 'S': return 'border-amber-400 text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.5)]';
    case 'A': return 'border-rose-500 text-rose-400 shadow-[0_0_12px_rgba(244,63,94,0.4)]';
    case 'B': return 'border-purple-500 text-purple-300 shadow-[0_0_10px_rgba(168,85,247,0.4)]';
    case 'C': return 'border-blue-500 text-blue-300 shadow-[0_0_10px_rgba(59,130,246,0.3)]';
    case 'D': return 'border-emerald-500 text-emerald-300';
    case 'E': return 'border-slate-500 text-slate-400';
  }
};

export const getRankBadgeBg = (rank: RankType): string => {
  switch (rank) {
    case 'S': return 'bg-amber-950/80 text-amber-300 border-amber-500';
    case 'A': return 'bg-rose-950/80 text-rose-300 border-rose-500';
    case 'B': return 'bg-purple-950/80 text-purple-300 border-purple-500';
    case 'C': return 'bg-blue-950/80 text-blue-300 border-blue-500';
    case 'D': return 'bg-emerald-950/80 text-emerald-300 border-emerald-500';
    case 'E': return 'bg-slate-800/80 text-slate-300 border-slate-600';
  }
};

export const calculateWorkoutTargets = (
  rotation: WorkoutRotation,
  level: number,
  assessment?: HunterAssessment
) => {
  let reps = 10;
  let sets = 3;
  let exercise = 'Push Up';

  const pushLevelBonus = Math.floor((level - 1) * 1.5);

  if (rotation === 'Push') {
    exercise = 'Push Up';
    const basePush = assessment?.pushUpsMax;
    if (basePush === '0') reps = 5;
    else if (basePush === '1-5') reps = 8;
    else if (basePush === '6-10') reps = 12;
    else if (basePush === '11-20') reps = 15;
    else if (basePush === '21-30') reps = 20;
    else if (basePush === '30+') reps = 25;
    reps += pushLevelBonus;
    sets = level >= 15 ? 4 : 3;
  } else if (rotation === 'Pull') {
    exercise = 'Pull Up';
    const basePull = assessment?.pullUpsMax;
    if (basePull === '0') reps = 2; // assisted/incline or light
    else if (basePull === '1') reps = 3;
    else if (basePull === '2-3') reps = 5;
    else if (basePull === '4-5') reps = 8;
    else if (basePull === '6+') reps = 12;
    reps += Math.floor((level - 1) * 0.8);
    sets = level >= 15 ? 4 : 3;
  } else if (rotation === 'Legs') {
    exercise = 'Bodyweight Squat';
    const baseSquat = assessment?.squatsMax;
    if (baseSquat === '0') reps = 10;
    else if (baseSquat === '1-10') reps = 15;
    else if (baseSquat === '11-20') reps = 20;
    else if (baseSquat === '21-35') reps = 25;
    else if (baseSquat === '35+') reps = 30;
    reps += pushLevelBonus * 2;
    sets = level >= 10 ? 4 : 3;
  } else {
    exercise = 'Stretching & Mobility';
    reps = 1;
    sets = 1;
  }

  return { exercise, reps, sets };
};

export const calculateStepTarget = (level: number, assessment?: HunterAssessment): number => {
  let baseSteps = 5000;
  if (assessment?.dailyStepsAvg === '<3000') baseSteps = 4000;
  else if (assessment?.dailyStepsAvg === '3000-5000') baseSteps = 5000;
  else if (assessment?.dailyStepsAvg === '5000-8000') baseSteps = 8000;
  else if (assessment?.dailyStepsAvg === '8000+') baseSteps = 10000;

  const levelBonus = (level - 1) * 200;
  return Math.min(20000, baseSteps + levelBonus);
};

export const calculateStudyTarget = (level: number): number => {
  // Duration in minutes
  const baseMinutes = 20;
  const levelBonus = Math.floor((level - 1) * 2);
  return Math.min(120, baseMinutes + levelBonus);
};

export const generateDailyQuests = (profile: HunterProfile): Quest[] => {
  const rotationList: WorkoutRotation[] = ['Push', 'Pull', 'Legs', 'Rest'];
  const currentRotation = rotationList[profile.workoutRotationIndex % 4];
  const workoutInfo = calculateWorkoutTargets(currentRotation, profile.level, profile.assessment);
  const stepTarget = calculateStepTarget(profile.level, profile.assessment);
  const studyTarget = calculateStudyTarget(profile.level);

  const quests: Quest[] = [];

  // 1. COMBAT Quest
  if (currentRotation !== 'Rest') {
    quests.push({
      id: `quest-combat-${Date.now()}`,
      titleKey: currentRotation === 'Push' ? 'quest_push_title' : currentRotation === 'Pull' ? 'quest_pull_title' : 'quest_legs_title',
      descKey: currentRotation === 'Push' ? 'quest_push_desc' : currentRotation === 'Pull' ? 'quest_pull_desc' : 'quest_legs_desc',
      category: 'COMBAT',
      type: 'workout',
      target: workoutInfo.sets * workoutInfo.reps,
      current: 0,
      unit: 'reps',
      completed: false,
      expReward: 120 + profile.level * 10,
      goldReward: 25 + profile.level * 2,
      statType: 'str',
      statAmount: 2,
      workoutRotation: currentRotation,
      workoutExercise: workoutInfo.exercise,
      workoutSets: workoutInfo.sets,
      workoutRepsPerSet: workoutInfo.reps,
      workoutCurrentSet: 1,
    });
  } else {
    quests.push({
      id: `quest-combat-${Date.now()}`,
      titleKey: 'quest_rest_title',
      descKey: 'quest_rest_desc',
      category: 'COMBAT',
      type: 'workout',
      target: 1,
      current: 0,
      unit: 'session',
      completed: false,
      expReward: 80,
      goldReward: 15,
      statType: 'vit',
      statAmount: 1,
      workoutRotation: 'Rest',
      workoutExercise: 'Stretching & Mobility',
      workoutSets: 1,
      workoutRepsPerSet: 1,
      workoutCurrentSet: 1,
    });
  }

  // 2. RECOVERY - Water
  quests.push({
    id: `quest-water-${Date.now()}`,
    titleKey: 'quest_water_title',
    descKey: 'quest_water_desc',
    category: 'RECOVERY',
    type: 'water',
    target: profile.waterTargetMl || 2000,
    current: 0,
    unit: 'ml',
    completed: false,
    expReward: 60,
    goldReward: 10,
    statType: 'vit',
    statAmount: 1,
  });

  // 3. RECOVERY - Steps
  quests.push({
    id: `quest-steps-${Date.now()}`,
    titleKey: 'quest_steps_title',
    descKey: 'quest_steps_desc',
    category: 'RECOVERY',
    type: 'steps',
    target: stepTarget,
    current: 0,
    unit: 'steps',
    completed: false,
    expReward: 90 + profile.level * 5,
    goldReward: 15,
    statType: 'agi',
    statAmount: 2,
  });

  // 4. MIND - Study
  quests.push({
    id: `quest-study-${Date.now()}`,
    titleKey: 'quest_study_title',
    descKey: 'quest_study_desc',
    category: 'MIND',
    type: 'study',
    target: studyTarget,
    current: 0,
    unit: 'minutes',
    completed: false,
    expReward: 100 + profile.level * 5,
    goldReward: 20,
    statType: 'int',
    statAmount: 2,
  });

  // 5. RECOVERY - Sleep
  quests.push({
    id: `quest-sleep-${Date.now()}`,
    titleKey: 'quest_sleep_title',
    descKey: 'quest_sleep_desc',
    category: 'RECOVERY',
    type: 'sleep',
    target: 1,
    current: 0,
    unit: 'done',
    completed: false,
    expReward: 70,
    goldReward: 10,
    statType: 'vit',
    statAmount: 1,
  });

  return quests;
};
