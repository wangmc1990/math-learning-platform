'use client';

import React from 'react';
import type { MathState } from '@/core/mathEngine';
import { P, Txt, appear, fmt } from '../primitives';
import type { Scene, StoryboardProps, StoryboardSpec } from '../types';

const num = (v: number | undefined, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);

function derive(state: MathState) {
  const sum = Math.max(1, num(state.sum, 60));
  const count = Math.max(1, Math.round(num(state.count, 4)));
  const avg = sum / count;
  return { sum, count, avg, avgInt: Math.floor(avg) };
}

function getIssue(state: MathState): string | null {
  const { sum, count } = derive(state);
  if (count > 1 && sum % count !== 0) return '总数不能被个数整除，平均数是小数（页面算式会取整显示）。';
  return null;
}

/** 由总数和个数生成一组“高矮不一但合起来等于总数”的数（确定性，拖动滑块不会乱跳） */
function makeValues(sum: number, count: number): number[] {
  if (count <= 1) return [sum];
  const raw: number[] = [];
  for (let i = 0; i < count; i += 1) {
    raw.push(1 + 0.55 * Math.sin((i + 0.7) * 2.3) + 0.35 * Math.cos((i + 1.1) * 1.3));
  }
  const rawSum = raw.reduce((a, b) => a + b, 0);
  const vals = raw.map((v) => Math.max(0.5, (v / rawSum) * sum));
  const diff = sum - vals.reduce((a, b) => a + b, 0);
  vals[0] += diff;
  return vals;
}

function buildScenes(state: MathState): Scene[] {
  const { sum, count, avg } = derive(state);
  return [
    {
      id: 'av-1',
      caption: `有 ${fmt(count)} 个数，合起来（总数）是 ${fmt(sum)}。平均数就是：如果每份一样多，每份是多少？`,
      formula: `总数 ${fmt(sum)} · 个数 ${fmt(count)}`,
      durationMs: 2600,
    },
    {
      id: 'av-2',
      caption: `把 ${fmt(count)} 份画成 ${fmt(count)} 根柱子：有高有矮，但合起来正好是 ${fmt(sum)}。`,
      formula: `总数 = ${fmt(sum)}`,
      durationMs: 2600,
    },
    {
      id: 'av-3',
      caption: `移多补少：把高柱子多出来的部分补到矮柱子上，直到每根柱子一样高。`,
      formula: `移多补少 → 每份一样多`,
      durationMs: 3000,
    },
    {
      id: 'av-4',
      caption: `这时每根柱子的高度就是平均数 = 总数 ÷ 个数 = ${fmt(sum)} ÷ ${fmt(count)} = ${fmt(avg)}。`,
      formula: `平均数 = ${fmt(sum)} ÷ ${fmt(count)} = ${fmt(avg)}`,
      durationMs: 2800,
    },
  ];
}

function AverageScene({ state, step, progress }: StoryboardProps) {
  const { sum, count, avg } = derive(state);
  const vals = makeValues(sum, count);
  const maxV = Math.max(avg, ...vals);
  const baseY = 300;
  const H = 196;
  const scale = H / Math.max(1, maxV);
  const totalW = 420;
  const x0 = 50;
  const slot = totalW / count;
  const bw = Math.max(2, Math.min(44, slot * 0.62));

  const barsOp = appear(step, 1, progress);
  const mixOp = appear(step, 2, progress);
  const resOp = appear(step, 3, progress);

  const avgY = baseY - avg * scale;

  return (
    <g>
      {/* 基线 */}
      <line x1={x0 - 8} y1={baseY} x2={x0 + totalW + 8} y2={baseY} stroke={P.line} strokeWidth={2} />

      {/* 平均数虚线（第 3 步起） */}
      <g opacity={mixOp} visibility={mixOp > 0 ? 'visible' : 'hidden'}>
        <line x1={x0 - 8} y1={avgY} x2={x0 + totalW + 8} y2={avgY} stroke={P.green} strokeWidth={2.5} strokeDasharray="8 5" />
        <Txt x={x0 + totalW + 12} y={avgY + 6} size={17} fill={P.green} anchor="end" opacity={0}>
          {' '}
        </Txt>
        <Txt x={x0 + totalW - 4} y={avgY - 10} size={17} fill={P.green} anchor="end">
          {`平均数 ${fmt(avg)}`}
        </Txt>
      </g>

      {/* 柱子 */}
      {vals.map((v, i) => {
        const cur = v + (avg - v) * mixOp;
        const h = Math.max(2, cur * scale);
        const x = x0 + i * slot + (slot - bw) / 2;
        const color = resOp > 0.5 ? P.green : v >= avg ? P.primary : P.amber;
        return (
          <g key={i} opacity={barsOp} visibility={barsOp > 0 ? 'visible' : 'hidden'}>
            <rect x={x} y={baseY - h} width={bw} height={h} rx={Math.min(5, bw / 2)} fill={color} opacity={0.9} />
            {count <= 14 ? (
              <Txt x={x + bw / 2} y={baseY - h - 6} size={14} fill={P.ink}>
                {fmt(Math.round(cur * 10) / 10)}
              </Txt>
            ) : null}
          </g>
        );
      })}

      {/* 第 1 步占位提示 */}
      <g opacity={1 - barsOp} visibility={step === 0 ? 'visible' : 'hidden'}>
        <Txt x={260} y={190} size={22} weight={700} fill={P.primary}>
          {`总数 ${fmt(sum)} ÷ ${fmt(count)} 份 = ?`}
        </Txt>
      </g>

      {/* 第 4 步：结果 */}
      <g opacity={resOp} visibility={resOp > 0 ? 'visible' : 'hidden'}>
        <Txt x={260} y={54} size={20} weight={700} fill={P.green}>
          {`${fmt(sum)} ÷ ${fmt(count)} = ${fmt(avg)}`}
        </Txt>
      </g>
    </g>
  );
}

export const average: StoryboardSpec = {
  title: '平均数问题',
  icon: '⚖️',
  subtitle: '移多补少：把高柱子多出来的补给矮的，每份一样高 → 平均数 = 总数 ÷ 个数',
  buildScenes,
  Component: AverageScene,
  getIssue,
};

export default average;
