'use client';

import React from 'react';
import type { MathState } from '@/core/mathEngine';
import { P, Txt, appear, fmt } from '../primitives';
import type { Scene, StoryboardProps, StoryboardSpec } from '../types';

const num = (v: number | undefined, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);

function derive(state: MathState) {
  const a = Math.max(1, num(state.a, 3));
  const b = Math.max(1, num(state.b, 4));
  const c = Math.max(1, num(state.c, 6));
  const dExact = (b * c) / a;
  const d = dExact;
  return { a, b, c, d, inner: b * c, outer: a * d };
}

function getIssue(state: MathState): string | null {
  const { a, b, c } = derive(state);
  if ((b * c) % a !== 0) return 'b × c 不能被 a 整除，求出的外项 d 不是整数；把 a 调成能整除的数更好。';
  return null;
}

function buildScenes(state: MathState): Scene[] {
  const { a, b, c, d, inner } = derive(state);
  return [
    {
      id: 'ra-1',
      caption: `比例 ${fmt(a)} : ${fmt(b)} = ${fmt(c)} : d 的意思是：两个比的比值相等。`,
      formula: `${fmt(a)} : ${fmt(b)} = ${fmt(c)} : d`,
      durationMs: 2600,
    },
    {
      id: 'ra-2',
      caption: `靠近等号的两项 ${fmt(b)} 和 ${fmt(c)} 叫内项；两端的 ${fmt(a)} 和 d 叫外项。`,
      formula: `内项：${fmt(b)}、${fmt(c)}　外项：${fmt(a)}、d`,
      durationMs: 2800,
    },
    {
      id: 'ra-3',
      caption: `比例的基本性质：内项积 = 外项积。所以 ${fmt(b)} × ${fmt(c)} = ${fmt(a)} × d，d = ${fmt(b)} × ${fmt(c)} ÷ ${fmt(a)} = ${fmt(d)}。`,
      formula: `内项积 ${fmt(inner)} = 外项积 ${fmt(a)} × d`,
      durationMs: 3200,
    },
    {
      id: 'ra-4',
      caption: `验算：外项积 ${fmt(a)} × ${fmt(d)} = ${fmt(a * d)}，内项积 ${fmt(b)} × ${fmt(c)} = ${fmt(inner)}，两边相等。`,
      formula: `${fmt(a)} × ${fmt(d)} = ${fmt(b)} × ${fmt(c)} = ${fmt(inner)}`,
      durationMs: 3000,
    },
  ];
}

function RatioScene({ state, step, progress }: StoryboardProps) {
  const { a, b, c, d, inner } = derive(state);
  const op2 = appear(step, 1, progress);
  const op3 = appear(step, 2, progress);
  const op4 = appear(step, 3, progress);

  const boxW = 74;
  const boxH = 56;
  const y = 116;
  const xs = [44, 150, 306, 412];
  const vals = [`${fmt(a)}`, `${fmt(b)}`, `${fmt(c)}`, step >= 2 ? fmt(d) : '?'];
  const colors = [P.primary, P.amber, P.amber, P.primary];

  return (
    <g>
      {/* 第 2 步：内项 / 外项 标签 */}
      <g opacity={op2} visibility={op2 > 0 ? 'visible' : 'hidden'}>
        <Txt x={xs[1] + boxW / 2} y={y - 30} size={17} fill={P.amber}>
          内项
        </Txt>
        <Txt x={xs[2] + boxW / 2} y={y - 30} size={17} fill={P.amber}>
          内项
        </Txt>
        <Txt x={xs[0] + boxW / 2} y={y - 30} size={17} fill={P.primary}>
          外项
        </Txt>
        <Txt x={xs[3] + boxW / 2} y={y - 30} size={17} fill={P.primary}>
          外项
        </Txt>
      </g>

      {/* 四个方框与等号、冒号 */}
      {xs.map((x, i) => (
        <g key={i}>
          <rect
            x={x}
            y={y}
            width={boxW}
            height={boxH}
            rx={12}
            fill={i === 1 || i === 2 ? P.amberSoft : P.primarySoft}
            stroke={i === 1 || i === 2 ? P.amber : P.primary}
            strokeWidth={2.5}
          />
          <Txt x={x + boxW / 2} y={y + boxH / 2 + 8} size={24} weight={700} fill={colors[i]}>
            {vals[i]}
          </Txt>
        </g>
      ))}
      <Txt x={134} y={y + boxH / 2 + 9} size={26} weight={700} fill={P.muted}>
        :
      </Txt>
      <Txt x={260} y={y + boxH / 2 + 9} size={26} weight={700} fill={P.ink}>
        =
      </Txt>
      <Txt x={392} y={y + boxH / 2 + 9} size={26} weight={700} fill={P.muted}>
        :
      </Txt>

      {/* 第 3 步：内项积 与 外项积 */}
      <g opacity={op3} visibility={op3 > 0 ? 'visible' : 'hidden'}>
        <path d={`M${xs[1] + boxW / 2} ${y + boxH + 4} Q${(xs[1] + xs[2]) / 2 + boxW / 2} ${y + boxH + 62} ${xs[2] + boxW / 2} ${y + boxH + 4}`} fill="none" stroke={P.amber} strokeWidth={2.5} />
        <Txt x={(xs[1] + xs[2]) / 2 + boxW / 2} y={y + boxH + 62} size={17} fill={P.amber}>
          {`内项积 ${fmt(b)} × ${fmt(c)} = ${fmt(inner)}`}
        </Txt>
        <path d={`M${xs[0] + boxW / 2} ${y + boxH + 4} Q${(xs[0] + xs[3]) / 2 + boxW / 2} ${y + boxH + 104} ${xs[3] + boxW / 2} ${y + boxH + 4}`} fill="none" stroke={P.primary} strokeWidth={2.5} strokeDasharray="7 4" />
        <Txt x={(xs[0] + xs[3]) / 2 + boxW / 2} y={y + boxH + 104} size={17} fill={P.primary}>
          {`外项积 ${fmt(a)} × d = ${fmt(inner)}`}
        </Txt>
      </g>

      {/* 第 3 步：求 d */}
      <g opacity={op3} visibility={op3 > 0 ? 'visible' : 'hidden'}>
        <Txt x={260} y={40} size={18} fill={P.ink}>
          {`d = ${fmt(b)} × ${fmt(c)} ÷ ${fmt(a)} = ${fmt(d)}`}
        </Txt>
      </g>

      {/* 第 4 步：验算 */}
      <g opacity={op4} visibility={op4 > 0 ? 'visible' : 'hidden'}>
        <rect x={120} y={318} width={280} height={36} rx={10} fill={P.greenSoft} />
        <Txt x={260} y={342} size={17} weight={700} fill="#047857">
          {`${fmt(a)} × ${fmt(d)} = ${fmt(b)} × ${fmt(c)} = ${fmt(inner)} ✓`}
        </Txt>
      </g>
    </g>
  );
}

export const ratio: StoryboardSpec = {
  title: '比例问题',
  icon: '⚖️',
  subtitle: '内项积 = 外项积：已知三项，就能求出第四项',
  buildScenes,
  Component: RatioScene,
  getIssue,
};

export default ratio;
