'use client';

import React from 'react';
import type { MathState } from '@/core/mathEngine';
import { P, Txt, appear, fmt } from '../primitives';
import type { Scene, StoryboardProps, StoryboardSpec } from '../types';

const num = (v: number | undefined, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);

function derive(state: MathState) {
  const A = Math.max(1, Math.round(num(state.A, 6)));
  const B = Math.max(1, Math.round(num(state.B, 4)));
  const product = A * B;
  const quotient = Math.floor(A / B);
  return { A, B, product, quotient };
}

function buildScenes(state: MathState): Scene[] {
  const { A, B, product, quotient } = derive(state);
  return [
    {
      id: 'mu-1',
      caption: `${fmt(A)} × ${fmt(B)} 表示「${fmt(B)} 个 ${fmt(A)} 相加」。把 ${fmt(A)} 个点排成一行，摆 ${fmt(B)} 行。`,
      formula: `${fmt(A)} × ${fmt(B)}：每行 ${fmt(A)} 个，共 ${fmt(B)} 行`,
      durationMs: 2600,
    },
    {
      id: 'mu-2',
      caption: `每行 ${fmt(A)} 个，${fmt(B)} 行一共有 ${fmt(A)} × ${fmt(B)} = ${fmt(product)} 个。`,
      formula: `${fmt(A)} × ${fmt(B)} = ${fmt(product)}`,
      durationMs: 2800,
    },
    {
      id: 'mu-3',
      caption: `竖着看：每列 ${fmt(B)} 个、共 ${fmt(A)} 列，结果一样 —— 这就是乘法交换律。`,
      formula: `${fmt(A)} × ${fmt(B)} = ${fmt(B)} × ${fmt(A)} = ${fmt(product)}`,
      durationMs: 2800,
    },
    {
      id: 'mu-4',
      caption: `反过来除：把 ${fmt(product)} 个平均分成 ${fmt(B)} 行，每行 ${fmt(quotient)} 个（${fmt(A)} ÷ ${fmt(B)} = ${fmt(quotient)}）。`,
      formula: `${fmt(A)} ÷ ${fmt(B)} = ${fmt(quotient)}`,
      durationMs: 2800,
    },
  ];
}

function MultiplicationScene({ state, step, progress }: StoryboardProps) {
  const { A, B, product, quotient } = derive(state);
  const cols = Math.min(A, 60);
  const rows = Math.min(B, 60);
  const cell = Math.min(400 / A, 200 / B, 20);
  const gw = A * cell;
  const gh = B * cell;
  const x0 = 60 + (400 - gw) / 2;
  const y0 = 76 + (200 - gh) / 2;

  const rowOp = appear(step, 1, progress);
  const colOp = appear(step, 2, progress);
  const divOp = appear(step, 3, progress);
  const many = A * B > 1200;

  return (
    <g>
      {/* 第 3 步：逐列高亮（交换律） */}
      <g opacity={colOp} visibility={colOp > 0 ? 'visible' : 'hidden'}>
        <rect x={x0} y={y0 - 14} width={Math.max(cell, gw * Math.min(1, progress + 0.3))} height={gh + 14} fill={P.green} opacity={0.16} />
      </g>

      {/* 格子阵 */}
      {many ? (
        <g>
          <rect x={x0} y={y0} width={gw} height={gh} fill={P.primarySoft} stroke={P.primary} strokeWidth={2} />
          {Array.from({ length: rows + 1 }, (_, i) => (
            <line key={`h${i}`} x1={x0} y1={y0 + i * cell} x2={x0 + gw} y2={y0 + i * cell} stroke={P.primary} strokeWidth={0.7} opacity={0.5} />
          ))}
          {Array.from({ length: cols + 1 }, (_, i) => (
            <line key={`v${i}`} x1={x0 + i * cell} y1={y0} x2={x0 + i * cell} y2={y0 + gh} stroke={P.primary} strokeWidth={0.7} opacity={0.5} />
          ))}
        </g>
      ) : (
        <g>
          {Array.from({ length: B }, (_, r) =>
            Array.from({ length: A }, (_, c) => {
              const isRow = step >= 1 && r === Math.min(B - 1, Math.floor(rowOp * B));
              const isCol = step >= 2 && c === Math.min(A - 1, Math.floor(colOp * A));
              return (
                <circle
                  key={`${r}-${c}`}
                  cx={x0 + c * cell + cell / 2}
                  cy={y0 + r * cell + cell / 2}
                  r={Math.max(1.5, cell * 0.28)}
                  fill={isCol ? P.green : isRow ? P.amber : P.primary}
                />
              );
            }),
          )}
        </g>
      )}

      {/* 行/列标注 */}
      <Txt x={x0 + gw / 2} y={y0 - 16} size={17} fill={P.primary}>
        {`每行 ${fmt(A)} 个`}
      </Txt>
      <Txt x={x0 - 14} y={y0 + gh / 2 + 6} size={17} fill={P.amber} anchor="end">
        {`${fmt(B)} 行`}
      </Txt>

      {/* 第 2 步：总数 */}
      <g opacity={rowOp} visibility={rowOp > 0 ? 'visible' : 'hidden'}>
        <Txt x={260} y={332} size={19} weight={700} fill={P.ink}>
          {`${fmt(A)} × ${fmt(B)} = ${fmt(product)}`}
        </Txt>
      </g>

      {/* 第 4 步：除法 */}
      <g opacity={divOp} visibility={divOp > 0 ? 'visible' : 'hidden'}>
        <Txt x={260} y={56} size={17} fill={P.green}>
          {`${fmt(product)} ÷ ${fmt(B)} = ${fmt(quotient)}（每行）`}
        </Txt>
        <Txt x={x0 + gw + 14} y={y0 + gh / 2 + 6} size={17} fill={P.green} anchor="start">
          {`每列 ${fmt(B)} 个`}
        </Txt>
      </g>
    </g>
  );
}

export const multiplication: StoryboardSpec = {
  title: '倍数问题（乘法）',
  icon: '✖️',
  subtitle: '乘法就是「几个几」：摆成方格阵，每行 A 个、共 B 行 → A × B',
  buildScenes,
  Component: MultiplicationScene,
};

export default multiplication;
