'use client';

import React from 'react';
import type { MathState } from '@/core/mathEngine';
import { Bar, HBracket, P, Txt, appear, clamp, fmt } from '../primitives';
import type { Scene, StoryboardProps, StoryboardSpec } from '../types';

const num = (v: number | undefined, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);

function derive(state: MathState) {
  const heads = Math.max(1, Math.round(num(state.heads, 30)));
  const legs = Math.max(1, Math.round(num(state.legs, 100)));
  const assumed = heads * 2;
  const rawRabbit = (legs - assumed) / 2;
  const rabbit = clamp(rawRabbit, 0, heads);
  const chicken = heads - rabbit;
  const extra = legs - assumed;
  return { heads, legs, assumed, extra, rabbit, chicken, rawRabbit };
}

function getIssue(state: MathState): string | null {
  const h = Math.round(num(state.heads, 30));
  const l = Math.round(num(state.legs, 100));
  if (l < 2 * h) return `腿太少了：${h} 个头至少要有 ${2 * h} 条腿（全是鸡）。请把腿数调大。`;
  if (l > 4 * h) return `腿太多了：${h} 个头最多只有 ${4 * h} 条腿（全是兔）。请把腿数调小。`;
  if ((l - 2 * h) % 2 !== 0) return '多出来的腿数必须是偶数（每换 1 只兔多 2 条腿），请调整腿数。';
  return null;
}

function buildScenes(state: MathState): Scene[] {
  const { heads, legs, assumed, extra, rabbit, chicken } = derive(state);
  return [
    {
      id: 'cr-1',
      caption: `假设笼子里全是鸡：每只鸡 2 条腿，${fmt(heads)} 只鸡一共 ${fmt(assumed)} 条腿。`,
      formula: `${fmt(heads)} × 2 = ${fmt(assumed)} 条腿`,
      durationMs: 2400,
    },
    {
      id: 'cr-2',
      caption: `实际有 ${fmt(legs)} 条腿，比“全是鸡”多了 ${fmt(legs)} − ${fmt(assumed)} = ${fmt(extra)} 条。`,
      formula: `${fmt(legs)} − ${fmt(assumed)} = ${fmt(extra)} 条`,
      durationMs: 2400,
    },
    {
      id: 'cr-3',
      caption: `每把 1 只鸡换成兔子，腿就多 2 条（4 − 2 = 2）。`,
      formula: `1 只兔 − 1 只鸡：4 − 2 = 2 条腿`,
      durationMs: 2200,
    },
    {
      id: 'cr-4',
      caption: `多出的 ${fmt(extra)} 条腿里，每 2 条对应 1 只兔：${fmt(extra)} ÷ 2 = ${fmt(rabbit)}，所以兔有 ${fmt(rabbit)} 只。`,
      formula: `兔 = (${fmt(legs)} − ${fmt(assumed)}) ÷ 2 = ${fmt(rabbit)} 只`,
      durationMs: 2800,
    },
    {
      id: 'cr-5',
      caption: `鸡 = 总头数 − 兔 = ${fmt(heads)} − ${fmt(rabbit)} = ${fmt(chicken)} 只；验算：${fmt(chicken)}×2 + ${fmt(rabbit)}×4 = ${fmt(legs)} 条腿。`,
      formula: `鸡 = ${fmt(heads)} − ${fmt(rabbit)} = ${fmt(chicken)} 只`,
      durationMs: 3000,
    },
  ];
}

/** 几何化“鸡”剪影：两条腿（x,y 为脚底基线中点） */
function Chicken({ x, y, opacity = 1 }: { x: number; y: number; opacity?: number }) {
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <ellipse cx={0} cy={-22} rx={18} ry={13} fill={P.amber} />
      <circle cx={15} cy={-34} r={9} fill={P.amber} />
      <path d="M23 -36 L33 -32 L23 -28 Z" fill={P.ink} />
      <line x1={-7} y1={-10} x2={-7} y2={0} stroke={P.ink} strokeWidth={3.5} strokeLinecap="round" />
      <line x1={7} y1={-10} x2={7} y2={0} stroke={P.ink} strokeWidth={3.5} strokeLinecap="round" />
    </g>
  );
}

