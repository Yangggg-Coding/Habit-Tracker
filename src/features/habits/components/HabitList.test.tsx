import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Habit } from "../types/habit";
import HabitList from "./HabitList";

afterEach(() => {
  vi.unstubAllGlobals();
});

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
        onUpdateOptions={vi.fn().mockReturnValue(true)}
        onArchiveHabit={vi.fn()}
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

  it("allows an existing habit to switch to selected weekdays", async () => {
    const today = new Date();
    const todayKey = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0"),
    ].join("-");
    const onUpdateOptions = vi.fn().mockReturnValue(true);
    const notification = vi.fn();
    Object.assign(notification, { permission: "granted" });
    vi.stubGlobal("Notification", notification);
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
        onUpdateOptions={onUpdateOptions}
        onArchiveHabit={vi.fn()}
        onDeleteHabit={vi.fn()}
        onToggleHabit={vi.fn()}
      />,
    );

    fireEvent.click(
      screen.getAllByRole("button", { name: "Edit schedule for Read" })[0],
    );
    const dialog = screen.getByRole("dialog", { name: "Settings for Read" });
    fireEvent.click(within(dialog).getByRole("button", { name: "Sunday" }));
    fireEvent.change(within(dialog).getByLabelText("Weekly target"), {
      target: { value: "2" },
    });
    fireEvent.change(within(dialog).getByLabelText("Habit category"), {
      target: { value: "Study" },
    });
    fireEvent.change(within(dialog).getByLabelText("Reminder time"), {
      target: { value: "08:30" },
    });
    fireEvent.click(within(dialog).getByRole("button", { name: "Save settings" }));

    await waitFor(() => {
      expect(onUpdateOptions).toHaveBeenCalledWith("habit-1", {
        activeDays: [1, 2, 3, 4, 5, 6],
        weeklyTarget: 2,
        category: "Study",
        reminderTime: "08:30",
      });
    });
  });
});
