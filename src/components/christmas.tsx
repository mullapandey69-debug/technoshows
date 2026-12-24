import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { Snowflake, TreePine } from "lucide-react";

/*
 * Christmas Edition decorations. Purely visual: every element is aria-hidden,
 * pointer-events-none and sits outside the app's data flow, so routing, auth,
 * APIs and playback are unaffected. Styles live in src/christmas.css.
 */

const TAU = Math.PI * 2;

type Flake = {
  x0: number;
  y: number;
  r: number;
  vy: number;
  amp: number;
  freq: number;
  phase: number;
  a: number;
};

function makeFlake(w: number, h: number, scatterY: boolean): Flake {
  // Squaring-ish bias: most flakes are tiny and faint (far away), a few are slightly nearer.
  const d = Math.pow(Math.random(), 1.5);
  return {
    x0: Math.random() * w,
    y: scatterY ? Math.random() * h : -4 - Math.random() * 30,
    r: 0.7 + d * 1.5, // 0.7px – 2.2px
    vy: 12 + d * 24 + Math.random() * 6, // px/s, slow
    amp: 6 + d * 14 + Math.random() * 6, // side-to-side drift
    freq: 0.3 + Math.random() * 0.5,
    phase: Math.random() * TAU,
    a: 0.28 + d * 0.5,
  };
}

/**
 * Gentle snowfall on a single fixed canvas that sits *behind* page content (-z-10),
 * so it can never cover posters, text, buttons or navigation.
 * - small flake count (scaled to screen area, 22–70)
 * - paused while the tab is hidden
 * - not started at all when the visitor prefers reduced motion
 */
export function Snowfall() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const flakes: Flake[] = [];
    let w = 0;
    let h = 0;
    let raf = 0;
    let last = 0;
    let t = 0;
    let resizeTimer: ReturnType<typeof setTimeout> | undefined;

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.max(22, Math.min(70, Math.round((w * h) / 26000)));
      if (flakes.length > count) flakes.length = count;
      while (flakes.length < count) flakes.push(makeFlake(w, h, true));
    };

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      t += dt;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#eef7ff";
      for (const f of flakes) {
        f.y += f.vy * dt;
        if (f.y - f.r > h) Object.assign(f, makeFlake(w, h, false));
        ctx.globalAlpha = f.a;
        ctx.beginPath();
        ctx.arc(f.x0 + Math.sin(t * f.freq + f.phase) * f.amp, f.y, f.r, 0, TAU);
        ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (raf || reduce.matches || document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const onMotionChange = () => {
      if (reduce.matches) {
        stop();
        ctx.clearRect(0, 0, w, h);
      } else {
        start();
      }
    };
    const onVisibility = () => (document.hidden ? stop() : start());
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(size, 150);
    };

    size();
    start();
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    reduce.addEventListener("change", onMotionChange);
    return () => {
      stop();
      clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      reduce.removeEventListener("change", onMotionChange);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 h-full w-full"
    />
  );
}

/** Twinkling string of lights draped across the top of every page. */
export function ChristmasLights() {
  return <div aria-hidden="true" className="xmas-lights" />;
}

/** Snowfall + lights, mounted once at the app root. */
export function ChristmasDecor() {
  return (
    <>
      <Snowfall />
      <ChristmasLights />
    </>
  );
}

/* ---------- SVG pieces ---------- */

const BULBS: Array<[number, number, string]> = [
  [56, 30, "#ff5b5b"],
  [66, 46, "#ffd86b"],
  [50, 52, "#74c7ff"],
  [46, 72, "#ffd86b"],
  [62, 64, "#ff5b5b"],
  [74, 80, "#74c7ff"],
  [54, 90, "#fff3c4"],
  [34, 108, "#ff5b5b"],
  [52, 102, "#74c7ff"],
  [70, 112, "#ffd86b"],
  [88, 104, "#ff5b5b"],
  [60, 122, "#fff3c4"],
  [100, 122, "#74c7ff"],
  [20, 122, "#ffd86b"],
];

