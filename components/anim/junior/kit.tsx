'use client';

import React from 'react';
import { P, Txt, appear, fmt } from '../primitives';
import type { Scene, StoryboardSpec } from '../types';
import { juniorDerive } from '@/lib/junior-defs';
import type { MathState } from '@/core/mathEngine';

export type D = Record<string, number>;
export type P2 = [number, number];

/** 派生状态（输入 + 公式算出的量） */
export const jd = (id: string, s: D): D => juniorDerive(id, s);

export function jSpec(cfg: {
  id: string;
  title: string;
  icon: string;
  subtitle: string;
  scenes: (d: D) => Scene[];
  Body: React.FC<{ d: D; step: number; p: number; onStateChange?: (updates: Partial<MathState>) => void }>;
  issue?: (d: D) => string | null;
}): [string, StoryboardSpec] {
  const Body = cfg.Body;
  const spec: StoryboardSpec = {
    title: cfg.title,
    icon: cfg.icon,
    subtitle: cfg.subtitle,
    buildScenes: (state) => cfg.scenes(juniorDerive(cfg.id, state)),
    Component: ({ state, step, progress, onStateChange }) => <Body d={juniorDerive(cfg.id, state)} step={step} p={progress} onStateChange={onStateChange} />,
    getIssue: cfg.issue ? (state) => cfg.issue!(juniorDerive(cfg.id, state)) : undefined,
  };
  return [cfg.id, spec];
}

/** 第 at 步起淡入的 svg 组属性 */
export const gv = (step: number, at: number, p: number): React.SVGProps<SVGGElement> => {
  const o = appear(step, at, p);
  return { opacity: o, visibility: o > 0 ? 'visible' : 'hidden' };
};

/** 数值显示：整数原样，非整数保留两位 */
export const F = (v: number | undefined | null): string => {
  if (v === undefined || v === null || !Number.isFinite(v)) return '0';
  if (Number.isInteger(v)) return String(v);
  return String(Math.round(v * 100) / 100);
};

export const cx = (s: number, v: number) => s * (Math.PI / 180);

/** 从 p 指向 q 的单位向量与长度 */
export const vec = (p: P2, q: P2) => {
  const dx = q[0] - p[0], dy = q[1] - p[1];
  const len = Math.hypot(dx, dy) || 1;
  return { ux: dx / len, uy: dy / len, len };
};

/** 在 p 处、沿方向 u 推进 len 得到点 */
export const along = (p: P2, q: P2, len: number): P2 => {
  const { ux, uy } = vec(p, q);
  return [p[0] + ux * len, p[1] + uy * len];
};

export function Pt({ x, y, label, color = P.primary, labelDx = 0, labelDy = -10, r = 4.5, size = 15 }: { x: number; y: number; label?: string; color?: string; labelDx?: number; labelDy?: number; r?: number; size?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={color} />
      {label ? (
        <Txt x={x + labelDx} y={y + labelDy} size={size} fill={color}>
          {label}
        </Txt>
      ) : null}
    </g>
  );
}

export function Seg({ a, b, color = P.ink, w = 2.5, dash, opacity = 1 }: { a: P2; b: P2; color?: string; w?: number; dash?: string; opacity?: number }) {
  return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={opacity} />;
}

export function Poly({ pts, fill = 'none', stroke = P.ink, w = 2.5, opacity = 1, dash }: { pts: P2[]; fill?: string; stroke?: string; w?: number; opacity?: number; dash?: string }) {
  return <polygon points={pts.map((p) => `${p[0]},${p[1]}`).join(' ')} fill={fill} stroke={stroke} strokeWidth={w} strokeLinejoin="round" opacity={opacity} strokeDasharray={dash} />;
}

/** 直角标记：在 v 处，两边方向 p1、p2 */
export function RightMark({ v, p1, p2, size = 12, color = P.muted }: { v: P2; p1: P2; p2: P2; size?: number; color?: string }) {
  const a = along(v, p1, size), b = along(v, p2, size);
  const c: P2 = [a[0] + b[0] - v[0], a[1] + b[1] - v[1]];
  return <path d={`M${a[0]} ${a[1]} L${c[0]} ${c[1]} L${b[0]} ${b[1]}`} fill="none" stroke={color} strokeWidth={2} />;
}

