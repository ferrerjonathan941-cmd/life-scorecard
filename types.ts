
export type GoalType = 'boolean' | 'number' | 'timer';

export interface GoalTemplate {
  id: string;
  name: string;
  type: GoalType;
  unit?: string;
  defaultTarget?: number;
  icon: string;
}

export interface UserGoal {
  id: string;
  userId: string;
  goalTemplateId: string;
  isActive: boolean;
  createdAt: number;
  targetValue?: number;
  customName?: string;
  customUnit?: string;
  customIcon?: string;
}

export interface GoalLog {
  userGoalId: string;
  valueBoolean?: boolean;
  valueNumber?: number;
  durationMinutes?: number;
}

export interface DailyLog {
  dateString: string; // YYYY-MM-DD
  logs: GoalLog[];
}

export interface User {
  id: string;
  name: string;
  createdAt: number;
}

export interface ConsistencyStatus {
  isWeek1: boolean;
  hasConsistencyMilestone: boolean;
  maxGoals: number;
  currentActive: number;
}
