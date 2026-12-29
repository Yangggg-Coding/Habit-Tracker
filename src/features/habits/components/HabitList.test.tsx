import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Habit } from "../types/habit";
import HabitList from "./HabitList";

describe("HabitList mobile calendar", () => {
  it("toggles a day from the per-habit monthly calendar", () => {
    const today = new Date();
    const todayKey = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0"),
    ].join("-");
    const habit: Habit = {
      id: "habit-1",
      name: "Read",
      createdAt: todayKey,
      completedDates: [],
    };
    const onToggleHabit = vi.fn();

    render(
      <HabitList
        habits={[habit]}
        onUpdateHabit={vi.fn()}
        onDeleteHabit={vi.fn()}
        onToggleHabit={onToggleHabit}
      />,
    );

    const mobileCalendar = screen.getByRole("region", {
      name: "Read monthly check-ins",
    });
    const todayButton = within(mobileCalendar).getByRole("button", {
      name: `Read ${today.toLocaleDateString()}`,
    });
    fireEvent.click(todayButton);

    expect(onToggleHabit).toHaveBeenCalledWith("habit-1", todayKey);
  });
});