/** 角弧线 + 标签。角度从 p1 方向到 p2 方向（数学坐标，逆时针为正） */
export function AngleMark({ v, p1, p2, r = 30, label, color = P.amber, size = 15, labelR }: { v: P2; p1: P2; p2: P2; r?: number; label?: string; color?: string; size?: number; labelR?: number }) {
  const a1 = Math.atan2(-(p1[1] - v[1]), p1[0] - v[0]);
  const a2 = Math.atan2(-(p2[1] - v[1]), p2[0] - v[0]);
  let d = a2 - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  const s = [v[0] + r * Math.cos(a1), v[1] - r * Math.sin(a1)] as P2;
  const e = [v[0] + r * Math.cos(a1 + d), v[1] - r * Math.sin(a1 + d)] as P2;
  const sweep = d > 0 ? 0 : 1;
  const mid = a1 + d / 2;
  const lr = labelR ?? r + 16;
  const lx = v[0] + lr * Math.cos(mid), ly = v[1] - lr * Math.sin(mid) + size * 0.35;
  return (
    <g>
      <path d={`M${s[0]} ${s[1]} A${r} ${r} 0 0 ${sweep} ${e[0]} ${e[1]}`} fill="none" stroke={color} strokeWidth={2.5} />
      {label ? <Txt x={lx} y={ly} size={size} fill={color}>{label}</Txt> : null}
    </g>
  );
}

/** 水平数轴：x0..x1，值域 vmin..vmax */
export function NumAxis({ x0 = 40, x1 = 480, y = 230, vmin, vmax, ticks = 10, color = P.muted }: { x0?: number; x1?: number; y?: number; vmin: number; vmax: number; ticks?: number; color?: string }) {
  const X = (v: number) => x0 + ((v - vmin) / Math.max(1e-9, vmax - vmin)) * (x1 - x0);
  const items = [];
  for (let i = 0; i <= ticks; i++) {
    const v = vmin + ((vmax - vmin) * i) / ticks;
    const x = X(v);
    items.push(
      <g key={i}>
        <line x1={x} y1={y - 6} x2={x} y2={y + 6} stroke={color} strokeWidth={2} />
        <Txt x={x} y={y + 26} size={13} fill={P.muted}>{Number.isInteger(v) ? v : Math.round(v * 10) / 10}</Txt>
      </g>,
    );
  }
  return (
    <g>
      <line x1={x0 - 12} y1={y} x2={x1 + 14} y2={y} stroke={P.ink} strokeWidth={2.5} />
      <path d={`M${x1 + 14} ${y} l-9 -5 l0 10 Z`} fill={P.ink} />
      {items}
    </g>
  );
}

/** 坐标轴：网格 + x/y 轴，范围 -r..r，scale 像素/单位，中心 (cx,cy) */
export function Axes({ cx: ox = 260, cy: oy = 185, r = 5, scale = 36, grid = true }: { cx?: number; cy?: number; r?: number; scale?: number; grid?: boolean }) {
  const lines = [];
  for (let i = -r; i <= r; i++) {
    const x = ox + i * scale, y = oy + i * scale;
    lines.push(
      <g key={i}>
        {grid ? <line x1={x} y1={oy - r * scale} x2={x} y2={oy + r * scale} stroke={P.grid} strokeWidth={1} /> : null}
        {grid ? <line x1={ox - r * scale} y1={y} x2={ox + r * scale} y2={y} stroke={P.grid} strokeWidth={1} /> : null}
        {i !== 0 ? (
          <>
            <Txt x={x} y={oy + 16} size={11} fill={P.muted}>{i}</Txt>
            <Txt x={ox - 12} y={y + 4} size={11} fill={P.muted}>{i}</Txt>
          </>
        ) : null}
      </g>,
    );
  }
  return (
    <g>
      {lines}
      <line x1={ox - r * scale} y1={oy} x2={ox + r * scale + 8} y2={oy} stroke={P.ink} strokeWidth={2} />
      <line x1={ox} y1={oy + r * scale} x2={ox} y2={oy - r * scale - 8} stroke={P.ink} strokeWidth={2} />
      <Txt x={ox + r * scale + 16} y={oy + 5} size={13} fill={P.ink}>x</Txt>
      <Txt x={ox - 12} y={oy - r * scale - 12} size={13} fill={P.ink}>y</Txt>
      <Txt x={ox - 12} y={oy + 16} size={11} fill={P.muted}>O</Txt>
    </g>
  );
}

