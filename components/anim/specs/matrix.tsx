'use client';

import React from 'react';
import type { MathState } from '@/core/mathEngine';
import { P, Txt, appear, fmt } from '../primitives';
import type { Scene, StoryboardProps, StoryboardSpec } from '../types';

const num = (v: number | undefined, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);

function derive(state: MathState) {
  const side = Math.max(1, Math.round(num(state.side, 6)));
  const total = side * side;
  const outer = side === 1 ? 1 : (side - 1) * 4;
  const layers = Math.floor((side + 1) / 2);
  return { side, total, outer, layers };
}

function buildScenes(state: MathState): Scene[] {
  const { side, total, outer, layers } = derive(state);
  return [
    {
      id: 'mx-1',
      caption: `一个实心方阵：每边 ${fmt(side)} 人，排成 ${fmt(side)} 行 ${fmt(side)} 列。`,
      formula: `每边 ${fmt(side)} 人 · ${fmt(side)} 行 ${fmt(side)} 列`,
      durationMs: 2400,
    },
    {
      id: 'mx-2',
      caption: `总人数 = 每行 × 行数 = ${fmt(side)} × ${fmt(side)} = ${fmt(total)} 人。`,
      formula: `总人数 = ${fmt(side)}² = ${fmt(total)}`,
      durationMs: 2600,
    },
    {
      id: 'mx-3',
      caption: `外层人数：每边 ${fmt(side)} 人，但四个角两条边共用，每条边只算 ${fmt(side)} − 1 个，( ${fmt(side)} − 1 ) × 4 = ${fmt(outer)} 人。`,
      formula: `外层 = (${fmt(side)} − 1) × 4 = ${fmt(outer)}`,
      durationMs: 3200,
    },
    {
      id: 'mx-4',
      caption: `去掉外层，里面每边少 2 人；相邻两层相差 8 人。这个方阵一共 ${fmt(layers)} 层。`,
      formula: `相邻两层差 8 人 · 共 ${fmt(layers)} 层`,
      durationMs: 3000,
    },
  ];
}

function MatrixScene({ state, step, progress }: StoryboardProps) {
  const { side, total, outer, layers } = derive(state);
  const maxPx = 240;
  const cell = Math.min(maxPx / Math.max(1, side), 22);
  const gw = side * cell;
  const x0 = 260 - gw / 2;
  const y0 = 64 + (maxPx - gw) / 2;

  const totalOp = appear(step, 1, progress);
  const outerOp = appear(step, 2, progress);
  const layerOp = appear(step, 3, progress);

  const drawDots = side <= 24;
  const r = Math.max(1.2, Math.min(6, cell * 0.3));

  return (
    <g>
      {/* 方阵点阵 */}
      {drawDots ? (
        Array.from({ length: side * side }, (_, i) => {
          const rr = Math.floor(i / side);
          const cc = i % side;
          const onOuter = rr === 0 || cc === 0 || rr === side - 1 || cc === side - 1;
          const onSecond = rr === 1 || cc === 1 || rr === side - 2 || cc === side - 2;
          let fill: string = P.primary;
          if (step >= 2 && onOuter) fill = P.red;
          else if (step >= 3 && onSecond) fill = P.amber;
          return <circle key={i} cx={x0 + cc * cell + cell / 2} cy={y0 + rr * cell + cell / 2} r={r} fill={fill} opacity={0.9} />;
        })
      ) : (
        <g>
          <rect x={x0} y={y0} width={gw} height={gw} fill={P.primarySoft} stroke={P.primary} strokeWidth={2} />
          {Array.from({ length: Math.min(layers, 5) }, (_, k) => (
            <rect
              key={k}
              x={x0 + k * cell}
              y={y0 + k * cell}
              width={Math.max(0, gw - 2 * k * cell)}
              height={Math.max(0, gw - 2 * k * cell)}
              fill="none"
              stroke={k === 0 && step >= 2 ? P.red : k === 1 && step >= 3 ? P.amber : P.line}
              strokeWidth={k === 0 && step >= 2 ? 4 : 2}
            />
          ))}
          <Txt x={260} y={y0 + gw / 2} size={17} fill={P.ink}>
            {`每边 ${fmt(side)} 人`}
          </Txt>
        </g>
      )}

      {/* 边长标注 */}
      <Txt x={260} y={y0 + gw + 24} size={17} fill={P.primary}>
        {`每边 ${fmt(side)} 人`}
      </Txt>

      {/* 第 2 步：总人数 */}
      <g opacity={totalOp} visibility={totalOp > 0 ? 'visible' : 'hidden'}>
        <Txt x={260} y={44} size={18} weight={700} fill={P.primary}>
          {`总人数 = ${fmt(side)} × ${fmt(side)} = ${fmt(total)}`}
        </Txt>
      </g>

      {/* 第 3 步：外层 */}
      <g opacity={outerOp} visibility={outerOp > 0 ? 'visible' : 'hidden'}>
        <Txt x={260} y={322} size={17} fill={P.red}>
          {`外层（红）：( ${fmt(side)} − 1 ) × 4 = ${fmt(outer)} 人`}
        </Txt>
      </g>

      {/* 第 4 步：层数 */}
      <g opacity={layerOp} visibility={layerOp > 0 ? 'visible' : 'hidden'}>
        <Txt x={260} y={346} size={16} fill={P.amber}>
          {`往里一层（橙）每边少 2 人，相邻两层相差 8 人 · 共 ${fmt(layers)} 层`}
        </Txt>
      </g>
    </g>
  );
}

export const matrix: StoryboardSpec = {
  title: '方阵问题',
  icon: '🔲',
  subtitle: '实心方阵总人数 = 每边人数²；外层 = (每边 − 1) × 4，相邻两层差 8 人',
  buildScenes,
  Component: MatrixScene,
};

export default matrix;
