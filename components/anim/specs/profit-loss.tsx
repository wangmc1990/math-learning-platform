'use client';

import React from 'react';
import type { MathState } from '@/core/mathEngine';
import { P, Txt, appear, fmt } from '../primitives';
import type { Scene, StoryboardProps, StoryboardSpec } from '../types';

const num = (v: number | undefined, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);

function derive(state: MathState) {
  const profit = Math.max(0, num(state.profit, 6));
  const loss = Math.max(0, num(state.loss, 4));
  const unit = Math.max(1, num(state.unit, 5));
  const people = profit + loss; // 两次分配差为 1 时：(盈 + 亏) ÷ 1
  const item = people * unit + profit;
  return { profit, loss, unit, people, item };
}

function buildScenes(state: MathState): Scene[] {
  const { profit, loss, unit, people, item } = derive(state);
  return [
    {
      id: 'pl-1',
      caption: `如果每人分 ${fmt(unit)} 个，分完后还多出 ${fmt(profit)} 个 —— 这多出来的叫「盈」。`,
      formula: `每人 ${fmt(unit)} 个 → 多出 ${fmt(profit)} 个`,
      durationMs: 2600,
    },
    {
      id: 'pl-2',
      caption: `如果每人多分 1 个（每人分 ${fmt(unit + 1)} 个），不但把多的分完了，还差 ${fmt(loss)} 个 —— 这叫「亏」。`,
      formula: `每人多 1 个 → 还差 ${fmt(loss)} 个`,
      durationMs: 2800,
    },
    {
      id: 'pl-3',
      caption: `从「多 ${fmt(profit)} 个」到「差 ${fmt(loss)} 个」，一共相差 ${fmt(profit)} + ${fmt(loss)} = ${fmt(profit + loss)} 个；每人多 1 个，所以人数 =（盈 + 亏）÷ 1 = ${fmt(people)} 人。`,
      formula: `人数 = (${fmt(profit)} + ${fmt(loss)}) ÷ 1 = ${fmt(people)}`,
      durationMs: 3400,
    },
    {
      id: 'pl-4',
      caption: `物品数 = 人数 × 每人分 + 盈 = ${fmt(people)} × ${fmt(unit)} + ${fmt(profit)} = ${fmt(item)} 个。`,
      formula: `物品数 = ${fmt(people)} × ${fmt(unit)} + ${fmt(profit)} = ${fmt(item)}`,
      durationMs: 3000,
    },
  ];
}

function ProfitLossScene({ state, step, progress }: StoryboardProps) {
  const { profit, loss, unit, people, item } = derive(state);
  const totalDiff = Math.max(1, profit + loss);
  const x0 = 70;
  const W = 380;
  const pW = (profit / totalDiff) * W;
  const lW = (loss / totalDiff) * W;

  const op2 = appear(step, 1, progress);
  const op3 = appear(step, 2, progress);
  const op4 = appear(step, 3, progress);

  // 一行小圆点表示人数（太多时只画刻度）
  const dotsN = Math.min(people, 60);
  const dotW = W / Math.max(1, dotsN);

  return (
    <g>
      {/* 第 1 步：每人 unit 个，多出 profit 个（盈） */}
      <rect x={x0} y={70} width={Math.max(0, pW)} height={40} rx={8} fill={P.amber} opacity={0.9} />
      <Txt x={x0 + Math.max(24, pW / 2)} y={96} size={16} fill="#78350f">
        {`盈 ${fmt(profit)}`}
      </Txt>

      {/* 第 2 步：还差 loss 个（亏） */}
      <g opacity={op2} visibility={op2 > 0 ? 'visible' : 'hidden'}>
        <rect x={x0 + pW} y={70} width={Math.max(0, lW)} height={40} rx={8} fill={P.red} opacity={0.85} />
        <Txt x={x0 + pW + Math.max(24, lW / 2)} y={96} size={16} fill={P.white}>
          {`亏 ${fmt(loss)}`}
        </Txt>
      </g>

      {/* 第 3 步：总共相差 = 盈 + 亏 */}
      <g opacity={op3} visibility={op3 > 0 ? 'visible' : 'hidden'}>
        <line x1={x0} y1={126} x2={x0 + W} y2={126} stroke={P.ink} strokeWidth={2} />
        <line x1={x0} y1={120} x2={x0} y2={132} stroke={P.ink} strokeWidth={2} />
        <line x1={x0 + W} y1={120} x2={x0 + W} y2={132} stroke={P.ink} strokeWidth={2} />
        <Txt x={x0 + W / 2} y={148} size={17} fill={P.ink}>
          {`一共相差 ${fmt(profit)} + ${fmt(loss)} = ${fmt(profit + loss)} 个`}
        </Txt>

        {/* 每人少 1 个：people 个小点 */}
        {Array.from({ length: dotsN }, (_, i) => (
          <circle
            key={i}
            cx={x0 + i * dotW + dotW / 2}
            cy={196}
            r={Math.max(2, Math.min(9, dotW * 0.32))}
            fill={i < op3 * dotsN ? P.green : P.grid}
          />
        ))}
        <Txt x={x0 + W / 2} y={186} size={16} fill={P.green}>
          {`每人多 1 个 × ${fmt(people)} 人 = ${fmt(profit + loss)} 个`}
        </Txt>
        <Txt x={x0 + W / 2} y={230} size={18} weight={700} fill={P.green}>
          {`人数 = ${fmt(profit + loss)} ÷ 1 = ${fmt(people)} 人`}
        </Txt>
      </g>

      {/* 第 4 步：物品数 */}
      <g opacity={op4} visibility={op4 > 0 ? 'visible' : 'hidden'}>
        <rect x={110} y={262} width={300} height={56} rx={12} fill={P.primarySoft} />
        <Txt x={260} y={286} size={17} fill={P.primary}>
          {`物品 = ${fmt(people)} × ${fmt(unit)} + ${fmt(profit)}`}
        </Txt>
        <Txt x={260} y={310} size={18} weight={700} fill={P.primary}>
          {`= ${fmt(item)} 个`}
        </Txt>
      </g>
    </g>
  );
}

export const profitLoss: StoryboardSpec = {
  title: '盈亏问题',
  icon: '🎁',
  subtitle: '从「多出来」到「还差」，相差的总数 ÷ 每人相差的个数 = 人数',
  buildScenes,
  Component: ProfitLossScene,
};

export default profitLoss;