/** 坐标系里的曲线路径：fn(x) → y */
export function curvePath(fn: (x: number) => number, xmin: number, xmax: number, ox: number, oy: number, scale: number, yLimit = 30) {
  const pts: string[] = [];
  let pen = false;
  for (let x = xmin; x <= xmax + 1e-9; x += (xmax - xmin) / 160) {
    const y = fn(x);
    const ok = Number.isFinite(y) && Math.abs(y) <= yLimit;
    if (ok) {
      pts.push(`${pen ? 'L' : 'M'}${ox + x * scale} ${oy - y * scale}`);
      pen = true;
    } else pen = false;
  }
  return pts.join(' ');
}

/** 多行算式板：每步显示一行，当前行高亮 */
export function EqBoard({ lines, step, p, y0 = 96, gap = 46, size = 21 }: { lines: { text: string; at: number; note?: string; color?: string }[]; step: number; p: number; y0?: number; gap?: number; size?: number }) {
  return (
    <g>
      {lines.map((ln, i) => {
        const o = appear(step, ln.at, p);
        const cur = step === ln.at;
        return (
          <g key={i} opacity={o} visibility={o > 0 ? 'visible' : 'hidden'}>
            {cur ? <rect x={44} y={y0 + i * gap - size - 5} width={432} height={size + 16} rx={8} fill={P.primarySoft} /> : null}
            <Txt x={260} y={y0 + i * gap} size={size} weight={cur ? 700 : 600} fill={ln.color || (cur ? P.primary : P.ink)}>
              {ln.text}
            </Txt>
            {ln.note ? (
              <Txt x={260} y={y0 + i * gap + 17} size={13} fill={P.muted}>
                {ln.note}
              </Txt>
            ) : null}
          </g>
        );
      })}
    </g>
  );
}

/** 结果徽章 */
export function Badge({ x = 260, y = 320, text, at, step, p, color = P.green }: { x?: number; y?: number; text: string; at: number; step: number; p: number; color?: string }) {
  const o = appear(step, at, p);
  return (
    <g opacity={o} visibility={o > 0 ? 'visible' : 'hidden'}>
      <rect x={x - 110} y={y - 20} width={220} height={32} rx={16} fill={P.greenSoft} stroke={color} strokeWidth={1.5} />
      <Txt x={x} y={y + 2} size={16} fill={color} weight={700}>{text}</Txt>
    </g>
  );
}

/** 三角形：给三个顶点画填充 + 三条边 + 顶点标签 */
export function Tri({ a, b, c, la, lb, lc, fill, stroke = P.ink, w = 2.5, color = P.ink, opacity = 1 }: { a: P2; b: P2; c: P2; la?: string; lb?: string; lc?: string; fill?: string; stroke?: string; w?: number; color?: string; opacity?: number }) {
  return (
    <g opacity={opacity}>
      <Poly pts={[a, b, c]} fill={fill || 'none'} stroke={stroke} w={w} />
      {la ? <Txt x={a[0]} y={a[1] - 9} size={15} fill={color}>{la}</Txt> : null}
      {lb ? <Txt x={b[0]} y={b[1] - 9} size={15} fill={color}>{lb}</Txt> : null}
      {lc ? <Txt x={c[0]} y={c[1] - 9} size={15} fill={color}>{lc}</Txt> : null}
    </g>
  );
}
