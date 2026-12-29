export interface Habit {
  id: string;
  name: string;
  createdAt: string;
  completedDates: string[];
  activeDays?: number[];
  scheduleStartsAt?: string;
}