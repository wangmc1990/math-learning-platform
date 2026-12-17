'use client';

import React from 'react';
import type { MathState } from '@/core/mathEngine';
import { P, Txt, appear, fmt } from '../primitives';
import type { Scene, StoryboardProps, StoryboardSpec } from '../types';

const num = (v: number | undefined, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);

function derive(state: MathState) {
  const total = Math.max(1, num(state.total, 120));
  const count = Math.max(1, Math.round(num(state.count, 4)));
  const newCount = Math.max(1, Math.round(num(state.newCount, 7)));
  const unit = total / count;
  const newTotal = unit * newCount;
  return { total, count, newCount, unit, newTotal };
}

function getIssue(state: MathState): string | null {
  const { total, count } = derive(state);
  if (total % count !== 0) return '总量不能正好平均分成这么多份，单一量会取整（可把总量调到能整除的数）。';
  return null;
}

function buildScenes(state: MathState): Scene[] {
  const { total, count, newCount, unit, newTotal } = derive(state);
  return [
    {
      id: 'no-1',
      caption: `${fmt(count)} 份一共 ${fmt(total)}。要求其中 1 份是多少，就要先把总数平均分成 ${fmt(count)} 份。`,
      formula: `${fmt(count)} 份 = ${fmt(total)}`,
      durationMs: 2600,
    },
    {
      id: 'no-2',
      caption: `平均分：${fmt(total)} ÷ ${fmt(count)} = ${fmt(unit)} —— 这就是 1 份（单一量），不管以后要几份都先算它。`,
      formula: `1 份 = ${fmt(total)} ÷ ${fmt(count)} = ${fmt(unit)}`,
      durationMs: 3000,
    },
    {
      id: 'no-3',
      caption: `现在要 ${fmt(newCount)} 份：${fmt(unit)} × ${fmt(newCount)} = ${fmt(newTotal)}。`,
      formula: `${fmt(unit)} × ${fmt(newCount)} = ${fmt(newTotal)}`,
      durationMs: 2800,
    },
    {
      id: 'no-4',
      caption: `这就是「归一」：先用除法求出 1 份是多少，再用乘法求几份是多少。`,
      formula: `先除后乘：${fmt(total)} ÷ ${fmt(count)} × ${fmt(newCount)} = ${fmt(newTotal)}`,
      durationMs: 2800,
    },
  ];
}

function NormalizationScene({ state, step, progress }: StoryboardProps) {
  const { total, count, newCount, unit, newTotal } = derive(state);
  const x0 = 50;
  const W = 420;
  const y1 = 150;
  const y2 = 250;
  const h = 46;

  const partOp = appear(step, 1, progress);
  const newOp = appear(step, 2, progress);
  const sumOp = appear(step, 3, progress);

  const segW = W / count;
  const nseg = Math.min(newCount, 60);
  const nsegW = W / Math.max(1, Math.min(newCount, 60));

  return (
    <g>
      {/* 第一条：总数被平均分成 count 份 */}
      <rect x={x0} y={y1} width={W} height={h} rx={8} fill={P.primarySoft} stroke={P.primary} strokeWidth={2.2} />
      {Array.from({ length: Math.min(count, 80) - 1 }, (_, i) => (
        <line key={i} x1={x0 + (i + 1) * segW} y1={y1} x2={x0 + (i + 1) * segW} y2={y1 + h} stroke={P.primary} strokeWidth={1.6} opacity={0.6} />
      ))}
      <Txt x={x0 + W / 2} y={y1 - 14} size={17} fill={P.primary}>
        {`总数 ${fmt(total)}，平均分成 ${fmt(count)} 份`}
      </Txt>

      {/* 第 2 步：高亮 1 份 = 单一量 */}
      <g opacity={partOp} visibility={partOp > 0 ? 'visible' : 'hidden'}>
        <rect x={x0 + 1} y={y1 + 1} width={Math.max(2, Math.min(segW, W) - 2)} height={h - 2} rx={6} fill={P.amber} opacity={0.9} />
        <Txt x={x0 + segW / 2} y={y1 + h + 24} size={17} fill={P.amber}>
          {`1 份 = ${fmt(unit)}`}
        </Txt>
      </g>

      {/* 第二条：要 newCount 份 */}
      <g opacity={newOp} visibility={newOp > 0 ? 'visible' : 'hidden'}>
        {Array.from({ length: nseg }, (_, i) => (
          <rect
            key={i}
            x={x0 + i * nsegW + 1}
            y={y2}
            width={Math.max(1, nsegW - 2)}
            height={h}
            rx={4}
            fill={P.green}
            opacity={0.25 + 0.65 * Math.min(1, newOp * (i / Math.max(1, nseg)) + 0.4)}
          />
        ))}
        <Txt x={x0 + W / 2} y={y2 - 14} size={17} fill={P.green}>
          {`要 ${fmt(newCount)} 份：每份 ${fmt(unit)}`}
        </Txt>
        <Txt x={x0 + W / 2} y={y2 + h + 26} size={19} weight={700} fill={P.green}>
          {`${fmt(unit)} × ${fmt(newCount)} = ${fmt(newTotal)}`}
        </Txt>
      </g>

      {/* 第 4 步总结 */}
      <g opacity={sumOp} visibility={sumOp > 0 ? 'visible' : 'hidden'}>
        <Txt x={260} y={66} size={19} weight={700} fill={P.ink}>
          {`先求 1 份：${fmt(total)} ÷ ${fmt(count)} = ${fmt(unit)}`}
        </Txt>
      </g>
    </g>
  );
}

export const normalization: StoryboardSpec = {
  title: '归一问题',
  icon: '🧮',
  subtitle: '先用除法求出 1 份（单一量），再用乘法求几份',
  buildScenes,
  Component: NormalizationScene,
  getIssue,
};

export default normalization;
