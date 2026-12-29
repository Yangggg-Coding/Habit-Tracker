import { ArchiveRestore, Trash2 } from "lucide-react";
import type { Habit } from "../types/habit";

interface ArchivedHabitListProps {
  habits: Habit[];
  onRestore: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function ArchivedHabitList({
  habits,
  onRestore,
  onDelete,
}: ArchivedHabitListProps) {
  function deletePermanently(habit: Habit) {
    if (
      window.confirm(
        `Permanently delete "${habit.name}" and all of its check-in history?`,
      )
    ) {
      onDelete(habit.id);
    }
  }

  if (habits.length === 0) {
    return (
      <p className="m-0 grid min-h-32 place-items-center border-b border-habit-grid text-meta text-habit-muted">
        No archived habits.
      </p>
    );
  }

  return (
    <section aria-label="Archived habits" className="divide-y divide-habit-grid">
      {habits.map((habit) => (
        <div
          className="flex min-h-14 items-center gap-2 px-2"
          key={habit.id}
        >
          <div className="min-w-0 flex-1">
            <h3 className="m-0 truncate text-cell text-[#c7d1dc]">
              {habit.name}
            </h3>
            <p className="mb-0 mt-1 text-caption text-habit-dim">
              Archived {habit.archivedAt}
              {habit.category ? ` · ${habit.category}` : ""}
            </p>
          </div>
          <button
            className="grid min-h-10 shrink-0 cursor-pointer place-items-center gap-1 border border-habit-check-border bg-[#173344] px-2 text-caption text-[#b8d5e1] sm:flex"
            type="button"
            aria-label={`Restore ${habit.name}`}
            onClick={() => onRestore(habit.id)}
          >
            <ArchiveRestore size={15} aria-hidden="true" />
            <span>Restore</span>
          </button>
          <button
            className="grid min-h-10 shrink-0 cursor-pointer place-items-center gap-1 border border-[#8f4545] bg-[#52282a] px-2 text-caption text-[#ffd0cc] sm:flex"
            type="button"
            aria-label={`Permanently delete ${habit.name}`}
            onClick={() => deletePermanently(habit)}
          >
            <Trash2 size={15} aria-hidden="true" />
            <span>Delete</span>
          </button>
        </div>
      ))}
    </section>
  );
}
