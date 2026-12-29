import type { Habit } from "../types/habit";
import { getHabitInsights } from "../../../utils/habitInsights";

interface HabitInsightsViewProps {
  habits: Habit[];
}

export default function HabitInsightsView({
  habits,
}: HabitInsightsViewProps) {
  const insights = getHabitInsights(habits);

  if (habits.length === 0) {
    return (
      <div className="grid min-h-40 place-items-center border-b border-habit-grid px-4 text-center text-meta text-habit-muted">
        Add a habit and start checking it off to see your progress insights.
      </div>
    );
  }

  return (
    <section className="space-y-4 border-b border-habit-grid py-4">
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
        <InsightSummary label="MONTHLY COMPLETION" value={`${insights.monthlyRate}%`} />
        <InsightSummary
          label="CHECK-INS THIS MONTH"
          value={String(insights.monthlyCompletions)}
        />
        <InsightSummary label="MISSED CHECK-INS" value={String(insights.monthlyMisses)} />
        <InsightSummary
          label="MOST CONSISTENT"
          value={insights.mostConsistent?.habit.name ?? "—"}
        />
      </div>

      <div>
        <div className="mb-2 grid grid-cols-[minmax(0,1fr)_4rem_4rem_4.5rem_4.5rem] gap-1 border-b border-habit-grid pb-2 text-[10px] tracking-[0.7px] text-habit-dim sm:grid-cols-[minmax(0,1fr)_5rem_5rem_5.5rem_6rem]">
          <span>HABIT</span>
          <span className="text-right">CURRENT</span>
          <span className="text-right">BEST</span>
          <span className="text-right">WEEKLY</span>
          <span className="text-right">THIS MONTH</span>
        </div>
        <div className="space-y-1">
          {insights.habits.map((insight) => (
            <div
              className="grid grid-cols-[minmax(0,1fr)_4rem_4rem_4.5rem_4.5rem] items-center gap-1 py-2 text-caption text-[#c7d1dc] sm:grid-cols-[minmax(0,1fr)_5rem_5rem_5.5rem_6rem]"
              key={insight.habit.id}
            >
              <span className="min-w-0 truncate" title={insight.habit.name}>
                {insight.habit.name}
              </span>
              <span className="text-right text-habit-cyan">
                {insight.currentStreak}{" "}
                {insight.currentStreak === 1 ? "check-in" : "check-ins"}
              </span>
              <span className="text-right text-habit-muted">
                {insight.longestStreak}{" "}
                {insight.longestStreak === 1 ? "check-in" : "check-ins"}
              </span>
              <span className="text-right text-habit-cyan">
                {insight.habit.weeklyTarget
                  ? `${insight.weeklyCompletions}/${insight.habit.weeklyTarget}`
                  : "—"}
              </span>
              <span className="text-right text-habit-cyan">
                {insight.monthlyRate}%
              </span>
            </div>
          ))}
        </div>
      </div>
      <p className="m-0 text-[11px] leading-relaxed text-habit-dim">
        Streaks count consecutive scheduled check-ins, skipping unscheduled
        days. Monthly rates and missed check-ins only include scheduled days
        since each habit was added; missed check-ins exclude today.
      </p>
    </section>
  );
}

function InsightSummary({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-h-16 min-w-0 flex-col gap-1 border border-habit-grid bg-habit-panel-soft/55 p-2.5">
      <span className="text-[9px] tracking-[0.8px] text-habit-dim sm:text-caption">
        {label}
      </span>
      <strong className="truncate text-meta font-medium text-habit-cyan" title={value}>
        {value}
      </strong>
    </div>
  );
}
