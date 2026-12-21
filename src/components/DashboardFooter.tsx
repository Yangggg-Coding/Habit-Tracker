import {
  CalendarDays,
  ChartNoAxesCombined,
  Download,
  Flame,
  Plus,
  Target,
  WifiOff,
} from "lucide-react";

interface DashboardFooterProps {
  onRangeChange: (range: string) => void;
  onAddFormChange: (visible: boolean) => void;
}

export default function DashboardFooter({
  onRangeChange,
  onAddFormChange,
}: DashboardFooterProps) {
  const actions = [
    {
      label: "30 Daily Habits",
      icon: CalendarDays,
      onClick: () => onRangeChange("Daily"),
    },
    {
      label: "12 Monthly Goals",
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
      label: "Add Habit",
      icon: Plus,
      onClick: () => onAddFormChange(true),
    },
    {
      label: "100% Offline",
      icon: WifiOff,
      onClick: () => onRangeChange("Welcome"),
    },
    {
      label: "Export / Import",
      icon: Download,
      onClick: () => window.print(),
    },
  ];

  return (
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
  );
}
