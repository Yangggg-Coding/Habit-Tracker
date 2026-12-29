import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Habit } from "../features/habits/types/habit";
import DashboardFooter from "./DashboardFooter";

const sampleHabit: Habit = {
  id: "habit-1",
  name: "Read",
  createdAt: "2024-05-01",
  completedDates: ["2024-05-02"],
};

describe("DashboardFooter import", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("replaces habits after confirming a valid JSON backup", async () => {
    const onImportHabits = vi.fn();
    vi.spyOn(window, "confirm").mockReturnValue(true);
    render(
      <DashboardFooter
        habits={[]}
        onRangeChange={vi.fn()}
        onAddFormChange={vi.fn()}
        onImportHabits={onImportHabits}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Export / Import" }));
    const input = screen.getByLabelText("Import JSON backup");
    const file = new File([JSON.stringify([sampleHabit])], "backup.json", {
      type: "application/json",
    });
    Object.defineProperty(file, "text", {
      value: async () => JSON.stringify([sampleHabit]),
    });

    fireEvent.change(input, { target: { files: [file] } });

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Imported 1 habits successfully.",
    );
    expect(onImportHabits).toHaveBeenCalledWith([sampleHabit]);
  });

  it("keeps current habits if the import is declined", () => {
    const onImportHabits = vi.fn();
    vi.spyOn(window, "confirm").mockReturnValue(false);
    render(
      <DashboardFooter
        habits={[]}
        onRangeChange={vi.fn()}
        onAddFormChange={vi.fn()}
        onImportHabits={onImportHabits}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Export / Import" }));
    const input = screen.getByLabelText("Import JSON backup");
    const file = new File([JSON.stringify([sampleHabit])], "backup.json", {
      type: "application/json",
    });
    fireEvent.change(input, { target: { files: [file] } });

    expect(onImportHabits).not.toHaveBeenCalled();
  });
});
