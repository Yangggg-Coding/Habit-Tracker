interface DashboardFooterProps {
  onRangeChange: (range: string) => void;
  onAddFormChange: (visible: boolean) => void;
}

export default function DashboardFooter({
  onRangeChange,
  onAddFormChange,
}: DashboardFooterProps) {
  return (
    <footer className="mt-[14px] flex min-h-[79px] flex-wrap items-center gap-x-[25px] gap-y-[14px] border-y border-habit-grid px-[10px] py-[12px] lg:gap-x-[42px]">
      {[
        ["Daily", "• 30 Daily Habits"],
        ["Monthly", "• 12 Monthly Goals"],
        ["Trends", "• Streak Tracking"],
        ["Trends", "• Trends & History"],
      ].map(([range, label]) => (
        <button key={label} type="button" className="cursor-pointer border-0 bg-transparent p-0 text-[9px] tracking-[0.2px] text-habit-muted" onClick={() => onRangeChange(range)}>
          {label}
        </button>
      ))}
      <button type="button" className="cursor-pointer border-0 bg-transparent p-0 text-[9px] tracking-[0.2px] text-[#71879a]" onClick={() => onAddFormChange(true)}>• Add Habit</button>
      <button type="button" className="cursor-pointer border-0 bg-transparent p-0 text-[9px] tracking-[0.2px] text-[#71879a]" onClick={() => onRangeChange("Welcome")}>• 100% Offline</button>
      <button type="button" className="cursor-pointer border-0 bg-transparent p-0 text-[9px] tracking-[0.2px] text-[#71879a]" onClick={() => window.print()}>• Export / Import</button>
    </footer>
  );
}