/** 几何化“兔”剪影：四条腿 + 两只长耳朵 */
function Rabbit({ x, y, opacity = 1 }: { x: number; y: number; opacity?: number }) {
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <ellipse cx={0} cy={-24} rx={19} ry={14} fill={P.primary} />
      <circle cx={16} cy={-36} r={10} fill={P.primary} />
      <ellipse cx={12} cy={-52} rx={4} ry={12} fill={P.primary} />
      <ellipse cx={21} cy={-52} rx={4} ry={12} fill={P.primary} />
      <line x1={-13} y1={-11} x2={-13} y2={0} stroke={P.ink} strokeWidth={3.5} strokeLinecap="round" />
      <line x1={-4} y1={-11} x2={-4} y2={0} stroke={P.ink} strokeWidth={3.5} strokeLinecap="round" />
      <line x1={6} y1={-11} x2={6} y2={0} stroke={P.ink} strokeWidth={3.5} strokeLinecap="round" />
      <line x1={14} y1={-11} x2={14} y2={0} stroke={P.ink} strokeWidth={3.5} strokeLinecap="round" />
    </g>
  );
}

function ChickenRabbitScene({ state, step, progress }: StoryboardProps) {
  const { heads, legs, assumed, extra, rabbit, chicken } = derive(state);
  const x0 = 76;
  const maxW = 370;
  const M = Math.max(legs, assumed, 1);
  const assumedPx = (maxW * assumed) / M;
  const legsPx = (maxW * legs) / M;

  const bar1Op = appear(step, 0, progress);
  const bar2Op = appear(step, 1, progress);
  const swapOp = appear(step, 2, progress);
  const ansOp = appear(step, 3, progress);

  return (
    <g>
      {/* 假设全是鸡 */}
      <g opacity={bar1Op} visibility={bar1Op > 0 ? 'visible' : 'hidden'}>
        <Txt x={x0} y={76} size={16} fill={P.muted} anchor="start">
          假设全是鸡：{fmt(heads)} 只 × 2 条腿
        </Txt>
        <Bar x={x0} y={84} w={Math.max(4, assumedPx)} h={38} fill={P.amber} />
        <Txt x={x0 + assumedPx + 10} y={110} size={19} fill="#92400e" anchor="start">
          {fmt(assumed)} 条
        </Txt>
      </g>

      {/* 实际腿数 */}
      <g opacity={bar2Op} visibility={bar2Op > 0 ? 'visible' : 'hidden'}>
        <Txt x={x0} y={152} size={16} fill={P.muted} anchor="start">
          实际一共 {fmt(legs)} 条腿
        </Txt>
        <Bar x={x0} y={160} w={Math.max(4, assumedPx)} h={38} fill={P.primary} />
        <Bar x={x0 + assumedPx} y={160} w={Math.max(0, legsPx - assumedPx)} h={38} fill={P.red} rx={6} />
        <Txt x={x0 + legsPx + 10} y={186} size={19} fill={P.primary} anchor="start">
          {fmt(legs)} 条
        </Txt>
        <HBracket
          x1={x0 + assumedPx}
          x2={x0 + legsPx}
          y={220}
          label={`多出 ${fmt(extra)} 条`}
          color={P.red}
          size={18}
          above={false}
        />
      </g>

      {/* 一对一的“换一只兔子多 2 条腿” */}
      <g opacity={swapOp} visibility={swapOp > 0 ? 'visible' : 'hidden'}>
        <Chicken x={110} y={336} />
        <Txt x={110} y={356} size={16} fill="#92400e">
          鸡：2 条腿
        </Txt>
        <Rabbit x={330} y={336} />
        <Txt x={330} y={356} size={16} fill={P.primary}>
          兔：4 条腿
        </Txt>
        <text x={220} y={318} fontSize={17} fontWeight={600} fill={P.red} textAnchor="middle">
          换 1 只 → 多 2 条腿
        </text>
        <path d="M182 300 L256 300" stroke={P.red} strokeWidth={2.5} strokeDasharray="5 4" fill="none" />
      </g>

      {/* 结果徽章 */}
      <g opacity={ansOp} visibility={ansOp > 0 ? 'visible' : 'hidden'}>
        <rect x={150} y={18} width={220} height={34} rx={17} fill={P.greenSoft} />
        <text x={260} y={41} fontSize={18} fontWeight={700} fill="#047857" textAnchor="middle" style={{ fontVariantNumeric: 'tabular-nums' }}>
          {step >= 4 ? `兔 ${fmt(rabbit)} 只 · 鸡 ${fmt(chicken)} 只` : `兔 = ${fmt(extra)} ÷ 2 = ${fmt(rabbit)} 只`}
        </text>
      </g>
    </g>
  );
}

export const chickenRabbit: StoryboardSpec = {
  title: '鸡兔同笼',
  icon: '🐔',
  subtitle: '假设全是鸡：每换 1 只兔多 2 条腿，多出的腿 ÷ 2 = 兔',
  buildScenes,
  Component: ChickenRabbitScene,
  getIssue,
};

export default chickenRabbit;
