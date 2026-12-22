import type { Habit } from "../features/habits/types/habit";

export interface HabitInsight {
  habit: Habit;
  currentStreak: number;
  longestStreak: number;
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

function getStreaks(completedDates: string[], todayNumber: number) {
  const dates = [
    ...new Set(
      completedDates
        .map((date) => ({ date, number: dayNumber(date) }))
        .filter(
          (entry): entry is { date: string; number: number } =>
            entry.number !== null && entry.number <= todayNumber,
        )
        .map((entry) => entry.number),
    ),
  ].sort((a, b) => a - b);

  let longestStreak = 0;
  let runningStreak = 0;
  let previousDate: number | null = null;

  for (const date of dates) {
    runningStreak =
      previousDate !== null && date === previousDate + 1
        ? runningStreak + 1
        : 1;
    longestStreak = Math.max(longestStreak, runningStreak);
    previousDate = date;
  }

  const latestDate = dates[dates.length - 1];
  let currentStreak = 0;
  if (latestDate !== undefined && latestDate >= todayNumber - 1) {
    let expectedDate = latestDate;
    for (let index = dates.length - 1; index >= 0; index -= 1) {
      if (dates[index] !== expectedDate) {
        break;
      }
      currentStreak += 1;
      expectedDate -= 1;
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
    const eligibleDays = Math.max(0, todayNumber - eligibleStart + 1);
    const pastDueDays = Math.max(0, todayNumber - eligibleStart);
    const monthDates = new Set(
      habit.completedDates.filter((date) => {
        const number = dayNumber(date);
        return number !== null && number >= eligibleStart && number <= todayNumber;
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
    const streaks = getStreaks(habit.completedDates, todayNumber);

    totalEligibleDays += eligibleDays;
    totalMissedCheckIns += missedCheckIns;
    monthlyCompletions += completions;

    const insight = {
      habit,
      ...streaks,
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
