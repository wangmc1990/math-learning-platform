'use client';

import React from 'react';
import type { MathState } from '@/core/mathEngine';
import { HBracket, P, Txt, appear, fmt } from '../primitives';
import type { Scene, StoryboardProps, StoryboardSpec } from '../types';

const num = (v: number | undefined, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);

function derive(state: MathState) {
  const base = Math.max(1, num(state.base, 12));
  const height = Math.max(1, num(state.height, 8));
  const area = (base * height) / 2;
  return { base, height, area };
}

function getIssue(state: MathState): string | null {
  const { base, height } = derive(state);
  if ((base * height) % 2 !== 0) return '底 × 高 是奇数，面积会带 0.5 个单位；把底或高调成偶数更好算。';
  return null;
}

function buildScenes(state: MathState): Scene[] {
  const { base, height, area } = derive(state);
  return [
    {
      id: 'tri-1',
      caption: `这是一个三角形：底是 ${fmt(base)}，高是 ${fmt(height)}（高是从顶点到底边的垂直距离）。`,
      formula: `底 ${fmt(base)} · 高 ${fmt(height)}`,
      durationMs: 2400,
    },
    {
      id: 'tri-2',
      caption: `再剪一个和它完全一样的三角形，倒过来拼在旁边，正好拼成一个平行四边形。`,
      formula: `两个一样的三角形 → 一个平行四边形`,
      durationMs: 2600,
    },
    {
      id: 'tri-3',
      caption: `这个平行四边形的底还是 ${fmt(base)}，高还是 ${fmt(height)}，面积 = 底 × 高 = ${fmt(base * height)}。`,
      formula: `平行四边形面积 = ${fmt(base)} × ${fmt(height)} = ${fmt(base * height)}`,
      durationMs: 2800,
    },
    {
      id: 'tri-4',
      caption: `一个三角形只是它的一半，所以面积 = 底 × 高 ÷ 2 = ${fmt(base)} × ${fmt(height)} ÷ 2 = ${fmt(area)}。`,
      formula: `三角形面积 = ${fmt(base)} × ${fmt(height)} ÷ 2 = ${fmt(area)}`,
      durationMs: 3000,
    },
  ];
}

function TriangleScene({ state, step, progress }: StoryboardProps) {
  const { base, height, area } = derive(state);
  const cell = Math.min(270 / base, 150 / height, 26);
  const bw = base * cell;
  const hh = height * cell;
  const x0 = 62;
  const yb = 272;
  const ax = x0 + bw * 0.42;
  const ay = yb - hh;

  // 三个顶点：底边 P–Q，顶点 R
  const P0 = { x: x0, y: yb };
  const Q = { x: x0 + bw, y: yb };
  const R = { x: ax, y: ay };
  // 绕 QR 中点旋转 180° 得到完全一样的另一半
  const mx = (Q.x + R.x) / 2;
  const my = (Q.y + R.y) / 2;
  const P2 = { x: 2 * mx - P0.x, y: 2 * my - P0.y };

  const copyOp = appear(step, 1, progress);
  const paraOp = appear(step, 2, progress);
  const halfOp = appear(step, 3, progress);
  const pts = (a: { x: number; y: number }, b: { x: number; y: number }, c: { x: number; y: number }) =>
    `${a.x},${a.y} ${b.x},${b.y} ${c.x},${c.y}`;

  return (
    <g>
      {/* 拼成的平行四边形轮廓（第 3 步起） */}
      <g opacity={paraOp} visibility={paraOp > 0 ? 'visible' : 'hidden'}>
        <polygon
          points={`${P0.x},${P0.y} ${Q.x},${Q.y} ${P2.x},${P2.y} ${R.x},${R.y}`}
          fill={P.greenSoft}
          stroke={P.green}
          strokeWidth={2.5}
          strokeDasharray="7 5"
        />
      </g>

      {/* 旋转过来的那一半 */}
      <g opacity={copyOp} visibility={copyOp > 0 ? 'visible' : 'hidden'}>
        <polygon
          points={pts(P0, Q, R)}
          transform={`rotate(${180 * copyOp} ${mx} ${my})`}
          fill={P.amberSoft}
          stroke={P.amber}
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
      </g>

      {/* 原三角形 */}
      <polygon
        points={pts(P0, Q, R)}
        fill={halfOp > 0.5 ? P.green : P.primarySoft}
        stroke={halfOp > 0.5 ? P.green : P.primary}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />

      {/* 高：从顶点到底边的垂线 */}
      <line x1={ax} y1={ay} x2={ax} y2={yb} stroke={P.amber} strokeWidth={2} strokeDasharray="5 4" />
      <path d={`M${ax} ${yb - 10} h10 M${ax + 10} ${yb - 10} v-10`} fill="none" stroke={P.amber} strokeWidth={1.6} />
      <Txt x={ax + 14} y={(ay + yb) / 2 + 6} size={17} fill={P.amber} anchor="start">
        {`高 ${fmt(height)}`}
      </Txt>

      {/* 底标注 */}
      <HBracket x1={x0} x2={x0 + bw} y={yb + 22} label={`底 ${fmt(base)}`} color={P.primary} size={18} above={false} />

      {/* 拼成的平行四边形：底 = 原来的底 */}
      <g opacity={paraOp} visibility={paraOp > 0 ? 'visible' : 'hidden'}>
        <HBracket x1={x0} x2={x0 + bw} y={yb + 58} label={`底 ${fmt(base)} · 高 ${fmt(height)}`} color={P.green} size={17} above={false} />
        <Txt x={496} y={ay + 4} size={16} fill={P.green} anchor="end">
          {`面积 = ${fmt(base * height)}`}
        </Txt>
      </g>

      {/* 第 4 步：一个三角形是它的一半 */}
      <g opacity={halfOp} visibility={halfOp > 0 ? 'visible' : 'hidden'}>
        <Txt x={ax} y={ay + 44} size={20} weight={700} fill={P.white}>
          {fmt(area)}
        </Txt>
        <Txt x={260} y={38} size={18} weight={700} fill={P.green}>
          {`半个 = ${fmt(base)} × ${fmt(height)} ÷ 2 = ${fmt(area)}`}
        </Txt>
      </g>
    </g>
  );
}

export const triangleArea: StoryboardSpec = {
  title: '三角形面积',
  icon: '📐',
  subtitle: '两个一样的三角形拼成平行四边形：三角形是它的一半',
  buildScenes,
  Component: TriangleScene,
  getIssue,
};

export default triangleArea;
