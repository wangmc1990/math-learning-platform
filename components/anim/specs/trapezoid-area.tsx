'use client';

import React from 'react';
import type { MathState } from '@/core/mathEngine';
import { P, Txt, appear, fmt } from '../primitives';
import type { Scene, StoryboardProps, StoryboardSpec } from '../types';

const num = (v: number | undefined, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);

function derive(state: MathState) {
  const top = Math.max(1, num(state.topBase, 8));
  const bottom = Math.max(1, num(state.bottomBase, 14));
  const height = Math.max(1, num(state.height, 8));
  const sum = top + bottom;
  const area = (sum * height) / 2;
  return { top, bottom, height, sum, area };
}

function getIssue(state: MathState): string | null {
  const { sum, height } = derive(state);
  if ((sum * height) % 2 !== 0) return '（上底 + 下底）× 高 是奇数，面积会带 0.5；把其中一个调成偶数更好算。';
  return null;
}

function buildScenes(state: MathState): Scene[] {
  const { top, bottom, height, sum, area } = derive(state);
  return [
    {
      id: 'tz-1',
      caption: `一个梯形：上底 ${fmt(top)}、下底 ${fmt(bottom)}、高 ${fmt(height)}（高是两底之间的垂直距离）。`,
      formula: `上底 ${fmt(top)} · 下底 ${fmt(bottom)} · 高 ${fmt(height)}`,
      durationMs: 2400,
    },
    {
      id: 'tz-2',
      caption: `拿一个和它完全一样的梯形，倒过来拼在旁边，两个梯形正好拼成一个平行四边形。`,
      formula: `两个一样的梯形 → 一个平行四边形`,
      durationMs: 2600,
    },
    {
      id: 'tz-3',
      caption: `平行四边形的底 = 上底 + 下底 = ${fmt(top)} + ${fmt(bottom)} = ${fmt(sum)}，高还是 ${fmt(height)}。`,
      formula: `底 = ${fmt(top)} + ${fmt(bottom)} = ${fmt(sum)} · 高 = ${fmt(height)}`,
      durationMs: 2800,
    },
    {
      id: 'tz-4',
      caption: `平行四边形面积 = ${fmt(sum)} × ${fmt(height)} = ${fmt(sum * height)}；一个梯形是它的一半，所以面积 =（上底 + 下底）× 高 ÷ 2 = ${fmt(area)}。`,
      formula: `梯形面积 = (${fmt(top)} + ${fmt(bottom)}) × ${fmt(height)} ÷ 2 = ${fmt(area)}`,
      durationMs: 3200,
    },
  ];
}

function TrapezoidScene({ state, step, progress }: StoryboardProps) {
  const { top, bottom, height, sum, area } = derive(state);
  const cell = Math.min(360 / sum, 162 / height, 30);
  const bw = bottom * cell;
  const tw = top * cell;
  const hh = height * cell;
  const x0 = 46;
  const yb = 290;
  const yt = yb - hh;
  const off = Math.min(46, Math.max(0, 400 - bw - tw - 14)); // 上底相对下底向右偏移
  // 原梯形（下底在下、上底在上）
  const A = { x: x0, y: yb };
  const B = { x: x0 + bw, y: yb };
  const C = { x: x0 + off + tw, y: yt };
  const D = { x: x0 + off, y: yt };

  // 绕右腰 BC 的中点旋转 180°：B↔C，A→A2，D→D2
  const mx = (B.x + C.x) / 2;
  const my = (B.y + C.y) / 2;
  const rot = (p: { x: number; y: number }) => ({ x: 2 * mx - p.x, y: 2 * my - p.y });
  const A2 = rot(A);
  const D2 = rot(D);

  const copyOp = appear(step, 1, progress);
  const paraOp = appear(step, 2, progress);
  const halfOp = appear(step, 3, progress);
  const pts = (arr: Array<{ x: number; y: number }>) => arr.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <g>
      {/* 拼成的平行四边形：底 = 上底 + 下底（顶点 A → D2 → A2 → D） */}
      <g opacity={paraOp} visibility={paraOp > 0 ? 'visible' : 'hidden'}>
        <polygon points={pts([A, D2, A2, D])} fill={P.greenSoft} stroke={P.green} strokeWidth={2.5} strokeDasharray="7 5" />
      </g>

      {/* 倒过来的另一半 */}
      <g opacity={copyOp} visibility={copyOp > 0 ? 'visible' : 'hidden'}>
        <g transform={`rotate(${180 * copyOp} ${mx} ${my})`}>
          <polygon points={pts([A, B, C, D])} fill={P.amberSoft} stroke={P.amber} strokeWidth={2.5} strokeLinejoin="round" />
        </g>
      </g>

      {/* 原梯形 */}
      <polygon
        points={pts([A, B, C, D])}
        fill={halfOp > 0.5 ? P.green : P.primarySoft}
        stroke={halfOp > 0.5 ? P.green : P.primary}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />

      {/* 高（虚线） */}
      <line x1={x0 + off} y1={yt} x2={x0 + off} y2={yb} stroke={P.amber} strokeWidth={2} strokeDasharray="5 4" />
      <path d={`M${x0 + off} ${yb - 10} h10 M${x0 + off + 10} ${yb - 10} v-10`} fill="none" stroke={P.amber} strokeWidth={1.6} />
      <Txt x={x0 + off + 14} y={(yt + yb) / 2 + 6} size={17} fill={P.amber} anchor="start">
        {`高 ${fmt(height)}`}
      </Txt>

      {/* 上底 / 下底 */}
      <Txt x={x0 + off + tw / 2} y={yt + 24} size={17} fill={P.primary}>
        {`上底 ${fmt(top)}`}
      </Txt>
      <Txt x={x0 + bw / 2} y={yb + 24} size={17} fill={P.primary}>
        {`下底 ${fmt(bottom)}`}
      </Txt>

      {/* 第 3 步：底 = 上底 + 下底 */}
      <g opacity={paraOp} visibility={paraOp > 0 ? 'visible' : 'hidden'}>
        <line x1={x0} y1={yb + 48} x2={x0 + bw + tw} y2={yb + 48} stroke={P.green} strokeWidth={2} />
        <line x1={x0} y1={yb + 42} x2={x0} y2={yb + 54} stroke={P.green} strokeWidth={2} />
        <line x1={x0 + bw + tw} y1={yb + 42} x2={x0 + bw + tw} y2={yb + 54} stroke={P.green} strokeWidth={2} />
        <Txt x={x0 + (bw + tw) / 2} y={yb + 42} size={17} fill={P.green}>
          {`底 = ${fmt(top)} + ${fmt(bottom)} = ${fmt(sum)}`}
        </Txt>
      </g>

      {/* 第 4 步结论 */}
      <g opacity={halfOp} visibility={halfOp > 0 ? 'visible' : 'hidden'}>
        <Txt x={x0 + bw / 2} y={yt - 16} size={20} weight={700} fill={P.green}>
          {`梯形面积 = ${fmt(area)}`}
        </Txt>
      </g>
    </g>
  );
}

export const trapezoidArea: StoryboardSpec = {
  title: '梯形面积',
  icon: '🪜',
  subtitle: '两个一样的梯形拼成平行四边形：底是上底 + 下底，梯形是它的一半',
  buildScenes,
  Component: TrapezoidScene,
  getIssue,
};

export default trapezoidArea;
