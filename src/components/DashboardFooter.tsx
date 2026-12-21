interface DashboardFooterProps {
  onRangeChange: (range: string) => void;
  onAddFormChange: (visible: boolean) => void;
}

export default function DashboardFooter({
  onRangeChange,
  onAddFormChange,
}: DashboardFooterProps) {
  return (
    <footer className="feature-strip">
      <button type="button" onClick={() => onRangeChange("Daily")}>• 30 Daily Habits</button>
      <button type="button" onClick={() => onRangeChange("Monthly")}>• 12 Monthly Goals</button>
      <button type="button" onClick={() => onRangeChange("Trends")}>• Streak Tracking</button>
      <button type="button" onClick={() => onRangeChange("Trends")}>• Trends &amp; History</button>
      <button type="button" onClick={() => onAddFormChange(true)}>• Add Habit</button>
      <button type="button" onClick={() => onRangeChange("Welcome")}>• 100% Offline</button>
      <button type="button" onClick={() => window.print()}>• Export / Import</button>
    </footer>
  );
}
