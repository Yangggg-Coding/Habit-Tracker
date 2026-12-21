export default function HabitHeader() {
  return (
    <>
      <header className="mb-3.75 flex h-6 items-center">
        <div
          className="mr-4.5 grid h-7 w-7 place-items-center border border-habit-check-border bg-linear-to-br from-[#1d96c4] to-[#38bbcf] shadow-brand"
          aria-label="Habit Tracker"
        >
          <span className="h-1.75 w-3 -translate-y-px rotate-45 border-b-[3px] border-l-[3px] border-[#e9ffff]" />
        </div>
        <div className="whitespace-nowrap text-caption uppercase tracking-[1.4px] text-habit-dim sm:tracking-[2px]">
          + DIGITAL DOWNLOAD · SINGLE HTML FILE · NO ACCOUNT
        </div>
      </header>

      <h1 className="m-0 max-w-200 font-ui text-display font-black leading-[0.9] tracking-[1px] text-habit-heading">
        <span>Ultimate</span>
        <strong className="mt-3.25 block font-black text-habit-cyan">Habit Tracker</strong>
      </h1>
      <p className="mb-6 mt-4 text-meta tracking-[0.8px] text-[#778b9d] sm:tracking-[1.1px]">
        Track every habit, every day, with quiet precision.
      </p>
    </>
  );
}
