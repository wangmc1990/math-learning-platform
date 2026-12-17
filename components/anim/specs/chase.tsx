'use client';

import React from 'react';
import type { MathState } from '@/core/mathEngine';
import { Bar, CarIcon, HBracket, P, Txt, appear, clamp, fmt } from '../primitives';
import type { Scene, StoryboardProps, StoryboardSpec } from '../types';

const num = (v: number | undefined, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);

function derive(state: MathState) {
  const slowSpeed = Math.max(1, num(state.slowSpeed, 40));
  let fastSpeed = Math.max(1, num(state.fastSpeed, 60));
  if (fastSpeed <= slowSpeed) fastSpeed = slowSpeed + 10;
  const gap = Math.max(1, num(state.distance, 20));
  const speedDiff = fastSpeed - slowSpeed;
  const time = gap / speedDiff;
  return { slowSpeed, fastSpeed, gap, speedDiff, time };
}

function getIssue(state: MathState): string | null {
  const s = num(state.slowSpeed, 40);
  const f = num(state.fastSpeed, 60);
  if (f <= s) return '快车速度要大于慢车速度才能追上：请把快车速度调大，或把慢车速度调小。';
  return null;
}

function buildScenes(state: MathState): Scene[] {
  const { slowSpeed, fastSpeed, gap, speedDiff, time } = derive(state);
  return [
    {
      id: 'ch-1',
      caption: `慢车在前，快车在后，两车相距 ${fmt(gap)} 公里——这是快车要追回的路程差。`,
      formula: `路程差 = ${fmt(gap)} 公里`,
      durationMs: 2200,
    },
    {
      id: 'ch-2',
      caption: `慢车每小时行 ${fmt(slowSpeed)} 公里，快车每小时行 ${fmt(fastSpeed)} 公里。`,
      formula: `快车 ${fmt(fastSpeed)} · 慢车 ${fmt(slowSpeed)}（公里/时）`,
      durationMs: 2200,
    },
    {
      id: 'ch-3',
      caption: `每过 1 小时，快车比慢车多行 ${fmt(fastSpeed)} − ${fmt(slowSpeed)} = ${fmt(speedDiff)} 公里，这就是“速度差”。`,
      formula: `速度差 = ${fmt(fastSpeed)} − ${fmt(slowSpeed)} = ${fmt(speedDiff)} 公里/时`,
      durationMs: 2600,
    },
    {
      id: 'ch-4',
      caption: `追及时间 = 路程差 ÷ 速度差 = ${fmt(gap)} ÷ ${fmt(speedDiff)} = ${fmt(time)} 小时。`,
      formula: `t = ${fmt(gap)} ÷ ${fmt(speedDiff)} = ${fmt(time)} 小时`,
      durationMs: 3000,
    },
    {
      id: 'ch-5',
      caption: `${fmt(time)} 小时后快车追上慢车。验算：快车行 ${fmt(fastSpeed)}×${fmt(time)} = ${fmt(fastSpeed * time)} 公里，慢车行 ${fmt(slowSpeed)}×${fmt(time)} = ${fmt(slowSpeed * time)} 公里，正好相差 ${fmt(gap)} 公里。`,
      formula: `验算：${fmt(fastSpeed * time)} − ${fmt(slowSpeed * time)} = ${fmt(gap)} 公里`,
      durationMs: 3200,
    },
  ];
}

