import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Habit } from "../types/habit";
import ArchivedHabitList from "./ArchivedHabitList";

const archivedHabit: Habit = {
  id: "habit-1",
  name: "Read",
  createdAt: "2024-05-01",
  completedDates: ["2024-05-02"],
  archivedAt: "2024-05-03",
};

describe("ArchivedHabitList", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("restores a habit without deleting its history", () => {
    const onRestore = vi.fn();
    render(
      <ArchivedHabitList
        habits={[archivedHabit]}
        onRestore={onRestore}
        onDelete={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Restore Read" }));

    expect(onRestore).toHaveBeenCalledWith("habit-1");
    expect(archivedHabit.completedDates).toEqual(["2024-05-02"]);
  });

  it("requires confirmation before permanently deleting archived history", () => {
    const onDelete = vi.fn();
    vi.spyOn(window, "confirm").mockReturnValue(false);
    render(
      <ArchivedHabitList
        habits={[archivedHabit]}
        onRestore={vi.fn()}
        onDelete={onDelete}
      />,
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Permanently delete Read" }),
    );

    expect(onDelete).not.toHaveBeenCalled();
  });
});
