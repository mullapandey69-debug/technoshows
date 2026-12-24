import { useEffect, useRef } from "react";

/** A very light, unobtrusive snowfall layer used across the site. */
type Flake = {
  x: number;
  y: number;
  radius: number;
  speed: number;
  drift: number;
  phase: number;
  opacity: number;
};

function Snowfall() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const flakes: Flake[] = [];
    let width = 0;
    let height = 0;
    let animationFrame = 0;
    let previousTime = 0;

    const createFlake = (randomY: boolean): Flake => ({
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -6,
      radius: 0.55 + Math.random() * 0.9,
      speed: 14 + Math.random() * 24,
      drift: 3 + Math.random() * 8,
      phase: Math.random() * Math.PI * 2,
      opacity: 0.2 + Math.random() * 0.28,
    });

    const resize = () => {
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      // Keep the snowfall sparse, including on wide desktop screens.
      const target = Math.max(14, Math.min(32, Math.round(width / 48)));
      flakes.length = Math.min(flakes.length, target);
      while (flakes.length < target) flakes.push(createFlake(true));
    };

    const drawFrame = (time: number) => {
      const delta = Math.min(0.05, (time - previousTime) / 1000);
      previousTime = time;
      context.clearRect(0, 0, width, height);
      context.fillStyle = "#ffffff";

      for (const flake of flakes) {
        flake.phase += delta * 0.65;
        flake.y += flake.speed * delta;
        flake.x += Math.sin(flake.phase) * flake.drift * delta;

        if (flake.y > height + 8 || flake.x < -12 || flake.x > width + 12) {
          Object.assign(flake, createFlake(false));
        }

        context.globalAlpha = flake.opacity;
        context.beginPath();
        context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        context.fill();
      }

      context.globalAlpha = 1;
      animationFrame = requestAnimationFrame(drawFrame);
    };

    const stop = () => {
      cancelAnimationFrame(animationFrame);
      animationFrame = 0;
    };

    const start = () => {
      if (animationFrame || reducedMotion.matches || document.hidden) return;
      previousTime = performance.now();
      animationFrame = requestAnimationFrame(drawFrame);
    };

    const applyMotionPreference = () => {
      if (reducedMotion.matches) {
        stop();
        context.clearRect(0, 0, width, height);
      } else {
        start();
      }
    };

    const handleVisibility = () => {
      if (document.hidden) stop();
      else applyMotionPreference();
    };

    resize();
    applyMotionPreference();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", handleVisibility);
    reducedMotion.addEventListener("change", applyMotionPreference);

    return () => {
      stop();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", handleVisibility);
      reducedMotion.removeEventListener("change", applyMotionPreference);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] h-full w-full"
    />
  );
}

export function ChristmasDecor() {
  return <Snowfall />;
}
