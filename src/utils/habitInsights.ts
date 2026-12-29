import type { Habit } from "../features/habits/types/habit";
import { isHabitScheduledOnDateKey } from "../features/habits/utils/schedule";

export interface HabitInsight {
  habit: Habit;
  currentStreak: number;
  longestStreak: number;
  weeklyCompletions: number;
  monthlyRate: number;
  monthlyCompletions: number;
  monthlyMisses: number;
}

export interface HabitInsights {
  habits: HabitInsight[];
  monthlyRate: number;
  monthlyCompletions: number;
  monthlyMisses: number;
  mostConsistent: HabitInsight | null;
}

function dayNumber(dateKey: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) {
    return null;
  }

  const timestamp = Date.parse(`${dateKey}T00:00:00Z`);
  if (!Number.isFinite(timestamp)) {
    return null;
  }

  const date = new Date(timestamp);
  return date.toISOString().slice(0, 10) === dateKey
    ? Math.floor(timestamp / 86_400_000)
    : null;
}

function dateKeyFromNumber(number: number): string {
  return new Date(number * 86_400_000).toISOString().slice(0, 10);
}

function isScheduledNumber(habit: Habit, number: number): boolean {
  return isHabitScheduledOnDateKey(habit, dateKeyFromNumber(number));
}

function previousScheduledNumber(habit: Habit, number: number): number {
  for (let offset = 1; offset <= 7; offset += 1) {
    const candidate = number - offset;
    if (isScheduledNumber(habit, candidate)) {
      return candidate;
    }
  }
  return number - 1;
}

function nextScheduledNumber(habit: Habit, number: number): number {
  for (let offset = 1; offset <= 7; offset += 1) {
    const candidate = number + offset;
    if (isScheduledNumber(habit, candidate)) {
      return candidate;
    }
  }
  return number + 1;
}

function getStreaks(habit: Habit, todayNumber: number) {
  const dates = [
    ...new Set(
      habit.completedDates
        .map((date) => ({ date, number: dayNumber(date) }))
        .filter(
          (entry): entry is { date: string; number: number } =>
            entry.number !== null &&
            entry.number <= todayNumber &&
            isScheduledNumber(habit, entry.number),
        )
        .map((entry) => entry.number),
    ),
  ].sort((a, b) => a - b);

  let longestStreak = 0;
  let runningStreak = 0;
  let previousDate: number | null = null;

  for (const date of dates) {
    runningStreak =
      previousDate !== null &&
      date === nextScheduledNumber(habit, previousDate)
        ? runningStreak + 1
        : 1;
    longestStreak = Math.max(longestStreak, runningStreak);
    previousDate = date;
  }

  let currentStreak = 0;
  const completedNumbers = new Set(dates);
  let latestScheduledDate = todayNumber;
  if (
    !isScheduledNumber(habit, todayNumber) ||
    !completedNumbers.has(todayNumber)
  ) {
    latestScheduledDate = previousScheduledNumber(habit, todayNumber);
  }

  if (completedNumbers.has(latestScheduledDate)) {
    currentStreak = 1;
    let expectedDate = previousScheduledNumber(habit, latestScheduledDate);
    while (completedNumbers.has(expectedDate)) {
      currentStreak += 1;
      expectedDate = previousScheduledNumber(habit, expectedDate);
    }
  }

  return { currentStreak, longestStreak };
}

export function getHabitInsights(
  habits: Habit[],
  today = new Date(),
): HabitInsights {
  const todayKey = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");
  const todayNumber = dayNumber(todayKey);
  if (todayNumber === null) {
    throw new Error("Unable to calculate habit insights for the current date.");
  }

  const monthStartKey = `${todayKey.slice(0, 7)}-01`;
  const monthStartNumber = dayNumber(monthStartKey);
  if (monthStartNumber === null) {
    throw new Error("Unable to calculate the start of the current month.");
  }
  const todayWeekday = new Date(todayNumber * 86_400_000).getUTCDay();
  const weekStartNumber = todayNumber - ((todayWeekday + 6) % 7);

  let totalEligibleDays = 0;
  let totalMissedCheckIns = 0;
  let monthlyCompletions = 0;
  let mostConsistent: HabitInsight | null = null;

  const habitInsights = habits.map((habit): HabitInsight => {
    const createdAtNumber = dayNumber(habit.createdAt);
    const eligibleStart = Math.max(
      monthStartNumber,
      createdAtNumber ?? monthStartNumber,
    );
    const eligibleDateNumbers: number[] = [];
    for (let number = eligibleStart; number <= todayNumber; number += 1) {
      if (isScheduledNumber(habit, number)) {
        eligibleDateNumbers.push(number);
      }
    }
    const eligibleDays = eligibleDateNumbers.length;
    const pastDueDays = eligibleDateNumbers.filter(
      (number) => number < todayNumber,
    ).length;
    const monthDates = new Set(
      habit.completedDates.filter((date) => {
        const number = dayNumber(date);
        return (
          number !== null &&
          number >= eligibleStart &&
          number <= todayNumber &&
          isScheduledNumber(habit, number)
        );
      }),
    );
    const completions = monthDates.size;
    const pastDueCompletions = [...monthDates].filter(
      (date) => (dayNumber(date) ?? todayNumber) < todayNumber,
    ).length;
    const missedCheckIns = Math.max(0, pastDueDays - pastDueCompletions);
    const monthlyRate = eligibleDays
      ? Math.round((completions / eligibleDays) * 100)
      : 0;
    const weeklyCompletions = new Set(
      habit.completedDates.filter((date) => {
        const number = dayNumber(date);
        return (
          number !== null &&
          number >= Math.max(weekStartNumber, createdAtNumber ?? weekStartNumber) &&
          number <= todayNumber &&
          isScheduledNumber(habit, number)
        );
      }),
    ).size;
    const streaks = getStreaks(habit, todayNumber);

    totalEligibleDays += eligibleDays;
    totalMissedCheckIns += missedCheckIns;
    monthlyCompletions += completions;

    const insight = {
      habit,
      ...streaks,
      weeklyCompletions,
      monthlyRate,
      monthlyCompletions: completions,
      monthlyMisses: missedCheckIns,
    };

    if (
      eligibleDays > 0 &&
      (!mostConsistent || monthlyRate > mostConsistent.monthlyRate)
    ) {
      mostConsistent = insight;
    }

    return insight;
  });

  return {
    habits: habitInsights,
    monthlyRate: totalEligibleDays
      ? Math.round((monthlyCompletions / totalEligibleDays) * 100)
      : 0,
    monthlyCompletions,
    monthlyMisses: totalMissedCheckIns,
    mostConsistent,
  };
}
