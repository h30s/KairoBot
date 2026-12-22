export function BrowserIsolationIllustration() {
  return (
    <svg
      viewBox="0 0 360 112"
      fill="none"
      aria-hidden="true"
      className="h-auto w-full text-ink-tertiary"
    >
      <rect
        x="8"
        y="26"
        width="88"
        height="60"
        rx="12"
        className="fill-control stroke-line"
        strokeWidth="1.2"
      />
      <rect
        x="22"
        y="42"
        width="40"
        height="6"
        rx="3"
        className="fill-ink/20"
      />
      <rect
        x="22"
        y="55"
        width="60"
        height="5"
        rx="2.5"
        className="fill-ink/10"
      />
      <rect
        x="22"
        y="66"
        width="48"
        height="5"
        rx="2.5"
        className="fill-ink/10"
      />

      <path
        d="M96 56H132"
        stroke="currentColor"
        strokeOpacity="0.35"
        strokeWidth="1.4"
        strokeDasharray="4 4"
      />

      <rect
        x="134"
        y="18"
        width="92"
        height="76"
        rx="14"
        className="fill-panel stroke-[var(--logo-lilac)]"
        strokeOpacity="0.6"
        strokeWidth="1.3"
      />
      <circle
        cx="180"
        cy="47"
        r="12"
        className="fill-[var(--logo-lilac)]/15 stroke-[var(--logo-lilac)]"
        strokeWidth="1.3"
      />
      <path
        d="M176 42V52M184 42V52"
        stroke="var(--logo-lilac)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <rect
        x="152"
        y="69"
        width="56"
        height="5"
        rx="2.5"
        className="fill-ink/25"
      />
      <rect
        x="160"
        y="79"
        width="40"
        height="4"
        rx="2"
        className="fill-ink/12"
      />

      <path
        d="M226 56H262"
        stroke="currentColor"
        strokeOpacity="0.35"
        strokeWidth="1.4"
        strokeDasharray="4 4"
      />

      <rect
        x="264"
        y="26"
        width="88"
        height="60"
        rx="12"
        className="fill-control stroke-line"
        strokeWidth="1.2"
      />
      <circle cx="280" cy="39" r="2.5" className="fill-ink/20" />
      <circle cx="290" cy="39" r="2.5" className="fill-ink/20" />
      <circle cx="300" cy="39" r="2.5" className="fill-ink/20" />
      <rect
        x="278"
        y="50"
        width="60"
        height="22"
        rx="6"
        className="fill-success/15 stroke-success/40"
        strokeWidth="1"
      />
      <path
        d="M302 61L306 65L314 57"
        stroke="var(--success)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function DelegationGraphIllustration() {
  return (
    <svg
      viewBox="0 0 280 96"
      fill="none"
      aria-hidden="true"
      className="h-auto w-full"
    >
      <path
        d="M140 30C140 48 64 42 64 62"
        stroke="var(--ink-dim)"
        strokeOpacity="0.45"
        strokeWidth="1.3"
      />
      <path
        d="M140 30V62"
        stroke="var(--ink-dim)"
        strokeOpacity="0.45"
        strokeWidth="1.3"
      />
      <path
        d="M140 30C140 48 216 42 216 62"
        stroke="var(--ink-dim)"
        strokeOpacity="0.45"
        strokeWidth="1.3"
      />

      <rect
        x="96"
        y="6"
        width="88"
        height="24"
        rx="12"
        className="fill-action"
      />
      <circle cx="112" cy="18" r="4" className="fill-[var(--logo-lilac)]" />
      <rect
        x="122"
        y="15.5"
        width="46"
        height="5"
        rx="2.5"
        className="fill-action-foreground/80"
      />

      {[
        { x: 24, dot: "#eb7007" },
        { x: 100, dot: "#4699fe" },
        { x: 176, dot: "#07b655" },
      ].map((node) => (
        <g key={node.x}>
          <rect
            x={node.x}
            y="62"
            width="80"
            height="24"
            rx="12"
            className="fill-control stroke-line"
            strokeWidth="1.2"
          />
          <circle cx={node.x + 15} cy="74" r="4" fill={node.dot} />
          <rect
            x={node.x + 25}
            y="71.5"
            width="40"
            height="5"
            rx="2.5"
            className="fill-ink/25"
          />
        </g>
      ))}
    </svg>
  );
}

export function MemoryLatticeIllustration() {
  return (
    <svg
      viewBox="0 0 280 90"
      fill="none"
      aria-hidden="true"
      className="h-auto w-full"
    >
      <path
        d="M52 24L140 45L228 24M52 66L140 45L228 66M140 16V74"
        stroke="var(--ink-dim)"
        strokeOpacity="0.3"
        strokeWidth="1.2"
      />
      {[
        { cx: 52, cy: 24, r: 7, active: false },
        { cx: 228, cy: 24, r: 7, active: false },
        { cx: 52, cy: 66, r: 7, active: false },
        { cx: 228, cy: 66, r: 7, active: false },
        { cx: 140, cy: 16, r: 6, active: false },
        { cx: 140, cy: 74, r: 6, active: false },
        { cx: 140, cy: 45, r: 12, active: true },
      ].map((node) => (
        <circle
          key={`${node.cx}-${node.cy}`}
          cx={node.cx}
          cy={node.cy}
          r={node.r}
          className={
            node.active
              ? "fill-[var(--logo-lilac)]/25 stroke-[var(--logo-lilac)]"
              : "fill-control stroke-line"
          }
          strokeWidth={node.active ? "1.6" : "1.2"}
        />
      ))}
      <circle cx="140" cy="45" r="4" className="fill-[var(--logo-lilac)]" />
    </svg>
  );
}

export function ArtifactPreviewIllustration() {
  return (
    <svg
      viewBox="0 0 360 92"
      fill="none"
      aria-hidden="true"
      className="h-auto w-full"
    >
      <rect
        x="8"
        y="10"
        width="108"
        height="72"
        rx="10"
        className="fill-control stroke-line"
        strokeWidth="1.2"
      />
      <rect
        x="20"
        y="24"
        width="56"
        height="5"
        rx="2.5"
        className="fill-ink/30"
      />
      <rect
        x="20"
        y="36"
        width="82"
        height="4"
        rx="2"
        className="fill-ink/15"
      />
      <rect
        x="20"
        y="46"
        width="70"
        height="4"
        rx="2"
        className="fill-ink/15"
      />
      <rect
        x="20"
        y="59"
        width="44"
        height="12"
        rx="6"
        className="fill-brand/20 stroke-brand/40"
        strokeWidth="1"
      />

      <path
        d="M116 46H140"
        stroke="var(--ink-dim)"
        strokeOpacity="0.4"
        strokeWidth="1.3"
        strokeDasharray="3 3"
      />

      <rect
        x="142"
        y="10"
        width="210"
        height="72"
        rx="10"
        className="fill-control stroke-line"
        strokeWidth="1.2"
      />
      <line
        x1="142"
        y1="28"
        x2="352"
        y2="28"
        className="stroke-line"
        strokeWidth="1"
      />
      <rect
        x="154"
        y="16"
        width="30"
        height="6"
        rx="3"
        className="fill-ink/15"
      />
      <rect
        x="190"
        y="16"
        width="30"
        height="6"
        rx="3"
        className="fill-ink/10"
      />
      <rect
        x="156"
        y="38"
        width="88"
        height="34"
        rx="6"
        className="fill-panel stroke-line"
        strokeWidth="1"
      />
      <rect
        x="166"
        y="49"
        width="42"
        height="4"
        rx="2"
        className="fill-ink/25"
      />
      <rect
        x="166"
        y="58"
        width="64"
        height="4"
        rx="2"
        className="fill-ink/12"
      />
      <rect
        x="252"
        y="38"
        width="86"
        height="34"
        rx="6"
        className="fill-[var(--logo-lilac)]/10 stroke-[var(--logo-lilac)]/40"
        strokeWidth="1"
      />
      <path
        d="M268 62L284 48L298 56L318 44L324 52"
        stroke="var(--logo-lilac)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SchedulePulseIllustration() {
  return (
    <svg
      viewBox="0 0 240 60"
      fill="none"
      aria-hidden="true"
      className="h-auto w-full"
    >
      <line
        x1="12"
        y1="30"
        x2="228"
        y2="30"
        className="stroke-line"
        strokeWidth="1.4"
      />
      {[28, 76, 124, 172, 212].map((cx, idx) => (
        <g key={cx}>
          <circle
            cx={cx}
            cy="30"
            r={idx === 2 ? 9 : 6}
            className={
              idx === 2
                ? "fill-success/20 stroke-success"
                : "fill-control stroke-line"
            }
            strokeWidth="1.4"
          />
          <circle
            cx={cx}
            cy="30"
            r={idx === 2 ? 3.5 : 2}
            className={idx === 2 ? "fill-success" : "fill-ink/30"}
          />
        </g>
      ))}
    </svg>
  );
}
