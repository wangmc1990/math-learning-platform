'use client';

import React from 'react';
import type { MathState } from '@/core/mathEngine';
import { P, Txt, appear, fmt } from '../primitives';
import type { Scene, StoryboardProps, StoryboardSpec } from '../types';

const num = (v: number | undefined, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);

function derive(state: MathState) {
  const timeA = Math.max(1, Math.round(num(state.timeA, 6)));
  const timeB = Math.max(1, Math.round(num(state.timeB, 3)));
  const effA = 1 / timeA;
  const effB = 1 / timeB;
  const effBoth = effA + effB;
  const together = 1 / effBoth;
  return { timeA, timeB, effA, effB, effBoth, together, togetherInt: Math.floor(together) };
}

function buildScenes(state: MathState): Scene[] {
  const { timeA, timeB, effA, effB, effBoth, together } = derive(state);
  return [
    {
      id: 'pr-1',
      caption: `一项工程，甲单独做要 ${fmt(timeA)} 天，就是把整个工程平均分成 ${fmt(timeA)} 份，每天完成 ${fmt(effA)}。`,
      formula: `甲的效率 = 1 ÷ ${fmt(timeA)} = ${fmt(effA)}`,
      durationMs: 3000,
    },
    {
      id: 'pr-2',
      caption: `乙单独做要 ${fmt(timeB)} 天，每天完成 ${fmt(effB)}。`,
      formula: `乙的效率 = 1 ÷ ${fmt(timeB)} = ${fmt(effB)}`,
      durationMs: 2600,
    },
    {
      id: 'pr-3',
      caption: `两人一起做，每天一共完成 ${fmt(effA)} + ${fmt(effB)} = ${fmt(effBoth)}（效率合起来）。`,
      formula: `合作效率 = ${fmt(effA)} + ${fmt(effB)} = ${fmt(effBoth)}`,
      durationMs: 3000,
    },
    {
      id: 'pr-4',
      caption: `合作时间 = 总工程量 1 ÷ 合作效率 = 1 ÷ ${fmt(effBoth)} = (${fmt(timeA)} × ${fmt(timeB)}) ÷ (${fmt(timeA)} + ${fmt(timeB)}) ≈ ${fmt(together)} 天。`,
      formula: `合作时间 = 1 ÷ ${fmt(effBoth)} ≈ ${fmt(together)} 天`,
      durationMs: 3400,
    },
  ];
}

function ProjectScene({ state, step, progress }: StoryboardProps) {
  const { timeA, timeB, effA, effB, effBoth, together } = derive(state);
  const x0 = 60;
  const W = 400;
  const yA = 84;
  const yB = 150;
  const yC = 232;
  const h = 40;

  const bOp = appear(step, 1, progress);
  const sumOp = appear(step, 2, progress);
  const resOp = appear(step, 3, progress);

  // 合作效率条：把总工作量 1 平均分成若干等份：以 effBoth 为单位长
  // 直接用比例：合作每天完成的长度 = effBoth * W
  const perDayW = Math.min(W, effBoth * W);

  return (
    <g>
      {/* 第 1 步：甲单独做 */}
      <rect x={x0} y={yA} width={W} height={h} rx={8} fill={P.canvas} stroke={P.primary} strokeWidth={2} />
      {Array.from({ length: Math.min(timeA, 40) }, (_, i) => (
        <rect
          key={i}
          x={x0 + (i * W) / Math.min(timeA, 40) + 1}
          y={yA + 1}
          width={Math.max(1, W / Math.min(timeA, 40) - 2)}
          height={h - 2}
          rx={4}
          fill={P.primary}
          opacity={0.35 + 0.55 * Math.min(1, progress * 2)}
        />
      ))}
      <Txt x={x0} y={yA - 12} size={16} fill={P.primary} anchor="start">
        {`甲 ${fmt(timeA)} 天做完 → 每天 ${fmt(effA)}`}
      </Txt>

      {/* 第 2 步：乙单独做 */}
      <g opacity={bOp} visibility={bOp > 0 ? 'visible' : 'hidden'}>
        <rect x={x0} y={yB} width={W} height={h} rx={8} fill={P.canvas} stroke={P.amber} strokeWidth={2} />
        {Array.from({ length: Math.min(timeB, 40) }, (_, i) => (
          <rect
            key={i}
            x={x0 + (i * W) / Math.min(timeB, 40) + 1}
            y={yB + 1}
            width={Math.max(1, W / Math.min(timeB, 40) - 2)}
            height={h - 2}
            rx={4}
            fill={P.amber}
            opacity={0.55}
          />
        ))}
        <Txt x={x0} y={yB - 12} size={16} fill={P.amber} anchor="start">
          {`乙 ${fmt(timeB)} 天做完 → 每天 ${fmt(effB)}`}
        </Txt>
      </g>

      {/* 第 3 步：合作每天的效率 = 两者相加 */}
      <g opacity={sumOp} visibility={sumOp > 0 ? 'visible' : 'hidden'}>
        <rect x={x0} y={yC} width={W} height={h} rx={8} fill={P.canvas} stroke={P.green} strokeWidth={2} />
        <rect x={x0} y={yC} width={(effA / effBoth) * perDayW} height={h} rx={8} fill={P.primary} opacity={0.85} />
        <rect x={x0 + (effA / effBoth) * perDayW} y={yC} width={(effB / effBoth) * perDayW} height={h} rx={8} fill={P.amber} opacity={0.85} />
        <Txt x={x0} y={yC - 12} size={16} fill={P.green} anchor="start">
          {`合作 1 天：${fmt(effA)} + ${fmt(effB)} = ${fmt(effBoth)}`}
        </Txt>
        <Txt x={x0 + W} y={yC - 12} size={14} fill={P.muted} anchor="end">
          {'整条 = 整个工程 1'}
        </Txt>
      </g>

      {/* 第 4 步：合作时间 */}
      <g opacity={resOp} visibility={resOp > 0 ? 'visible' : 'hidden'}>
        <rect x={110} y={294} width={300} height={44} rx={12} fill={P.greenSoft} />
        <Txt x={260} y={322} size={17} weight={700} fill="#047857">
          {`合作时间 = 1 ÷ ${fmt(effBoth)} ≈ ${fmt(together)} 天`}
        </Txt>
      </g>
    </g>
  );
}

export const project: StoryboardSpec = {
  title: '工程问题',
  icon: '🏗️',
  subtitle: '把整个工程看成 1：效率 = 1 ÷ 时间，合作时间 = 1 ÷ 合作效率和',
  buildScenes,
  Component: ProjectScene,
};

export default project;
