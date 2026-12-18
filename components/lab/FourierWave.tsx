'use client';

import { useRef, useState } from 'react';
import { useCanvas, LAB } from './useCanvas';

const TAU = Math.PI * 2;

/** 圆画方波：一串旋转的圆（傅里叶级数），末端画出的轨迹逼近方波 */
export default function FourierWave() {
  const [count, setCount] = useState(4);
  const countRef = useRef(count);
  countRef.current = count;

  const ref = useCanvas((ctx, w, h, t) => {
    const n = countRef.current;
    const S = Math.max(16, Math.min(w * 0.15, h * 0.27));
    const ex = w * 0.26;
    const ey = h * 0.5;
    const xStart = w * 0.5;
    const span = Math.max(10, w - xStart - 14);
    const phase = t * 1.1;

    ctx.clearRect(0, 0, w, h);

    // 方波的最大值（无穷项时是 1）
    const targetY = ey - S;

    // 中轴线 + 目标方波虚线（让人看到「像不像」）
    ctx.strokeStyle = 'rgba(100,116,139,0.18)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 5]);
    ctx.beginPath();
    ctx.moveTo(ex, ey);
    ctx.lineTo(w - 8, ey);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(xStart, ey - S);
    ctx.lineTo(w - 8, ey - S);
    ctx.moveTo(xStart, ey + S);
    ctx.lineTo(w - 8, ey + S);
    ctx.stroke();
    ctx.setLineDash([]);

    // 圆链
    let cx = ex;
    let cy = ey;
    for (let i = 0; i < n; i++) {
      const k = 2 * i + 1;
      const r = ((4 / (Math.PI * k)) * S);
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, TAU);
      ctx.strokeStyle = `rgba(14,165,233,${0.34 - i * 0.02})`;
      ctx.lineWidth = 1;
      ctx.stroke();

      const nx = cx + r * Math.cos(k * phase);
      const ny = cy + r * Math.sin(k * phase);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(nx, ny);
      ctx.strokeStyle = 'rgba(2,132,199,0.5)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      cx = nx;
      cy = ny;
    }

    // 末端到曲线的连接线
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(xStart, cy);
    ctx.strokeStyle = 'rgba(250,204,21,0.9)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // 曲线：过去 2π 的轨迹
    const M = 220;
    ctx.beginPath();
    for (let i = 0; i <= M; i++) {
      const th = (i / M) * TAU;
      const s = phase - th;
      let y = 0;
      for (let j = 0; j < n; j++) {
        const k = 2 * j + 1;
        y += (4 / (Math.PI * k)) * Math.sin(k * s);
      }
      const px = xStart + (th / TAU) * span;
      const py = ey + y * S;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = LAB.sky;
    ctx.lineWidth = 2.4;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // 圆链末端亮点
    ctx.beginPath();
    ctx.arc(cx, cy, 4.2, 0, TAU);
    ctx.fillStyle = '#FACC15';
    ctx.fill();
  });

  return (
    <div>
      <div className="relative h-[min(66vw,360px)] sm:h-[420px] w-full">
        <canvas ref={ref} className="block w-full h-full" aria-label="傅里叶圆画方波动画" />
        <div className="pointer-events-none absolute left-3 top-3 sm:left-4 sm:top-4">
          <div className="text-2xl sm:text-3xl font-extrabold text-gray-900 tabular-nums leading-none">
            {count} 个圆
          </div>
          <div className="text-[11px] sm:text-xs text-gray-500 mt-1">
            4/π · (sin x + sin 3x / 3 + sin 5x / 5 + …)
          </div>
        </div>
      </div>
      <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-1 flex items-center gap-3">
        <span className="text-xs font-semibold text-gray-500 w-12 flex-shrink-0">圆数</span>
        <input
          type="range"
          min={1}
          max={8}
          step={1}
          value={count}
          onChange={(e) => setCount(Number(e.target.value))}
          className="flex-1"
          aria-label="圆的数量"
        />
      </div>
    </div>
  );
}
