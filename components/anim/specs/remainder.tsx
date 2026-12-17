'use client';

import React from 'react';
import type { MathState } from '@/core/mathEngine';
import { P, Txt, appear, fmt } from '../primitives';
import type { Scene, StoryboardProps, StoryboardSpec } from '../types';

const num = (v: number | undefined, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);

function derive(state: MathState) {
  const dividend = Math.max(1, Math.round(num(state.dividend, 23)));
  const divisor = Math.max(1, Math.round(num(state.divisor, 5)));
  const quotient = Math.floor(dividend / divisor);
  const remainder = dividend - quotient * divisor;
  return { dividend, divisor, quotient, remainder };
}

function buildScenes(state: MathState): Scene[] {
  const { dividend, divisor, quotient, remainder } = derive(state);
  return [
    {
      id: 're-1',
      caption: `把 ${fmt(dividend)} 个东西，每 ${fmt(divisor)} 个分成一组。`,
      formula: `${fmt(dividend)} 个，每 ${fmt(divisor)} 个一组`,
      durationMs: 2400,
    },
    {
      id: 're-2',
      caption: `最多能分成 ${fmt(quotient)} 组，还剩下 ${fmt(remainder)} 个（不够再分 1 组）—— 剩下的就是余数。`,
      formula: `${fmt(quotient)} 组，还剩 ${fmt(remainder)} 个`,
      durationMs: 2800,
    },
    {
      id: 're-3',
      caption: `每组 ${fmt(divisor)} 个 × ${fmt(quotient)} 组，再加上余数 ${fmt(remainder)} 个，正好是 ${fmt(dividend)}：被除数 = 除数 × 商 + 余数。`,
      formula: `${fmt(dividend)} = ${fmt(divisor)} × ${fmt(quotient)} + ${fmt(remainder)}`,
      durationMs: 3200,
    },
    {
      id: 're-4',
      caption: `余数一定要比除数小：${fmt(remainder)} < ${fmt(divisor)}。如果余数 ≥ 除数，说明还能再分一组。`,
      formula: `余数 ${fmt(remainder)} < 除数 ${fmt(divisor)}`,
      durationMs: 2800,
    },
  ];
}

function RemainderScene({ state, step, progress }: StoryboardProps) {
  const { dividend, divisor, quotient, remainder } = derive(state);
  const x0 = 44;
  const W = 432;
  const y = 150;
  const h = 44;
  const unit = W / dividend;

  const groupOp = appear(step, 1, progress);
  const backOp = appear(step, 2, progress);
  const ruleOp = appear(step, 3, progress);

  const gW = Math.max(1.5, divisor * unit);
  const remW = Math.max(0, remainder * unit);
  const showBoxes = quotient <= 60 && gW >= 4;

  return (
    <g>
      {/* 分组的方块 */}
      {showBoxes
        ? Array.from({ length: Math.min(quotient, 60) }, (_, i) => (
            <rect
              key={i}
              x={x0 + i * ((W - remW) / Math.max(1, quotient)) + 1}
              y={y}
              width={Math.max(1, (W - remW) / Math.max(1, quotient) - 2)}
              height={h}
              rx={4}
              fill={P.primary}
              opacity={groupOp > 0 ? 0.85 : 0.35}
            />
          ))
        : (
            <rect x={x0} y={y} width={Math.max(0, W - remW)} height={h} rx={6} fill={P.primary} opacity={0.85} />
          )}

      {/* 余数部分 */}
      {remainder > 0 ? (
        <g opacity={groupOp} visibility={groupOp > 0 ? 'visible' : 'hidden'}>
          <rect x={x0 + W - remW + 2} y={y - 4} width={Math.max(2, remW - 2)} height={h + 8} rx={4} fill={P.red} opacity={0.9} />
          <Txt x={x0 + W - remW / 2} y={y - 18} size={17} fill={P.red}>
            {`余 ${fmt(remainder)}`}
          </Txt>
        </g>
      ) : null}

      {/* 每组的标注 */}
      <Txt x={x0 + (W - remW) / 2} y={y + h + 26} size={17} fill={P.primary}>
        {`每 ${fmt(divisor)} 个一组 → 分成 ${fmt(Math.min(quotient, 60))}${quotient > 60 ? '+' : ''} 组`}
      </Txt>

      {/* 第 3 步：验算 */}
      <g opacity={backOp} visibility={backOp > 0 ? 'visible' : 'hidden'}>
        <Txt x={260} y={70} size={19} weight={700} fill={P.ink}>
          {`${fmt(divisor)} × ${fmt(quotient)} + ${fmt(remainder)} = ${fmt(dividend)}`}
        </Txt>
        <line x1={x0} y1={y + h + 46} x2={x0 + W} y2={y + h + 46} stroke={P.muted} strokeWidth={2} />
        <Txt x={260} y={y + h + 70} size={16} fill={P.muted}>
          {`被除数 ${fmt(dividend)}`}
        </Txt>
      </g>

      {/* 第 4 步：余数 < 除数 */}
      <g opacity={ruleOp} visibility={ruleOp > 0 ? 'visible' : 'hidden'}>
        <rect x={130} y={286} width={260} height={40} rx={10} fill={P.greenSoft} />
        <Txt x={260} y={312} size={18} weight={700} fill="#047857">
          {`余数 ${fmt(remainder)} < 除数 ${fmt(divisor)} ✓`}
        </Txt>
      </g>
    </g>
  );
}

export const remainder: StoryboardSpec = {
  title: '余数问题',
  icon: '➗',
  subtitle: '被除数 = 除数 × 商 + 余数，而且余数一定比除数小',
  buildScenes,
  Component: RemainderScene,
};

export default remainder;
