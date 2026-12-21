export default function HabitHeader() {
  return (
    <>
      <header className="mb-[15px] flex h-[24px] items-center">
        <div
          className="mr-[18px] grid h-[28px] w-[28px] place-items-center border border-habit-check-border bg-gradient-to-br from-[#1d96c4] to-[#38bbcf] shadow-brand"
          aria-label="Habit Tracker"
        >
          <span className="h-[7px] w-[12px] -translate-y-px rotate-[-45deg] border-b-[3px] border-l-[3px] border-[#e9ffff]" />
        </div>
        <div className="whitespace-nowrap text-[6px] uppercase tracking-[2.1px] text-habit-dim sm:text-[8px]">
          + DIGITAL DOWNLOAD · SINGLE HTML FILE · NO ACCOUNT
        </div>
      </header>

      <h1 className="m-0 max-w-[620px] font-ui text-[34px] font-black leading-[0.86] tracking-[1px] text-habit-heading md:text-[56px]">
        <span>Ultimate</span>
        <strong className="mt-[13px] block font-black text-habit-cyan">Habit Tracker</strong>
      </h1>
      <p className="mb-[24px] mt-[16px] text-[8px] tracking-[1.35px] text-[#778b9d] sm:text-[10px]">
        Track every habit, every day, with quiet precision.
      </p>
    </>
  );
}