export function Tree({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 160"
      aria-hidden="true"
      className={`xmas-tree ${className}`}
      role="presentation"
    >
      <defs>
        <linearGradient id="xt-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2f8f5a" />
          <stop offset="1" stopColor="#14543a" />
        </linearGradient>
      </defs>
      <rect x="52" y="128" width="16" height="26" rx="2" fill="#6b3f23" />
      <path d="M60 56 L108 130 Q60 142 12 130 Z" fill="url(#xt-g)" />
      <path d="M60 34 L98 98 Q60 108 22 98 Z" fill="url(#xt-g)" />
      <path d="M60 10 L88 68 Q60 76 32 68 Z" fill="url(#xt-g)" />
      {/* snow on the branches */}
      <path d="M60 10 L72 31 Q66 28 63 33 Q60 28 57 33 Q54 28 48 31 Z" fill="#f4fbff" />
      <path
        d="M60 34 L78 66 Q72 62 68 68 Q64 62 60 68 Q56 62 52 68 Q48 62 42 66 Z"
        fill="#f4fbff"
      />
      <path
        d="M60 56 L84 96 Q78 91 73 98 Q67 92 60 99 Q53 92 47 98 Q42 91 36 96 Z"
        fill="#f4fbff"
      />
      {BULBS.map(([cx, cy, fill], i) => (
        <g key={i} className="tw">
          <circle cx={cx} cy={cy} r="6" fill={fill} opacity="0.22" />
          <circle cx={cx} cy={cy} r="2.6" fill={fill} />
        </g>
      ))}
      {/* star */}
      <g className="tw">
        <circle cx="60" cy="9" r="12" fill="#ffd86b" opacity="0.25" />
        <path
          d="M60 0 L63.2 6.6 L70.4 7.6 L65.2 12.6 L66.4 19.8 L60 16.4 L53.6 19.8 L54.8 12.6 L49.6 7.6 L56.8 6.6 Z"
          fill="#ffd86b"
        />
      </g>
    </svg>
  );
}

export function Gift({
  color,
  ribbon,
  className = "",
}: {
  color: string;
  ribbon: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 44 40" aria-hidden="true" className={className} role="presentation">
      <rect x="3" y="14" width="38" height="25" rx="3" fill={color} />
      <rect x="1" y="9" width="42" height="9" rx="3" fill={color} />
      <rect x="1" y="9" width="42" height="9" rx="3" fill="#fff" opacity="0.14" />
      <rect x="19" y="9" width="6" height="30" fill={ribbon} />
      <path
        d="M22 9 C14 -1 6 2 12 8 C15 10 20 9 22 9Z M22 9 C30 -1 38 2 32 8 C29 10 24 9 22 9Z"
        fill={ribbon}
      />
    </svg>
  );
}

export function CandyCane({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 26 64" aria-hidden="true" className={className} role="presentation">
      <path
        d="M7 62 V16 C7 5 21 5 21 16"
        fill="none"
        stroke="#ffffff"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M7 62 V16 C7 5 21 5 21 16"
        fill="none"
        stroke="#e23b4a"
        strokeWidth="7"
        strokeDasharray="5 6"
      />
    </svg>
  );
}

export function Bauble({ color, className = "" }: { color: string; className?: string }) {
  return (
    <svg viewBox="0 0 28 36" aria-hidden="true" className={className} role="presentation">
      <rect x="11" y="0" width="6" height="6" rx="1.5" fill="#f2c14e" />
      <circle cx="14" cy="22" r="12" fill={color} />
      <path
        d="M3 21 Q14 28 25 21"
        fill="none"
        stroke="#f2c14e"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <ellipse cx="9.5" cy="15.5" rx="3" ry="2" fill="#fff" opacity="0.45" />
    </svg>
  );
}

export function Bell({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 36" aria-hidden="true" className={className} role="presentation">
      <circle cx="14" cy="3" r="2.6" fill="none" stroke="#f2c14e" strokeWidth="1.6" />
      <path
        d="M4 27 C6 25 7 19 8 15 C9 10 11 8 14 8 C17 8 19 10 20 15 C21 19 22 25 24 27 Z"
        fill="#f2c14e"
        stroke="#c8942b"
        strokeWidth="1"
      />
      <rect x="3" y="27" width="22" height="3.4" rx="1.7" fill="#e3ad39" />
      <circle cx="14" cy="33" r="3" fill="#c8942b" />
      <path
        d="M10 15 C10 12 11.5 10.5 13 10"
        fill="none"
        stroke="#fff"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.55"
      />
    </svg>
  );
}

