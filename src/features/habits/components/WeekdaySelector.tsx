import { WEEKDAYS } from "../utils/schedule";

interface WeekdaySelectorProps {
  selectedDays: number[];
  onChange: (selectedDays: number[]) => void;
  label: string;
}

export default function WeekdaySelector({
  selectedDays,
  onChange,
  label,
}: WeekdaySelectorProps) {
  return (
    <div className="space-y-1">
      <span className="text-caption tracking-[0.8px] text-habit-dim">
        {label}
      </span>
      <div className="flex flex-wrap gap-1" role="group" aria-label={label}>
        {WEEKDAYS.map(({ day, short, label: dayLabel }) => {
          const isSelected = selectedDays.includes(day);

          return (
            <button
              className={`min-h-9 min-w-9 cursor-pointer border px-1.5 text-caption ${
                isSelected
                  ? "border-habit-cyan-bright bg-habit-cyan-fill text-habit-cyan-light"
                  : "border-habit-check-border bg-[#091018] text-habit-muted"
              }`}
              type="button"
              key={day}
              aria-label={dayLabel}
              aria-pressed={isSelected}
              onClick={() =>
                onChange(
                  isSelected
                    ? selectedDays.filter((selectedDay) => selectedDay !== day)
                    : [...selectedDays, day].sort((a, b) => a - b),
                )
              }
            >
              {short}
            </button>
          );
        })}
      </div>
    </div>
  );
}
