import { useState } from "react";
import type { FormEvent } from "react";

interface AddHabitFromProps {
  onAdd: (name: string) => void;
}

export default function AddHabitForm({ onAdd }: AddHabitFromProps) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const trimmedName = name.trim();

    if (!trimmedName) {
      setError("Please enter a habit name.");
      return;
    }
    onAdd(trimmedName);

    setName("");
    setError("");
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <label
        htmlFor="habit-name"
        className="block text-sm font-medium text-grey-700"
      >
        Habit name
      </label>

      <div className="flex gap-2">
        <input
          id="habit-name"
          type="text"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError("");
          }}
          placeholder="E.g Read 20 pages"
          maxLength={50}
          className="min-w-0 flex-1 rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />

        <button
          type="submit"
          className="rounded-lg bg-blue-600 px-5 py-3 font-md text-white transition hover:bg-blue-700"
        >
          Add Habit
        </button>
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}
    </form>
  );
}
