'use client';

import { useRef, useState } from 'react';
import { useCanvas, LAB } from './useCanvas';

function collatz(n: number) {
  const seq = [n];
  let guard = 0;
  while (n !== 1 && guard < 5000) {
    n = n % 2 === 0 ? n / 2 : 3 * n + 1;
    seq.push(n);
    guard++;
  }
  return seq;
}

/** 冰雹数：n 是偶数就 ÷2，是奇数就 ×3+1 —— 再大的数也得回到 1 */
export default function Collatz() {
  const [start, setStart] = useState(27);
  const startRef = useRef(start);
  startRef.current = start;

  const data = useRef({ seq: [] as number[], peak: 1, phase: 0, lastUi: 0 });
  const [ui, setUi] = useState({ steps: 0, peak: 1 });

  const ref = useCanvas((ctx, w, h, t, dt) => {
    const d = data.current;
    const v = startRef.current;
    if (d.phase === 0 || d.seq[0] !== v) {
      d.seq = collatz(v);
      d.peak = Math.max(...d.seq);
      d.phase = 1;
      const stepsNow = d.seq.length - 1;
      setUi({ steps: stepsNow, peak: d.peak });
    }

    const seq = d.seq;
    const len = seq.length;
    const padL = 16;
    const padR = 16;
    const padT = 46;
    const padB = 16;

    ctx.clearRect(0, 0, w, h);

    // 进度：约 3 秒走完整条路，停 1.2 秒再重播
    const dur = Math.max(1.6, Math.min(4.2, len * 0.045));
    const cyc = t % (dur + 1.4);
    const p = Math.min(1, cyc / dur);
    const head = p * (len - 1);

    const X = (i: number) => padL + (len === 1 ? 0.5 : i / (len - 1)) * (w - padL - padR);
    const Y = (val: number) => h - padB - (Math.log(val) / Math.log(Math.max(2, d.peak))) * (h - padT - padB);
    void Y;
    const Ylin = (val: number) => h - padB - (val / Math.max(2, d.peak)) * (h - padT - padB);

    // 到底线（1）的虚线
    ctx.strokeStyle = 'rgba(100,116,139,0.22)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 5]);
    ctx.beginPath();
    ctx.moveTo(padL, Ylin(1));
    ctx.lineTo(w - padR, Ylin(1));
    ctx.stroke();
    ctx.setLineDash([]);

    // 已走过的折线
    ctx.beginPath();
    let lastX = X(0);
    let lastY = Ylin(seq[0]);
    ctx.moveTo(lastX, lastY);
    const upto = Math.floor(head);
    for (let i = 1; i <= upto; i++) {
      lastX = X(i);
      lastY = Ylin(seq[i]);
      ctx.lineTo(lastX, lastY);
    }
    if (upto < len - 1 && p < 1) {
      const f = head - upto;
      lastX = X(upto) + (X(upto + 1) - X(upto)) * f;
      lastY = Ylin(seq[upto]) + (Ylin(seq[upto + 1]) - Ylin(seq[upto])) * f;
      ctx.lineTo(lastX, lastY);
    }
    ctx.strokeStyle = 'rgba(14,165,233,0.85)';
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // 小圆点（够宽时才画）
    if (len > 1 && (w - padL - padR) / (len - 1) > 5) {
      ctx.fillStyle = 'rgba(6,182,212,0.7)';
      for (let i = 0; i <= Math.min(upto, len - 1); i++) {
        ctx.beginPath();
        ctx.arc(X(i), Ylin(seq[i]), 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 头部亮点
    ctx.beginPath();
    ctx.arc(lastX, lastY, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = LAB.glow;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(lastX, lastY, 8.5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(250,204,21,0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 终点 1 标记
    ctx.beginPath();
    ctx.arc(X(len - 1), Ylin(1), 3, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(11,18,32,0.5)';
    ctx.fill();
  });

  return (
    <div>
      <div className="relative h-[min(66vw,360px)] sm:h-[420px] w-full">
        <canvas ref={ref} className="block w-full h-full" aria-label="3n+1 冰雹数动画" />
        <div className="pointer-events-none absolute left-3 top-3 sm:left-4 sm:top-4">
          <div className="text-2xl sm:text-3xl font-extrabold text-gray-900 tabular-nums leading-none">
            {start} → 1
          </div>
          <div className="text-[11px] sm:text-xs text-gray-500 mt-1 tabular-nums">
            {ui.steps} 步 · 最高 {ui.peak.toLocaleString('en-US')}
          </div>
        </div>
      </div>
      <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-1 flex items-center gap-3">
        <span className="text-xs font-semibold text-gray-500 w-12 flex-shrink-0">起点</span>
        <input
          type="range"
          min={1}
          max={100}
          step={1}
          value={start}
          onChange={(e) => setStart(Number(e.target.value))}
          className="flex-1"
          aria-label="起始数字"
        />
      </div>
    </div>
  );
}
