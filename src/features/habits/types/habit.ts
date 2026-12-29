export interface Habit {
  id: string;
  name: string;
  createdAt: string;
  completedDates: string[];
  activeDays?: number[];
  scheduleStartsAt?: string;
  scheduleHistory?: HabitSchedulePeriod[];
  weeklyTarget?: number;
  category?: string;
  reminderTime?: string;
  archivedAt?: string;
}

export interface HabitSchedulePeriod {
  startsAt: string;
  activeDays: number[];
}

export interface HabitOptions {
  activeDays: number[];
  weeklyTarget?: number;
  category?: string;
  reminderTime?: string;
}