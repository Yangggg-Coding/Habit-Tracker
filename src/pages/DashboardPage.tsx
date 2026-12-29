import { useState } from "react";
import { useHabits } from "../features/habits/hooks/useHabits";
import HabitHeader from "../components/HabitHeader";
import HabitTerminal from "../components/HabitTerminal";
import DashboardFooter from "../components/DashboardFooter";

export default function DashboardPage() {
  const {
    habits,
    addHabit,
    updateHabit,
    updateHabitSchedule,
    deleteHabit,
    replaceHabits,
    toggleHabitCompletion,
  } = useHabits();
  const [activeRange, setActiveRange] = useState("Monthly");
  const [showAddForm, setShowAddForm] = useState(false);

  return (
    <main className="min-h-screen overflow-x-hidden bg-habit-canvas bg-size[60px_60px,60px_60px,auto] px-2.5 py-4.5font-ui text-habit-ink md:px-8.5 md:py-7.75">
      <div
        className={`mx-auto w-full max-w-343 ${
          activeRange === "Print Preview" ? "print-mode" : ""
        }`}
      >
        <HabitHeader />
        <HabitTerminal
          habits={habits}
          activeRange={activeRange}
          showAddForm={showAddForm}
          onRangeChange={setActiveRange}
          onAddFormChange={setShowAddForm}
          onAddHabit={addHabit}
          onUpdateHabit={updateHabit}
          onUpdateSchedule={updateHabitSchedule}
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
  );
}