import {
  Box,
  Clock,
  Compass,
  Layers,
  Share2,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  AGENDA_ITEMS,
  CORE_TEAM,
  FOUNDERS,
  STRATEGIC_PILLARS,
  type AgendaItem,
  type StrategicPillar,
} from '../data/slides';
import { KlyvenMark } from './KlyvenBrand';

interface SlidesProps {
  currentSlide: number;
  shellOpen: boolean;
  onReplayIntro: () => void;
  viewportRef: React.RefObject<HTMLDivElement | null>;
}

function handleCardPointerMove(e: React.PointerEvent<HTMLDivElement>) {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
}

function renderAgendaIcon(icon: AgendaItem['icon']) {
  const cls = 'h-4 w-4';
  switch (icon) {
    case 'compass':
      return <Compass className={cls} strokeWidth={1.9} />;
    case 'users':
      return <Users className={cls} strokeWidth={1.9} />;
    case 'layers':
      return <Layers className={cls} strokeWidth={1.9} />;
    case 'clock':
      return <Clock className={cls} strokeWidth={1.9} />;
  }
}

function renderPillarIcon(icon: StrategicPillar['icon']) {
  const cls = 'h-4 w-4';
  switch (icon) {
    case 'box':
      return <Box className={cls} strokeWidth={1.9} />;
    case 'share':
      return <Share2 className={cls} strokeWidth={1.9} />;
    case 'trend':
      return <TrendingUp className={cls} strokeWidth={1.9} />;
  }
}

function slideClass(idx: number, current: number, shellOpen: boolean) {
  const isActive = idx === current && shellOpen;
  const isPrev = idx < current;
  return `slide absolute inset-0 flex flex-col justify-center px-5 pt-[66px] pb-[106px] ${
    isActive ? 'is-active' : ''
  } ${isPrev ? 'is-prev' : ''}`;
}

