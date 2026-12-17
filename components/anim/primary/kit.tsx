'use client';

import React from 'react';
import { P, Txt, appear, fmt } from '../primitives';
import type { Scene, StoryboardSpec } from '../types';
import { primaryDerive } from '@/lib/primary-defs';

export type D = Record<string, number>;

/** 派生状态（输入 + 公式算出的量） */
export const pd = (id: string, s: D): D => primaryDerive(id, s);

export function pSpec(cfg: {
  id: string;
  title: string;
  icon: string;
  subtitle: string;
  scenes: (d: D) => Scene[];
  Body: React.FC<{ d: D; step: number; p: number }>;
  issue?: (d: D) => string | null;
}): [string, StoryboardSpec] {
  const Body = cfg.Body;
  const spec: StoryboardSpec = {
    title: cfg.title,
    icon: cfg.icon,
    subtitle: cfg.subtitle,
    buildScenes: (state) => cfg.scenes(primaryDerive(cfg.id, state)),
    Component: ({ state, step, progress }) => <Body d={primaryDerive(cfg.id, state)} step={step} p={progress} />,
    getIssue: cfg.issue ? (state) => cfg.issue!(primaryDerive(cfg.id, state)) : undefined,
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

/** 文本行（居中，自动隐藏） */
export function Line({ x = 260, y, step, at, p, size = 22, color = P.ink, weight = 600, children }: {
  x?: number; y: number; step: number; at: number; p: number; size?: number; color?: string; weight?: number; children: React.ReactNode;
}) {
  return (
    <g {...gv(step, at, p)}>
      <Txt x={x} y={y} size={size} fill={color} weight={weight}>{children}</Txt>
    </g>
  );
}

/** 圆角文本块 */
export function Chip({ x, y, w, h = 44, step = 0, at = 0, p = 1, fill = P.primarySoft, stroke = P.primary, size = 21, color = P.primary, children }: {
  x: number; y: number; w: number; h?: number; step?: number; at?: number; p?: number; fill?: string; stroke?: string; size?: number; color?: string; children: React.ReactNode;
}) {
  return (
    <g {...gv(step, at, p)}>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={10} fill={fill} stroke={stroke} strokeWidth={1.5} />
      <Txt x={x} y={y + size * 0.36} size={size} fill={color} weight={700}>{children}</Txt>
    </g>
  );
}

/** 箭头 */
export function Arrow({ x1, y1, x2, y2, color = P.muted, w = 2.5 }: { x1: number; y1: number; x2: number; y2: number; color?: string; w?: number }) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = 9;
  const p1 = [x2 - h * Math.cos(a - 0.45), y2 - h * Math.sin(a - 0.45)];
  const p2 = [x2 - h * Math.cos(a + 0.45), y2 - h * Math.sin(a + 0.45)];
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={`${x2},${y2} ${p1[0]},${p1[1]} ${p2[0]},${p2[1]}`} fill={color} />
    </g>
  );
}

/** 竖式分数：n/d，中心 (x, y) */
export function Frac({ x, y, n, d, size = 24, color = P.ink, opacity = 1 }: { x: number; y: number; n: React.ReactNode; d: React.ReactNode; size?: number; color?: string; opacity?: number }) {
  return (
    <g opacity={opacity}>
      <Txt x={x} y={y - 8} size={size} fill={color} weight={700}>{n}</Txt>
      <line x1={x - size * 0.9} y1={y} x2={x + size * 0.9} y2={y} stroke={color} strokeWidth={2.5} />
      <Txt x={x} y={y + size + 2} size={size} fill={color} weight={700}>{d}</Txt>
    </g>
  );
}

export { P, Txt, appear, fmt };
