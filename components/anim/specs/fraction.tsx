'use client';

import React from 'react';
import type { MathState } from '@/core/mathEngine';
import { P, Txt, appear, fmt } from '../primitives';
import type { Scene, StoryboardProps, StoryboardSpec } from '../types';

const num = (v: number | undefined, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);

function derive(state: MathState) {
  const nA = Math.max(1, Math.round(num(state.numeratorA, 1)));
  const dA = Math.max(2, Math.round(num(state.denominatorA, 2)));
  const nB = Math.max(1, Math.round(num(state.numeratorB, 1)));
  const dB = Math.max(2, Math.round(num(state.denominatorB, 4)));
  const sumN = nA * dB + nB * dA;
  const sumD = dA * dB;
  const prodN = nA * nB;
  const prodD = dA * dB;
  return { nA, dA, nB, dB, sumN, sumD, prodN, prodD };
}

function getIssue(state: MathState): string | null {
  const { nA, dA, nB, dB } = derive(state);
  if (nA > dA || nB > dB) return '分子比分母还大时，一张图不好表示；把分子调到小于分母更直观。';
  return null;
}

function buildScenes(state: MathState): Scene[] {
  const { nA, dA, nB, dB, sumN, sumD, prodN, prodD } = derive(state);
  return [
    {
      id: 'fr-1',
      caption: `分数 ${fmt(nA)}/${fmt(dA)}：把一个整体平均分成 ${fmt(dA)} 份，取其中的 ${fmt(nA)} 份。`,
      formula: `${fmt(nA)}/${fmt(dA)}：分成 ${fmt(dA)} 份，取 ${fmt(nA)} 份`,
      durationMs: 2600,
    },
    {
      id: 'fr-2',
      caption: `另一个分数 ${fmt(nB)}/${fmt(dB)}：平均分成 ${fmt(dB)} 份，取 ${fmt(nB)} 份。两份的份大小不同，不能直接相加。`,
      formula: `${fmt(nB)}/${fmt(dB)}：分成 ${fmt(dB)} 份，取 ${fmt(nB)} 份`,
      durationMs: 2800,
    },
    {
      id: 'fr-3',
      caption: `先通分（都变成 ${fmt(sumD)} 份）：${fmt(nA)}/${fmt(dA)} + ${fmt(nB)}/${fmt(dB)} = ${fmt(sumN)}/${fmt(sumD)}。`,
      formula: `通分相加 = ${fmt(sumN)}/${fmt(sumD)}`,
      durationMs: 3000,
    },
    {
      id: 'fr-4',
      caption: `相乘不用通分：分子 × 分子、分母 × 分母 → ${fmt(nA)}/${fmt(dA)} × ${fmt(nB)}/${fmt(dB)} = ${fmt(prodN)}/${fmt(prodD)}（图中阴影重叠的格数）。`,
      formula: `相乘 = ${fmt(prodN)}/${fmt(prodD)}`,
      durationMs: 3200,
    },
  ];
}

function Bar({ x, y, w, h, parts, fill, label }: { x: number; y: number; w: number; h: number; parts: number; fill: number; label: string }) {
  const seg = w / parts;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={6} fill={P.canvas} stroke={P.primary} strokeWidth={2} />
      {Array.from({ length: Math.max(0, Math.min(parts, 80) - 1) }, (_, i) => (
        <line key={i} x1={x + (i + 1) * seg} y1={y} x2={x + (i + 1) * seg} y2={y + h} stroke={P.primary} strokeWidth={1.2} opacity={0.45} />
      ))}
      <rect x={x + 1} y={y + 1} width={Math.max(0, Math.min(parts, fill) * seg - 2)} height={h - 2} rx={5} fill={P.primary} opacity={0.85} />
      <Txt x={x + w / 2} y={y + h + 22} size={17} fill={P.primary}>
        {label}
      </Txt>
    </g>
  );
}

