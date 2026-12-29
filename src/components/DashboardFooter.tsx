import { useRef, useState } from "react";
import type { ChangeEvent } from "react";
import {
  Archive,
  CalendarDays,
  ChartNoAxesCombined,
  Download,
  Flame,
  Plus,
  Printer,
  Target,
} from "lucide-react";
import type { Habit } from "../features/habits/types/habit";
import { isHabitArray } from "../features/habits/services/habitStorage";
import { getTodayDate } from "../utils/date";

interface DashboardFooterProps {
  habits: Habit[];
  onRangeChange: (range: string) => void;
  onAddFormChange: (visible: boolean) => void;
  onImportHabits: (habits: Habit[]) => void;
}

export default function DashboardFooter({
  habits,
  onRangeChange,
  onAddFormChange,
  onImportHabits,
}: DashboardFooterProps) {
  const [transferOpen, setTransferOpen] = useState(false);
  const [transferMessage, setTransferMessage] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const actions = [
    {
      label: "Daily Check-ins",
      icon: CalendarDays,
      onClick: () => onRangeChange("Daily"),
    },
    {
      label: "Monthly Habit Grid",
      icon: Target,
      onClick: () => onRangeChange("Monthly"),
    },
    {
      label: "Streak Tracking",
      icon: Flame,
      onClick: () => onRangeChange("Trends"),
    },
    {
      label: "Trends & History",
      icon: ChartNoAxesCombined,
      onClick: () => onRangeChange("Trends"),
    },
    {
      label: "Print Preview",
      icon: Printer,
      onClick: () => onRangeChange("Print Preview"),
    },
    {
      label: "Archived Habits",
      icon: Archive,
      onClick: () => onRangeChange("Archived"),
    },
    {
      label: "Add Habit",
      icon: Plus,
      onClick: () => onAddFormChange(true),
    },
    {
      label: "Export / Import",
      icon: Download,
      onClick: () => {
        setTransferMessage("");
        setTransferOpen(true);
      },
    },
  ];

  function exportHabits() {
    const data = new Blob([JSON.stringify(habits, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(data);
    const link = document.createElement("a");
    link.href = url;
    link.download = `habit-tracker-${getTodayDate()}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setTransferMessage("Your habits were exported as a JSON file.");
  }

  async function importHabits(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;

    if (
      !window.confirm(
        "Importing this file will replace all habits currently saved in this browser. Continue?",
      )
    ) {
      return;
    }

    try {
      const importedData: unknown = JSON.parse(await file.text());
      if (!isHabitArray(importedData)) {
        setTransferMessage(
          "Import failed: this file is not a valid Habit Tracker JSON export.",
        );
        return;
      }

      onImportHabits(importedData);
      setTransferMessage(`Imported ${importedData.length} habits successfully.`);
    } catch (error) {
      setTransferMessage(
        error instanceof Error
          ? `Import failed: ${error.message}`
          : "Import failed because the file could not be read.",
      );
    }
  }

  return (
    <>
    <footer className="mt-5 border-t border-habit-grid pt-4 pb-2">
      <div className="mb-3 flex items-center justify-between gap-3 px-0.5">
        <h2 className="m-0 text-caption font-medium tracking-[1.4px] text-habit-dim">
          QUICK ACCESS
        </h2>
        <span className="text-caption tracking-[0.8px] text-habit-dim">
          YOUR HABIT WORKSPACE
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-7">
        {actions.map(({ label, icon: Icon, onClick }) => (
          <button
            key={label}
            type="button"
            className="group flex min-h-13 min-w-0 cursor-pointer items-center gap-2.5 rounded-sm border border-habit-border bg-habit-panel/65 px-2.5 py-2 text-left text-meta text-habit-muted transition-colors hover:border-habit-check-border hover:bg-habit-panel-soft hover:text-habit-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-habit-cyan sm:px-3"
            onClick={onClick}
          >
            <span className="grid size-8 shrink-0 place-items-center border border-habit-grid bg-habit-shell text-habit-cyan transition-colors group-hover:border-habit-check-border">
              <Icon size={15} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <span className="min-w-0 leading-tight">{label}</span>
          </button>
        ))}
      </div>
    </footer>
      {transferOpen && (
        <div
          className="print-hidden fixed inset-0 z-50 grid place-items-center bg-[#061018]/75 px-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setTransferOpen(false);
            }
          }}
        >
          <section
            className="w-full max-w-md border border-habit-border bg-habit-panel p-4 shadow-terminal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="data-transfer-title"
          >
            <h2
              id="data-transfer-title"
              className="m-0 text-cell text-[#d7e3ed]"
            >
              Export or import habits
            </h2>
            <p className="mt-2 text-meta text-habit-muted">
              Save a JSON backup or restore habits from a previous export.
              Importing replaces your current habits.
            </p>
            <input
              ref={fileInputRef}
              className="hidden"
              aria-label="Import JSON backup"
              type="file"
              accept=".json,application/json"
              onChange={importHabits}
            />
            <div className="mt-4 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                className="cursor-pointer border border-habit-check-border bg-[#173344] px-3 py-1.75 text-caption text-[#b8d5e1]"
                onClick={exportHabits}
              >
                Export JSON
              </button>
              <button
                type="button"
                className="cursor-pointer border border-habit-check-border bg-[#173344] px-3 py-1.75 text-caption text-[#b8d5e1]"
                onClick={() => fileInputRef.current?.click()}
              >
                Import JSON
              </button>
              <button
                type="button"
                className="cursor-pointer border border-habit-check-border bg-[#173344] px-3 py-1.75 text-caption text-[#b8d5e1]"
                onClick={() => setTransferOpen(false)}
              >
                Close
              </button>
            </div>
            {transferMessage && (
              <p
                className="mb-0 mt-3 text-meta text-habit-cyan"
                role="status"
                aria-live="polite"
              >
                {transferMessage}
              </p>
            )}
          </section>
        </div>
      )}
    </>
  );
}
