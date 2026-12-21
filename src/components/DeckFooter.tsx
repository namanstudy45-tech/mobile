import { TOTAL_SLIDES } from '../data/slides';

interface DeckFooterProps {
  currentSlide: number;
  isAutoPlaying: boolean;
  onSelectSlide: (index: number) => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleAuto: () => void;
  onReplayIntro: () => void;
}

const SLIDE_LABELS = [
  'Annual Meeting',
  'Meeting Agenda',
  'Founding Leadership',
  'People and Growth',
  'Looking Ahead to 2027',
  'Thank You',
];

export function DeckFooter({
  currentSlide,
  isAutoPlaying,
  onSelectSlide,
  onPrev,
  onNext,
  onToggleAuto,
  onReplayIntro,
}: DeckFooterProps) {
  const formattedIndex = String(currentSlide + 1).padStart(2, '0');
  const formattedTotal = String(TOTAL_SLIDES).padStart(2, '0');

  return (
    <footer className="absolute right-4 bottom-4 left-4 z-[8] flex flex-col gap-2 rounded-[18px] border border-[#54C8FF]/20 bg-[#111722]/78 px-3 py-2.5 shadow-[0_12px_30px_rgba(0,0,0,0.45)] backdrop-blur-xl">
      <div className="flex items-center justify-between gap-2">
        <span className="font-body text-[10px] font-bold tracking-[0.16em] text-[#A8B2C3] tabular-nums whitespace-nowrap shrink-0">
          {formattedIndex} / {formattedTotal}
        </span>

        <div
          className="flex items-center gap-1"
          role="tablist"
          aria-label="Presentation slides"
        >
          {Array.from({ length: TOTAL_SLIDES }).map((_, idx) => {
            const active = idx === currentSlide;
            return (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Go to slide ${idx + 1}: ${SLIDE_LABELS[idx]}`}
                onClick={() => onSelectSlide(idx)}
                className="group flex h-6 cursor-pointer items-center justify-center px-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#54C8FF]"
              >
                <span
                  className={`block h-1.5 rounded-full transition-all duration-200 ${
                    active
                      ? 'w-[18px] bg-[#54C8FF] shadow-[0_0_10px_rgba(84,200,255,0.65)]'
                      : 'w-1.5 bg-[#A8B2C3]/35 group-hover:bg-[#B8E9FF]/70'
                  }`}
                />
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onReplayIntro}
            aria-label="Replay 3D intro sequence"
            className="min-h-[30px] cursor-pointer rounded-full border border-[#54C8FF]/25 bg-[#080B12]/75 px-3 py-1 font-body text-[10px] font-semibold tracking-[0.12em] text-[#F5F8FF] uppercase transition-all duration-200 hover:border-[#54C8FF]/55 hover:bg-[#1769E8]/32 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#54C8FF] active:scale-95 whitespace-nowrap shrink-0"
          >
            3D
          </button>
          <button
            type="button"
            onClick={onToggleAuto}
            aria-pressed={isAutoPlaying}
            className={`min-h-[30px] cursor-pointer rounded-full border px-3 py-1 font-body text-[10px] font-semibold tracking-[0.12em] uppercase transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#54C8FF] active:scale-95 whitespace-nowrap shrink-0 ${
              isAutoPlaying
                ? 'border-[#A5E8D1]/60 bg-[#123A78]/50 text-[#A5E8D1]'
                : 'border-[#54C8FF]/25 bg-[#080B12]/75 text-[#F5F8FF] hover:border-[#54C8FF]/55 hover:bg-[#1769E8]/32'
            }`}
          >
            {isAutoPlaying ? 'Pause' : 'Auto'}
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onPrev}
          className="min-h-[34px] cursor-pointer rounded-full border border-[#54C8FF]/25 bg-[#080B12]/75 px-3.5 py-1.5 font-body text-[10px] font-semibold tracking-[0.12em] text-[#F5F8FF] uppercase transition-all duration-200 hover:border-[#54C8FF]/55 hover:bg-[#1769E8]/32 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#54C8FF] active:scale-95 whitespace-nowrap shrink-0"
        >
          ← Prev
        </button>
        <button
          type="button"
          onClick={onNext}
          className="cta-glass min-h-[34px] cursor-pointer rounded-full px-3.5 py-1.5 font-body text-[10px] font-semibold tracking-[0.12em] text-[#F5F8FF] uppercase transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#54C8FF] active:scale-95 whitespace-nowrap shrink-0"
        >
          Next →
        </button>
      </div>
    </footer>
  );
}
