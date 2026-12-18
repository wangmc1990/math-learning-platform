'use client';

import { useRef, useState } from 'react';
import { useCanvas, LAB } from './useCanvas';

/** π 雨：往正方形里随机撒点，落在圆里的比例 × 4 → π */
export default function PiRain() {
  const [rate, setRate] = useState(120);
  const rateRef = useRef(rate);
  rateRef.current = rate;

  const [disp, setDisp] = useState({ pi: '—', n: 0 });

  const resetRef = useRef(false);
  const st = useRef({
    inside: 0,
    total: 0,
    w: 0,
    h: 0,
    lastUi: 0,
    acc: 0,
  });
  const offRef = useRef<HTMLCanvasElement | null>(null);

  const ref = useCanvas((ctx, w, h, t, dt) => {
    const s = st.current;
    const dpr = Math.min(2, window.devicePixelRatio || 1);

    // 尺寸变了 / 点了重置 → 重开一张图
    if (resetRef.current || s.w !== w || s.h !== h || !offRef.current) {
      resetRef.current = false;
      s.w = w;
      s.h = h;
      s.inside = 0;
      s.total = 0;
      s.acc = 0;
      s.lastUi = 0;
      const off = offRef.current || document.createElement('canvas');
      off.width = Math.max(1, Math.round(w * dpr));
      off.height = Math.max(1, Math.round(h * dpr));
      offRef.current = off;
      setDisp({ pi: '—', n: 0 });
    }

    const off = offRef.current!;
    const octx = off.getContext('2d');
    if (!octx) return;

    const side = Math.max(40, Math.min(w, h) * 0.84);
    const ox = (w - side) / 2;
    const oy = (h - side) / 2;

    octx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 撒点
    s.acc += rateRef.current * dt;
    let n = Math.floor(s.acc);
    if (n > 400) n = 400;
    s.acc -= n;
    for (let i = 0; i < n; i++) {
      const u = Math.random();
      const v = Math.random();
      const inside = u * u + v * v <= 1;
      if (inside) s.inside++;
      s.total++;
      const px = ox + u * side;
      const py = oy + (1 - v) * side;
      octx.fillStyle = inside ? 'rgba(6,182,212,0.78)' : 'rgba(100,116,139,0.32)';
      octx.fillRect(px - 0.9, py - 0.9, 1.8, 1.8);
    }

    // 主画布：先铺累计的点
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(14,165,233,0.05)';
    ctx.beginPath();
    ctx.moveTo(ox, oy + side);
    ctx.arc(ox, oy + side, side, -Math.PI / 2, 0);
    ctx.closePath();
    ctx.fill();

    ctx.drawImage(off, 0, 0, w, h);

    // 正方形边 + 四分之一圆
    ctx.strokeStyle = 'rgba(2,132,199,0.35)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(ox, oy, side, side);
    ctx.beginPath();
    ctx.arc(ox, oy + side, side, -Math.PI / 2, 0);
    ctx.strokeStyle = LAB.sky;
    ctx.lineWidth = 2;
    ctx.stroke();

    // 圆心角的小扇光（呼吸）
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.2);
    ctx.beginPath();
    ctx.arc(ox, oy + side, 5 + pulse * 2.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(250,204,21,0.85)';
    ctx.fill();

    // 刷新读数（每 0.2s 一次，别每帧 setState）
    if (s.total > 0 && (t - s.lastUi > 0.2 || s.total < 20)) {
      s.lastUi = t;
      setDisp({
        pi: (4 * (s.inside / s.total)).toFixed(4),
        n: s.total,
      });
    }
  });

  return (
    <div>
      <div className="relative h-[min(66vw,360px)] sm:h-[420px] w-full">
        <canvas ref={ref} className="block w-full h-full" aria-label="π 雨：蒙特卡洛估算圆周率" />
        <div className="pointer-events-none absolute left-3 top-3 sm:left-4 sm:top-4">
          <div className="text-2xl sm:text-3xl font-extrabold text-gray-900 tabular-nums leading-none">
            π ≈ {disp.pi}
          </div>
          <div className="text-[11px] sm:text-xs text-gray-500 mt-1 tabular-nums">
            {disp.n.toLocaleString('en-US')} 个点
          </div>
        </div>
      </div>
      <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-1 flex items-center gap-3">
        <span className="text-xs font-semibold text-gray-500 w-12 flex-shrink-0">雨量</span>
        <input
          type="range"
          min={20}
          max={320}
          step={20}
          value={rate}
          onChange={(e) => setRate(Number(e.target.value))}
          className="flex-1"
          aria-label="每秒撒点数量"
        />
        <button
          type="button"
          onClick={() => {
            resetRef.current = true;
          }}
          className="anim-ctrl flex-shrink-0"
        >
          重来
        </button>
      </div>
    </div>
  );
}
