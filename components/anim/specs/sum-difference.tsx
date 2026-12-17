'use client';

import React from 'react';
import type { MathState } from '@/core/mathEngine';
import { Bar, HBracket, P, Txt, appear, fmt } from '../primitives';
import type { Scene, StoryboardProps, StoryboardSpec } from '../types';

const num = (v: number | undefined, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);

function derive(state: MathState) {
  const S = Math.max(1, num(state.S, 100));
  const D = Math.max(0, num(state.D, 44));
  const A = (S + D) / 2;
  const B = Math.max(0, (S - D) / 2);
  const odd = Math.abs(S - D) % 2 > 1e-9;
  return { S, D, A, B, odd };
}

function getIssue(state: MathState): string | null {
  const { S, D, odd } = derive(state);
  if (D <= 0) return '「差」需要大于 0：请把差调大一点。';
  if (S < D) return '「和」必须大于「差」：请把和调大，或把差调小。';
  if (odd) return '「和」与「差」奇偶不同，除出来会是小数；题目一般要求同奇偶。';
  return null;
}

function buildScenes(state: MathState): Scene[] {
  const { S, D, A, B } = derive(state);
  return [
    {
      id: 'sd-1',
      caption: `两条线段分别表示大数 A 和小数 B，它们合起来是「和」${fmt(S)}。`,
      formula: `A + B = ${fmt(S)}`,
      durationMs: 2000,
    },
    {
      id: 'sd-2',
      caption: `大数 A 比小数 B 多出来的那一段，就是「差」${fmt(D)}。`,
      formula: `A − B = ${fmt(D)}`,
      durationMs: 2000,
    },
    {
      id: 'sd-3',
      caption: `把差 ${fmt(D)} 补到小数上，两段就和 A 一样长了：两个 A 合起来是 和 + 差。`,
      formula: `2 个 A = ${fmt(S)} + ${fmt(D)} = ${fmt(S + D)}`,
      durationMs: 2800,
    },
    {
      id: 'sd-4',
      caption: `所以大数 A =（和 + 差）÷ 2 =（${fmt(S)} + ${fmt(D)}）÷ 2 = ${fmt(A)}。`,
      formula: `A = (${fmt(S)} + ${fmt(D)}) ÷ 2 = ${fmt(A)}`,
      durationMs: 2400,
    },
    {
      id: 'sd-5',
      caption: `小数 B =（和 − 差）÷ 2 =（${fmt(S)} − ${fmt(D)}）÷ 2 = ${fmt(B)}，验算 A + B = ${fmt(A + B)}。`,
      formula: `B = (${fmt(S)} − ${fmt(D)}) ÷ 2 = ${fmt(B)}`,
      durationMs: 2800,
    },
  ];
}

function SumDifferenceScene({ state, step, progress }: StoryboardProps) {
  const { S, D, A, B } = derive(state);
  // 统一比例：A 恒占 210，B 按比例更短；S 轨总长 ≤ 420
  const x0 = 55;
  const W = 420;
  const unit = W / (S + D);
  const aPx = W * (A / (S + D));
  const bPx = W * (B / (S + D));
  const sPx = aPx + bPx;

  const showRows = step >= 1;
  const rowsOp = appear(step, 1, progress);
  const diffOp = appear(step, 1, progress);
  const patchOp = appear(step, 2, progress);
  const aResult = step >= 3;
  const bResult = step >= 4;

  const aColor = aResult ? P.green : P.primary;
  const bColor = bResult ? P.green : P.amber;

  return (
    <g>
      {/* 第一行：和 = A + B */}
      <Bar x={x0} y={62} w={aPx} h={44} fill={aColor} label="A" labelColor={P.white} labelSize={20} />
      <Bar x={x0 + aPx} y={62} w={bPx} h={44} fill={bColor} label="B" labelColor={bResult ? P.white : '#78350f'} labelSize={20} />
      <HBracket x1={x0} x2={x0 + sPx} y={48} label={`和 = ${fmt(S)}`} color={P.ink} size={19} />
      {step >= 4 ? (
        <Txt x={x0 + sPx + 22} y={84} size={24} fill={P.green}>
          ✓
        </Txt>
      ) : null}

      {/* 第二、三行：A 与 B 上下对齐比较 */}
      <g opacity={rowsOp} visibility={rowsOp > 0 ? 'visible' : 'hidden'}>
        <Bar
          x={x0}
          y={150}
          w={aPx}
          h={44}
          fill={aColor}
          label={aResult ? `A = ${fmt(A)}` : 'A'}
          labelColor={P.white}
          labelSize={20}
        />
        <Bar
          x={x0}
          y={216}
          w={bPx}
          h={44}
          fill={bColor}
          label={bResult ? `B = ${fmt(B)}` : 'B'}
          labelColor={bResult ? P.white : '#78350f'}
          labelSize={20}
        />
        {/* 小数被“补上差”后的虚影 */}
        <g opacity={patchOp} visibility={patchOp > 0 ? 'visible' : 'hidden'}>
          <Bar x={x0 + bPx} y={216} w={Math.max(0, aPx - bPx)} h={44} fill={P.amberSoft} stroke={P.amber} dash="6 5" rx={8} />
          <Txt x={x0 + aPx + 10} y={244} size={18} fill={P.amber} anchor="start">
            +{fmt(D)}
          </Txt>
        </g>
        {/* 差 D 的括号 */}
        <g opacity={diffOp} visibility={diffOp > 0 ? 'visible' : 'hidden'}>
          <HBracket x1={x0 + bPx} x2={x0 + aPx} y={284} label={`差 = ${fmt(D)}`} color={P.red} size={19} above={false} />
        </g>
      </g>

      {/* 右侧提示：两份一样长 */}
      <g opacity={patchOp} visibility={patchOp > 0 ? 'visible' : 'hidden'}>
        <Txt x={x0 + aPx + 14} y={178} size={17} fill={P.green} anchor="start">
          两个 A
        </Txt>
        <Txt x={x0 + aPx + 14} y={198} size={17} fill={P.green} anchor="start">
          = S + D
        </Txt>
      </g>
    </g>
  );
}

export const sumDifference: StoryboardSpec = {
  title: '和差问题',
  icon: '📊',
  subtitle: '把差补给小数，两段就一样长：两个大数 = 和 + 差',
  buildScenes,
  Component: SumDifferenceScene,
  getIssue,
};

export default sumDifference;
