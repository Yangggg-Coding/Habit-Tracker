
import AddHabitForm from "./features/habits/components/AddHabitForm";
import { useHabits } from "./features/habits/hooks/useHabits";

function App() {
  const {
    habits,
    addHabit,
    toggleHabitCompletion,
    deleteHabit,
  } = useHabits();

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-3xl space-y-6">

        <header>
          <h1 className="text-3xl font-bold">
            Habit Tracker
          </h1>

          <p className="mt-2 text-gray-500">
            Build better habits every day.
          </p>
        </header>

        <AddHabitForm onAdd={addHabit} />

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">
            My Habits ({habits.length})
          </h2>

          {habits.length === 0 ? (
            <p className="text-gray-500">
              No habits yet. Add your first habit!
            </p>
          ) : (
            habits.map((habit) => (
              <div
                key={habit.id}
                className="flex items-center justify-between rounded-xl border bg-white p-4"
              >
                <span>{habit.name}</span>

                <div className="flex gap-3">
                  <button
                    onClick={() =>
                      toggleHabitCompletion(habit.id)
                    }
                    className="text-sm font-medium text-blue-600"
                  >
                    {habit.completedDates.includes(
                      new Date().getFullYear() + "-" +
                      String(new Date().getMonth() + 1).padStart(2, "0") + "-" +
                      String(new Date().getDate()).padStart(2, "0")
                    )
                      ? "Undo"
                      : "Complete"}
                  </button>

                  <button
                    onClick={() => deleteHabit(habit.id)}
                    className="text-sm font-medium text-red-500"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </section>

      </div>
    </main>
  );
}

export default App;
