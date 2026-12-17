'use client';

import React from 'react';
import type { MathState } from '@/core/mathEngine';
import { P, Txt, appear, fmt } from '../primitives';
import type { Scene, StoryboardProps, StoryboardSpec } from '../types';

const num = (v: number | undefined, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);

function derive(state: MathState) {
  const side = Math.max(1, num(state.side, 6));
  const layer = side * side;
  const volume = side * side * side;
  const surface = 6 * side * side;
  return { side, layer, volume, surface };
}

function buildScenes(state: MathState): Scene[] {
  const { side, layer, volume, surface } = derive(state);
  return [
    {
      id: 'cu-1',
      caption: `一个正方体，棱长 ${fmt(side)}，12 条棱都一样长。`,
      formula: `棱长 = ${fmt(side)}`,
      durationMs: 2200,
    },
    {
      id: 'cu-2',
      caption: `先铺最下面一层：每行 ${fmt(side)} 个、共 ${fmt(side)} 行，一层 = ${fmt(side)} × ${fmt(side)} = ${fmt(layer)} 个。`,
      formula: `一层 = ${fmt(side)} × ${fmt(side)} = ${fmt(layer)} 个`,
      durationMs: 2800,
    },
    {
      id: 'cu-3',
      caption: `一共叠 ${fmt(side)} 层，所以体积 = 棱长 × 棱长 × 棱长 = ${fmt(side)}³ = ${fmt(volume)}。`,
      formula: `体积 = ${fmt(side)} × ${fmt(side)} × ${fmt(side)} = ${fmt(volume)}`,
      durationMs: 3000,
    },
    {
      id: 'cu-4',
      caption: `正方体有 6 个完全相同的正方形面，每个面 ${fmt(side)} × ${fmt(side)} = ${fmt(layer)}，所以表面积 = 6 × ${fmt(layer)} = ${fmt(surface)}。`,
      formula: `表面积 = 6 × ${fmt(side)}² = ${fmt(surface)}`,
      durationMs: 3200,
    },
  ];
}

function CubeScene({ state, step, progress }: StoryboardProps) {
  const { side, layer, volume, surface } = derive(state);
  const cell = Math.min(180 / (side * 1.6), 170 / (side * 1.45), 34);
  const a = side * cell;
  const dx = a * 0.55;
  const dy = a * 0.42;
  const x0 = 96;
  const y0 = 282 - a;

  const topFace = `${x0},${y0} ${x0 + dx},${y0 - dy} ${x0 + a + dx},${y0 - dy} ${x0 + a},${y0}`;
  const sideFace = `${x0 + a},${y0} ${x0 + a + dx},${y0 - dy} ${x0 + a + dx},${y0 + a - dy} ${x0 + a},${y0 + a}`;

  const layerOp = appear(step, 1, progress);
  const stackOp = appear(step, 2, progress);
  const surfOp = appear(step, 3, progress);

  const lines: React.ReactNode[] = [];
  for (let i = 1; i < Math.min(side, 40); i += 1) {
    const t = i / side;
    lines.push(
      <line key={`tc${i}`} x1={x0 + t * a} y1={y0} x2={x0 + t * a + dx} y2={y0 - dy} stroke={P.primary} strokeWidth={0.9} opacity={0.55} />,
      <line key={`tr${i}`} x1={x0 + t * dx} y1={y0 - t * dy} x2={x0 + a + t * dx} y2={y0 - t * dy} stroke={P.primary} strokeWidth={0.9} opacity={0.55} />,
    );
  }
  for (let i = 1; i < Math.min(side, 40); i += 1) {
    const t = i / side;
    lines.push(
      <line key={`fl${i}`} x1={x0} y1={y0 + t * a} x2={x0 + a} y2={y0 + t * a} stroke={P.white} strokeWidth={1.2} opacity={0.75} />,
    );
  }

  return (
    <g>
      <rect x={x0} y={y0} width={a} height={a} fill={P.primarySoft} stroke={P.primary} strokeWidth={2.5} />
      <polygon
        points={topFace}
        fill={layerOp > 0.5 ? P.amber : P.primarySoft}
        fillOpacity={layerOp > 0.5 ? 0.32 : 1}
        stroke={P.primary}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <polygon points={sideFace} fill={P.greenSoft} stroke={P.primary} strokeWidth={2.5} strokeLinejoin="round" />

      <g opacity={layerOp} visibility={layerOp > 0 ? 'visible' : 'hidden'}>
        {lines.filter((_, idx) => idx < 2 * Math.max(0, Math.min(side, 40) - 1))}
      </g>
      <g opacity={stackOp} visibility={stackOp > 0 ? 'visible' : 'hidden'}>
        {lines.filter((_, idx) => idx >= 2 * Math.max(0, Math.min(side, 40) - 1))}
      </g>

      <Txt x={x0 + a / 2} y={y0 + a + 26} size={18} fill={P.primary}>
        {`棱长 ${fmt(side)}`}
      </Txt>

      <g opacity={layerOp} visibility={layerOp > 0 ? 'visible' : 'hidden'}>
        <Txt x={408} y={70} size={17} fill={P.amber}>
          {`一层 ${fmt(side)} × ${fmt(side)} = ${fmt(layer)} 个`}
        </Txt>
      </g>
      <g opacity={stackOp} visibility={stackOp > 0 ? 'visible' : 'hidden'}>
        <Txt x={408} y={100} size={17} fill={P.primary}>
          {`${fmt(side)} 层：${fmt(layer)} × ${fmt(side)} = ${fmt(volume)}`}
        </Txt>
      </g>
      <g opacity={surfOp} visibility={surfOp > 0 ? 'visible' : 'hidden'}>
        <rect x={x0} y={y0} width={a} height={a} fill="none" stroke={P.red} strokeWidth={3} strokeDasharray="6 4" />
        <polygon points={topFace} fill="none" stroke={P.red} strokeWidth={3} strokeDasharray="6 4" />
        <polygon points={sideFace} fill="none" stroke={P.red} strokeWidth={3} strokeDasharray="6 4" />
        <Txt x={408} y={130} size={17} fill={P.red}>
          {`6 个面：6 × ${fmt(layer)} = ${fmt(surface)}`}
        </Txt>
      </g>
    </g>
  );
}

export const cube: StoryboardSpec = {
  title: '正方体体积',
  icon: '🧊',
  subtitle: '一层 棱长×棱长 个小正方体，再叠 棱长 层 → 棱长³；6 个面都一样',
  buildScenes,
  Component: CubeScene,
};

export default cube;
