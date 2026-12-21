import { useState } from "react";
import { useHabits } from "../features/habits/hooks/useHabits";
import HabitHeader from "../components/HabitHeader";
import HabitTerminal from "../components/HabitTerminal";
import DashboardFooter from "../components/DashboardFooter";
import type { Habit } from "../features/habits/types/habit";

const SAMPLE_HABITS = [
  "Morning Meditation",
  "Exercise 30 min",
  "Read 30 min",
  "Drink 2L Water",
  "Journal",
  "Cold Shower",
];

export default function DashboardPage() {
  const { habits, addHabit, toggleHabitCompletion } = useHabits();
  const [activeRange, setActiveRange] = useState("Monthly");
  const [showAddForm, setShowAddForm] = useState(false);

  const displayHabits: Habit[] =
    habits.length > 0
      ? habits
      : SAMPLE_HABITS.map((name, index) => ({
          id: `sample-${index}`,
          name,
          createdAt: "",
          completedDates: [],
        }));

  return (
    <main className="min-h-screen overflow-x-hidden bg-habit-canvas bg-size[60px_60px,60px_60px,auto] px-2.5 py-4.5font-ui text-habit-ink md:px-8.5 md:py-7.75">
      <div className="mx-auto w-full max-w-343">
        <HabitHeader />
        <HabitTerminal
          habits={displayHabits}
          activeRange={activeRange}
          showAddForm={showAddForm}
          onRangeChange={setActiveRange}
          onAddFormChange={setShowAddForm}
          onAddHabit={addHabit}
          onToggleHabit={toggleHabitCompletion}
        />
        <DashboardFooter
          onRangeChange={setActiveRange}
          onAddFormChange={setShowAddForm}
        />
      </div>
    </main>
  );
}