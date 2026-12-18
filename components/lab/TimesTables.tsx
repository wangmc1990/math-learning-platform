'use client';

import { useRef, useState } from 'react';
import { useCanvas } from './useCanvas';

const N = 180;

/** 乘法星图：圆周上 N 个点，i 连到 (i·k) mod N —— k=2 就出现心形线 */
export default function TimesTables() {
  const [k, setK] = useState(2);
  const kRef = useRef(k);
  kRef.current = k;
  const lastK = useRef(k);
  const progress = useRef(1);

  const ref = useCanvas((ctx, w, h, t, dt) => {
    if (lastK.current !== kRef.current) {
      lastK.current = kRef.current;
      progress.current = 0;
    }
    progress.current = Math.min(1, progress.current + dt / 0.7);

    const cx = w / 2;
    const cy = h / 2;
    const R = Math.max(20, Math.min(w, h) * 0.42);

    ctx.clearRect(0, 0, w, h);

    ctx.save();
    ctx.translate(cx, cy);
    // 慢慢转，像一台看穿数字的机器
    ctx.rotate(t * 0.06);

    const px = (i: number) => Math.cos(-Math.PI / 2 + (i * 2 * Math.PI) / N) * R;
    const py = (i: number) => Math.sin(-Math.PI / 2 + (i * 2 * Math.PI) / N) * R;

    // 外圈
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(14,165,233,0.16)';
    ctx.lineWidth = 1;
    ctx.stroke();

    const shown = Math.ceil(progress.current * N);
    const kk = kRef.current;
    ctx.lineWidth = 1;
    for (let i = 0; i < shown; i++) {
      const j = (i * kk) % N;
      const hue = 186 + 48 * (i / N);
      ctx.strokeStyle = `hsla(${hue}, 88%, 52%, 0.30)`;
      ctx.beginPath();
      ctx.moveTo(px(i), py(i));
      ctx.lineTo(px(j), py(j));
      ctx.stroke();
    }

    // 圆周上的点
    for (let i = 0; i < N; i++) {
      const hot = i === 0;
      ctx.beginPath();
      ctx.arc(px(i), py(i), hot ? 2.4 : 1.4, 0, Math.PI * 2);
      ctx.fillStyle = hot ? '#FACC15' : 'rgba(3,105,161,0.45)';
      ctx.fill();
    }

    ctx.restore();
  });

  return (
    <div>
      <div className="relative h-[min(66vw,360px)] sm:h-[420px] w-full">
        <canvas ref={ref} className="block w-full h-full" aria-label="乘法星图动画" />
        <div className="pointer-events-none absolute left-3 top-3 sm:left-4 sm:top-4">
          <div className="text-2xl sm:text-3xl font-extrabold text-gray-900 tabular-nums leading-none">
            k = {k}
          </div>
          <div className="text-[11px] sm:text-xs text-gray-500 mt-1">
            {k === 2 ? '心形线' : k === 3 ? '肾形线' : 'i → ' + k + 'i (mod 180)'}
          </div>
        </div>
      </div>
      <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-1">
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-gray-500 w-12 flex-shrink-0">倍数 k</span>
          <input
            type="range"
            min={2}
            max={12}
            step={1}
            value={k}
            onChange={(e) => setK(Number(e.target.value))}
            className="flex-1"
            aria-label="倍数 k"
          />
        </div>
      </div>
    </div>
  );
}
