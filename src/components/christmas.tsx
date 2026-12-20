import { useEffect, useRef } from "react";
import { SEASONAL_THEME } from "@/lib/season";

/**
 * Christmas decorations. Everything here is decorative: aria-hidden, never
 * focusable, and pointer-events-none so it can never block a click. Motion is
 * CSS-driven (see styles.css) and switched off for prefers-reduced-motion.
 */

const isChristmas = SEASONAL_THEME === "christmas";

/* ------------------------------------------------------------------ */
/* Snowfall: one fixed canvas, ~26-70 flakes, paused when hidden.      */
/* ------------------------------------------------------------------ */

type Flake = { x: number; y: number; r: number; vy: number; drift: number; phase: number; a: number };

function Snowfall() {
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

    const spawn = (anywhere: boolean): Flake => ({
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : -10,
      r: 0.8 + Math.random() * 2.2,
      vy: 22 + Math.random() * 48,
      drift: 8 + Math.random() * 18,
      phase: Math.random() * Math.PI * 2,
      a: 0.35 + Math.random() * 0.55,
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = Math.max(26, Math.min(70, Math.round(w / 24)));
      if (flakes.length > target) flakes.length = target;
      while (flakes.length < target) flakes.push(spawn(true));
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#ffffff";
      for (const f of flakes) {
        f.phase += dt * 0.9;
        f.y += f.vy * dt;
        f.x += Math.sin(f.phase) * f.drift * dt;
        if (f.y > h + 10 || f.x < -20 || f.x > w + 20) Object.assign(f, spawn(false));
        ctx.globalAlpha = f.a;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    };

    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const start = () => {
      if (raf || reduce.matches || document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const apply = () => {
      if (reduce.matches) {
        stop();
        ctx.clearRect(0, 0, w, h);
      } else {
        start();
      }
    };
    const onVisibility = () => (document.hidden ? stop() : apply());

    resize();
    apply();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    reduce.addEventListener("change", apply);
    return () => {
      stop();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      reduce.removeEventListener("change", apply);
    };
  }, []);

  // z-30: above page content, below the player (z-45), header (z-50) and popup (z-100).
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-30 h-full w-full" />;
}

/* ------------------------------------------------------------------ */
/* Twinkling light strand                                              */
/* ------------------------------------------------------------------ */

export function LightStrand({ count = 40, className }: { count?: number; className?: string | undefined }) {
  return (
    <div aria-hidden="true" className={`xmas-lights pointer-events-none flex overflow-hidden ${className ?? ""}`}>
      {Array.from({ length: count }, (_, i) => (
        <svg key={i} className="xmas-tile shrink-0" width="64" height="30" viewBox="0 0 64 30">
          <path d="M0 2 Q32 16 64 2" fill="none" stroke="#2d7a4f" strokeWidth="1.6" />
          <rect x="30" y="9" width="4" height="4" rx="1" fill="#1b1b1b" />
          <g className="xmas-bulb">
            <circle cx="32" cy="20" r="9" fill="currentColor" opacity="0.22" />
            <ellipse cx="32" cy="19.5" rx="4" ry="5.5" fill="currentColor" />
          </g>
        </svg>
      ))}
    </div>
  );
}

function Garland() {
  return <LightStrand className="fixed inset-x-0 top-0 z-[55] h-[30px]" />;
}

/** Global layer: snowfall + the light garland across the top edge. */
export function ChristmasDecor() {
  if (!isChristmas) return null;
  return (
    <>
      <Snowfall />
      <Garland />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Illustrations                                                       */
/* ------------------------------------------------------------------ */

const TREE_LIGHTS: ReadonlyArray<readonly [number, number]> = [
  [50, 40], [42, 52], [58, 56], [34, 74], [50, 70], [66, 78],
  [26, 100], [42, 96], [58, 104], [74, 98], [20, 118], [82, 118], [50, 114], [34, 120], [66, 122],
];
const LIGHT_COLORS = ["#ff4d4d", "#ffd166", "#7dd3fc", "#fff1c9"] as const;

export function Tree({ className }: { className?: string | undefined }) {
  return (
    <svg viewBox="0 0 100 140" className={className} aria-hidden="true">
      <rect x="43" y="120" width="14" height="16" rx="2" fill="#6b4423" />
      {/* bottom tier */}
      <polygon points="50,58 7,126 93,126" fill="#15803d" />
      {/* middle tier */}
      <polygon points="50,34 13,90 87,90" fill="#166534" />
      <path d="M13 90 Q22 99 31 90 Q40 99 50 90 Q60 99 69 90 Q78 99 87 90 L82 84 L18 84Z" fill="#f4faff" opacity="0.92" />
      {/* top tier */}
      <polygon points="50,16 20,62 80,62" fill="#14532d" />
      <path d="M20 62 Q27 70 34 62 Q42 70 50 62 Q58 70 66 62 Q73 70 80 62 L76 56 L24 56Z" fill="#f4faff" opacity="0.92" />
      {TREE_LIGHTS.map(([cx, cy], i) => (
        <circle
          key={i}
          className="xmas-bulb"
          cx={cx}
          cy={cy}
          r="2.6"
          fill="currentColor"
          style={{ color: LIGHT_COLORS[i % LIGHT_COLORS.length] ?? "#ffffff", animationDelay: `-${(i % 5) * 0.45}s` }}
        />
      ))}
      {/* star */}
      <circle className="xmas-bulb" cx="50" cy="12" r="12" fill="#ffd54a" opacity="0.3" />
      <polygon points="50,2 53,9.5 61,9.5 54.5,14.5 57,22 50,17.5 43,22 45.5,14.5 39,9.5 47,9.5" fill="#ffd54a" />
      {/* snow at the foot */}
      <ellipse cx="50" cy="136" rx="30" ry="4" fill="#f4faff" opacity="0.85" />
    </svg>
  );
}

export function Gift({ body, ribbon, className }: { body: string; ribbon: string; className?: string | undefined }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect x="4" y="16" width="32" height="22" rx="2" fill={body} />
      <rect x="4" y="16" width="32" height="6" fill="#000" opacity="0.16" />
      <rect x="18" y="16" width="4" height="22" fill={ribbon} />
      <rect x="4" y="25" width="32" height="4" fill={ribbon} />
      <path d="M20 16 C9 5 3 14 14 16Z" fill={ribbon} />
      <path d="M20 16 C31 5 37 14 26 16Z" fill={ribbon} />
      <circle cx="20" cy="16" r="2.6" fill={ribbon} />
      <path d="M4 16 Q20 11 36 16" fill="none" stroke="#fff" strokeWidth="1.6" opacity="0.8" />
    </svg>
  );
}

export function CandyCane({ className }: { className?: string | undefined }) {
  const d = "M12 64 V22 a11 11 0 0 1 22 0";
  return (
    <svg viewBox="0 0 46 70" className={className} aria-hidden="true">
      <path d={d} fill="none" stroke="#ffffff" strokeWidth="8" strokeLinecap="round" />
      <path d={d} fill="none" stroke="#d62839" strokeWidth="8" strokeDasharray="7 7" />
    </svg>
  );
}

export function Bell({ className }: { className?: string | undefined }) {
  return (
    <svg viewBox="0 0 40 52" className={className} aria-hidden="true">
      <path d="M20 4 a4 4 0 0 1 4 4 C32 11 34 21 34 29 L38 35 H2 L6 29 C6 21 8 11 16 8 a4 4 0 0 1 4-4Z" fill="#f5c542" />
      <path d="M11 29 Q20 35 29 29" fill="none" stroke="#fff6c9" strokeWidth="1.6" opacity="0.6" />
      <circle cx="20" cy="40" r="4.2" fill="#c98f12" />
      <path d="M12 2 Q20 12 28 2 Q24 -1 20 4 Q16 -1 12 2Z" fill="#d62839" />
    </svg>
  );
}

export function Bauble({
  color,
  size = 28,
  length = 40,
  delay,
  className,
}: {
  color: string;
  size?: number;
  length?: number;
  delay?: string | undefined;
  className?: string | undefined;
}) {
  const h = length + size + 8;
  const cx = size / 2;
  const cy = length + size / 2 + 2;
  return (
    <svg
      viewBox={`0 0 ${size} ${h}`}
      width={size}
      height={h}
      className={`xmas-sway ${className ?? ""}`}
      style={delay ? { animationDelay: delay } : undefined}
      aria-hidden="true"
    >
      <line x1={cx} y1="0" x2={cx} y2={length} stroke="#d9c27a" strokeWidth="1.2" />
      <rect x={cx - 3} y={length - 2} width="6" height="5" rx="1.5" fill="#d9b84a" />
      <circle cx={cx} cy={cy} r={size / 2 - 1} fill={color} />
      <ellipse cx={cx - size * 0.16} cy={cy - size * 0.14} rx={size * 0.1} ry={size * 0.19} fill="#fff" opacity="0.5" transform={`rotate(25 ${cx - size * 0.16} ${cy - size * 0.14})`} />
    </svg>
  );
}

export function SantaHat({ className }: { className?: string | undefined }) {
  return (
    <svg viewBox="0 0 32 28" className={className} aria-hidden="true">
      <path d="M4 22 C6 9 14 3 24 6 C22 10 22 14 26 17 L28 22Z" fill="#d62839" />
      <rect x="2" y="20" width="28" height="6" rx="3" fill="#ffffff" />
      <circle cx="25.5" cy="5.5" r="3.4" fill="#ffffff" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Placed decorations                                                  */
/* ------------------------------------------------------------------ */

/** Ornaments, trees and gifts arranged around the homepage hero. Sits behind the hero text. */
export function HeroDecor() {
  if (!isChristmas) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* hanging from just below the header */}
      <div className="absolute right-[3%] top-[72px] flex items-start gap-3 sm:gap-5 md:right-[6%]">
        <Bauble color="#d62839" size={30} length={44} delay="-0.4s" />
        <Bauble color="#f5c542" size={24} length={96} delay="-1.6s" />
        <Bell className="xmas-sway mt-1 h-12 w-10" />
        <Bauble color="#2fa36b" size={28} length={62} delay="-2.4s" className="hidden sm:block" />
        <Bauble color="#9fd3ff" size={22} length={118} delay="-0.9s" className="hidden md:block" />
      </div>
      {/* tree cluster, large screens only so it never crowds the title */}
      <div className="absolute bottom-6 right-6 hidden items-end gap-1 lg:flex xl:right-16">
        <Gift body="#d62839" ribbon="#f5c542" className="h-12 w-12" />
        <Tree className="h-64 w-auto drop-shadow-[0_0_24px_rgba(255,209,102,0.25)]" />
        <div className="flex flex-col items-center">
          <Tree className="h-40 w-auto" />
        </div>
        <CandyCane className="-ml-2 h-16 w-auto" />
        <Gift body="#1f7a4d" ribbon="#ffffff" className="h-10 w-10" />
      </div>
      {/* frosted snow drift along the bottom edge */}
      <svg className="absolute inset-x-0 bottom-0 h-10 w-full" viewBox="0 0 1440 40" preserveAspectRatio="none">
        <path d="M0 40 V22 C120 4 220 26 360 18 S600 8 760 20 S1080 6 1240 18 S1380 14 1440 12 V40Z" fill="rgba(235,245,255,0.16)" />
      </svg>
    </div>
  );
}

/** Snowy hill with trees and gifts that sits above the page footer. */
export function FooterScene() {
  if (!isChristmas) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none relative mt-16 h-32 overflow-hidden">
      <svg className="absolute inset-x-0 bottom-0 h-16 w-full" viewBox="0 0 1440 64" preserveAspectRatio="none">
        <defs>
          <linearGradient id="xmas-hill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#c9deef" />
          </linearGradient>
        </defs>
        <path d="M0 64 V30 C180 6 340 32 520 22 S860 10 1040 18 S1300 32 1440 16 V64Z" fill="url(#xmas-hill)" />
      </svg>
      <Tree className="absolute bottom-5 left-[4%] h-24 w-auto" />
      <Tree className="absolute bottom-6 left-[10%] h-16 w-auto" />
      <Gift body="#d62839" ribbon="#f5c542" className="absolute bottom-5 left-[16%] h-9 w-9" />
      <CandyCane className="absolute bottom-6 left-[22%] hidden h-12 w-auto sm:block" />
      <CandyCane className="absolute bottom-6 right-[22%] hidden h-12 w-auto -scale-x-100 sm:block" />
      <Gift body="#1f7a4d" ribbon="#ffffff" className="absolute bottom-5 right-[16%] h-9 w-9" />
      <Tree className="absolute bottom-6 right-[10%] h-16 w-auto" />
      <Tree className="absolute bottom-5 right-[4%] h-24 w-auto" />
    </div>
  );
}
