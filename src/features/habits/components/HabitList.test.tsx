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
        onUpdateSchedule={vi.fn()}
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

  it("allows an existing habit to switch to selected weekdays", () => {
    const today = new Date();
    const todayKey = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0"),
    ].join("-");
    const onUpdateSchedule = vi.fn();
    render(
      <HabitList
        habits={[
          {
            id: "habit-1",
            name: "Read",
            createdAt: todayKey,
            completedDates: [],
          },
        ]}
        onUpdateHabit={vi.fn()}
        onUpdateSchedule={onUpdateSchedule}
        onDeleteHabit={vi.fn()}
        onToggleHabit={vi.fn()}
      />,
    );

    fireEvent.click(
      screen.getAllByRole("button", { name: "Edit schedule for Read" })[0],
    );
    const dialog = screen.getByRole("dialog", { name: "Schedule for Read" });
    fireEvent.click(within(dialog).getByRole("button", { name: "Sunday" }));
    fireEvent.click(
      within(dialog).getByRole("button", { name: "Save schedule" }),
    );

    expect(onUpdateSchedule).toHaveBeenCalledWith(
      "habit-1",
      [1, 2, 3, 4, 5, 6],
    );
  });
});
