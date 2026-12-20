import "./App.css";
import { useHabits } from "./features/habits/hooks/useHabits";
import { getTodayDate } from "./utils/date";

function App() {
  const { habits, addHabit, updateHabit, deleteHabit, toggleHabitCompletion } =
    useHabits();
  return (
    <main>
      <h1>My habit Tracker</h1>

      <button onClick={() => addHabit("Read Book")}>Add Habit</button>

      {habits.map((habit) => (
        <div key={habit.id}>
          <h2>{habit.name}</h2>
          <button onClick={() => toggleHabitCompletion(habit.id)}>
            Complete / Undo
          </button>

          <button onClick={() => updateHabit(habit.id, " Study React")}>
            Edit
          </button>

          <button onClick={() => deleteHabit(habit.id)}>Delete</button>
          <p>
            {habit.completedDates.includes(getTodayDate())
              ? "Completed today"
              : "Not completed today"}
          </p>
        </div>
      ))}
    </main>
  );
}

export default App;
