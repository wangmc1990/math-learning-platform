'use client';

import React from 'react';
import type { MathState } from '@/core/mathEngine';
import { P, Txt, appear, fmt } from '../primitives';
import type { Scene, StoryboardProps, StoryboardSpec } from '../types';

const num = (v: number | undefined, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);

function derive(state: MathState) {
  const total = Math.max(1, Math.round(num(state.total, 30)));
  const share = Math.max(1, Math.round(num(state.share, 6)));
  const count = Math.floor(total / share);
  const rest = total - count * share;
  return { total, share, count, rest };
}

function getIssue(state: MathState): string | null {
  const { rest } = derive(state);
  if (rest > 0) return `总数不能被每份数整除，还会剩下 ${fmt(rest)} 个；份数按整数算（可把总数调到能整除的数）。`;
  return null;
}

function buildScenes(state: MathState): Scene[] {
  const { total, share, count, rest } = derive(state);
  return [
    {
      id: 'sh-1',
      caption: `总数是 ${fmt(total)} 个，每 ${fmt(share)} 个算一份。问题是：里面能分出多少份？`,
      formula: `总数 ${fmt(total)} · 每份 ${fmt(share)} 个`,
      durationMs: 2600,
    },
    {
      id: 'sh-2',
      caption: `一份一份地圈：每圈一次就是 ${fmt(share)} 个，看 ${fmt(total)} 里面能圈出几次。`,
      formula: `每份 ${fmt(share)} 个，一份一份圈`,
      durationMs: 2800,
    },
    {
      id: 'sh-3',
      caption: `能分成 ${fmt(count)} 份${rest > 0 ? `，还剩下 ${fmt(rest)} 个不够一份` : ''}：份数 = 总数 ÷ 每份数 = ${fmt(total)} ÷ ${fmt(share)} = ${fmt(count)}。`,
      formula: `份数 = ${fmt(total)} ÷ ${fmt(share)} = ${fmt(count)}`,
      durationMs: 3000,
    },
    {
      id: 'sh-4',
      caption: `验算：每份 ${fmt(share)} 个 × ${fmt(count)} 份 = ${fmt(share * count)}${rest > 0 ? `，加上剩下的 ${fmt(rest)} 个` : ''} = ${fmt(total)}。`,
      formula: `${fmt(share)} × ${fmt(count)}${rest > 0 ? ` + ${fmt(rest)}` : ''} = ${fmt(total)}`,
      durationMs: 3000,
    },
  ];
}

function ShareScene({ state, step, progress }: StoryboardProps) {
  const { total, share, count, rest } = derive(state);
  const x0 = 44;
  const W = 432;
  const y = 140;
  const h = 50;
  const unit = W / total;
  const segW = Math.max(1, share * unit);
  const n = Math.min(count, 60);

  const groupOp = appear(step, 1, progress);
  const resOp = appear(step, 2, progress);
  const checkOp = appear(step, 3, progress);

  return (
    <g>
      {/* 整条表示总数 */}
      <rect x={x0} y={y} width={W} height={h} rx={8} fill={P.canvas} stroke={P.line} strokeWidth={2} />

      {/* 每一份 */}
      {Array.from({ length: n }, (_, i) => {
        const on = i < groupOp * count || step >= 2;
        return (
          <rect
            key={i}
            x={x0 + i * segW + 1}
            y={y + 1}
            width={Math.max(1, segW - 2)}
            height={h - 2}
            rx={5}
            fill={step >= 2 ? P.green : P.primary}
            opacity={on ? 0.85 : 0.15}
          />
        );
      })}

      {/* 余数 */}
      {rest > 0 ? (
        <g opacity={groupOp} visibility={groupOp > 0 ? 'visible' : 'hidden'}>
          <rect x={x0 + count * segW + 1} y={y - 6} width={Math.max(2, rest * unit - 2)} height={h + 12} rx={4} fill={P.red} opacity={0.85} />
          <Txt x={x0 + count * segW + (rest * unit) / 2} y={y - 16} size={15} fill={P.red}>
            {`剩 ${fmt(rest)}`}
          </Txt>
        </g>
      ) : null}

      <Txt x={x0 + W / 2} y={y - 18} size={17} fill={P.primary}>
        {`总数 ${fmt(total)}，每份 ${fmt(share)} 个`}
      </Txt>

      {/* 第 2 步：份数标注 */}
      <g opacity={groupOp} visibility={groupOp > 0 ? 'visible' : 'hidden'}>
        <Txt x={x0 + W / 2} y={y + h + 30} size={17} fill={P.primary}>
          {`圈了 ${fmt(count)} 份${rest > 0 ? `，还剩 ${fmt(rest)} 个` : ''}`}
        </Txt>
      </g>

      {/* 第 3 步：算式 */}
      <g opacity={resOp} visibility={resOp > 0 ? 'visible' : 'hidden'}>
        <Txt x={260} y={66} size={20} weight={700} fill={P.green}>
          {`${fmt(total)} ÷ ${fmt(share)} = ${fmt(count)} 份`}
        </Txt>
      </g>

      {/* 第 4 步：验算 */}
      <g opacity={checkOp} visibility={checkOp > 0 ? 'visible' : 'hidden'}>
        <rect x={110} y={276} width={300} height={42} rx={12} fill={P.greenSoft} />
        <Txt x={260} y={303} size={17} weight={700} fill="#047857">
          {`${fmt(share)} × ${fmt(count)}${rest > 0 ? ` + ${fmt(rest)}` : ''} = ${fmt(total)} ✓`}
        </Txt>
      </g>
    </g>
  );
}

export const share: StoryboardSpec = {
  title: '份数问题',
  icon: '🍪',
  subtitle: '总数里包含几个「每份数」，就能分成几份：份数 = 总数 ÷ 每份数',
  buildScenes,
  Component: ShareScene,
  getIssue,
};

export default share;
