interface KMarkProps {
  className?: string;
  width?: number;
  height?: number;
}

export function KlyvenMark({
  className = '',
  width = 20,
  height = 24,
}: KMarkProps) {
  return (
    <svg
      className={className}
      width={width}
      height={height}
      viewBox="0 0 56 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d="M8 12.5L21 2V40L8 55V12.5Z" fill="#54C8FF" />
      <path
        d="M21 31.5L31 24.5L51 58.5H39.5C37.2 58.5 35.4 57.4 34 55.6L21 38.5V31.5Z"
        fill="#1769E8"
      />
      <path d="M8 55L36.5 14H51L17.5 49.5L8 55Z" fill="#54C8FF" />
    </svg>
  );
}

export function KlyvenWordmark({
  width = 88,
  height = 13,
}: {
  width?: number;
  height?: number;
}) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 272 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d="M0 4H5.2V36H0V4Z" fill="#F5F8FF" />
      <path
        d="M5.2 21.5L22.5 4H29.5L11.2 22.2L30 36H22.8L5.2 22.5V21.5Z"
        fill="#F5F8FF"
      />
      <path d="M18.6 7.9L22.5 4H29.5L23.1 10.4L18.6 7.9Z" fill="#54C8FF" />
      <path d="M46 4H51.2V31.2H73V36H46V4Z" fill="#F5F8FF" />
      <path
        d="M87 4H93.2L103.5 19.6L113.8 4H120L106.1 24.2V36H100.9V24.2L87 4Z"
        fill="#F5F8FF"
      />
      <path
        d="M134 4H139.8L150.5 29.8L161.2 4H167L153.1 36H147.9L134 4Z"
        fill="#F5F8FF"
      />
      <path d="M184 4H212V8.8H184V4Z" fill="#F5F8FF" />
      <path d="M184 17.6H208.5V22.4H184V17.6Z" fill="#F5F8FF" />
      <path d="M184 31.2H212V36H184V31.2Z" fill="#F5F8FF" />
      <path
        d="M230 4H235.5L257.8 28.4V4H263V36H257.5L235.2 11.6V36H230V4Z"
        fill="#F5F8FF"
      />
    </svg>
  );
}
