'use client';

import { useRef, useState } from 'react';
import { useCanvas } from './useCanvas';

/** 分形树：每根树枝都在复制自己，换个角度就换一片森林 */
export default function FractalTree() {
  const [spread, setSpread] = useState(26);
  const [depth, setDepth] = useState(10);
  const spreadRef = useRef(spread);
  spreadRef.current = spread;
  const depthRef = useRef(depth);
  depthRef.current = depth;

  const ref = useCanvas((ctx, w, h, t) => {
    const maxD = depthRef.current;
    const angle0 = (spreadRef.current * Math.PI) / 180;

    ctx.clearRect(0, 0, w, h);

    const growDur = 1.3;
    const prog = Math.min(maxD + 1, (t / growDur) * (maxD + 1));

    const baseX = w / 2;
    const baseY = h - 14;
    const L0 = Math.max(26, h * 0.2);
    const shrink = 0.73;

    ctx.lineCap = 'round';

    const branch = (x: number, y: number, ang: number, len: number, d: number) => {
      if (d > maxD) return;
      const f = Math.min(1, prog - d);
      if (f <= 0) return;

      const sway = Math.sin(t * 0.9 + d * 0.45) * 0.02 * (d / Math.max(1, maxD));
      const a = ang + sway;
      const ex = x + Math.sin(a) * len * f;
      const ey = y - Math.cos(a) * len * f;

      const k = d / Math.max(1, maxD);
      const hue = 196 + k * 22;
      const light = 28 + k * 26;
      ctx.strokeStyle = `hsla(${hue}, ${64 + k * 20}%, ${light}%, ${0.55 + k * 0.35})`;
      ctx.lineWidth = Math.max(0.8, 7.2 * Math.pow(0.7, d) * Math.min(1, f + 0.25));
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      if (f < 1) return;

      if (d === maxD) {
        ctx.beginPath();
        ctx.arc(ex, ey, 1.25, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(250,204,21,0.5)';
        ctx.fill();
        return;
      }

      branch(ex, ey, a - angle0, len * shrink, d + 1);
      branch(ex, ey, a + angle0, len * shrink, d + 1);
    };

    branch(baseX, baseY, 0, L0, 0);

    // 地面一点暖光
    const g = ctx.createRadialGradient(baseX, baseY, 0, baseX, baseY, Math.min(w * 0.28, 150));
    g.addColorStop(0, 'rgba(14,165,233,0.12)');
    g.addColorStop(1, 'rgba(14,165,233,0)');
    ctx.fillStyle = g;
    ctx.fillRect(baseX - 160, baseY - 40, 320, 80);
  });

  return (
    <div>
      <div className="relative h-[min(66vw,360px)] sm:h-[420px] w-full">
        <canvas ref={ref} className="block w-full h-full" aria-label="分形树动画" />
        <div className="pointer-events-none absolute left-3 top-3 sm:left-4 sm:top-4">
          <div className="text-2xl sm:text-3xl font-extrabold text-gray-900 tabular-nums leading-none">
            {depth} 层
          </div>
          <div className="text-[11px] sm:text-xs text-gray-500 mt-1 tabular-nums">
            {Math.pow(2, depth).toLocaleString('en-US')} 个树梢 · 每层 ×0.73
          </div>
        </div>
      </div>
      <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-1 space-y-3">
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-gray-500 w-12 flex-shrink-0">分叉角</span>
          <input
            type="range"
            min={12}
            max={40}
            step={1}
            value={spread}
            onChange={(e) => setSpread(Number(e.target.value))}
            className="flex-1"
            aria-label="分叉角度"
          />
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-gray-500 w-12 flex-shrink-0">层数</span>
          <input
            type="range"
            min={6}
            max={11}
            step={1}
            value={depth}
            onChange={(e) => setDepth(Number(e.target.value))}
            className="flex-1"
            aria-label="层数"
          />
        </div>
      </div>
    </div>
  );
}
