'use client';

import React from 'react';
import type { MathState } from '@/core/mathEngine';
import { P, Txt, appear, fmt } from '../primitives';
import type { Scene, StoryboardProps, StoryboardSpec } from '../types';

const num = (v: number | undefined, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);

function derive(state: MathState) {
  const setA = Math.max(1, Math.round(num(state.setA, 18)));
  const setB = Math.max(1, Math.round(num(state.setB, 15)));
  const both = Math.max(0, Math.round(num(state.both, 6)));
  const onlyA = Math.max(0, setA - both);
  const onlyB = Math.max(0, setB - both);
  const total = setA + setB - both;
  return { setA, setB, both, onlyA, onlyB, total };
}

function getIssue(state: MathState): string | null {
  const { setA, setB, both } = derive(state);
  if (both > Math.min(setA, setB)) return '「既 A 又 B」的人数不能比 A 或 B 还多：重叠部分最大等于较小的那个集合。';
  return null;
}

function buildScenes(state: MathState): Scene[] {
  const { setA, setB, both, onlyA, onlyB, total } = derive(state);
  return [
    {
      id: 'ie-1',
      caption: `参加 A 组的有 ${fmt(setA)} 人，参加 B 组的有 ${fmt(setB)} 人。`,
      formula: `A = ${fmt(setA)} 人 · B = ${fmt(setB)} 人`,
      durationMs: 2400,
    },
    {
      id: 'ie-2',
      caption: `其中两组都参加的有 ${fmt(both)} 人 —— 他们站在两个圈重叠的地方。`,
      formula: `既 A 又 B = ${fmt(both)} 人`,
      durationMs: 2600,
    },
    {
      id: 'ie-3',
      caption: `如果直接把 A 和 B 加起来：${fmt(setA)} + ${fmt(setB)} = ${fmt(setA + setB)}，重叠的 ${fmt(both)} 人被数了两次！`,
      formula: `${fmt(setA)} + ${fmt(setB)} = ${fmt(setA + setB)}（重复数了 ${fmt(both)} 人）`,
      durationMs: 3000,
    },
    {
      id: 'ie-4',
      caption: `所以要减去重叠的部分：总人数 = A + B − 既A又B = ${fmt(setA)} + ${fmt(setB)} − ${fmt(both)} = ${fmt(total)} 人。`,
      formula: `总人数 = ${fmt(setA)} + ${fmt(setB)} − ${fmt(both)} = ${fmt(total)}`,
      durationMs: 3200,
    },
  ];
}

function InclusionScene({ state, step, progress }: StoryboardProps) {
  const { setA, setB, both, onlyA, onlyB, total } = derive(state);
  const c1x = 212;
  const c2x = 308;
  const cy = 186;
  const r = 102;
  const mx = (c1x + c2x) / 2;
  const hh = Math.sqrt(Math.max(0, r * r - Math.pow((c2x - c1x) / 2, 2)));

  const bothOp = appear(step, 1, progress);
  const dupOp = appear(step, 2, progress);
  const resOp = appear(step, 3, progress);

  return (
    <g>
      {/* 两个集合的圆 */}
      <circle cx={c1x} cy={cy} r={r} fill={P.primary} fillOpacity={0.2} stroke={P.primary} strokeWidth={2.5} />
      <circle cx={c2x} cy={cy} r={r} fill={P.amber} fillOpacity={0.2} stroke={P.amber} strokeWidth={2.5} />

      {/* 重叠部分（透镜形）：两圆交点之间的两段圆弧 */}
      <path
        d={`M ${mx} ${cy - hh} A ${r} ${r} 0 0 1 ${mx} ${cy + hh} A ${r} ${r} 0 0 1 ${mx} ${cy - hh} Z`}
        fill={dupOp > 0.5 ? P.red : P.green}
        fillOpacity={0.35 + 0.25 * Math.max(bothOp, 0)}
      />

      {/* 三个区域的数字 */}
      <Txt x={c1x - 46} y={cy - 4} size={20} weight={700} fill="#1d4ed8">
        {`只 A：${fmt(onlyA)}`}
      </Txt>
      <Txt x={(c1x + c2x) / 2} y={cy - 4} size={20} weight={700} fill={dupOp > 0.5 ? '#b91c1c' : '#047857'}>
        {`${fmt(both)}`}
      </Txt>
      <Txt x={(c1x + c2x) / 2} y={cy + 22} size={14} fill={dupOp > 0.5 ? '#b91c1c' : '#047857'}>
        既 A 又 B
      </Txt>
      <Txt x={c2x + 48} y={cy - 4} size={20} weight={700} fill="#b45309">
        {`只 B：${fmt(onlyB)}`}
      </Txt>

      {/* 圆的标签 */}
      <Txt x={c1x - 68} y={cy - r + 28} size={18} fill={P.primary}>
        {`A ${fmt(setA)} 人`}
      </Txt>
      <Txt x={c2x + 68} y={cy - r + 28} size={18} fill={P.amber}>
        {`B ${fmt(setB)} 人`}
      </Txt>

      {/* 第 3 步：重叠被数两次 */}
      <g opacity={dupOp} visibility={dupOp > 0 ? 'visible' : 'hidden'}>
        <Txt x={260} y={46} size={17} fill={P.red}>
          {`${fmt(setA)} + ${fmt(setB)} = ${fmt(setA + setB)}，中间这 ${fmt(both)} 人算了两遍`}
        </Txt>
      </g>

      {/* 第 4 步：结果 */}
      <g opacity={resOp} visibility={resOp > 0 ? 'visible' : 'hidden'}>
        <rect x={70} y={310} width={380} height={40} rx={12} fill={P.greenSoft} />
        <Txt x={260} y={336} size={18} weight={700} fill="#047857">
          {`${fmt(setA)} + ${fmt(setB)} − ${fmt(both)} = ${fmt(total)} 人`}
        </Txt>
      </g>
    </g>
  );
}

export const inclusionExclusion: StoryboardSpec = {
  title: '容斥原理',
  icon: '🔵',
  subtitle: '两个集合相加时，重叠的部分被数了两次，所以要减去一次',
  buildScenes,
  Component: InclusionScene,
  getIssue,
};

export default inclusionExclusion;
