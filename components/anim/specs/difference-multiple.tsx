'use client';

import React from 'react';
import type { MathState } from '@/core/mathEngine';
import { Bar, HBracket, P, Txt, appear, fmt } from '../primitives';
import type { Scene, StoryboardProps, StoryboardSpec } from '../types';

const num = (v: number | undefined, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);

function derive(state: MathState) {
  const diff = Math.max(0, num(state.diff, 30));
  const k = Math.max(1, Math.round(num(state.multiple, 3)));
  const small = k > 1 ? diff / (k - 1) : 0;
  const large = small * k;
  return { diff, k, small, large };
}

function getIssue(state: MathState): string | null {
  const k = Math.round(num(state.multiple, 3));
  if (k < 2) return '「倍数」至少要是 2：否则大数不比小数多，就没有「差倍」了。';
  const d = num(state.diff, 30);
  if (d <= 0) return '「差」需要大于 0。';
  if (d % (k - 1) !== 0) return `差 ${fmt(d)} 不能被（倍数 − 1）= ${fmt(k - 1)} 整除，小数会是 ${fmt(d / (k - 1))}（页面答案会取整）；把差调到能整除的数更好。`;
  return null;
}

function buildScenes(state: MathState): Scene[] {
  const { diff, k, small, large } = derive(state);
  return [
    {
      id: 'dm-1',
      caption: `把小数看作 1 份，大数是它的 ${fmt(k)} 倍，就是 ${fmt(k)} 份。`,
      formula: `大数 = 小数 × ${fmt(k)}`,
      durationMs: 2200,
    },
    {
      id: 'dm-2',
      caption: `大数比小数多出 ${fmt(k)} − 1 = ${fmt(k - 1)} 份，这 ${fmt(k - 1)} 份正好就是「差」${fmt(diff)}。`,
      formula: `${fmt(k)} − 1 = ${fmt(k - 1)} 份 ↔ 差 ${fmt(diff)}`,
      durationMs: 2600,
    },
    {
      id: 'dm-3',
      caption: `所以每 1 份 = 差 ÷（倍数 − 1）= ${fmt(diff)} ÷ ${fmt(k - 1)} = ${fmt(small)}，小数就是 ${fmt(small)}。`,
      formula: `小数 = ${fmt(diff)} ÷ (${fmt(k)} − 1) = ${fmt(small)}`,
      durationMs: 2600,
    },
    {
      id: 'dm-4',
      caption: `大数 = 每份 × ${fmt(k)} = ${fmt(small)} × ${fmt(k)} = ${fmt(large)}；验算：${fmt(large)} − ${fmt(small)} = ${fmt(diff)}。`,
      formula: `大数 = ${fmt(small)} × ${fmt(k)} = ${fmt(large)}`,
      durationMs: 2800,
    },
  ];
}

function DifferenceMultipleScene({ state, step, progress }: StoryboardProps) {
  const { diff, k, small, large } = derive(state);
  const x0 = 55;
  const W = 420;
  const bw = W / k;
  const gap = 3;
  const y1 = 112;
  const y2 = 180;
  const h = 48;

  const blocksOp = appear(step, 0, progress);
  const overOp = appear(step, 1, progress);
  const perOp = appear(step, 2, progress);
  const resOp = appear(step, 3, progress);

  return (
    <g>
      {/* 第一行：大数 k 份 */}
      <g opacity={blocksOp} visibility={blocksOp > 0 ? 'visible' : 'hidden'}>
        {Array.from({ length: k }).map((_, i) => {
          const overhang = i >= 1;
          const fill = overhang && overOp > 0 ? P.redSoft : resOp > 0 ? P.green : P.primary;
          return (
            <Bar
              key={`big-${i}`}
              x={x0 + i * bw}
              y={y1}
              w={bw - gap}
              h={h}
              fill={fill}
              stroke={overhang && overOp > 0 ? P.red : undefined}
              rx={7}
            />
          );
        })}
        {/* 第二行：小数 1 份 */}
        <Bar
          x={x0}
          y={y2}
          w={bw - gap}
          h={h}
          fill={perOp > 0 ? P.green : P.amber}
          rx={7}
        />
        <Txt x={x0 + (bw - gap) / 2} y={y2 + h / 2 + 6} size={bw > 60 ? 17 : 13} fill={perOp > 0 ? P.white : '#78350f'}>
          1份
        </Txt>
      </g>

      {/* 大数括号 */}
      {step < 1 ? (
        <g opacity={blocksOp} visibility={blocksOp > 0 ? 'visible' : 'hidden'}>
          <HBracket x1={x0} x2={x0 + W} y={90} label={`大数（${fmt(k)} 份）`} color={P.primary} size={18} />
        </g>
      ) : null}

      {/* 多出的 (k-1) 份 = 差 */}
      <g opacity={overOp} visibility={overOp > 0 ? 'visible' : 'hidden'}>
        <HBracket
          x1={x0 + bw}
          x2={x0 + W}
          y={90}
          label={`多 ${fmt(k - 1)} 份 = 差 ${fmt(diff)}`}
          color={P.red}
          size={18}
        />
        <HBracket x1={x0} x2={x0 + bw - gap} y={244} label="小数（1 份）" color={P.amber} size={17} above={false} />
      </g>

      {/* 每份的值 */}
      <g opacity={perOp} visibility={perOp > 0 ? 'visible' : 'hidden'}>
        <Txt x={x0} y={286} size={19} fill={P.green} anchor="start">
          每份 = {fmt(diff)} ÷ {fmt(k - 1)} = {fmt(small)}
        </Txt>
      </g>

      {/* 大数结果 */}
      <g opacity={resOp} visibility={resOp > 0 ? 'visible' : 'hidden'}>
        <Txt x={x0 + W} y={318} size={19} fill={P.green} anchor="end">
          大数 = {fmt(small)} × {fmt(k)} = {fmt(large)}
        </Txt>
        <Txt x={x0 + W + 12} y={y1 + h / 2 + 8} size={22} fill={P.green}>
          ✓
        </Txt>
      </g>
    </g>
  );
}

export const differenceMultiple: StoryboardSpec = {
  title: '差倍问题',
  icon: '⚖️',
  subtitle: '大数比小数多（倍数 − 1）份，正好是「差」',
  buildScenes,
  Component: DifferenceMultipleScene,
  getIssue,
};

export default differenceMultiple;
