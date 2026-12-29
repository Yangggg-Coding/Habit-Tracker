import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Habit } from "../types/habit";
import HabitPrintView from "./HabitPrintView";

describe("HabitPrintView", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("shows a historical month grid with eligible completions", () => {
    const now = new Date();
    const previousMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const monthValue = `${previousMonth.getFullYear()}-${String(
      previousMonth.getMonth() + 1,
    ).padStart(2, "0")}`;
    const daysInMonth = new Date(
      previousMonth.getFullYear(),
      previousMonth.getMonth() + 1,
      0,
    ).getDate();
    const habit: Habit = {
      id: "habit-1",
      name: "Read",
      createdAt: `${monthValue}-01`,
      completedDates: [`${monthValue}-02`],
    };

    render(<HabitPrintView habits={[habit]} />);
    fireEvent.change(screen.getByLabelText("Report month"), {
      target: { value: monthValue },
    });

    expect(screen.getByText("HABIT TRACKER · MONTHLY REPORT")).toBeVisible();
    expect(
      screen.getByRole("cell", { name: "Read, day 2: completed" }),
    ).toBeInTheDocument();
    expect(screen.getByText(`1/${daysInMonth}`)).toBeInTheDocument();
  });

  it("opens the browser print dialog from the report", () => {
    const print = vi.spyOn(window, "print").mockImplementation(() => {});
    render(<HabitPrintView habits={[]} />);

    fireEvent.click(
      screen.getByRole("button", { name: "Open print preview" }),
    );

    expect(print).toHaveBeenCalledOnce();
  });
});
