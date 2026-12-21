import { useCallback, useEffect, useRef, useState } from 'react';
import { DeckFooter } from './components/DeckFooter';
import { IntroHud } from './components/IntroHud';
import { KlyvenMark, KlyvenWordmark } from './components/KlyvenBrand';
import { Slides } from './components/Slides';
import { WebGLStage } from './components/WebGLStage';
import {
  AUTO_ADVANCE_MS,
  CAUSTIC_BG_URL,
  TOTAL_SLIDES,
} from './data/slides';

export default function App() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [introKey, setIntroKey] = useState(0);
  const [introFinished, setIntroFinished] = useState(false);
  const [shellOpen, setShellOpen] = useState(false);
  const [introProgress, setIntroProgress] = useState(0);
  const [introCaption, setIntroCaption] = useState('Initializing Klyven Globe');
  const [bgFailed, setBgFailed] = useState(false);

  const deckRef = useRef<HTMLElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const touchStartRef = useRef({ x: 0, y: 0 });

  const goTo = useCallback((index: number) => {
    setCurrentSlide(((index % TOTAL_SLIDES) + TOTAL_SLIDES) % TOTAL_SLIDES);
  }, []);

  const stopAuto = useCallback(() => {
    setIsAutoPlaying(false);
  }, []);

  const handleSelectSlide = useCallback(
    (index: number) => {
      stopAuto();
      goTo(index);
    },
    [goTo, stopAuto],
  );

  const handlePrev = useCallback(() => {
    stopAuto();
    goTo(currentSlide - 1);
  }, [currentSlide, goTo, stopAuto]);

  const handleNext = useCallback(() => {
    stopAuto();
    goTo(currentSlide + 1);
  }, [currentSlide, goTo, stopAuto]);

  const handleToggleAuto = useCallback(() => {
    setIsAutoPlaying((prev) => !prev);
  }, []);

  const handleIntroProgress = useCallback((progress: number, caption: string) => {
    setIntroProgress(progress);
    setIntroCaption(caption);
  }, []);

  const handleShellReveal = useCallback(() => {
    setShellOpen(true);
  }, []);

  const handleIntroComplete = useCallback(() => {
    setIntroFinished(true);
    setShellOpen(true);
    setIntroProgress(100);
  }, []);

  const handleSkipIntro = useCallback(() => {
    setIntroFinished(true);
    setShellOpen(true);
    setIntroProgress(100);
  }, []);

  const handleReplayIntro = useCallback(() => {
    stopAuto();
    setShellOpen(false);
    setIntroFinished(false);
    setIntroProgress(0);
    setIntroCaption('Entering Klyven Orbit');
    setIntroKey((k) => k + 1);
  }, [stopAuto]);

  // Auto-advance slides
  useEffect(() => {
    if (!isAutoPlaying || !shellOpen) return;
    const timer = window.setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % TOTAL_SLIDES);
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(timer);
  }, [isAutoPlaying, shellOpen]);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !introFinished) {
        handleSkipIntro();
        return;
      }
      if (!shellOpen) return;
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        stopAuto();
        setCurrentSlide((prev) => (prev + 1) % TOTAL_SLIDES);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stopAuto();
        setCurrentSlide((prev) => (prev - 1 + TOTAL_SLIDES) % TOTAL_SLIDES);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSkipIntro, introFinished, shellOpen, stopAuto]);

  // Pointer parallax for 3D globe & subtle slide viewport tilt
  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = deckRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    pointerRef.current.x = nx;
    pointerRef.current.y = ny;

    if (introFinished && viewportRef.current) {
      viewportRef.current.style.transform = `rotateY(${nx * 1.5}deg) rotateX(${-ny * 1.1}deg)`;
    }
  };

  const handleMouseLeave = () => {
    pointerRef.current.x = 0;
    pointerRef.current.y = 0;
    if (viewportRef.current) {
      viewportRef.current.style.transform = 'rotateY(0deg) rotateX(0deg)';
    }
  };

  // Touch swipe navigation
  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    if (e.touches.length === 1) {
      touchStartRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
      };
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    if (!shellOpen || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      stopAuto();
      if (dx < 0) {
        goTo(currentSlide + 1);
      } else {
        goTo(currentSlide - 1);
      }
    }
  };

  const progressWidth = `${((currentSlide + 1) / TOTAL_SLIDES) * 100}%`;

  return (
    <div className="flex h-dvh w-full items-center justify-center overflow-hidden bg-[#05070C]">
      <main
        ref={deckRef}
        tabIndex={0}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="deck-stage relative h-dvh w-full max-w-[390px] overflow-hidden bg-[#080B12] outline-none sm:h-[min(100dvh,884px)] sm:rounded-[28px] sm:shadow-[0_28px_80px_rgba(0,0,0,0.85),0_0_0_1px_rgba(84,200,255,0.18)]"
      >
        {/* Ambient Caustic Light Layer with CSS Gradient Fallback */}
        {!bgFailed ? (
          <img
            src={CAUSTIC_BG_URL}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            onError={() => setBgFailed(true)}
            className="ambient-bg pointer-events-none absolute -inset-[4%] z-0 h-[108%] w-[108%] object-cover opacity-35"
          />
        ) : (
          <div
            aria-hidden="true"
            className="ambient-bg pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_25%_20%,rgba(23,105,232,0.28),transparent_55%),radial-gradient(ellipse_at_80%_75%,rgba(84,200,255,0.2),transparent_50%)]"
          />
        )}
        <div
          aria-hidden="true"
          className="ambient-orb-1 pointer-events-none absolute -top-20 -right-20 z-0 h-[300px] w-[300px] rounded-full opacity-45 blur-[64px]"
        />
        <div
          aria-hidden="true"
          className="ambient-orb-2 pointer-events-none absolute -bottom-[90px] -left-[70px] z-0 h-[280px] w-[280px] rounded-full opacity-45 blur-[64px]"
        />
        <div
          aria-hidden="true"
          className="ambient-scrim pointer-events-none absolute inset-0 z-[1]"
        />

        {/* Real-time 3D WebGL Stage */}
        <WebGLStage
          introKey={introKey}
          introFinished={introFinished}
          currentSlide={currentSlide}
          pointerRef={pointerRef}
          onIntroProgress={handleIntroProgress}
          onShellReveal={handleShellReveal}
          onIntroComplete={handleIntroComplete}
        />

        {/* 3D Cinematic Intro HUD */}
        <IntroHud
          visible={!shellOpen && !introFinished}
          progress={introProgress}
          caption={introCaption}
          onSkip={handleSkipIntro}
        />

        {/* 3D Unfolding Presentation Shell */}
        <div
          className={`deck-3d-shell absolute inset-0 z-[4] ${
            shellOpen ? 'is-open' : ''
          }`}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 border border-[#54C8FF]/15 sm:rounded-[28px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 bottom-0 left-0 z-[11] h-[3px] bg-[#54C8FF]/10"
          >
            <div
              className="progress-fill-bar h-full"
              style={{ width: progressWidth }}
            />
          </div>

          {/* Persistent Mobile Top Chrome */}
          <header className="absolute top-[18px] right-5 left-5 z-[8] flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => handleSelectSlide(0)}
              aria-label="KLYVEN — Return to first slide"
              className="flex cursor-pointer items-center gap-[9px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#54C8FF] whitespace-nowrap shrink-0"
            >
              <KlyvenMark className="brand-k-mark" width={20} height={24} />
              <KlyvenWordmark width={88} height={13} />
            </button>
            <span className="font-body text-[9px] font-bold tracking-[0.18em] text-[#54C8FF] uppercase whitespace-nowrap shrink-0">
              30 Dec 2026
            </span>
          </header>

          {/* Slides Viewport */}
          <Slides
            currentSlide={currentSlide}
            shellOpen={shellOpen}
            onReplayIntro={handleReplayIntro}
            viewportRef={viewportRef}
          />

          {/* Persistent Bottom Mobile Navigation Dock */}
          <DeckFooter
            currentSlide={currentSlide}
            isAutoPlaying={isAutoPlaying}
            onSelectSlide={handleSelectSlide}
            onPrev={handlePrev}
            onNext={handleNext}
            onToggleAuto={handleToggleAuto}
            onReplayIntro={handleReplayIntro}
          />
        </div>
      </main>
    </div>
  );
}
