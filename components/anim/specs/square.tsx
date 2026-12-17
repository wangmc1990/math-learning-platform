'use client';

import React from 'react';
import type { MathState } from '@/core/mathEngine';
import { P, Txt, appear, fmt } from '../primitives';
import type { Scene, StoryboardProps, StoryboardSpec } from '../types';

const num = (v: number | undefined, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);

function derive(state: MathState) {
  const side = Math.max(1, num(state.side, 8));
  const area = side * side;
  const perimeter = 4 * side;
  return { side, area, perimeter };
}

function buildScenes(state: MathState): Scene[] {
  const { side, area, perimeter } = derive(state);
  return [
    {
      id: 'sq-1',
      caption: `这是一个边长 ${fmt(side)} 米的正方形，四条边都一样长。`,
      formula: `边长 = ${fmt(side)} 米`,
      durationMs: 2200,
    },
    {
      id: 'sq-2',
      caption: `用 1 米 × 1 米的小方格去铺：每行能铺 ${fmt(side)} 个，一共铺 ${fmt(side)} 行。`,
      formula: `每行 ${fmt(side)} 个 × ${fmt(side)} 行`,
      durationMs: 2600,
    },
    {
      id: 'sq-3',
      caption: `小方格的总数就是面积：${fmt(side)} × ${fmt(side)} = ${fmt(area)}，所以面积是 ${fmt(area)} 平方米。`,
      formula: `面积 = ${fmt(side)} × ${fmt(side)} = ${fmt(area)} 平方米`,
      durationMs: 2800,
    },
    {
      id: 'sq-4',
      caption: `周长是四条边相加：4 × 边长 = 4 × ${fmt(side)} = ${fmt(perimeter)} 米。`,
      formula: `周长 = 4 × ${fmt(side)} = ${fmt(perimeter)} 米`,
      durationMs: 2600,
    },
  ];
}

function SquareScene({ state, step, progress }: StoryboardProps) {
  const { side, area, perimeter } = derive(state);
  const cell = Math.min(230 / side, 200 / side, 30);
  const w = side * cell;
  const x0 = 260 - w / 2;
  const y0 = 74 + (200 - w) / 2;

  const gridOp = appear(step, 0, progress);
  const rowOp = appear(step, 1, progress);
  const areaOp = appear(step, 2, progress);
  const periOp = appear(step, 3, progress);
  const rowFrac = 0.25 + 0.75 * rowOp;
  const dotX = x0 + ((step === 3 ? progress : 0) * w) % Math.max(1, w);
  const dotY = step === 3 && progress > 0.25 ? y0 + w : y0;

  return (
    <g>
      <defs>
        <pattern id="squareGrid" patternUnits="userSpaceOnUse" x={x0} y={y0} width={cell} height={cell}>
          <path
            d={`M ${cell} 0 L 0 0 L 0 ${cell}`}
            fill="none"
            stroke={P.grid}
            strokeWidth={Math.max(0.6, Math.min(1.4, cell * 0.07))}
          />
        </pattern>
      </defs>

      <g opacity={gridOp} visibility={gridOp > 0 ? 'visible' : 'hidden'}>
        <rect x={x0} y={y0} width={w} height={w} fill={P.primarySoft} />
        <rect x={x0} y={y0} width={w} height={w} fill="url(#squareGrid)" />
        {/* 第 2 步：逐行铺满的高亮 */}
        <g opacity={rowOp} visibility={rowOp > 0 ? 'visible' : 'hidden'}>
          <rect x={x0} y={y0} width={w} height={w * rowFrac} fill={P.primary} opacity={0.16} />
          <Txt x={x0 + w / 2} y={y0 + Math.min(w * rowFrac, w) - 6} size={16} fill={P.primary}>
            {`${fmt(side)} 行`}
          </Txt>
        </g>
        <rect x={x0} y={y0} width={w} height={w} fill="none" stroke={areaOp > 0.5 ? P.green : P.primary} strokeWidth={2.5} />
      </g>

      {/* 边长标注 */}
      <Txt x={x0 + w / 2} y={y0 - 14} size={18} fill={P.primary}>
        {`边长 ${fmt(side)} 米`}
      </Txt>

      {/* 第 3 步：面积 */}
      <g opacity={areaOp} visibility={areaOp > 0 ? 'visible' : 'hidden'}>
        <Txt x={x0 + w / 2} y={y0 + w / 2 + 8} size={24} weight={700} fill={P.green}>
          {`${fmt(side)} × ${fmt(side)} = ${fmt(area)}`}
        </Txt>
        <Txt x={x0 + w / 2} y={y0 + w + 30} size={18} fill={P.green}>
          {`面积 = ${fmt(area)} 平方米`}
        </Txt>
      </g>

      {/* 第 4 步：周长 = 绕一圈 */}
      <g opacity={periOp} visibility={periOp > 0 ? 'visible' : 'hidden'}>
        <rect x={x0 - 6} y={y0 - 6} width={w + 12} height={w + 12} fill="none" stroke={P.amber} strokeWidth={3} strokeDasharray="10 6" />
        <circle cx={dotX} cy={dotY} r={7} fill={P.amber} />
        <Txt x={x0 + w / 2} y={y0 + w + 30} size={18} fill={P.amber}>
          {`周长 = 4 × ${fmt(side)} = ${fmt(perimeter)} 米`}
        </Txt>
      </g>
    </g>
  );
}

export const square: StoryboardSpec = {
  title: '正方形面积',
  icon: '🟦',
  subtitle: '用 1 米小方格铺满：每行边长个、共边长行 → 边长 × 边长',
  buildScenes,
  Component: SquareScene,
};

export default square;
