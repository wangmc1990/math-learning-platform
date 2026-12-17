'use client';

import React from 'react';
import type { MathState } from '@/core/mathEngine';
import { P, Txt, appear, fmt } from '../primitives';
import type { Scene, StoryboardProps, StoryboardSpec } from '../types';

const num = (v: number | undefined, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);

function derive(state: MathState) {
  const length = Math.max(1, num(state.length, 12));
  const width = Math.max(1, num(state.width, 6));
  const side = Math.max(1, num(state.squareSide, 8));
  const rectArea = length * width;
  const squareArea = side * side;
  const area = rectArea + squareArea;
  return { length, width, side, rectArea, squareArea, area };
}

function buildScenes(state: MathState): Scene[] {
  const { length, width, side, rectArea, squareArea, area } = derive(state);
  return [
    {
      id: 'cs-1',
      caption: `这个组合图形由一个长方形和一个正方形拼成：长方形长 ${fmt(length)}、宽 ${fmt(width)}，正方形边长 ${fmt(side)}。`,
      formula: `长方形 ${fmt(length)}×${fmt(width)} + 正方形 ${fmt(side)}×${fmt(side)}`,
      durationMs: 2600,
    },
    {
      id: 'cs-2',
      caption: `沿中间的虚线把它分成两部分：左边是长方形，右边是正方形。`,
      formula: `分割 → 长方形 + 正方形`,
      durationMs: 2400,
    },
    {
      id: 'cs-3',
      caption: `长方形面积 = ${fmt(length)} × ${fmt(width)} = ${fmt(rectArea)}；正方形面积 = ${fmt(side)} × ${fmt(side)} = ${fmt(squareArea)}。`,
      formula: `长方形 ${fmt(rectArea)} · 正方形 ${fmt(squareArea)}`,
      durationMs: 3000,
    },
    {
      id: 'cs-4',
      caption: `把两部分加起来就是组合图形的面积：${fmt(rectArea)} + ${fmt(squareArea)} = ${fmt(area)}。`,
      formula: `组合图形面积 = ${fmt(rectArea)} + ${fmt(squareArea)} = ${fmt(area)}`,
      durationMs: 2800,
    },
  ];
}

function CombinedShapeScene({ state, step, progress }: StoryboardProps) {
  const { length, width, side, rectArea, squareArea, area } = derive(state);
  const cell = Math.min(280 / (length + side), 150 / Math.max(width, side), 28);
  const bw = length * cell;
  const bh = width * cell;
  const sw = side * cell;
  const x0 = 52;
  const yb = 306;

  const cutOp = appear(step, 1, progress);
  const partOp = appear(step, 2, progress);
  const sumOp = appear(step, 3, progress);

  return (
    <g>
      {/* 长方形部分 */}
      <rect
        x={x0}
        y={yb - bh}
        width={bw}
        height={bh}
        fill={partOp > 0.5 ? P.primary : P.primarySoft}
        fillOpacity={partOp > 0.5 ? 0.85 : 1}
        stroke={P.primary}
        strokeWidth={2.5}
      />
      {/* 正方形部分 */}
      <rect
        x={x0 + bw}
        y={yb - sw}
        width={sw}
        height={sw}
        fill={partOp > 0.5 ? P.green : P.amberSoft}
        fillOpacity={partOp > 0.5 ? 0.85 : 1}
        stroke={partOp > 0.5 ? P.green : P.amber}
        strokeWidth={2.5}
      />

      {/* 分割虚线 */}
      <line
        x1={x0 + bw}
        y1={Math.min(yb - bh, yb - sw) - 8}
        x2={x0 + bw}
        y2={yb + 8}
        stroke={P.red}
        strokeWidth={2}
        strokeDasharray="6 5"
        opacity={cutOp}
      />

      {/* 尺寸标注 */}
      <Txt x={x0 + bw / 2} y={yb - bh - 12} size={17} fill={P.primary}>
        {`长 ${fmt(length)}`}
      </Txt>
      <Txt x={x0 + bw / 2} y={yb + 24} size={17} fill={P.primary}>
        {`宽 ${fmt(width)}`}
      </Txt>
      <Txt x={x0 + bw + sw / 2} y={yb - sw - 12} size={17} fill={P.green}>
        {`边长 ${fmt(side)}`}
      </Txt>

      {/* 第 3 步：两部分面积 */}
      <g opacity={partOp} visibility={partOp > 0 ? 'visible' : 'hidden'}>
        <Txt x={x0 + bw / 2} y={yb - bh / 2 + 7} size={19} weight={700} fill={P.white}>
          {`${fmt(length)} × ${fmt(width)} = ${fmt(rectArea)}`}
        </Txt>
        <Txt x={x0 + bw + sw / 2} y={yb - sw / 2 + 7} size={19} weight={700} fill={P.white}>
          {`${fmt(side)} × ${fmt(side)} = ${fmt(squareArea)}`}
        </Txt>
      </g>

      {/* 第 4 步：加起来 */}
      <g opacity={sumOp} visibility={sumOp > 0 ? 'visible' : 'hidden'}>
        <Txt x={260} y={338} size={19} weight={700} fill={P.ink}>
          {`${fmt(rectArea)} + ${fmt(squareArea)} = ${fmt(area)}`}
        </Txt>
      </g>
    </g>
  );
}

export const combinedShape: StoryboardSpec = {
  title: '组合图形面积',
  icon: '🧩',
  subtitle: '把组合图形分割成长方形和正方形，分别算面积再相加',
  buildScenes,
  Component: CombinedShapeScene,
};

export default combinedShape;
