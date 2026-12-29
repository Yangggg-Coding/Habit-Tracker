import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Habit } from "../features/habits/types/habit";
import HabitTerminal from "./HabitTerminal";

describe("HabitTerminal category filter", () => {
  it("limits the visible habit views to the selected category", () => {
    const habits: Habit[] = [
      {
        id: "read",
        name: "Read",
        createdAt: "2024-01-01",
        completedDates: [],
        category: "Health",
      },
      {
        id: "write",
        name: "Write",
        createdAt: "2024-01-01",
        completedDates: [],
        category: "Work",
      },
    ];
    render(
      <HabitTerminal
        habits={habits}
        archivedHabits={[]}
        activeRange="Monthly"
        showAddForm={false}
        onRangeChange={vi.fn()}
        onAddFormChange={vi.fn()}
        onAddHabit={vi.fn().mockReturnValue(true)}
        onUpdateHabit={vi.fn()}
        onUpdateOptions={vi.fn().mockReturnValue(true)}
        onArchiveHabit={vi.fn()}
        onRestoreHabit={vi.fn()}
        onDeleteHabit={vi.fn()}
        onToggleHabit={vi.fn()}
      />,
    );

    fireEvent.change(screen.getByLabelText("Filter habits by category"), {
      target: { value: "Health" },
    });

    expect(
      screen.getByRole("region", { name: "Read monthly check-ins" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("region", { name: "Write monthly check-ins" }),
    ).toBeNull();
  });
});
