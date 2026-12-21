interface DashboardFooterProps {
  onRangeChange: (range: string) => void;
  onAddFormChange: (visible: boolean) => void;
}

export default function DashboardFooter({
  onRangeChange,
  onAddFormChange,
}: DashboardFooterProps) {
  return (
    <footer className="mt-3.5 flex min-h-40 flex-wrap items-center gap-x-6.25 gap-y-3.5 border-y border-habit-grid px-2.5 py-3 lg:gap-x-10.5">
      {[
        ["Daily", "• 30 Daily Habits"],
        ["Monthly", "• 12 Monthly Goals"],
        ["Trends", "• Streak Tracking"],
        ["Trends", "• Trends & History"],
      ].map(([range, label]) => (
        <button
          key={label}
          type="button"
          className="cursor-pointer border-0 bg-transparent p-0 text-meta tracking-[0.2px] text-habit-muted"
          onClick={() => onRangeChange(range)}
        >
          {label}
        </button>
      ))}
      <button
        type="button"
        className="cursor-pointer border-0 bg-transparent p-0 text-meta tracking-[0.2px] text-habit-muted"
        onClick={() => onAddFormChange(true)}
      >
        • Add Habit
      </button>
      <button
        type="button"
        className="cursor-pointer border-0 bg-transparent p-0 text-meta tracking-[0.2px] text-habit-muted"
        onClick={() => onRangeChange("Welcome")}
      >
        • 100% Offline
      </button>
      <button
        type="button"
        className="cursor-pointer border-0 bg-transparent p-0 text-meta tracking-[0.2px] text-habit-muted"
        onClick={() => window.print()}
      >
        • Export / Import
      </button>
    </footer>
  );
}