/* ---------- Placed decorations ---------- */

type Hang = { left: string; len: number; delay: string; node: ReactNode; hideOnMobile?: boolean };

const HANGS: Hang[] = [
  { left: "13%", len: 34, delay: "-1s", node: <Bauble color="#d62839" className="h-9 w-7" /> },
  { left: "21%", len: 64, delay: "-3s", node: <Bell className="h-9 w-7" />, hideOnMobile: true },
  {
    left: "79%",
    len: 52,
    delay: "-2s",
    node: <Bauble color="#1f7a4c" className="h-9 w-7" />,
    hideOnMobile: true,
  },
  { left: "88%", len: 30, delay: "-4s", node: <Bell className="h-9 w-7" /> },
];

/**
 * Ornaments hanging from the header, for the homepage hero. Drop inside the
 * (relative) hero section. They sit above the hero image but away from its text.
 */
export function ChristmasHeroAccent() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[70px] z-[1]">
      <div className="relative mx-auto h-0 max-w-[1460px]">
        {HANGS.map((h) => (
          <div
            key={h.left}
            className={`xmas-hang ${h.hideOnMobile ? "hidden sm:block" : ""}`}
            style={{ left: h.left, animationDelay: h.delay } as CSSProperties}
          >
            <span className="xmas-string" style={{ height: h.len }} />
            {h.node}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Small seasonal tag shown above the hero's "#1 Trending" line. */
export function ChristmasBadge() {
  return (
    <span className="mb-4 inline-flex w-fit items-center gap-2 rounded-full border border-gold/35 bg-black/25 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.25em] text-gold backdrop-blur">
      <Snowflake className="h-3.5 w-3.5" aria-hidden="true" />
      Christmas Edition
    </span>
  );
}

/**
 * Snowy footer scene: trees, gifts and candy canes on a snow bank, with a greeting.
 * Rendered once at the app root, directly above the footer, so it appears on every page.
 */
export function ChristmasScene() {
  return (
    <div className="pointer-events-none relative mt-20 overflow-hidden">
      <div className="mx-auto flex max-w-[1460px] items-end justify-between gap-2 px-4 md:px-10">
        <div className="flex items-end gap-1 md:gap-3">
          <Tree className="-mb-1 h-24 w-auto sm:h-28 md:h-44" />
          <Gift
            color="#c62f3d"
            ribbon="#f2c14e"
            className="mb-1 hidden h-9 w-auto sm:block md:h-12"
          />
          <Gift
            color="#1f7a4c"
            ribbon="#ffffff"
            className="mb-1 hidden h-7 w-auto md:block md:h-9"
          />
        </div>
        <p className="xmas-greeting mb-6 flex items-center gap-2 px-2 text-center font-display text-xs font-bold tracking-wide sm:text-sm md:mb-10 md:text-xl">
          <TreePine className="hidden h-5 w-5 shrink-0 text-gold md:block" aria-hidden="true" />
          <span>Merry Christmas &amp; Happy New Year</span>
          <TreePine className="hidden h-5 w-5 shrink-0 text-gold md:block" aria-hidden="true" />
        </p>
        <div className="flex items-end gap-1 md:gap-3">
          <CandyCane className="mb-1 hidden h-12 w-auto sm:block md:h-16" />
          <Gift
            color="#2f6fb5"
            ribbon="#ffd86b"
            className="mb-1 hidden h-8 w-auto md:block md:h-10"
          />
          <Tree className="-mb-1 h-24 w-auto sm:h-28 md:h-44" />
        </div>
      </div>
      <svg
        viewBox="0 0 1440 48"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="relative block h-8 w-full md:h-10"
        role="presentation"
      >
        <defs>
          <linearGradient id="xs-snow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f4fbff" stopOpacity="0.9" />
            <stop offset="1" stopColor="#bfe0f5" stopOpacity="0.25" />
          </linearGradient>
        </defs>
        <path
          d="M0 26 C120 6 240 40 360 24 S600 6 720 26 S960 44 1080 22 S1320 10 1440 26 V48 H0Z"
          fill="url(#xs-snow)"
        />
      </svg>
    </div>
  );
}
