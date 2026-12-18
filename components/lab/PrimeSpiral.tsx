'use client';

import { useRef, useState } from 'react';
import { useCanvas } from './useCanvas';

const SIZES = [41, 61, 81, 101, 121, 141, 161];
const MAXN = 161 * 161;

let primeCache: Uint8Array | null = null;
function isPrimeTable() {
  if (primeCache) return primeCache;
  const t = new Uint8Array(MAXN + 1);
  t.fill(1, 2);
  for (let i = 2; i * i <= MAXN; i++) {
    if (!t[i]) continue;
    for (let j = i * i; j <= MAXN; j += i) t[j] = 0;
  }
  primeCache = t;
  return t;
}

let coordCache: Int32Array | null = null;
function spiralCoords() {
  if (coordCache) return coordCache;
  const c = new Int32Array(2 * MAXN);
  let x = 0;
  let y = 0;
  let idx = 0;
  c[0] = 0;
  c[1] = 0;
  const dirs = [
    [1, 0],
    [0, -1],
    [-1, 0],
    [0, 1],
  ];
  let step = 1;
  let d = 0;
  while (idx < MAXN - 1) {
    for (let r = 0; r < 2 && idx < MAXN - 1; r++) {
      for (let s = 0; s < step && idx < MAXN - 1; s++) {
        x += dirs[d][0];
        y += dirs[d][1];
        idx++;
        c[idx * 2] = x;
        c[idx * 2 + 1] = y;
      }
      d = (d + 1) % 4;
    }
    step++;
  }
  coordCache = c;
  return c;
}

const PI_COUNTS = SIZES.map((N) => {
  const t = isPrimeTable();
  let n = 0;
  for (let i = 2; i <= N * N; i++) n += t[i];
  return n;
});

/** 素数螺旋（乌拉姆螺旋）：1..N² 按螺旋排开，素数点亮 —— 斜线自己冒出来 */
export default function PrimeSpiral() {
  const [si, setSi] = useState(3);
  const siRef = useRef(si);
  siRef.current = si;

  const st = useRef({ N: 0, cw: 0, ch: 0, drawn: 0, cell: 0, ox: 0, oy: 0 });

  const ref = useCanvas((ctx, w, h) => {
    const N = SIZES[siRef.current];
    const s = st.current;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cell = Math.max(1, Math.floor((Math.min(w, h) * 0.94) / N));
    const ox = Math.floor((w - cell * N) / 2);
    const oy = Math.floor((h - cell * N) / 2);

    if (s.N !== N || s.cw !== w || s.ch !== h) {
      s.N = N;
      s.cw = w;
      s.ch = h;
      s.cell = cell;
      s.ox = ox;
      s.oy = oy;
      s.drawn = 0;
      ctx.clearRect(0, 0, w, h);
    }

    const total = N * N;
    if (s.drawn >= total) return;

    const coords = spiralCoords();
    const primes = isPrimeTable();
    const cN = s.cell;
    const cOx = s.ox;
    const cOy = s.oy;
    const mid = Math.floor(N / 2);
    const batch = Math.max(260, Math.ceil(total / 80));
    const end = Math.min(total, s.drawn + batch);
    const size = Math.max(1.4, cN * 0.74);

    for (let i = s.drawn; i < end; i++) {
      const n = i + 1;
      if (!primes[n]) continue;
      const x = cOx + (coords[i * 2] + mid) * cN;
      const y = cOy + (coords[i * 2 + 1] + mid) * cN;
      const hue = 196 + ((n * 7) % 26);
      ctx.fillStyle = `hsla(${hue}, 86%, ${cN >= 4 ? 46 : 50}%, ${cN >= 4 ? 0.92 : 0.88})`;
      ctx.fillRect(x + (cN - size) / 2, y + (cN - size) / 2, size, size);
    }
    s.drawn = end;

    if (s.drawn <= total) {
      // 起点 1 标个荧光黄
      const cxp = cOx + mid * cN + cN / 2;
      const cyp = cOy + mid * cN + cN / 2;
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(cxp, cyp, Math.max(1.6, cN * 0.55), 0, Math.PI * 2);
      ctx.fill();
    }
    void dpr;
  });

  const N = SIZES[si];
  return (
    <div>
      <div className="relative h-[min(66vw,360px)] sm:h-[420px] w-full">
        <canvas ref={ref} className="block w-full h-full" aria-label="素数螺旋动画" />
        <div className="pointer-events-none absolute left-3 top-3 sm:left-4 sm:top-4">
          <div className="text-2xl sm:text-3xl font-extrabold text-gray-900 tabular-nums leading-none">
            {N} × {N}
          </div>
          <div className="text-[11px] sm:text-xs text-gray-500 mt-1 tabular-nums">
            {(N * N).toLocaleString('en-US')} 个数 · {PI_COUNTS[si].toLocaleString('en-US')} 个素数
          </div>
        </div>
      </div>
      <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-1 flex items-center gap-3">
        <span className="text-xs font-semibold text-gray-500 w-12 flex-shrink-0">网格</span>
        <input
          type="range"
          min={0}
          max={SIZES.length - 1}
          step={1}
          value={si}
          onChange={(e) => setSi(Number(e.target.value))}
          className="flex-1"
          aria-label="网格大小"
        />
      </div>
    </div>
  );
}
