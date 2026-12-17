'use client';

import React from 'react';
import type { MathState } from '@/core/mathEngine';
import { P, Txt, appear, fmt } from '../primitives';
import type { Scene, StoryboardProps, StoryboardSpec } from '../types';

const num = (v: number | undefined, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);

function derive(state: MathState) {
  const part = Math.max(0, num(state.part, 25));
  const whole = Math.max(1, num(state.whole, 100));
  const percent = (part / whole) * 100;
  return { part, whole, percent };
}

function getIssue(state: MathState): string | null {
  const { part, whole } = derive(state);
  if (part > whole) return '部分量比总量还大，百分数会超过 100%；题目里部分一般不超过总量。';
  return null;
}

function buildScenes(state: MathState): Scene[] {
  const { part, whole, percent } = derive(state);
  return [
    {
      id: 'pc-1',
      caption: `部分量是 ${fmt(part)}，总量是 ${fmt(whole)}。百分数问的是：部分占总量的一百分之几？`,
      formula: `部分 ${fmt(part)} · 总量 ${fmt(whole)}`,
      durationMs: 2600,
    },
    {
      id: 'pc-2',
      caption: `把总量平均分成 100 份（整张 10×10 的方格），部分量相当于涂满其中的多少份。`,
      formula: `总量 = 100 份（100%）`,
      durationMs: 2600,
    },
    {
      id: 'pc-3',
      caption: `百分数 = 部分 ÷ 总量 × 100% = ${fmt(part)} ÷ ${fmt(whole)} × 100% = ${fmt(percent)}%。`,
      formula: `百分数 = ${fmt(part)} ÷ ${fmt(whole)} × 100% = ${fmt(percent)}%`,
      durationMs: 3000,
    },
    {
      id: 'pc-4',
      caption: `反过来：总量 × 百分数 = 部分量，${fmt(whole)} × ${fmt(percent)}% = ${fmt(part)}。`,
      formula: `${fmt(whole)} × ${fmt(percent)}% = ${fmt(part)}`,
      durationMs: 2800,
    },
  ];
}

function PercentageScene({ state, step, progress }: StoryboardProps) {
  const { part, whole, percent } = derive(state);
  const filled = Math.max(0, Math.min(100, Math.round(percent)));
  const cell = 26;
  const x0 = 130;
  const y0 = 44;

  const gridOp = appear(step, 1, progress);
  const resOp = appear(step, 2, progress);
  const backOp = appear(step, 3, progress);

  return (
    <g>
      {/* 10×10 百格图 */}
      <g opacity={gridOp} visibility={gridOp > 0 ? 'visible' : 'hidden'}>
        {Array.from({ length: 100 }, (_, i) => {
          const r = Math.floor(i / 10);
          const c = i % 10;
          const on = i < filled * Math.min(1, gridOp);
          return (
            <rect
              key={i}
              x={x0 + c * cell}
              y={y0 + r * cell}
              width={cell - 2}
              height={cell - 2}
              rx={3}
              fill={on ? (step >= 2 ? P.green : P.primary) : P.grid}
              opacity={on ? 0.9 : 0.7}
            />
          );
        })}
        <Txt x={x0 + 5 * cell} y={y0 + 10 * cell + 24} size={17} fill={P.muted}>
          {`一共 100 格 = 总量 ${fmt(whole)}`}
        </Txt>
      </g>

      {/* 第 1 步：部分与总量 */}
      <g opacity={1 - gridOp} visibility={step === 0 ? 'visible' : 'hidden'}>
        <rect x={90} y={120} width={340} height={44} rx={10} fill={P.canvas} stroke={P.primary} strokeWidth={2} />
        <rect x={90} y={120} width={340 * Math.min(1, part / whole)} height={44} rx={10} fill={P.primary} opacity={0.75} />
        <Txt x={260} y={106} size={18} fill={P.primary}>
          {`部分 ${fmt(part)} / 总量 ${fmt(whole)}`}
        </Txt>
        <Txt x={260} y={200} size={18} fill={P.ink}>
          {`占百分之几？`}
        </Txt>
      </g>

      {/* 第 3 步：结果 */}
      <g opacity={resOp} visibility={resOp > 0 ? 'visible' : 'hidden'}>
        <Txt x={x0 - 16} y={y0 + 5 * cell} size={22} weight={700} fill={P.green} anchor="end">
          {`${fmt(percent)}%`}
        </Txt>
        <Txt x={x0 - 16} y={y0 + 5 * cell + 26} size={15} fill={P.green} anchor="end">
          {`涂满 ${filled} 格`}
        </Txt>
      </g>

      {/* 第 4 步：反过来 */}
      <g opacity={backOp} visibility={backOp > 0 ? 'visible' : 'hidden'}>
        <Txt x={260} y={346} size={18} weight={700} fill={P.ink}>
          {`${fmt(whole)} × ${fmt(percent)}% = ${fmt(part)}`}
        </Txt>
      </g>
    </g>
  );
}

export const percentage: StoryboardSpec = {
  title: '百分数问题',
  icon: '％',
  subtitle: '百分数 = 部分 ÷ 总量 × 100%：把总量看成 100 份，部分占几份就是百分之几',
  buildScenes,
  Component: PercentageScene,
  getIssue,
};

export default percentage;