export function Slides({
  currentSlide,
  shellOpen,
  onReplayIntro,
  viewportRef,
}: SlidesProps) {
  return (
    <div
      ref={viewportRef}
      className="slides-viewport relative z-[3] h-full w-full"
    >
      {/* Slide 1: Hero */}
      <section
        className={slideClass(0, currentSlide, shellOpen)}
        aria-hidden={currentSlide !== 0}
        aria-label="Slide 1: Annual Meeting"
      >
        <div className="slide-scroll flex max-h-full w-full flex-col items-center justify-center gap-6 overflow-y-auto py-2 text-center">
          <div className="reveal-crest relative flex h-[204px] w-[204px] shrink-0 items-center justify-center">
            <div className="hero-orbit absolute inset-0 rounded-full border border-dashed border-[#54C8FF]/30">
              <span className="absolute -top-[3px] left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#54C8FF] shadow-[0_0_10px_#54C8FF]" />
            </div>
            <div className="hero-orbit-inner absolute inset-[18px] rounded-full border border-[#A5E8D1]/25" />
            <div className="hero-crest-card relative flex h-[132px] w-[132px] flex-col items-center justify-center gap-2.5 rounded-[26px] backdrop-blur-2xl">
              <KlyvenMark width={44} height={50} />
              <span className="font-body text-[9px] font-bold tracking-[0.26em] text-[#A5E8D1] uppercase">
                KLYVEN · 2026
              </span>
            </div>
          </div>

          <div className="flex flex-col items-center">
            <div className="reveal-eyebrow mb-2.5 inline-flex items-center gap-2.5 font-body text-[10px] font-bold tracking-[0.24em] text-[#54C8FF] uppercase">
              <span className="eyebrow-bar h-[2px] w-[22px] rounded-full" />
              <span>KLYVEN</span>
            </div>
            <h1 className="reveal-title hero-title-gradient mb-3 text-balance text-[46px] leading-[1.04] font-bold tracking-[-0.035em]">
              Annual Meeting
            </h1>
            <p className="reveal-subtitle font-body text-[15px] leading-[1.5] text-[#A8B2C3]">
              Technology with clarity. Innovation without noise.
            </p>
            <div className="reveal-pill mt-[18px] inline-flex items-center gap-2.5 rounded-full border border-[#54C8FF]/30 bg-gradient-to-br from-[#123A78]/50 to-[#111722]/80 px-[18px] py-2.5 font-body text-xs font-semibold tracking-[0.14em] text-[#F5F8FF] uppercase backdrop-blur-xl">
              <span className="date-dot-pulse relative h-1.5 w-1.5 rounded-full bg-[#A5E8D1] shadow-[0_0_10px_rgba(165,232,209,0.85)]" />
              <span>30 December 2026</span>
            </div>
            <p className="mt-3.5 font-body text-[10px] font-semibold tracking-[0.2em] text-[#A8B2C3]/65 uppercase">
              Swipe or tap Next →
            </p>
          </div>
        </div>
      </section>

      {/* Slide 2: Meeting Agenda */}
      <section
        className={slideClass(1, currentSlide, shellOpen)}
        aria-hidden={currentSlide !== 1}
        aria-label="Slide 2: Meeting Agenda"
      >
        <div className="slide-scroll flex max-h-full w-full flex-col overflow-y-auto py-1">
          <div className="reveal-eyebrow mb-2.5 inline-flex items-center gap-2.5 font-body text-[10px] font-bold tracking-[0.24em] text-[#54C8FF] uppercase">
            <span className="eyebrow-bar h-[2px] w-[22px] rounded-full" />
            <span>01 · Overview</span>
          </div>
          <h2 className="reveal-title mb-2.5 text-[32px] leading-[1.1] font-bold tracking-[-0.03em] text-[#F5F8FF]">
            Meeting Agenda
          </h2>

          <div className="mt-3 flex flex-col gap-[11px]">
            {AGENDA_ITEMS.map((item) => (
              <div
                key={item.id}
                onPointerMove={handleCardPointerMove}
                className={`klyven-card reveal-card flex flex-col gap-2 rounded-2xl px-4 py-3.5 backdrop-blur-2xl ${
                  item.elite ? 'surface-agenda-elite' : 'surface-agenda'
                }`}
              >
                <div className="relative z-10 flex items-center justify-between gap-2">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-[9px] border bg-[#1769E8]/22 ${
                      item.elite
                        ? 'border-[#A5E8D1]/38 text-[#A5E8D1]'
                        : 'border-[#54C8FF]/30 text-[#54C8FF]'
                    }`}
                  >
                    {renderAgendaIcon(item.icon)}
                  </div>
                  <span
                    className={`rounded-full border px-[9px] py-1 font-body text-[9px] font-bold tracking-[0.2em] uppercase tabular-nums ${
                      item.elite
                        ? 'border-[#A5E8D1]/22 bg-[#A5E8D1]/10 text-[#A5E8D1]'
                        : 'border-[#54C8FF]/18 bg-[#54C8FF]/10 text-[#54C8FF]'
                    }`}
                  >
                    {item.num}
                  </span>
                </div>
                <div className="relative z-10">
                  <h3 className="mb-[3px] text-base font-bold text-[#F5F8FF]">
                    {item.title}
                  </h3>
                  <p className="font-body text-[12px] leading-[1.45] text-[#A8B2C3]">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Slide 3: Founding Leadership */}
      <section
        className={slideClass(2, currentSlide, shellOpen)}
        aria-hidden={currentSlide !== 2}
        aria-label="Slide 3: Founding Leadership"
      >
        <div className="slide-scroll flex max-h-full w-full flex-col overflow-y-auto py-1">
          <div className="reveal-eyebrow mb-2.5 inline-flex items-center gap-2.5 font-body text-[10px] font-bold tracking-[0.24em] text-[#54C8FF] uppercase">
            <span className="eyebrow-bar h-[2px] w-[22px] rounded-full" />
            <span>02 · Leadership</span>
          </div>
          <h2 className="reveal-title mb-2.5 text-[32px] leading-[1.1] font-bold tracking-[-0.03em] text-[#F5F8FF]">
            Founding Leadership
          </h2>

          <div className="mt-4 flex flex-col gap-4">
            {FOUNDERS.map((founder) => (
              <div
                key={founder.id}
                onPointerMove={handleCardPointerMove}
                className="klyven-card reveal-card surface-leader flex flex-col gap-[22px] rounded-[20px] px-[22px] py-6 backdrop-blur-2xl"
              >
                <div className="relative z-10 flex items-center justify-between">
                  <div className="monogram-elite flex h-[46px] w-[46px] items-center justify-center rounded-[13px] font-display text-base font-extrabold tracking-[0.04em] text-[#F5F8FF]">
                    {founder.initials}
                  </div>
                  <span className="leader-notch h-1 w-7 rounded-full" />
                </div>
                <div className="relative z-10">
                  <h3 className="mb-2 text-[28px] leading-tight font-bold tracking-[-0.03em] text-[#F5F8FF]">
                    {founder.name}
                  </h3>
                  <div className="inline-flex items-center gap-2.5 font-body text-[11px] font-bold tracking-[0.28em] text-[#A5E8D1] uppercase">
                    <span className="eyebrow-bar h-[2px] w-[22px] rounded-full" />
                    <span>{founder.role}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Slide 4: Core Team */}
      <section
        className={slideClass(3, currentSlide, shellOpen)}
        aria-hidden={currentSlide !== 3}
        aria-label="Slide 4: People and Growth"
      >
        <div className="slide-scroll flex max-h-full w-full flex-col overflow-y-auto py-1">
          <div className="reveal-eyebrow mb-2.5 inline-flex items-center gap-2.5 font-body text-[10px] font-bold tracking-[0.24em] text-[#54C8FF] uppercase">
            <span className="eyebrow-bar h-[2px] w-[22px] rounded-full" />
            <span>03 · Core Team</span>
          </div>
          <h2 className="reveal-title mb-2.5 text-[32px] leading-[1.1] font-bold tracking-[-0.03em] text-[#F5F8FF]">
            People &amp; Growth
          </h2>

          <div className="mt-3.5 flex flex-col gap-[13px]">
            {CORE_TEAM.map((member) => (
              <div
                key={member.id}
                onPointerMove={handleCardPointerMove}
                className="klyven-card reveal-card surface-team flex flex-col gap-3.5 rounded-[18px] px-5 py-[18px] backdrop-blur-2xl"
              >
                <div className="relative z-10 flex items-center justify-between">
                  <div className="monogram-standard flex h-[42px] w-[42px] items-center justify-center rounded-[13px] font-display text-[15px] font-extrabold tracking-[0.04em] text-[#F5F8FF]">
                    {member.initials}
                  </div>
                  <span className="team-notch h-1 w-[22px] rounded-full" />
                </div>
                <div className="relative z-10">
                  <h3 className="mb-[5px] text-[21px] leading-snug font-bold tracking-[-0.025em] text-[#F5F8FF]">
                    {member.name}
                  </h3>
                  <p className="font-body text-[10px] font-bold tracking-[0.22em] text-[#54C8FF] uppercase">
                    {member.role}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Slide 5: Strategic Pillars */}
      <section
        className={slideClass(4, currentSlide, shellOpen)}
        aria-hidden={currentSlide !== 4}
        aria-label="Slide 5: Looking Ahead to 2027"
      >
        <div className="slide-scroll flex max-h-full w-full flex-col overflow-y-auto py-1">
          <div className="reveal-eyebrow mb-2.5 inline-flex items-center gap-2.5 font-body text-[10px] font-bold tracking-[0.24em] text-[#54C8FF] uppercase">
            <span className="eyebrow-bar h-[2px] w-[22px] rounded-full" />
            <span>04 · Direction</span>
          </div>
          <h2 className="reveal-title mb-2.5 text-[32px] leading-[1.1] font-bold tracking-[-0.03em] text-[#F5F8FF]">
            Looking Ahead to 2027
          </h2>

          <div className="mt-3 flex flex-col gap-3">
            {STRATEGIC_PILLARS.map((pillar) => (
              <div
                key={pillar.id}
                onPointerMove={handleCardPointerMove}
                className="klyven-card reveal-card surface-pillar flex flex-col gap-2 rounded-[17px] px-[17px] py-[15px] backdrop-blur-2xl"
              >
                <div className="relative z-10 flex items-center justify-between gap-2">
                  <span className="font-body text-[10px] font-bold tracking-[0.26em] text-[#54C8FF] uppercase">
                    {pillar.tag}
                  </span>
                  <div className="flex h-8 w-8 items-center justify-center rounded-[9px] border border-[#54C8FF]/30 bg-[#1769E8]/22 text-[#54C8FF]">
                    {renderPillarIcon(pillar.icon)}
                  </div>
                </div>
                <div className="relative z-10">
                  <h3 className="mb-[3px] text-[17px] font-bold text-[#F5F8FF]">
                    {pillar.title}
                  </h3>
                  <p className="font-body text-[12px] leading-[1.45] text-[#A8B2C3]">
                    {pillar.description}
                  </p>
                </div>
                <div className="relative z-10 border-t border-[#54C8FF]/14 pt-2 font-body text-[9px] font-bold tracking-[0.22em] text-[#B8E9FF] uppercase">
                  {pillar.foot}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Slide 6: Closing */}
      <section
        className={slideClass(5, currentSlide, shellOpen)}
        aria-hidden={currentSlide !== 5}
        aria-label="Slide 6: Thank You"
      >
        <div className="flex w-full flex-col items-center text-center">
          <div className="reveal-emblem mb-5 flex h-[70px] w-[70px] items-center justify-center rounded-[20px] border border-[#54C8FF]/35 bg-gradient-to-br from-[#111722]/85 to-[#123A78]/45 shadow-[0_18px_40px_rgba(0,0,0,0.5),0_0_32px_rgba(84,200,255,0.2)]">
            <KlyvenMark width={32} height={36} />
          </div>
          <div className="reveal-eyebrow mb-2.5 inline-flex items-center gap-2.5 font-body text-[10px] font-bold tracking-[0.24em] text-[#54C8FF] uppercase">
            <span className="eyebrow-bar h-[2px] w-[22px] rounded-full" />
            <span>30 December 2026</span>
          </div>
          <h2 className="reveal-title hero-title-gradient mb-3 text-[46px] leading-[1.04] font-bold tracking-[-0.035em]">
            Thank You
          </h2>
          <p className="reveal-subtitle font-body text-[15px] leading-[1.5] text-[#A8B2C3]">
            Join us as we shape what comes next.
          </p>
          <button
            type="button"
            onClick={onReplayIntro}
            className="reveal-cta cta-glass mt-6 min-h-[42px] cursor-pointer rounded-full px-6 py-3 font-body text-[11px] font-bold tracking-[0.18em] text-[#F5F8FF] uppercase transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#54C8FF] active:scale-95 whitespace-nowrap shrink-0"
          >
            Replay 3D Experience
          </button>
        </div>
      </section>
    </div>
  );
}
