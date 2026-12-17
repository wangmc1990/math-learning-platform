'use client';

import React from 'react';
import type { MathState } from '@/core/mathEngine';
import { Bar, HBracket, P, Txt, appear, fmt } from '../primitives';
import type { Scene, StoryboardProps, StoryboardSpec } from '../types';

const num = (v: number | undefined, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);

function derive(state: MathState) {
  const sum = Math.max(1, num(state.sum, 120));
  const k = Math.max(1, Math.round(num(state.multiple, 2)));
  const small = sum / (k + 1);
  const large = small * k;
  return { sum, k, small, large };
}

function getIssue(state: MathState): string | null {
  const k = Math.round(num(state.multiple, 2));
  if (k < 2) return '「倍数」至少要是 2：否则大数和小数一样多，就不是和倍问题了。';
  const sum = Math.max(1, num(state.sum, 120));
  if (sum % (k + 1) !== 0) return `和 ${fmt(sum)} 不能被（倍数 + 1）= ${fmt(k + 1)} 整除，小数会是 ${fmt(sum / (k + 1))}（页面答案会取整）；把和调到能整除的数更好。`;
  return null;
}

function buildScenes(state: MathState): Scene[] {
  const { sum, k, small, large } = derive(state);
  return [
    {
      id: 'sm-1',
      caption: `把小数看作 1 份，大数是它的 ${fmt(k)} 倍，就是 ${fmt(k)} 份。`,
      formula: `大数 = 小数 × ${fmt(k)}`,
      durationMs: 2200,
    },
    {
      id: 'sm-2',
      caption: `为什么这样分：小数 1 份、大数 ${fmt(k)} 份，合起来 ${fmt(k + 1)} 份，正好就是和 ${fmt(sum)}。`,
      formula: `总份数 = 1 + ${fmt(k)} = ${fmt(k + 1)} 份`,
      durationMs: 2400,
    },
    {
      id: 'sm-3',
      caption: `每 1 份 = 和 ÷（倍数 + 1）= ${fmt(sum)} ÷ ${fmt(k + 1)}，所以小数是 ${fmt(small)}。`,
      formula: `小数 = ${fmt(sum)} ÷ (${fmt(k)} + 1) = ${fmt(small)}`,
      durationMs: 2600,
    },
    {
      id: 'sm-4',
      caption: `大数 = 每份 × ${fmt(k)} = ${fmt(large)}；验算：${fmt(small)} + ${fmt(large)} = ${fmt(sum)}。`,
      formula: `大数 = ${fmt(small)} × ${fmt(k)} = ${fmt(large)}`,
      durationMs: 2600,
    },
  ];
}

function SumMultipleScene({ state, step, progress }: StoryboardProps) {
  const { sum, k, small, large } = derive(state);
  const x0 = 55;
  const W = 420;
  const n = k + 1;
  const bw = W / n;
  const gap = 3;
  const y = 122;
  const h = 52;

  const blocksOp = appear(step, 0, progress);
  const sumOp = appear(step, 1, progress);
  const perOp = appear(step, 2, progress);
  const resOp = appear(step, 3, progress);

  return (
    <g>
      {/* 第一块：小数（1 份），后面 k 块：大数（k 份） */}
      <g opacity={blocksOp} visibility={blocksOp > 0 ? 'visible' : 'hidden'}>
        {Array.from({ length: n }).map((_, i) => {
          const isSmall = i === 0;
          const x = x0 + i * bw;
          const fill = isSmall ? P.amber : resOp > 0 ? P.green : P.primary;
          return (
            <g key={i}>
              <Bar x={x} y={y} w={bw - gap} h={h} fill={fill} rx={7} />
              {isSmall ? (
                <Txt x={x + (bw - gap) / 2} y={y + h / 2 + 7} size={bw > 56 ? 18 : 14} fill="#78350f">
                  1份
                </Txt>
              ) : null}
              {resOp > 0 && !isSmall ? (
                <Txt x={x + (bw - gap) / 2} y={y + h / 2 + 6} size={bw > 56 ? 16 : 12} fill={P.white}>
                  {fmt(small)}
                </Txt>
              ) : null}
            </g>
          );
        })}
      </g>

      {/* 顶部：和 */}
      <g opacity={sumOp} visibility={sumOp > 0 ? 'visible' : 'hidden'}>
        <HBracket x1={x0} x2={x0 + W} y={100} label={`和 = ${fmt(sum)}`} color={P.ink} size={19} />
        <Txt x={x0 + W - 4} y={64} size={18} fill={P.muted} anchor="end">
          一共 {fmt(k + 1)} 份
        </Txt>
      </g>

      {/* 底部：小数 / 大数 分组括号 */}
      <g opacity={sumOp} visibility={sumOp > 0 ? 'visible' : 'hidden'}>
        <HBracket x1={x0} x2={x0 + bw - gap} y={196} label="小数" color={P.amber} size={17} above={false} />
        <HBracket
          x1={x0 + bw}
          x2={x0 + W}
          y={196}
          label={`大数（${fmt(k)} 份）`}
          color={P.primary}
          size={17}
          above={false}
        />
      </g>

      {/* 每份的值 */}
      <g opacity={perOp} visibility={perOp > 0 ? 'visible' : 'hidden'}>
        <line x1={x0 + (bw - gap) / 2} y1={186} x2={x0 + (bw - gap) / 2} y2={258} stroke={P.green} strokeWidth={2} strokeDasharray="5 4" />
        <Txt x={x0 + (bw - gap) / 2} y={280} size={19} fill={P.green} anchor="start">
          每份 = {fmt(sum)} ÷ {fmt(k + 1)} = {fmt(small)}
        </Txt>
      </g>

      {/* 大数结果 */}
      <g opacity={resOp} visibility={resOp > 0 ? 'visible' : 'hidden'}>
        <Txt x={x0 + W - 4} y={280} size={19} fill={P.green} anchor="end">
          大数 = {fmt(small)} × {fmt(k)} = {fmt(large)}
        </Txt>
        <Txt x={x0 + W + 12} y={y + h / 2 + 8} size={22} fill={P.green}>
          ✓
        </Txt>
      </g>
    </g>
  );
}

export const sumMultiple: StoryboardSpec = {
  title: '和倍问题',
  icon: '🔢',
  subtitle: '小数 1 份、大数 k 份：总份数 = 倍数 + 1',
  buildScenes,
  Component: SumMultipleScene,
  getIssue,
};

export default sumMultiple;
