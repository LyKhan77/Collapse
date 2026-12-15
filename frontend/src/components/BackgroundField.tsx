import { useEffect, useRef } from "react";

export function BackgroundField({ activeJobs }: { activeJobs: number }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeRef = useRef(activeJobs > 0);
  activeRef.current = activeJobs > 0;

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const g = cv.getContext("2d");
    if (!g) return;

    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let W = 0, H = 0, dpr = 1, cx: number | null = null, cy: number | null = null;
    let tx = 0, ty = 0, phase = 0, speed = 1, last = 0, raf = 0;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      cv.width = W * dpr;
      cv.height = H * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (cx === null || cy === null) {
        cx = tx = W / 2;
        cy = ty = H * 0.32;
      }
    };

    const draw = () => {
      if (cx === null || cy === null) return;
      g.clearRect(0, 0, W, H);
      const ring = 300 + 40 * Math.sin(phase * 6);
      for (let x = 20; x < W; x += 40) {
        for (let y = 20; y < H; y += 40) {
          const dx = x - cx, dy = y - cy;
          const d = Math.hypot(dx, dy) || 1;
          const pull = 18 * Math.exp(-d / 260);
          const a = 0.07 + 0.2 * Math.exp(-Math.pow((d - ring) / 160, 2));
          g.fillStyle = `rgba(250,250,250,${a * Math.max(0, 1 - d / 1400)})`;
          g.fillRect(x - (dx / d) * pull - 0.75, y - (dy / d) * pull - 0.75, 1.5, 1.5);
        }
      }
      g.lineWidth = 1;
      const R = Math.hypot(W, H) * 0.5;
      for (let i = 0; i < 4; i++) {
        const p = (phase + i / 4) % 1;
        const h = R * Math.pow(1 - p, 1.6) + 8;
        g.strokeStyle = `rgba(250,250,250,${Math.sin(Math.PI * p) * 0.14})`;
        g.beginPath();
        g.roundRect(cx - h * 1.5, cy - h * 0.9, h * 3, h * 1.8, 6);
        g.stroke();
      }
    };

    const frame = (ts: number) => {
      const dt = Math.min(0.1, (ts - last) / 1000 || 0);
      last = ts;
      if (!document.hidden && cx !== null && cy !== null) {
        speed += ((activeRef.current ? 1.8 : 1) - speed) * Math.min(1, dt * 3);
        phase = (phase + dt * 0.05 * speed) % 1;
        cx += (tx - cx) * 0.06;
        cy += (ty - cy) * 0.06;
        draw();
      }
      raf = requestAnimationFrame(frame);
    };

    const onMove = (e: PointerEvent) => {
      tx = e.clientX;
      ty = Math.max(H * 0.15, e.clientY);
    };
    const onResize = () => {
      resize();
      if (rm.matches) draw();
    };

    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onMove);
    resize();
    if (rm.matches) draw();
    else raf = requestAnimationFrame(frame);

    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <canvas id="bgField" ref={canvasRef} aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
    </>
  );
}
