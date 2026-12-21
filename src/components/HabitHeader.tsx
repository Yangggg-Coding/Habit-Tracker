export default function HabitHeader() {
  return (
    <>
      <header className="mb-[15px] flex h-[24px] items-center">
        <div
          className="mr-[18px] grid h-[28px] w-[28px] place-items-center border border-[#1a5366] bg-gradient-to-br from-[#1d96c4] to-[#38bbcf] shadow-[0_0_12px_rgba(42,190,218,0.22)]"
          aria-label="Habit Tracker"
        >
          <span className="h-[7px] w-[12px] -translate-y-px rotate-[-45deg] border-b-[3px] border-l-[3px] border-[#e9ffff]" />
        </div>
        <div className="whitespace-nowrap text-[6px] uppercase tracking-[2.1px] text-[#5f7385] sm:text-[8px]">
          + DIGITAL DOWNLOAD · SINGLE HTML FILE · NO ACCOUNT
        </div>
      </header>

      <h1 className="m-0 max-w-[620px] font-mono text-[34px] font-black leading-[0.86] tracking-[1px] text-[#e6edf4] md:text-[56px]">
        <span>Ultimate</span>
        <strong className="mt-[13px] block font-black text-[#4dbee4]">Habit Tracker</strong>
      </h1>
      <p className="mb-[24px] mt-[16px] text-[8px] tracking-[1.35px] text-[#778b9d] sm:text-[10px]">
        Track every habit, every day, with quiet precision.
      </p>
    </>
  );
}
