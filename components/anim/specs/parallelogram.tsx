'use client';

import React from 'react';
import type { MathState } from '@/core/mathEngine';
import { P, Txt, appear, fmt } from '../primitives';
import type { Scene, StoryboardProps, StoryboardSpec } from '../types';

const num = (v: number | undefined, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);

function derive(state: MathState) {
  const base = Math.max(1, num(state.base, 12));
  const height = Math.max(1, num(state.height, 8));
  const area = base * height;
  return { base, height, area };
}

function buildScenes(state: MathState): Scene[] {
  const { base, height, area } = derive(state);
  return [
    {
      id: 'pg-1',
      caption: `这是一个平行四边形：底 ${fmt(base)}，高 ${fmt(height)}（高是两条底之间的垂直距离）。`,
      formula: `底 ${fmt(base)} · 高 ${fmt(height)}`,
      durationMs: 2400,
    },
    {
      id: 'pg-2',
      caption: `沿着高把左边那个直角三角形剪下来。`,
      formula: `沿高剪开 → 得到一个直角三角形`,
      durationMs: 2400,
    },
    {
      id: 'pg-3',
      caption: `把剪下的三角形平移到右边，正好补齐缺口——拼成了一个长方形：长 = 底 ${fmt(base)}，宽 = 高 ${fmt(height)}。`,
      formula: `长 = ${fmt(base)} · 宽 = ${fmt(height)}`,
      durationMs: 3000,
    },
    {
      id: 'pg-4',
      caption: `剪拼前后面积没变：长方形面积 = 长 × 宽 = ${fmt(base)} × ${fmt(height)} = ${fmt(area)}，所以平行四边形面积 = 底 × 高 = ${fmt(area)}。`,
      formula: `平行四边形面积 = ${fmt(base)} × ${fmt(height)} = ${fmt(area)}`,
      durationMs: 3200,
    },
  ];
}

function ParallelogramScene({ state, step, progress }: StoryboardProps) {
  const { base, height, area } = derive(state);
  const skew = 34;
  const cell = Math.min(330 / base, 160 / height, 30);
  const bw = base * cell;
  const hh = height * cell;
  const x0 = 56;
  const yb = 286;
  const yt = yb - hh;

  // 平行四边形：左下 A、右下 B、右上 C、左上 D（整体向右倾斜 skew）
  const A = { x: x0, y: yb };
  const B = { x: x0 + bw, y: yb };
  const C = { x: x0 + bw + skew, y: yt };
  const D = { x: x0 + skew, y: yt };

  const cutOp = appear(step, 1, progress);
  const moveOp = appear(step, 2, progress);
  const rectOp = appear(step, 3, progress);
  const pts = (arr: Array<{ x: number; y: number }>) => arr.map((p) => `${p.x},${p.y}`).join(' ');
  const dx = bw * moveOp;

  return (
    <g>
      {/* 目标长方形（剪拼后的轮廓） */}
      <g opacity={rectOp} visibility={rectOp > 0 ? 'visible' : 'hidden'}>
        <rect x={x0 + skew} y={yt} width={bw} height={hh} fill="none" stroke={P.green} strokeWidth={3} />
        <Txt x={x0 + skew + bw / 2} y={yt - 16} size={18} fill={P.green}>
          {`长方形：${fmt(base)} × ${fmt(height)} = ${fmt(area)}`}
        </Txt>
      </g>

      {/* 平行四边形主体（去掉左侧三角形后剩下的部分） */}
      <polygon
        points={pts([{ x: x0 + skew, y: yb }, B, C, D])}
        fill={P.primarySoft}
        stroke={P.primary}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />

      {/* 完整的平行四边形虚影（第 1 步/剪开前） */}
      <g opacity={1 - cutOp} visibility={1 - cutOp > 0 ? 'visible' : 'hidden'}>
        <polygon points={pts([A, B, C, D])} fill={P.primarySoft} stroke={P.primary} strokeWidth={2.5} strokeLinejoin="round" />
      </g>

      {/* 高（虚线） */}
      <line x1={x0 + skew} y1={yt} x2={x0 + skew} y2={yb} stroke={P.amber} strokeWidth={2} strokeDasharray="5 4" />
      <Txt x={x0 + skew + 14} y={(yt + yb) / 2 + 6} size={17} fill={P.amber} anchor="start">
        {`高 ${fmt(height)}`}
      </Txt>

      {/* 被剪下的直角三角形：随第 3 步平移到右边 */}
      <g opacity={cutOp} visibility={cutOp > 0 ? 'visible' : 'hidden'}>
        <polygon
          points={pts([A, { x: x0 + skew, y: yb }, D])}
          transform={`translate(${dx} 0)`}
          fill={P.amberSoft}
          stroke={P.amber}
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
        <Txt x={x0 + skew - 44} y={yb + 24} size={15} fill={P.amber} anchor="middle">
          {moveOp < 0.5 ? '剪下这块' : '补到右边'}
        </Txt>
      </g>

      {/* 底标注 */}
      <Txt x={x0 + bw / 2} y={yb + 26} size={18} fill={P.primary}>
        {`底 ${fmt(base)}`}
      </Txt>

      {/* 第 4 步结论 */}
      <g opacity={rectOp} visibility={rectOp > 0 ? 'visible' : 'hidden'}>
        <Txt x={x0 + skew + bw / 2} y={yb + 62} size={19} weight={700} fill={P.green}>
          {`底 × 高 = ${fmt(base)} × ${fmt(height)} = ${fmt(area)}`}
        </Txt>
      </g>
    </g>
  );
}

export const parallelogram: StoryboardSpec = {
  title: '平行四边形面积',
  icon: '▱',
  subtitle: '沿高剪下一个三角形、平移到右边：平行四边形变成长方形，面积不变',
  buildScenes,
  Component: ParallelogramScene,
};

export default parallelogram;
