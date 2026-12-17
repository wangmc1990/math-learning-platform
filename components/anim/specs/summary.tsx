'use client';

import React from 'react';
import type { MathState } from '@/core/mathEngine';
import { P, Txt, appear, fmt } from '../primitives';
import type { Scene, StoryboardProps, StoryboardSpec } from '../types';

const num = (v: number | undefined, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);

function derive(state: MathState) {
  const unit = Math.max(1, num(state.unit, 8));
  const count = Math.max(1, Math.round(num(state.count, 5)));
  const newUnit = Math.max(1, num(state.newUnit, 4));
  const total = unit * count;
  const newCount = total / newUnit;
  return { unit, count, newUnit, total, newCount };
}

function getIssue(state: MathState): string | null {
  const { total, newUnit } = derive(state);
  if (total % newUnit !== 0) return '总量不能正好按新的每份数分完，份数会取整（可把新每份数调成能整除的数）。';
  return null;
}

function buildScenes(state: MathState): Scene[] {
  const { unit, count, newUnit, total, newCount } = derive(state);
  return [
    {
      id: 'su-1',
      caption: `每份 ${fmt(unit)} 个，一共 ${fmt(count)} 份。先把总量求出来：${fmt(unit)} × ${fmt(count)} = ${fmt(total)}。`,
      formula: `总量 = ${fmt(unit)} × ${fmt(count)} = ${fmt(total)}`,
      durationMs: 2800,
    },
    {
      id: 'su-2',
      caption: `不管以后怎么重新分，东西的总数还是 ${fmt(total)} 个 —— 这就是「归总」。`,
      formula: `总量不变 = ${fmt(total)}`,
      durationMs: 2400,
    },
    {
      id: 'su-3',
      caption: `现在改成每份 ${fmt(newUnit)} 个：${fmt(total)} ÷ ${fmt(newUnit)} = ${fmt(newCount)} 份。`,
      formula: `新份数 = ${fmt(total)} ÷ ${fmt(newUnit)} = ${fmt(newCount)}`,
      durationMs: 3000,
    },
    {
      id: 'su-4',
      caption: `归总问题：先用乘法求出总量，再用除法按新条件分。`,
      formula: `总量 ${fmt(total)} ÷ 每份 ${fmt(newUnit)} = ${fmt(newCount)} 份`,
      durationMs: 2600,
    },
  ];
}

function SummaryScene({ state, step, progress }: StoryboardProps) {
  const { unit, count, newUnit, total, newCount } = derive(state);
  const x0 = 50;
  const W = 400;
  const y1 = 140;
  const y2 = 250;
  const h = 46;

  const totalOp = appear(step, 1, progress);
  const splitOp = appear(step, 2, progress);
  const endOp = appear(step, 3, progress);

  const seg1 = W / Math.min(count, 80);
  const n = Math.min(Math.ceil(newCount), 80);
  const seg2 = W / Math.max(1, Math.min(newCount, 80));

  return (
    <g>
      {/* 第一排：每份 unit × count 份 */}
      <rect x={x0} y={y1} width={W} height={h} rx={8} fill={P.primarySoft} stroke={P.primary} strokeWidth={2.2} />
      {Array.from({ length: Math.max(0, Math.min(count, 80) - 1) }, (_, i) => (
        <line key={i} x1={x0 + (i + 1) * seg1} y1={y1} x2={x0 + (i + 1) * seg1} y2={y1 + h} stroke={P.primary} strokeWidth={1.6} opacity={0.6} />
      ))}
      <Txt x={x0 + W / 2} y={y1 - 14} size={17} fill={P.primary}>
        {`每份 ${fmt(unit)} 个 × ${fmt(count)} 份`}
      </Txt>

      {/* 第 2 步：总量标注 */}
      <g opacity={totalOp} visibility={totalOp > 0 ? 'visible' : 'hidden'}>
        <Txt x={x0 + W / 2} y={y1 + h + 26} size={18} fill={P.ink}>
          {`总量 = ${fmt(total)} 个`}
        </Txt>
      </g>

      {/* 第 3 步：按新每份数重新分 */}
      <g opacity={splitOp} visibility={splitOp > 0 ? 'visible' : 'hidden'}>
        {Array.from({ length: n }, (_, i) => (
          <rect
            key={i}
            x={x0 + i * seg2 + 1}
            y={y2}
            width={Math.max(1, seg2 - 2)}
            height={h}
            rx={4}
            fill={P.green}
            opacity={0.25 + 0.65 * Math.min(1, splitOp * (i / Math.max(1, n)) + 0.4)}
          />
        ))}
        <Txt x={x0 + W / 2} y={y2 - 14} size={17} fill={P.green}>
          {`改按每份 ${fmt(newUnit)} 个分`}
        </Txt>
        <Txt x={x0 + W / 2} y={y2 + h + 26} size={19} weight={700} fill={P.green}>
          {`${fmt(total)} ÷ ${fmt(newUnit)} = ${fmt(newCount)} 份`}
        </Txt>
      </g>

      {/* 第 4 步：总结 */}
      <g opacity={endOp} visibility={endOp > 0 ? 'visible' : 'hidden'}>
        <Txt x={260} y={64} size={18} weight={700} fill={P.ink}>
          {`先乘：${fmt(unit)}×${fmt(count)} = ${fmt(total)}　再除：${fmt(total)}÷${fmt(newUnit)} = ${fmt(newCount)}`}
        </Txt>
      </g>
    </g>
  );
}

export const summary: StoryboardSpec = {
  title: '归总问题',
  icon: '📚',
  subtitle: '先用乘法求出总量，总量不变，再用除法按新条件分',
  buildScenes,
  Component: SummaryScene,
  getIssue,
};

export default summary;
