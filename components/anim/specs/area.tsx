'use client';

import React from 'react';
import type { MathState } from '@/core/mathEngine';
import { HBracket, P, Txt, VBracket, appear, fmt } from '../primitives';
import type { Scene, StoryboardProps, StoryboardSpec } from '../types';

const num = (v: number | undefined, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);

function derive(state: MathState) {
  const length = Math.max(1, num(state.length, 10));
  const width = Math.max(1, num(state.width, 5));
  const area = length * width;
  const perimeter = 2 * (length + width);
  return { length, width, area, perimeter };
}

function pointOnRect(t: number, x0: number, y0: number, rw: number, rh: number): [number, number] {
  const per = 2 * (rw + rh);
  let d = (((t % 1) + 1) % 1) * per;
  if (d <= rw) return [x0 + d, y0];
  d -= rw;
  if (d <= rh) return [x0 + rw, y0 + d];
  d -= rh;
  if (d <= rw) return [x0 + rw - d, y0 + rh];
  d -= rw;
  return [x0, y0 + rh - d];
}

function buildScenes(state: MathState): Scene[] {
  const { length, width, area, perimeter } = derive(state);
  return [
    {
      id: 'ar-1',
      caption: `长 ${fmt(length)} 米、宽 ${fmt(width)} 米的长方形，用 1 米 × 1 米的小方格去铺满。`,
      formula: `长 ${fmt(length)} 米 · 宽 ${fmt(width)} 米`,
      durationMs: 2200,
    },
    {
      id: 'ar-2',
      caption: `每行能铺 ${fmt(length)} 个 1 平方米的小方格，一共要铺 ${fmt(width)} 行。`,
      formula: `每行 ${fmt(length)} 个 × ${fmt(width)} 行`,
      durationMs: 2400,
    },
    {
      id: 'ar-3',
      caption: `小方格的总数就是面积：${fmt(length)} × ${fmt(width)} = ${fmt(area)}，所以面积是 ${fmt(area)} 平方米。`,
      formula: `面积 = ${fmt(length)} × ${fmt(width)} = ${fmt(area)} 平方米`,
      durationMs: 2600,
    },
    {
      id: 'ar-4',
      caption: `周长是四条边相加：（长 + 宽）× 2 =（${fmt(length)} + ${fmt(width)}）× 2 = ${fmt(perimeter)} 米。`,
      formula: `周长 = (${fmt(length)} + ${fmt(width)}) × 2 = ${fmt(perimeter)} 米`,
      durationMs: 2800,
    },
  ];
}

function AreaScene({ state, step, progress }: StoryboardProps) {
  const { length, width, area, perimeter } = derive(state);
  const cell = Math.min(330 / length, 178 / width);
  const rw = length * cell;
  const rh = width * cell;
  const x0 = 260 - rw / 2;
  const y0 = 78 + (178 - rh) / 2;

  const gridOp = appear(step, 0, progress);
  const rowOp = appear(step, 1, progress);
  const areaOp = appear(step, 2, progress);
  const periOp = appear(step, 3, progress);
  const [dotX, dotY] = pointOnRect(step === 3 ? progress : 0, x0, y0, rw, rh);

  return (
    <g>
      <defs>
        <pattern id="areaGrid" patternUnits="userSpaceOnUse" x={x0} y={y0} width={cell} height={cell}>
          <path d={`M ${cell} 0 L 0 0 L 0 ${cell}`} fill="none" stroke={P.grid} strokeWidth={Math.max(0.6, Math.min(1.5, cell * 0.06))} />
        </pattern>
      </defs>

      {/* 长方形 + 小方格 */}
      <g opacity={gridOp} visibility={gridOp > 0 ? 'visible' : 'hidden'}>
        <rect x={x0} y={y0} width={rw} height={rh} fill={P.primarySoft} />
        <rect x={x0} y={y0} width={rw} height={rh} fill="url(#areaGrid)" />
        <rect x={x0} y={y0} width={rw} height={rh} fill="none" stroke={P.primary} strokeWidth={2.5} rx={0} />
      </g>

      {/* 长 / 宽 标注 */}
      <g opacity={gridOp} visibility={gridOp > 0 ? 'visible' : 'hidden'}>
        <HBracket
          x1={x0}
          x2={x0 + rw}
          y={y0 - 16}
          label={step >= 1 ? `每行 ${fmt(length)} 个` : `长 = ${fmt(length)} 米`}
          color={P.primary}
          size={18}
        />
        <VBracket
          x={x0 - 16}
          y1={y0}
          y2={y0 + rh}
          label={step >= 1 ? `共 ${fmt(width)} 行` : `宽 = ${fmt(width)} 米`}
          color={P.amber}
          size={18}
          side="left"
        />
      </g>

      {/* 第 2 步：高亮第一行 */}
      <g opacity={rowOp} visibility={rowOp > 0 ? 'visible' : 'hidden'}>
        <rect x={x0} y={y0} width={rw} height={Math.max(4, cell)} fill={P.amber} opacity={0.35} rx={2} />
        <rect x={x0} y={y0} width={rw} height={Math.max(4, cell)} fill="none" stroke={P.amber} strokeWidth={2} rx={2} />
      </g>

      {/* 第 3 步：面积结果 */}
      <g opacity={areaOp} visibility={areaOp > 0 ? 'visible' : 'hidden'}>
        <rect x={x0} y={y0} width={rw} height={rh} fill={P.green} opacity={0.14} />
        <rect x={260 - 128} y={y0 + rh / 2 - 24} width={256} height={48} rx={12} fill="#ffffff" opacity={0.94} />
        <text
          x={260}
          y={y0 + rh / 2 + 8}
          fontSize={24}
          fontWeight={700}
          fill="#047857"
          textAnchor="middle"
          style={{ fontVariantNumeric: 'tabular-nums' }}
        >
          面积 = {fmt(area)} 平方米
        </text>
      </g>

      {/* 第 4 步：周长描边走一圈 */}
      <g opacity={periOp} visibility={periOp > 0 ? 'visible' : 'hidden'}>
        <rect x={x0} y={y0} width={rw} height={rh} fill="none" stroke={P.green} strokeWidth={4} rx={0} />
        <circle cx={dotX} cy={dotY} r={7} fill={P.green} stroke="#ffffff" strokeWidth={2.5} />
        <Txt x={260} y={338} size={20} fill="#047857">
          周长 = ({fmt(length)} + {fmt(width)}) × 2 = {fmt(perimeter)} 米
        </Txt>
      </g>
    </g>
  );
}

export const area: StoryboardSpec = {
  title: '长方形面积',
  icon: '▭',
  subtitle: '每行铺「长」个 1 平方米，铺「宽」行：面积 = 长 × 宽',
  buildScenes,
  Component: AreaScene,
};

export default area;
