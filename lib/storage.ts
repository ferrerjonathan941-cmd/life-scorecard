
import { GoalTemplate, UserGoal, DailyLog, User, GoalLog, ConsistencyStatus } from '../types';
import { getTodayString, getPastDateStrings } from './utils';

const STORAGE_KEY = 'life_scorecard_data_v1';

const GOAL_TEMPLATES: GoalTemplate[] = [
  { id: 't1', name: 'Gym', type: 'boolean', icon: 'gym' },
  { id: 't2', name: 'Work Blocks (60m)', type: 'number', defaultTarget: 4, unit: 'blocks', icon: 'focus' },
  { id: 't3', name: 'Calories', type: 'number', defaultTarget: 2000, unit: 'kcal', icon: 'calories' },
  { id: 't4', name: 'Steps', type: 'number', defaultTarget: 8000, unit: 'steps', icon: 'steps' },
  { id: 't5', name: 'Sleep', type: 'number', defaultTarget: 8, unit: 'hours', icon: 'sleep' },
];

interface AppData {
  user: User;
  userGoals: UserGoal[];
  dailyLogs: Record<string, DailyLog>;
  quote: string;
}

const initializeData = (): AppData => {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    const parsed = JSON.parse(saved);
    if (!parsed.quote) parsed.quote = "Just Take More Action";
    return parsed;
  }

  const initial: AppData = {
    user: { id: 'demo-user', name: 'Demo User', createdAt: Date.now() },
    userGoals: [
      { id: 'ug1', userId: 'demo-user', goalTemplateId: 't1', isActive: true, createdAt: Date.now() },
      { id: 'ug2', userId: 'demo-user', goalTemplateId: 't4', isActive: true, createdAt: Date.now(), targetValue: 10000 }
    ],
    dailyLogs: {},
    quote: "Just Take More Action"
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
  return initial;
};

export const storage = {
  getTemplates: () => GOAL_TEMPLATES,
  
  getData: () => initializeData(),

  saveData: (data: AppData) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  },

  resetData: () => {
    localStorage.removeItem(STORAGE_KEY);
    return initializeData();
  },

  importData: (jsonString: string) => {
    try {
      const parsed = JSON.parse(jsonString);
      if (parsed.user && parsed.userGoals && parsed.dailyLogs) {
        localStorage.setItem(STORAGE_KEY, jsonString);
        return { success: true, data: parsed };
      }
      return { success: false, message: "Invalid data format." };
    } catch (e) {
      return { success: false, message: "Failed to parse JSON." };
    }
  },

  getQuote: () => initializeData().quote,

  updateQuote: (newQuote: string) => {
    const data = initializeData();
    data.quote = newQuote;
    storage.saveData(data);
    return data;
  },

  getConsistencyStatus: (data: AppData): ConsistencyStatus => {
    const { user, userGoals, dailyLogs } = data;
    const activeGoals = userGoals.filter(g => g.isActive);
    const msPerWeek = 7 * 24 * 60 * 60 * 1000;
    const isWeek1 = (Date.now() - user.createdAt) < msPerWeek;

    const past14 = getPastDateStrings(14);
    let perfectDays = 0;

    past14.forEach(dateStr => {
      if (storage.isPerfectDay(data, dateStr)) {
        perfectDays++;
      }
    });

    const hasConsistencyMilestone = perfectDays >= 10;
    let maxGoals = 3;
    if (isWeek1) maxGoals = 2;
    if (hasConsistencyMilestone) maxGoals = 5;

    return {
      isWeek1,
      hasConsistencyMilestone,
      maxGoals,
      currentActive: activeGoals.length
    };
  },

  isPerfectDay: (data: AppData, dateStr: string): boolean => {
    const log = data.dailyLogs[dateStr];
    const activeGoals = data.userGoals.filter(g => g.isActive);
    if (!log || activeGoals.length === 0) return false;
    
    let completedCount = 0;
    activeGoals.forEach(ug => {
      const goalLog = log.logs.find(l => l.userGoalId === ug.id);
      const template = GOAL_TEMPLATES.find(t => t.id === ug.goalTemplateId);
      if (!goalLog || !template) return;

      const target = ug.targetValue || template.defaultTarget || 0;
      if (template.type === 'boolean' && goalLog.valueBoolean) completedCount++;
      else if (template.type === 'number' && (goalLog.valueNumber || 0) >= target) completedCount++;
      else if (template.type === 'timer' && (goalLog.durationMinutes || 0) >= target) completedCount++;
    });

    return completedCount === activeGoals.length;
  },

  getAllTimeStats: (data: AppData) => {
    const logs = data.dailyLogs;
    const dates = Object.keys(logs).sort().reverse();
    const totalDays = dates.length;
    
    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;

    // We check all dates in history to find streaks
    const today = getTodayString();
    const history = getPastDateStrings(365); // Check up to a year back

    history.forEach(d => {
      if (storage.isPerfectDay(data, d)) {
        tempStreak++;
        if (tempStreak > longestStreak) longestStreak = tempStreak;
      } else {
        tempStreak = 0;
      }
    });

    // Calculate current streak specifically starting from today or yesterday
    let checkDate = today;
    while (storage.isPerfectDay(data, checkDate)) {
      currentStreak++;
      const d = new Date(checkDate);
      d.setDate(d.getDate() - 1);
      checkDate = d.toISOString().split('T')[0];
    }

    return { totalDays, longestStreak, currentStreak };
  },

  logAction: (userGoalId: string, value: Partial<GoalLog>) => {
    const data = initializeData();
    const today = getTodayString();
    
    if (!data.dailyLogs[today]) {
      data.dailyLogs[today] = { dateString: today, logs: [] };
    }

    const logIndex = data.dailyLogs[today].logs.findIndex(l => l.userGoalId === userGoalId);
    if (logIndex > -1) {
      data.dailyLogs[today].logs[logIndex] = { ...data.dailyLogs[today].logs[logIndex], ...value };
    } else {
      data.dailyLogs[today].logs.push({ userGoalId, ...value });
    }

    storage.saveData(data);
    return data;
  },

  updateUserGoal: (goalId: string, updates: Partial<UserGoal>) => {
    const data = initializeData();
    const goalIndex = data.userGoals.findIndex(g => g.id === goalId);
    if (goalIndex > -1) {
      data.userGoals[goalIndex] = { ...data.userGoals[goalIndex], ...updates };
      storage.saveData(data);
    }
    return data;
  },

  toggleGoal: (templateId: string): { success: boolean, message?: string } => {
    const data = initializeData();
    const existing = data.userGoals.find(g => g.goalTemplateId === templateId);
    const activeCount = data.userGoals.filter(g => g.isActive).length;
    const status = storage.getConsistencyStatus(data);

    if (existing && existing.isActive) {
      existing.isActive = false;
      storage.saveData(data);
      return { success: true };
    }

    if (activeCount >= status.maxGoals) {
      return { 
        success: false, 
        message: `Too many goals right now. Keep it to ${status.maxGoals} until habits stick.` 
      };
    }

    if (existing) {
      existing.isActive = true;
    } else {
      data.userGoals.push({
        id: 'ug_' + Date.now(),
        userId: data.user.id,
        goalTemplateId: templateId,
        isActive: true,
        createdAt: Date.now()
      });
    }

    storage.saveData(data);
    return { success: true };
  }
};
