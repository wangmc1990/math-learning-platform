'use client';

import { useRef, useState } from 'react';
import { useCanvas, LAB } from './useCanvas';

const TAU = Math.PI * 2;
const MAX_TRAIL = 1100;

type State = {
  th1: number;
  th2: number;
  w1: number;
  w2: number;
  trail: number[]; // [x1, y1, x2, y2, ...] 单位坐标（摆长 = 1）
  lastUi: number;
  runT: number;
};

function step(s: State, h: number) {
  const g = 9.81;
  const { th1, th2, w1, w2 } = s;
  const den = 2 - Math.cos(2 * th1 - 2 * th2);
  const a1 =
    (-g * (2 * Math.sin(th1) + Math.sin(th1 - 2 * th2)) -
      2 * Math.sin(th1 - th2) * (w2 * w2 + w1 * w1 * Math.cos(th1 - th2))) /
    den;
  const a2 =
    (2 * Math.sin(th1 - th2) * (w1 * w1 + g * Math.cos(th1) + w2 * w2 * Math.cos(th1 - th2))) /
    den;
  s.w1 += a1 * h;
  s.w2 += a2 * h;
  s.th1 += s.w1 * h;
  s.th2 += s.w2 * h;
}

/** 混沌双摆：两个一模一样的摆，只差 0.001 弧度，很快各走各的 */
export default function DoublePendulum() {
  const [angle, setAngle] = useState(98);
  const angleRef = useRef(angle);
  angleRef.current = angle;

  const resetRef = useRef(true);
  const st = useRef<State>({
    th1: 0,
    th2: 0,
    w1: 0,
    w2: 0,
    trail: [],
    lastUi: 0,
    runT: 0,
  });
  const [uiT, setUiT] = useState(0);

  const ref = useCanvas((ctx, w, h, t, dt) => {
    const s = st.current;
    if (resetRef.current) {
      resetRef.current = false;
      const a = (angleRef.current * Math.PI) / 180;
      s.th1 = a;
      s.th2 = a + 0.001;
      s.w1 = 0;
      s.w2 = 0;
      s.trail = [];
      s.runT = 0;
      s.lastUi = 0;
    }

    // 物理：每帧分 8 个子步，稳定不炸
    const sub = 8;
    const hh = dt / sub;
    for (let i = 0; i < sub; i++) step(s, hh);

    const x1 = Math.sin(s.th1);
    const y1 = Math.cos(s.th1);
    const x2 = x1 + Math.sin(s.th2);
    const y2 = y1 + Math.cos(s.th2);
    s.trail.push(x1, y1, x2, y2);
    if (s.trail.length > MAX_TRAIL * 4) s.trail.splice(0, s.trail.length - MAX_TRAIL * 4);
    s.runT += dt;

    if (t - s.lastUi > 0.25) {
      s.lastUi = t;
      setUiT(s.runT);
    }

    const U = Math.min(w * 0.28, h * 0.3);
    const ax = w / 2;
    const ay = h * 0.36;
    const X = (u: number) => ax + u * U;
    const Y = (u: number) => ay + u * U;

    ctx.clearRect(0, 0, w, h);

    // 轨迹：整条淡，最近一段亮
    const tr = s.trail;
    const n = tr.length / 4;

    ctx.lineWidth = 1.1;
    ctx.strokeStyle = 'rgba(14,165,233,0.22)';
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const px = X(tr[i * 4 + 2]);
      const py = Y(tr[i * 4 + 3]);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    const recent = Math.max(0, n - 160);
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = 'rgba(6,182,212,0.75)';
    ctx.beginPath();
    for (let i = recent; i < n; i++) {
      const px = X(tr[i * 4 + 2]);
      const py = Y(tr[i * 4 + 3]);
      if (i === recent) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // 悬点
    ctx.beginPath();
    ctx.arc(ax, ay, 4, 0, TAU);
    ctx.fillStyle = 'rgba(11,18,32,0.65)';
    ctx.fill();

    // 摆杆
    const p1x = X(x1);
    const p1y = Y(y1);
    const p2x = X(x2);
    const p2y = Y(y2);
    ctx.strokeStyle = 'rgba(11,18,32,0.55)';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(p1x, p1y);
    ctx.lineTo(p2x, p2y);
    ctx.stroke();

    // 摆球
    ctx.beginPath();
    ctx.arc(p1x, p1y, 6, 0, TAU);
    ctx.fillStyle = LAB.slate;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(p2x, p2y, 8, 0, TAU);
    ctx.fillStyle = LAB.sky;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(p2x - 2.2, p2y - 2.4, 2.4, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fill();
  });

  return (
    <div>
      <div className="relative h-[min(66vw,360px)] sm:h-[420px] w-full">
        <canvas ref={ref} className="block w-full h-full" aria-label="混沌双摆动画" />
        <div className="pointer-events-none absolute left-3 top-3 sm:left-4 sm:top-4">
          <div className="text-2xl sm:text-3xl font-extrabold text-gray-900 tabular-nums leading-none">
            t = {uiT.toFixed(1)}s
          </div>
          <div className="text-[11px] sm:text-xs text-gray-500 mt-1">初始只差 0.001 弧度</div>
        </div>
      </div>
      <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-1 flex items-center gap-3">
        <span className="text-xs font-semibold text-gray-500 w-12 flex-shrink-0">起摆角</span>
        <input
          type="range"
          min={70}
          max={120}
          step={1}
          value={angle}
          onChange={(e) => {
            const v = Number(e.target.value);
            setAngle(v);
            angleRef.current = v;
            resetRef.current = true;
          }}
          className="flex-1"
          aria-label="初始角度"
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