function FractionScene({ state, step, progress }: StoryboardProps) {
  const { nA, dA, nB, dB, sumN, sumD, prodN, prodD } = derive(state);
  const x0 = 70;
  const W = 380;
  const op2 = appear(step, 1, progress);
  const op3 = appear(step, 2, progress);
  const op4 = appear(step, 3, progress);

  // 第 4 步面积模型：dA 列 × dB 行，阴影 = nA 列 × nB 行
  const cell = Math.min(280 / dA, 130 / dB, 30);
  const gw = dA * cell;
  const gh = dB * cell;
  const gx = 60;
  const gy = 160;

  return (
    <g>
      {/* 第 1 步：分数 A 的条 */}
      <Bar x={x0} y={50} w={W} h={34} parts={dA} fill={nA} label={`${fmt(nA)}/${fmt(dA)}`} />

      {/* 第 2 步：分数 B 的条 */}
      <g opacity={op2} visibility={op2 > 0 ? 'visible' : 'hidden'}>
        <Bar x={x0} y={150} w={W} h={34} parts={dB} fill={nB} label={`${fmt(nB)}/${fmt(dB)}`} />
      </g>

      {/* 第 3 步：通分（份数不太多时画出来） */}
      <g opacity={op3} visibility={op3 > 0 ? 'visible' : 'hidden'}>
        {sumD <= 48 ? (
          <Bar x={x0} y={226} w={W} h={34} parts={sumD} fill={sumN} label={`${fmt(sumN)}/${fmt(sumD)}`} />
        ) : (
          <Txt x={260} y={246} size={19} weight={700} fill={P.primary}>
            {`通分：${fmt(nA)}/${fmt(dA)} + ${fmt(nB)}/${fmt(dB)} = ${fmt(sumN)}/${fmt(sumD)}`}
          </Txt>
        )}
      </g>

      {/* 第 4 步：相乘 = 阴影重叠 */}
      <g opacity={op4} visibility={op4 > 0 ? 'visible' : 'hidden'}>
        <rect x={gx} y={gy} width={gw} height={gh} fill={P.canvas} stroke={P.primary} strokeWidth={2} />
        {/* 先涂 nA 列 */}
        <rect x={gx} y={gy} width={(Math.min(nA, dA) / dA) * gw} height={gh} fill={P.primary} opacity={0.25} />
        {/* 再涂 nB 行 */}
        <rect x={gx} y={gy} width={gw} height={(Math.min(nB, dB) / dB) * gh} fill={P.amber} opacity={0.25} />
        {/* 重叠部分 */}
        <rect
          x={gx}
          y={gy}
          width={(Math.min(nA, dA) / dA) * gw}
          height={(Math.min(nB, dB) / dB) * gh}
          fill={P.green}
          opacity={0.55}
        />
        {Array.from({ length: dA - 1 }, (_, i) => (
          <line key={`c${i}`} x1={gx + (i + 1) * cell} y1={gy} x2={gx + (i + 1) * cell} y2={gy + gh} stroke={P.line} strokeWidth={1} />
        ))}
        {Array.from({ length: dB - 1 }, (_, i) => (
          <line key={`r${i}`} x1={gx} y1={gy + (i + 1) * cell} x2={gx + gw} y2={gy + (i + 1) * cell} stroke={P.line} strokeWidth={1} />
        ))}
        <Txt x={gx + gw + 20} y={gy + 26} size={17} fill={P.green} anchor="start">
          {`重叠 ${fmt(prodN)} 格`}
        </Txt>
        <Txt x={gx + gw + 20} y={gy + 54} size={17} fill={P.green} anchor="start">
          {`总共 ${fmt(prodD)} 格`}
        </Txt>
        <Txt x={gx + gw + 20} y={gy + 86} size={19} weight={700} fill={P.green} anchor="start">
          {`= ${fmt(prodN)}/${fmt(prodD)}`}
        </Txt>
      </g>
    </g>
  );
}

export const fraction: StoryboardSpec = {
  title: '分数问题',
  icon: '½',
  subtitle: '相加要先通分（份一样大才能数）；相乘 = 分子乘分子、分母乘分母',
  buildScenes,
  Component: FractionScene,
  getIssue,
};

export default fraction;
