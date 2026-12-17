'use client';

import React from 'react';
import type { MathState } from '@/core/mathEngine';
import { P, Txt, appear, fmt } from '../primitives';
import type { Scene, StoryboardProps, StoryboardSpec } from '../types';

const num = (v: number | undefined, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const PI = Math.PI;

function derive(state: MathState) {
  const r = Math.max(1, num(state.radius, 4));
  const height = Math.max(1, num(state.height, 8));
  // 与 mathEngine 的 calculateCylinder 同口径（面积/体积取整），保证题干答案与模型一致
  const baseArea = Math.floor(PI * r * r);
  const volume = baseArea * height;
  const side = 2 * PI * r * height;
  const surface = Math.floor(2 * PI * r * r + 2 * PI * r * height);
  return { r, height, baseArea, volume, side, surface };
}

function buildScenes(state: MathState): Scene[] {
  const { r, height, baseArea, volume, side, surface } = derive(state);
  return [
    {
      id: 'cy-1',
      caption: `一个圆柱：底面半径 ${fmt(r)}，高 ${fmt(height)}。底面是个圆，面积 = πr² ≈ ${fmt(baseArea)}。`,
      formula: `底面积 = π × ${fmt(r)}² ≈ ${fmt(baseArea)}`,
      durationMs: 2800,
    },
    {
      id: 'cy-2',
      caption: `把圆柱看成 ${fmt(height)} 片一样的圆片叠起来，每片高 1，每片体积都是底面积。`,
      formula: `${fmt(height)} 片圆片叠起来`,
      durationMs: 2600,
    },
    {
      id: 'cy-3',
      caption: `所以体积 = 底面积 × 高 = ${fmt(baseArea)} × ${fmt(height)} ≈ ${fmt(volume)}。`,
      formula: `体积 = πr² × h = ${fmt(baseArea)} × ${fmt(height)} ≈ ${fmt(volume)}`,
      durationMs: 3000,
    },
    {
      id: 'cy-4',
      caption: `表面积 = 两个底面 + 侧面展开的长方形：2πr² + 2πr × h = 2π × ${fmt(r)}² + 2π × ${fmt(r)} × ${fmt(height)} ≈ ${fmt(surface)}。`,
      formula: `表面积 = 2πr² + 2πrh ≈ ${fmt(surface)}`,
      durationMs: 3400,
    },
  ];
}

function CylinderScene({ state, step, progress }: StoryboardProps) {
  const { r, height, baseArea, volume, surface } = derive(state);
  const rx = Math.min(96, 40 + r * 4);
  const ry = rx * 0.32;
  const hpx = Math.min(170, 60 + height * 5);
  const cx = 140;
  const baseY = 292;
  const topY = baseY - hpx;

  const layerOp = appear(step, 1, progress);
  const volOp = appear(step, 2, progress);
  const surfOp = appear(step, 3, progress);

  const slices = Math.min(Math.round(height), 24);
  const sliceLines = Array.from({ length: Math.max(0, slices - 1) }, (_, i) => {
    const y = topY + ((i + 1) * hpx) / slices;
    return (
      <line key={i} x1={cx - rx} y1={y} x2={cx + rx} y2={y} stroke={P.white} strokeWidth={1.4} opacity={0.8} />
    );
  });

  // 侧面展开：长方形 宽 2πr，高 h
  const uw = Math.min(260, 2 * PI * r * (rx / r) * 0.5 + 120);
  const uh = hpx * 0.8;
  const ux = 420 - uw;
  const uy = 120;

  return (
    <g>
      {/* 圆柱体 */}
      <path
        d={`M${cx - rx} ${topY} L${cx - rx} ${baseY} A${rx} ${ry} 0 0 0 ${cx + rx} ${baseY} L${cx + rx} ${topY} Z`}
        fill={P.primarySoft}
        stroke={P.primary}
        strokeWidth={2.5}
      />
      <ellipse cx={cx} cy={topY} rx={rx} ry={ry} fill={P.primarySoft} stroke={P.primary} strokeWidth={2.5} />
      <ellipse cx={cx} cy={baseY} rx={rx} ry={ry} fill="none" stroke={P.primary} strokeWidth={2} strokeDasharray="6 4" opacity={0.6} />

      {/* 底面半径 */}
      <line x1={cx} y1={topY} x2={cx + rx} y2={topY} stroke={P.amber} strokeWidth={2.5} />
      <Txt x={cx + rx / 2} y={topY + 20} size={17} fill={P.amber}>
        {`r = ${fmt(r)}`}
      </Txt>

      {/* 高 */}
      <line x1={cx + rx + 16} y1={topY} x2={cx + rx + 16} y2={baseY} stroke={P.primary} strokeWidth={2} />
      <line x1={cx + rx + 10} y1={topY} x2={cx + rx + 22} y2={topY} stroke={P.primary} strokeWidth={2} />
      <line x1={cx + rx + 10} y1={baseY} x2={cx + rx + 22} y2={baseY} stroke={P.primary} strokeWidth={2} />
      <Txt x={cx + rx + 26} y={(topY + baseY) / 2 + 6} size={17} fill={P.primary} anchor="start">
        {`高 ${fmt(height)}`}
      </Txt>

      {/* 第 2 步：每片圆片 */}
      <g opacity={layerOp} visibility={layerOp > 0 ? 'visible' : 'hidden'}>
        {sliceLines}
        <Txt x={140} y={44} size={17} fill={P.amber}>
          {`${fmt(height)} 片，每片厚 1`}
        </Txt>
      </g>

      {/* 第 3 步：底面积 × 高 */}
      <g opacity={volOp} visibility={volOp > 0 ? 'visible' : 'hidden'}>
        <Txt x={140} y={70} size={17} fill={P.primary}>
          {`底面积 ${fmt(baseArea)} × 高 ${fmt(height)} ≈ ${fmt(volume)}`}
        </Txt>
      </g>

      {/* 第 4 步：侧面展开成长方形 */}
      <g opacity={surfOp} visibility={surfOp > 0 ? 'visible' : 'hidden'}>
        <rect x={ux} y={uy} width={uw} height={uh} fill={P.greenSoft} stroke={P.green} strokeWidth={2.5} />
        <Txt x={ux + uw / 2} y={uy - 12} size={16} fill={P.green}>
          {`侧面展开：2πr × h = ${fmt(2 * PI * r)} × ${fmt(height)}`}
        </Txt>
        <Txt x={ux + uw / 2} y={uy + uh + 24} size={16} fill={P.red}>
          {`+ 上下 2 个圆 ≈ ${fmt(surface)}`}
        </Txt>
      </g>
    </g>
  );
}

export const cylinder: StoryboardSpec = {
  title: '圆柱体体积',
  icon: '🥫',
  subtitle: '圆柱是许多圆片叠起来的：体积 = 底面积 × 高 = πr²h',
  buildScenes,
  Component: CylinderScene,
};

export default cylinder;
