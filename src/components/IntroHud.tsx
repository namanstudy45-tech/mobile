interface IntroHudProps {
  visible: boolean;
  progress: number;
  caption: string;
  onSkip: () => void;
}

export function IntroHud({ visible, progress, caption, onSkip }: IntroHudProps) {
  return (
    <div
      className={`pointer-events-none absolute inset-0 z-20 flex flex-col justify-between px-5 pt-6 pb-9 transition-opacity duration-700 ease-out ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
      aria-hidden={!visible}
    >
      <div className="flex w-full items-center justify-between gap-2.5">
        <div className="inline-flex items-center gap-2 font-body text-[10px] font-bold tracking-[0.18em] text-[#54C8FF] uppercase whitespace-nowrap shrink-0">
          KLYVEN · 3D
        </div>
        <button
          type="button"
          onClick={onSkip}
          tabIndex={visible ? 0 : -1}
          className="pointer-events-auto min-h-[36px] cursor-pointer rounded-full border border-[#54C8FF]/40 bg-[#111722]/85 px-3.5 py-2 font-body text-[10px] font-semibold tracking-[0.14em] text-[#F5F8FF] uppercase backdrop-blur-xl transition-all duration-200 hover:border-[#54C8FF] hover:bg-[#1769E8]/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#54C8FF] active:scale-95 whitespace-nowrap shrink-0"
        >
          Skip Intro →
        </button>
      </div>

      <div className="mb-2 flex flex-col items-center gap-2.5">
        <div className="text-center font-body text-[11px] font-bold tracking-[0.24em] text-[#B8E9FF] uppercase [text-shadow:0_2px_16px_rgba(8,11,18,0.95)] transition-opacity duration-300">
          {caption || 'Initializing Klyven Globe'}
        </div>
        <div className="h-[2px] w-[200px] overflow-hidden rounded-full bg-[#54C8FF]/20">
          <div
            className="h-full bg-gradient-to-r from-[#1769E8] via-[#54C8FF] to-[#A5E8D1] shadow-[0_0_10px_#54C8FF] transition-[width] duration-75 linear"
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          />
        </div>
      </div>
    </div>
  );
}
