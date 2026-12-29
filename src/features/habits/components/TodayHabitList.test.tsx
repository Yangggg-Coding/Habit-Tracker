import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Habit } from "../types/habit";
import TodayHabitList from "./TodayHabitList";

describe("TodayHabitList", () => {
  it("toggles today's check-in and excludes habits created in the future", () => {
    const onToggleHabit = vi.fn();
    const habits: Habit[] = [
      {
        id: "current",
        name: "Read",
        createdAt: "2000-01-01",
        completedDates: [],
      },
      {
        id: "future",
        name: "Future habit",
        createdAt: "2999-01-01",
        completedDates: [],
      },
    ];
    render(<TodayHabitList habits={habits} onToggleHabit={onToggleHabit} />);

    const checkIn = screen.getByRole("button", { name: /Read/ });
    expect(screen.queryByRole("button", { name: /Future habit/ })).toBeNull();
    fireEvent.click(checkIn);

    expect(onToggleHabit).toHaveBeenCalledWith(
      "current",
      expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
    );
  });
});
