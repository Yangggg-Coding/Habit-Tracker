import { useState } from "react";
import { useHabits } from "../features/habits/hooks/useHabits";
import HabitHeader from "../components/HabitHeader";
import HabitTerminal from "../components/HabitTerminal";
import DashboardFooter from "../components/DashboardFooter";
import ReminderScheduler from "../features/habits/components/ReminderScheduler";

export default function DashboardPage() {
  const {
    habits,
    addHabit,
    updateHabit,
    updateHabitOptions,
    deleteHabit,
    archiveHabit,
    restoreHabit,
    replaceHabits,
    toggleHabitCompletion,
  } = useHabits();
  const [activeRange, setActiveRange] = useState("Monthly");
  const [showAddForm, setShowAddForm] = useState(false);
  const activeHabits = habits.filter((habit) => !habit.archivedAt);
  const archivedHabits = habits.filter((habit) => Boolean(habit.archivedAt));

  return (
    <>
      <ReminderScheduler habits={activeHabits} />
      <main className="min-h-screen overflow-x-hidden bg-habit-canvas bg-size[60px_60px,60px_60px,auto] px-2.5 py-4.5font-ui text-habit-ink md:px-8.5 md:py-7.75">
        <div
          className={`mx-auto w-full max-w-343 ${
            activeRange === "Print Preview" ? "print-mode" : ""
          }`}
        >
          <HabitHeader />
          <HabitTerminal
            habits={activeHabits}
            archivedHabits={archivedHabits}
            activeRange={activeRange}
            showAddForm={showAddForm}
            onRangeChange={setActiveRange}
            onAddFormChange={setShowAddForm}
            onAddHabit={addHabit}
            onUpdateHabit={updateHabit}
            onUpdateOptions={updateHabitOptions}
            onArchiveHabit={archiveHabit}
            onRestoreHabit={restoreHabit}
            onDeleteHabit={deleteHabit}
            onToggleHabit={toggleHabitCompletion}
          />
          <DashboardFooter
            habits={habits}
            onRangeChange={setActiveRange}
            onAddFormChange={setShowAddForm}
            onImportHabits={replaceHabits}
          />
        </div>
      </main>
    </>
  );
}