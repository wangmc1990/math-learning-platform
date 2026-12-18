'use client';

import { useEffect, useRef } from 'react';

export type CanvasDraw = (
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  dt: number,
) => void;

/**
 * 数学实验室画布统一驱动：
 * - 自适应宽度（DPR 上限 2）
 * - 只在进入视口且页面可见时跑 requestAnimationFrame，省电
 * - 系统开启「减少动态效果」时只画一帧静态图
 */
export function useCanvas(draw: CanvasDraw) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const drawRef = useRef(draw);
  drawRef.current = draw;

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let raf = 0;
    let startAt = 0;
    let prevAt = 0;
    let inView = true;
    let alive = true;
    const reduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const size = () => {
      const r = cv.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) return false;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = r.width;
      h = r.height;
      const pw = Math.round(w * dpr);
      const ph = Math.round(h * dpr);
      if (cv.width !== pw || cv.height !== ph) {
        cv.width = pw;
        cv.height = ph;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return true;
    };

    const frame = (now: number) => {
      if (!alive) return;
      if (!startAt) {
        startAt = now;
        prevAt = now;
      }
      const t = (now - startAt) / 1000;
      const dt = Math.min(0.05, Math.max(0.001, (now - prevAt) / 1000));
      prevAt = now;
      drawRef.current(ctx, w, h, t, dt);
      raf = requestAnimationFrame(frame);
    };

    const play = () => {
      if (reduced || raf || !alive) return;
      raf = requestAnimationFrame(frame);
    };
    const pause = () => {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
        startAt = 0;
      }
    };

    if (size()) {
      if (reduced) drawRef.current(ctx, w, h, 0, 0);
      else play();
    }

    const ro = new ResizeObserver(() => {
      if (size() && reduced) drawRef.current(ctx, w, h, 0, 0);
    });
    ro.observe(cv);

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((e) => e.isIntersecting);
        if (reduced) {
          if (inView) drawRef.current(ctx, w, h, 0, 0);
          return;
        }
        if (inView && !document.hidden) play();
        else pause();
      },
      { threshold: 0.01 },
    );
    io.observe(cv);

    const onVisibility = () => {
      if (document.hidden) pause();
      else if (inView) play();
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      alive = false;
      pause();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return ref;
}

/** 画布常用配色 */
export const LAB = {
  sky: '#0EA5E9',
  cyan: '#06B6D4',
  deep: '#0369A1',
  ink: '#0B1220',
  glow: '#FACC15',
  slate: '#64748B',
};

export function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}
