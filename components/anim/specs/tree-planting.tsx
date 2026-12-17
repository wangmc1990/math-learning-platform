'use client';

import React from 'react';
import type { MathState } from '@/core/mathEngine';
import { HBracket, P, TreeIcon, Txt, appear, fmt } from '../primitives';
import type { Scene, StoryboardProps, StoryboardSpec } from '../types';

const num = (v: number | undefined, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const MAX_DRAW = 10;

function derive(state: MathState) {
  const length = Math.max(1, num(state.length, 100));
  const interval = Math.max(1, num(state.interval, 10));
  const raw = length / interval;
  const n = Math.max(1, Math.floor(raw));
  const divisible = Math.abs(raw - n) < 1e-9;
  return {
    length,
    interval,
    raw,
    n,
    divisible,
    both: n + 1,
    one: n,
    none: Math.max(0, n - 1),
    closed: n,
  };
}

function getIssue(state: MathState): string | null {
  const length = num(state.length, 100);
  const interval = num(state.interval, 10);
  if (interval > length) return '间距比路长还长：请调小间距，或调大路长。';
  const raw = length / interval;
  if (Math.abs(raw - Math.round(raw)) > 1e-9) {
    return `路长 ${fmt(length)} 米 ÷ 间距 ${fmt(interval)} 米 = ${fmt(raw)}，不是整数：演示按 ${Math.floor(raw)} 个间隔画，建议把路长调到能整除间距。`;
  }
  return null;
}

function buildScenes(state: MathState): Scene[] {
  const { length, interval, n, both, one, none, closed, divisible } = derive(state);
  const eq = divisible ? '=' : '≈';
  return [
    {
      id: 'tp-1',
      caption: `路长 ${fmt(length)} 米，每隔 ${fmt(interval)} 米栽一棵：先算一算有多少个间隔。`,
      formula: `间隔数 = ${fmt(length)} ÷ ${fmt(interval)} ${eq} ${fmt(n)} 个`,
      durationMs: 2400,
    },
    {
      id: 'tp-2',
      caption: `为什么数间隔：每个间隔对应一棵树（一一对应），所以间隔数就是树的“基准数”。`,
      formula: `1 个间隔 ↔ 1 棵树`,
      durationMs: 2200,
    },
    {
      id: 'tp-3',
      caption: `两端都栽：最右端也有一棵，树比间隔多 1 棵 → ${fmt(n)} + 1 = ${fmt(both)} 棵。`,
      formula: `两端都栽：${fmt(n)} + 1 = ${fmt(both)} 棵`,
      durationMs: 2600,
    },
    {
      id: 'tp-4',
      caption: `只栽一端（另一端是墙或桥）：树和间隔同样多 → ${fmt(one)} 棵。`,
      formula: `只栽一端：${fmt(one)} 棵`,
      durationMs: 2400,
    },
    {
      id: 'tp-5',
      caption: `两端都不栽：树比间隔少 1 棵 → ${fmt(n)} − 1 = ${fmt(none)} 棵；围成一圈（封闭图形）时首尾相接，是 ${fmt(closed)} 棵。`,
      formula: `两端不栽：${fmt(none)} 棵 · 封闭：${fmt(closed)} 棵`,
      durationMs: 3000,
    },
  ];
}

function TreePlantingScene({ state, step, progress }: StoryboardProps) {
  const { length, interval, n, both, one, none, closed } = derive(state);
  const x0 = 55;
  const W = 420;
  const showN = Math.min(n, MAX_DRAW);
  const seg = W / showN;
  const roadY = 206;
  const tickXs = Array.from({ length: showN + 1 }, (_, k) => x0 + k * seg);

  const ticksOp = appear(step, 0, progress);
  const pairsOp = appear(step, 1, progress);
  const bothOp = appear(step, 2, progress);
  const oneOp = appear(step, 3, progress);
  const noneOp = appear(step, 4, progress);

  // 当前步对应的栽树位置（index）
  const treeIdx: number[] =
    step >= 4 ? Array.from({ length: Math.max(0, showN - 1) }, (_, i) => i + 1)
    : step === 3 ? Array.from({ length: showN }, (_, i) => i)
    : step === 2 ? Array.from({ length: showN + 1 }, (_, i) => i)
    : [];
  const treeOp = step >= 2 ? appear(step, Math.min(step, 4), progress) : 0;

  const chip =
    step >= 4 ? `两端都不栽：${fmt(n)} − 1 = ${fmt(none)} 棵`
    : step === 3 ? `只栽一端：${fmt(n)} 棵`
    : step === 2 ? `两端都栽：${fmt(n)} + 1 = ${fmt(both)} 棵`
    : `间隔数：${fmt(n)} 个`;

  return (
    <g>
      {/* 顶部结论徽章 */}
      <rect x={130} y={20} width={260} height={34} rx={17} fill={step >= 2 ? P.greenSoft : P.primarySoft} />
      <text
        x={260}
        y={43}
        fontSize={18}
        fontWeight={700}
        fill={step >= 2 ? '#047857' : '#1d4ed8'}
        textAnchor="middle"
        style={{ fontVariantNumeric: 'tabular-nums' }}
      >
        {chip}
      </text>

      {/* 公路 */}
      <line x1={x0 - 14} y1={roadY} x2={x0 + W + 14} y2={roadY} stroke={P.line} strokeWidth={6} strokeLinecap="round" />

      {/* 间隔刻度 */}
      <g opacity={ticksOp} visibility={ticksOp > 0 ? 'visible' : 'hidden'}>
        <line x1={x0} y1={roadY - 16} x2={x0} y2={roadY + 16} stroke={P.ink} strokeWidth={3} strokeLinecap="round" />
        <line x1={x0 + W} y1={roadY - 16} x2={x0 + W} y2={roadY + 16} stroke={P.ink} strokeWidth={3} strokeLinecap="round" />
        {tickXs.slice(1, -1).map((x, i) => (
          <line key={i} x1={x} y1={roadY - 10} x2={x} y2={roadY + 10} stroke={P.muted} strokeWidth={2} />
        ))}
        {/* 一段路的间距标注 */}
        {showN >= 1 ? (
          <HBracket
            x1={tickXs[0]}
            x2={tickXs[1]}
            y={roadY + 32}
            label={`每隔 ${fmt(interval)} 米`}
            color={P.primary}
            size={17}
            above={false}
          />
        ) : null}
      </g>

      {/* 第 2 步：间隔 ↔ 树 一一对应（虚影） */}
      <g opacity={pairsOp} visibility={pairsOp > 0 ? 'visible' : 'hidden'}>
        {tickXs.slice(1).map((x, i) => (
          <TreeIcon key={`ghost-${i}`} x={x} groundY={roadY - 4} scale={0.82} opacity={0.28} />
        ))}
      </g>

      {/* 实际栽的树 */}
      {step >= 2 ? (
        <g opacity={treeOp} visibility={treeOp > 0 ? 'visible' : 'hidden'}>
          {treeIdx.map((k) => (
            <TreeIcon key={`tree-${k}`} x={tickXs[k]} groundY={roadY - 4} scale={0.9} />
          ))}
        </g>
      ) : null}

      {/* 第 4 步：只栽一端——右端打叉表示不栽 */}
      {step === 3 ? (
        <g opacity={oneOp} visibility={oneOp > 0 ? 'visible' : 'hidden'}>
          <path
            d={`M${x0 + W - 7} ${roadY - 26} l14 14 M${x0 + W + 7} ${roadY - 26} l-14 14`}
            stroke={P.red}
            strokeWidth={3}
            strokeLinecap="round"
          />
          <Txt x={x0 + W} y={roadY - 42} size={15} fill={P.red} anchor="end">
            这一端不栽
          </Txt>
        </g>
      ) : null}

      {/* 第 5 步：封闭图形也是 n 棵 */}
      <g opacity={noneOp} visibility={noneOp > 0 ? 'visible' : 'hidden'}>
        <rect x={132} y={316} width={256} height={32} rx={16} fill={P.amberSoft} />
        <text x={260} y={338} fontSize={17} fontWeight={700} fill="#b45309" textAnchor="middle" style={{ fontVariantNumeric: 'tabular-nums' }}>
          封闭图形（围一圈）：{fmt(closed)} 棵
        </text>
      </g>

      {/* 示意提示 */}
      {n > showN ? (
        <Txt x={260} y={76} size={14} fill={P.muted}>
          示意图：实际有 {fmt(n)} 个间隔、两端都栽 {fmt(both)} 棵
        </Txt>
      ) : null}
    </g>
  );
}

export const treePlanting: StoryboardSpec = {
  title: '植树问题',
  icon: '🌳',
  subtitle: '间隔与树一一对应：两端都栽多 1，两端不栽少 1，围一圈相等',
  buildScenes,
  Component: TreePlantingScene,
  getIssue,
};

export default treePlanting;
