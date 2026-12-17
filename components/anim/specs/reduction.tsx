'use client';

import React from 'react';
import type { MathState } from '@/core/mathEngine';
import { P, Txt, appear, fmt } from '../primitives';
import type { Scene, StoryboardProps, StoryboardSpec } from '../types';

const num = (v: number | undefined, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);

function derive(state: MathState) {
  const result = Math.max(1, num(state.result, 10));
  const add = Math.max(0, num(state.add, 5));
  const subtract = Math.max(0, num(state.subtract, 3));
  const multiply = Math.max(1, num(state.multiply, 2));
  const divide = Math.max(1, num(state.divide, 1));

  const v1 = result * divide;
  const v2 = Math.floor((result * divide) / multiply);
  const v3 = v2 - add;
  const original = v3 + subtract;
  return { result, add, subtract, multiply, divide, v1, v2, v3, original };
}

function buildScenes(state: MathState): Scene[] {
  const { result, add, subtract, multiply, divide, v1, v2, original } = derive(state);
  return [
    {
      id: 'rd-1',
      caption: `正向看：原数先加 ${fmt(add)}，再减 ${fmt(subtract)}，再乘 ${fmt(multiply)}，再除以 ${fmt(divide)}，结果得到 ${fmt(result)}。`,
      formula: `原数 +${fmt(add)} −${fmt(subtract)} ×${fmt(multiply)} ÷${fmt(divide)} = ${fmt(result)}`,
      durationMs: 3200,
    },
    {
      id: 'rd-2',
      caption: `倒着推要把每一步都反过来：除以 ${fmt(divide)} 变乘 ${fmt(divide)}，乘 ${fmt(multiply)} 变除以 ${fmt(multiply)}，减 ${fmt(subtract)} 变加 ${fmt(subtract)}。`,
      formula: `÷ 变 ×，× 变 ÷，− 变 +，+ 变 −`,
      durationMs: 3400,
    },
    {
      id: 'rd-3',
      caption: `从结果 ${fmt(result)} 出发：${fmt(result)} × ${fmt(divide)} = ${fmt(v1)}，÷ ${fmt(multiply)} = ${fmt(v2)}，− ${fmt(add)} + ${fmt(subtract)} = ${fmt(original)}，原数是 ${fmt(original)}。`,
      formula: `原数 = (${fmt(result)} × ${fmt(divide)} ÷ ${fmt(multiply)}) − ${fmt(add)} + ${fmt(subtract)} = ${fmt(original)}`,
      durationMs: 3600,
    },
    {
      id: 'rd-4',
      caption: `验算：把 ${fmt(original)} 正着算一遍，确实回到 ${fmt(result)}。`,
      formula: `${fmt(original)} +${fmt(add)} −${fmt(subtract)} ×${fmt(multiply)} ÷${fmt(divide)} = ${fmt(result)}`,
      durationMs: 3000,
    },
  ];
}

function ReductionScene({ state, step, progress }: StoryboardProps) {
  const { result, add, subtract, multiply, divide, v1, v2, v3, original } = derive(state);
  const op2 = appear(step, 1, progress);
  const op3 = appear(step, 2, progress);
  const op4 = appear(step, 3, progress);

  const xs = [26, 126, 226, 326, 426];
  const bw = 68;
  const bh = 54;
  const y = 96;
  const ops = [`+${fmt(add)}`, `−${fmt(subtract)}`, `×${fmt(multiply)}`, `÷${fmt(divide)}`];
  const revOps = [`−${fmt(add)}`, `+${fmt(subtract)}`, `÷${fmt(multiply)}`, `×${fmt(divide)}`];
  const topVals = [step >= 2 ? fmt(original) : '?', '', '', '', fmt(result)];
  const revVals = ['', fmt(v1), fmt(v2), fmt(v3), ''];

  return (
    <g>
      {/* 正向流程 */}
      {xs.map((x, i) => (
        <g key={i}>
          <rect x={x} y={y} width={bw} height={bh} rx={10} fill={i === 0 ? P.primarySoft : i === 4 ? P.greenSoft : P.canvas} stroke={i === 0 ? P.primary : i === 4 ? P.green : P.line} strokeWidth={2} />
          <Txt x={x + bw / 2} y={y + bh / 2 + 7} size={19} weight={700} fill={i === 4 ? '#047857' : P.ink}>
            {i === 0 ? topVals[0] : i === 4 ? fmt(result) : step >= 2 ? revVals[i] : ''}
          </Txt>
        </g>
      ))}
      {/* 正向箭头与运算 */}
      {ops.map((o, i) => (
        <g key={i}>
          <line x1={xs[i] + bw + 2} y1={y + bh / 2} x2={xs[i + 1] - 2} y2={y + bh / 2} stroke={P.muted} strokeWidth={2.2} />
          <path d={`M${xs[i + 1] - 2} ${y + bh / 2} l-7 -5 l0 10 Z`} fill={P.muted} />
          <Txt x={(xs[i] + bw + xs[i + 1]) / 2} y={y - 12} size={16} fill={P.ink}>
            {o}
          </Txt>
        </g>
      ))}

      {/* 第 2 步：反向运算 */}
      <g opacity={op2} visibility={op2 > 0 ? 'visible' : 'hidden'}>
        {revOps.map((o, i) => (
          <g key={i}>
            <line x1={xs[i + 1] + 2} y1={y + bh + 30} x2={xs[i] + bw + 2} y2={y + bh + 30} stroke={P.amber} strokeWidth={2.2} />
            <path d={`M${xs[i] + bw + 2} ${y + bh + 30} l7 -5 l0 10 Z`} fill={P.amber} />
            <Txt x={(xs[i] + bw + xs[i + 1]) / 2} y={y + bh + 52} size={16} fill={P.amber}>
              {o}
            </Txt>
          </g>
        ))}
        <Txt x={260} y={46} size={17} fill={P.amber}>
          倒着走：每一步都反过来
        </Txt>
      </g>

      {/* 第 3 步：倒推的中间数 */}
      <g opacity={op3} visibility={op3 > 0 ? 'visible' : 'hidden'}>
        <Txt x={260} y={y + bh + 84} size={17} fill={P.amber}>
          {`${fmt(result)} × ${fmt(divide)} = ${fmt(v1)} → ÷ ${fmt(multiply)} = ${fmt(v2)} → − ${fmt(add)} + ${fmt(subtract)} = ${fmt(original)}`}
        </Txt>
      </g>

      {/* 第 4 步：结论 */}
      <g opacity={op4} visibility={op4 > 0 ? 'visible' : 'hidden'}>
        <rect x={110} y={300} width={300} height={42} rx={12} fill={P.greenSoft} />
        <Txt x={260} y={327} size={19} weight={700} fill="#047857">
          {`原数 = ${fmt(original)}`}
        </Txt>
      </g>
    </g>
  );
}

export const reduction: StoryboardSpec = {
  title: '还原问题',
  icon: '🔙',
  subtitle: '从结果倒着推：加变减、减变加、乘变除、除变乘',
  buildScenes,
  Component: ReductionScene,
};

export default reduction;
