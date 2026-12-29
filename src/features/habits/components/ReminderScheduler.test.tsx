import { act, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Habit } from "../types/habit";
import ReminderScheduler from "./ReminderScheduler";

describe("ReminderScheduler", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("notifies once at the configured time on a scheduled day", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2024, 4, 8, 7, 59, 0));
    const notification = vi.fn();
    Object.assign(notification, { permission: "granted" });
    vi.stubGlobal("Notification", notification);

    const habit: Habit = {
      id: "habit-1",
      name: "Read",
      createdAt: "2024-05-01",
      completedDates: [],
      activeDays: [3],
      scheduleStartsAt: "2024-05-01",
      reminderTime: "08:00",
    };
    render(<ReminderScheduler habits={[habit]} />);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(60_000);
    });

    expect(notification).toHaveBeenCalledOnce();
    expect(notification).toHaveBeenCalledWith(
      "Habit reminder: Read",
      expect.objectContaining({ tag: "habit-reminder-habit-1" }),
    );
  });

  it("skips completed, archived, and unscheduled habits", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2024, 4, 8, 8, 0, 0));
    const notification = vi.fn();
    Object.assign(notification, { permission: "granted" });
    vi.stubGlobal("Notification", notification);

    const habit = (id: string, updates: Partial<Habit> = {}): Habit => ({
      id,
      name: id,
      createdAt: "2024-05-01",
      completedDates: [],
      activeDays: [3],
      scheduleStartsAt: "2024-05-01",
      reminderTime: "08:00",
      ...updates,
    });
    render(
      <ReminderScheduler
        habits={[
          habit("completed", { completedDates: ["2024-05-08"] }),
          habit("archived", { archivedAt: "2024-05-02" }),
          habit("not-scheduled", { activeDays: [4] }),
        ]}
      />,
    );

    expect(notification).not.toHaveBeenCalled();
  });
});
