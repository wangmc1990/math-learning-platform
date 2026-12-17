'use client';

import React from 'react';
import type { MathState } from '@/core/mathEngine';
import { CarIcon, HArrow, HBracket, P, Txt, appear, clamp, fmt } from '../primitives';
import type { Scene, StoryboardProps, StoryboardSpec } from '../types';

const num = (v: number | undefined, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);

function derive(state: MathState) {
  const distance = Math.max(1, num(state.distance, 100));
  const speedA = Math.max(1, num(state.speedA, 30));
  const speedB = Math.max(1, num(state.speedB, 20));
  const speedSum = speedA + speedB;
  const time = distance / speedSum;
  return { distance, speedA, speedB, speedSum, time };
}

function getIssue(state: MathState): string | null {
  const d = num(state.distance, 100);
  const a = num(state.speedA, 30);
  const b = num(state.speedB, 20);
  if (d > 0 && (a + b) > d) return '两车 1 小时合起来走的路比全程还长，相遇时间不到 1 小时（结果会是小数）。';
  return null;
}

function buildScenes(state: MathState): Scene[] {
  const { distance, speedA, speedB, speedSum, time } = derive(state);
  return [
    {
      id: 'mt-1',
      caption: `甲、乙两地相距 ${fmt(distance)} 公里，A 车从甲地出发，每小时行 ${fmt(speedA)} 公里。`,
      formula: `A 车速度 ${fmt(speedA)} 公里/时`,
      durationMs: 2200,
    },
    {
      id: 'mt-2',
      caption: `B 车从乙地出发，每小时行 ${fmt(speedB)} 公里，两车同时相向而行。`,
      formula: `B 车速度 ${fmt(speedB)} 公里/时`,
      durationMs: 2200,
    },
    {
      id: 'mt-3',
      caption: `每过 1 小时，两车一共靠近 ${fmt(speedA)} + ${fmt(speedB)} = ${fmt(speedSum)} 公里，这就是“速度和”。`,
      formula: `速度和 = ${fmt(speedA)} + ${fmt(speedB)} = ${fmt(speedSum)} 公里/时`,
      durationMs: 2600,
    },
    {
      id: 'mt-4',
      caption: `相遇时间 = 总路程 ÷ 速度和 = ${fmt(distance)} ÷ ${fmt(speedSum)} = ${fmt(time)} 小时。`,
      formula: `t = ${fmt(distance)} ÷ ${fmt(speedSum)} = ${fmt(time)} 小时`,
      durationMs: 3000,
    },
    {
      id: 'mt-5',
      caption: `${fmt(time)} 小时后两车相遇。验算：速度和 × 时间 = ${fmt(speedSum)} × ${fmt(time)} = ${fmt(distance)} 公里。`,
      formula: `验算：${fmt(speedSum)} × ${fmt(time)} = ${fmt(distance)} 公里`,
      durationMs: 2800,
    },
  ];
}

function MeetingScene({ state, step, progress }: StoryboardProps) {
  const { distance, speedA, speedB, speedSum, time } = derive(state);
  const x0 = 55;
  const x1 = 475;
  const span = x1 - x0;
  const meetFrac = speedA / speedSum;
  const xMeet = x0 + span * meetFrac;
  // 第 4 步（index 3）随 progress 行驶到相遇点；之后停在相遇点
  const pMove = step >= 3 ? (step === 3 ? progress : 1) : 0;
  const xA = x0 + (xMeet - x0) * pMove;
  const xB = x1 + (xMeet - x1) * pMove;

  const bOp = appear(step, 1, progress);
  const arrowsOp = appear(step, 2, progress);
  const timeOp = appear(step, 3, progress);
  const doneOp = appear(step, 4, progress);

  const lenA = clamp((span * speedA) / distance, 6, span);
  const lenB = clamp((span * speedB) / distance, 6, span);
  const tLabelX = clamp(xMeet, 120, 400);

  return (
    <g>
      {/* 公路带 */}
      <rect x={x0 - 10} y={158} width={span + 20} height={82} rx={10} fill="#eef2f7" />
      <line x1={x0} y1={199} x2={x1} y2={199} stroke={P.line} strokeWidth={2} strokeDasharray="10 8" />

      {/* 甲 / 乙 地名 */}
      <Txt x={x0 - 6} y={148} size={18} fill={P.ink} anchor="start">
        甲
      </Txt>
      <Txt x={x1 + 6} y={148} size={18} fill={P.ink} anchor="end">
        乙
      </Txt>
      <line x1={x0} y1={158} x2={x0} y2={240} stroke={P.line} strokeWidth={3} strokeLinecap="round" />
      <line x1={x1} y1={158} x2={x1} y2={240} stroke={P.line} strokeWidth={3} strokeLinecap="round" />

      {/* 全程距离 */}
      <HBracket x1={x0} x2={x1} y={106} label={`相距 ${fmt(distance)} 公里`} color={P.ink} size={19} />

      {/* A 车（上行车道） */}
      <CarIcon x={xA} y={190} color={P.primary} label="A" />
      {/* B 车（下行车道，相向） */}
      <g opacity={bOp} visibility={bOp > 0 ? 'visible' : 'hidden'}>
        <CarIcon x={xB} y={231} color={P.amber} label="B" facing="left" />
      </g>

      {/* 速度和：每小时各行多少 */}
      <g opacity={arrowsOp} visibility={arrowsOp > 0 ? 'visible' : 'hidden'}>
        <HArrow x1={x0} x2={x0 + lenA} y={270} color={P.primary} width={4} />
        <HArrow x1={x1} x2={x1 - lenB} y={270} color={P.amber} width={4} />
        <Txt x={x0} y={300} size={17} fill={P.primary} anchor="start">
          A 1 小时行 {fmt(speedA)} 公里
        </Txt>
        <Txt x={x1} y={300} size={17} fill="#b45309" anchor="end">
          B 1 小时行 {fmt(speedB)} 公里
        </Txt>
        <Txt x={260} y={336} size={18} fill={P.ink}>
          1 小时一共靠近 {fmt(speedA)} + {fmt(speedB)} = {fmt(speedSum)} 公里
        </Txt>
      </g>

      {/* 相遇时间 */}
      <g opacity={timeOp} visibility={timeOp > 0 ? 'visible' : 'hidden'}>
        <rect x={tLabelX - 78} y={22} width={156} height={36} rx={18} fill={P.primarySoft} />
        <text
          x={tLabelX}
          y={46}
          fontSize={19}
          fontWeight={700}
          fill="#1d4ed8"
          textAnchor="middle"
          style={{ fontVariantNumeric: 'tabular-nums' }}
        >
          {fmt(time)} 小时后相遇
        </text>
      </g>

      {/* 相遇标记 */}
      <g opacity={doneOp} visibility={doneOp > 0 ? 'visible' : 'hidden'}>
        <circle cx={xMeet} cy={130} r={14} fill={P.green} />
        <path
          d={`M${xMeet - 6} 130 l4 5 l8 -10`}
          stroke="#ffffff"
          strokeWidth={3}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </g>
  );
}

export const meeting: StoryboardSpec = {
  title: '相遇问题',
  icon: '🚗',
  subtitle: '速度和：两车每小时一共靠近 速度 A + 速度 B',
  buildScenes,
  Component: MeetingScene,
  getIssue,
};

export default meeting;