function ChaseScene({ state, step, progress }: StoryboardProps) {
  const { slowSpeed, fastSpeed, gap, speedDiff, time } = derive(state);
  const x0 = 55;
  const travel = 390; // 快车追到相遇点所走的总像素
  const dPx = (travel * speedDiff) / fastSpeed;
  const slowStart = x0 + dPx;

  // 第 4 步（index 3）按 progress 追赶；之后两车对齐
  const pMove = step >= 3 ? (step === 3 ? progress : 1) : 0;
  const xFast = x0 + travel * pMove;
  const xSlow = slowStart + travel * (slowSpeed / fastSpeed) * pMove;

  const slowOp = appear(step, 0, progress);
  const speedsOp = appear(step, 1, progress);
  const diffOp = appear(step, 2, progress);
  const timeOp = appear(step, 3, progress);
  const doneOp = appear(step, 4, progress);

  const pxPerKm = travel / (fastSpeed * time);
  const lenFast = clamp(fastSpeed * pxPerKm, 8, travel);
  const lenSlow = clamp(slowSpeed * pxPerKm, 4, travel);
  const tLabelX = clamp(xFast, 120, 400);

  return (
    <g>
      {/* 公路带（两条车道） */}
      <rect x={x0 - 10} y={152} width={425} height={84} rx={10} fill="#eef2f7" />
      <line x1={x0} y1={191} x2={x0 + travel + 8} y2={191} stroke={P.line} strokeWidth={2} strokeDasharray="10 8" />

      {/* 起点与终点参考线 */}
      <line x1={x0} y1={152} x2={x0} y2={236} stroke={P.line} strokeWidth={3} strokeLinecap="round" />

      {/* 慢车（上行车道，在前） */}
      <g opacity={slowOp} visibility={slowOp > 0 ? 'visible' : 'hidden'}>
        <CarIcon x={xSlow} y={184} color={P.amber} label="慢" />
      </g>
      {/* 快车（下行车道，在后） */}
      <CarIcon x={xFast} y={226} color={P.primary} label="快" />

      {/* 路程差 */}
      <g opacity={slowOp} visibility={slowOp > 0 ? 'visible' : 'hidden'}>
        <HBracket
          x1={x0}
          x2={slowStart}
          y={102}
          label={`相距 ${fmt(gap)} 公里`}
          color={P.ink}
          size={19}
          above={false}
        />
      </g>

      {/* 速度差：1 小时各走多少 */}
      <g opacity={diffOp} visibility={diffOp > 0 ? 'visible' : 'hidden'}>
        <Bar x={x0} y={258} w={lenFast} h={20} fill={P.primary} rx={6} />
        <Bar x={x0} y={286} w={lenSlow} h={20} fill={P.amber} rx={6} />
        <Txt x={x0 + lenFast + 8} y={273} size={15} fill={P.primary} anchor="start">
          快车 1 小时 {fmt(fastSpeed)} 公里
        </Txt>
        <Txt x={x0 + lenSlow + 8} y={301} size={15} fill="#b45309" anchor="start">
          慢车 1 小时 {fmt(slowSpeed)} 公里
        </Txt>
        <HBracket
          x1={x0 + lenSlow}
          x2={x0 + lenFast}
          y={326}
          label={`每小时多追 ${fmt(speedDiff)} 公里`}
          color={P.red}
          size={18}
          above={false}
        />
      </g>

      {/* 速度标注（第 2 步起） */}
      <g opacity={speedsOp} visibility={speedsOp > 0 ? 'visible' : 'hidden'}>
        <rect x={18} y={22} width={150} height={32} rx={16} fill={P.primarySoft} />
        <text x={93} y={44} fontSize={16} fontWeight={700} fill="#1d4ed8" textAnchor="middle">
          快车 {fmt(fastSpeed)} 公里/时
        </text>
        <rect x={352} y={22} width={150} height={32} rx={16} fill={P.amberSoft} />
        <text x={427} y={44} fontSize={16} fontWeight={700} fill="#b45309" textAnchor="middle">
          慢车 {fmt(slowSpeed)} 公里/时
        </text>
      </g>

      {/* 追上时间 */}
      <g opacity={timeOp} visibility={timeOp > 0 ? 'visible' : 'hidden'}>
        <rect x={tLabelX - 78} y={62} width={156} height={32} rx={16} fill={P.greenSoft} />
        <text
          x={tLabelX}
          y={84}
          fontSize={18}
          fontWeight={700}
          fill="#047857"
          textAnchor="middle"
          style={{ fontVariantNumeric: 'tabular-nums' }}
        >
          {fmt(time)} 小时后追上
        </text>
      </g>

      {/* 追上标记 */}
      <g opacity={doneOp} visibility={doneOp > 0 ? 'visible' : 'hidden'}>
        <circle cx={x0 + travel} cy={146} r={13} fill={P.green} />
        <path
          d={`M${x0 + travel - 6} 146 l4 5 l8 -10`}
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

export const chase: StoryboardSpec = {
  title: '追及问题',
  icon: '🏃',
  subtitle: '速度差：快车每小时比慢车多追 快 − 慢',
  buildScenes,
  Component: ChaseScene,
  getIssue,
};

export default chase;
