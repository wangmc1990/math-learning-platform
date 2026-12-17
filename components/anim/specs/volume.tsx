'use client';

import React from 'react';
import type { MathState } from '@/core/mathEngine';
import { P, Txt, appear, fmt } from '../primitives';
import type { Scene, StoryboardProps, StoryboardSpec } from '../types';

const num = (v: number | undefined, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);

function derive(state: MathState) {
  const length = Math.max(1, num(state.length, 10));
  const width = Math.max(1, num(state.width, 6));
  const height = Math.max(1, num(state.height, 4));
  const layer = length * width;
  const volume = layer * height;
  const surface = 2 * (length * width + length * height + width * height);
  return { length, width, height, layer, volume, surface };
}

function buildScenes(state: MathState): Scene[] {
  const { length, width, height, layer, volume, surface } = derive(state);
  return [
    {
      id: 'vo-1',
      caption: `一个长方体：长 ${fmt(length)}、宽 ${fmt(width)}、高 ${fmt(height)}。把它看成一个个棱长 1 的小正方体堆成的。`,
      formula: `长 ${fmt(length)} · 宽 ${fmt(width)} · 高 ${fmt(height)}`,
      durationMs: 2600,
    },
    {
      id: 'vo-2',
      caption: `先铺最下面一层：长摆 ${fmt(length)} 个、宽摆 ${fmt(width)} 排，一层有 ${fmt(length)} × ${fmt(width)} = ${fmt(layer)} 个。`,
      formula: `一层 = ${fmt(length)} × ${fmt(width)} = ${fmt(layer)} 个`,
      durationMs: 3000,
    },
    {
      id: 'vo-3',
      caption: `一共要叠这样 ${fmt(height)} 层：${fmt(layer)} × ${fmt(height)} = ${fmt(volume)} 个小正方体，所以体积 = 长 × 宽 × 高 = ${fmt(volume)}。`,
      formula: `体积 = ${fmt(length)} × ${fmt(width)} × ${fmt(height)} = ${fmt(volume)}`,
      durationMs: 3200,
    },
    {
      id: 'vo-4',
      caption: `表面积是 6 个面的面积和：上下 2 个 ${fmt(length)}×${fmt(width)} + 前后 2 个 ${fmt(length)}×${fmt(height)} + 左右 2 个 ${fmt(width)}×${fmt(height)} = ${fmt(surface)}。`,
      formula: `表面积 = 2×(${fmt(length)}×${fmt(width)} + ${fmt(length)}×${fmt(height)} + ${fmt(width)}×${fmt(height)}) = ${fmt(surface)}`,
      durationMs: 3600,
    },
  ];
}

function Cuboid({ state, step, progress }: StoryboardProps) {
  const { length, width, height, layer, volume, surface } = derive(state);
  // 斜二测：正面 长×高，向右上方退 宽 格
  const cell = Math.min(250 / (length + width * 0.6), 150 / (height + width * 0.45), 16);
  const fw = length * cell;
  const fh = height * cell;
  const dx = width * cell * 0.6;
  const dy = width * cell * 0.45;
  const x0 = 70;
  const y0 = 292 - fh; // 正面左上角

  const topFace = `${x0},${y0} ${x0 + dx},${y0 - dy} ${x0 + fw + dx},${y0 - dy} ${x0 + fw},${y0}`;
  const sideFace = `${x0 + fw},${y0} ${x0 + fw + dx},${y0 - dy} ${x0 + fw + dx},${y0 + fh - dy} ${x0 + fw},${y0 + fh}`;

  const layerOp = appear(step, 1, progress);
  const stackOp = appear(step, 2, progress);
  const surfOp = appear(step, 3, progress);

  // 正面每层（高）分隔线
  const layerLines = Array.from({ length: Math.max(0, Math.floor(height) - 1) }, (_, i) => {
    const y = y0 + ((i + 1) * fh) / height;
    return <line key={i} x1={x0} y1={y} x2={x0 + fw} y2={y} stroke={P.white} strokeWidth={1.2} opacity={0.7} />;
  });
  // 顶面：每行/列格线
  const topLines: React.ReactNode[] = [];
  for (let i = 1; i < Math.min(length, 60); i += 1) {
    const t = i / length;
    topLines.push(
      <line
        key={`c${i}`}
        x1={x0 + t * fw}
        y1={y0}
        x2={x0 + t * fw + dx}
        y2={y0 - dy}
        stroke={P.primary}
        strokeWidth={0.9}
        opacity={0.5}
      />,
    );
  }
  for (let j = 1; j < Math.min(width, 60); j += 1) {
    const t = j / width;
    topLines.push(
      <line
        key={`r${j}`}
        x1={x0 + t * dx}
        y1={y0 - t * dy}
        x2={x0 + fw + t * dx}
        y2={y0 - t * dy}
        stroke={P.primary}
        strokeWidth={0.9}
        opacity={0.5}
      />,
    );
  }

  return (
    <g>
      {/* 正面 */}
      <rect x={x0} y={y0} width={fw} height={fh} fill={P.primarySoft} stroke={P.primary} strokeWidth={2.2} />
      {/* 上面 */}
      <polygon
        points={topFace}
        fill={layerOp > 0.5 ? P.amber : P.primarySoft}
        fillOpacity={layerOp > 0.5 ? 0.35 : 1}
        stroke={P.primary}
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
      {/* 右面 */}
      <polygon points={sideFace} fill={P.greenSoft} stroke={P.primary} strokeWidth={2.2} strokeLinejoin="round" />

      {/* 第 2 步：底面一层的格子（画在顶面） */}
      <g opacity={layerOp} visibility={layerOp > 0 ? 'visible' : 'hidden'}>
        {topLines}
      </g>

      {/* 第 3 步：正面的高度分层 */}
      <g opacity={stackOp} visibility={stackOp > 0 ? 'visible' : 'hidden'}>
        {layerLines}
      </g>

      {/* 尺寸标注 */}
      <Txt x={x0 + fw / 2} y={y0 + fh + 22} size={17} fill={P.primary}>
        {`长 ${fmt(length)}`}
      </Txt>
      <Txt x={x0 + fw + dx / 2 + 30} y={y0 - dy / 2 + fh / 2 + 26} size={17} fill={P.green}>
        {`宽 ${fmt(width)}`}
      </Txt>
      <Txt x={x0 - 12} y={y0 + fh / 2 + 6} size={17} fill={P.primary} anchor="end">
        {`高 ${fmt(height)}`}
      </Txt>

      {/* 第 2 步：一层多少个 */}
      <g opacity={layerOp} visibility={layerOp > 0 ? 'visible' : 'hidden'}>
        <Txt x={400} y={56} size={17} fill={P.amber}>
          {`一层 ${fmt(length)} × ${fmt(width)} = ${fmt(layer)} 个`}
        </Txt>
      </g>

      {/* 第 3 步：共几层 */}
      <g opacity={stackOp} visibility={stackOp > 0 ? 'visible' : 'hidden'}>
        <Txt x={400} y={86} size={17} fill={P.primary}>
          {`${fmt(height)} 层：${fmt(layer)} × ${fmt(height)} = ${fmt(volume)}`}
        </Txt>
      </g>

      {/* 第 4 步：表面积 */}
      <g opacity={surfOp} visibility={surfOp > 0 ? 'visible' : 'hidden'}>
        <rect x={x0} y={y0} width={fw} height={fh} fill="none" stroke={P.red} strokeWidth={3} strokeDasharray="6 4" />
        <polygon points={topFace} fill="none" stroke={P.red} strokeWidth={3} strokeDasharray="6 4" />
        <polygon points={sideFace} fill="none" stroke={P.red} strokeWidth={3} strokeDasharray="6 4" />
        <Txt x={400} y={116} size={17} fill={P.red}>
          {`表面积 = ${fmt(surface)}`}
        </Txt>
      </g>
    </g>
  );
}

export const volume: StoryboardSpec = {
  title: '长方体体积',
  icon: '📦',
  subtitle: '一层有多少个小正方体，再乘层数：体积 = 长 × 宽 × 高',
  buildScenes,
  Component: Cuboid,
};

export default volume;
