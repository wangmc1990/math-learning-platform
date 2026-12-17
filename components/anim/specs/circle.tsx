'use client';

import React from 'react';
import type { MathState } from '@/core/mathEngine';
import { P, Txt, appear, fmt } from '../primitives';
import type { Scene, StoryboardProps, StoryboardSpec } from '../types';

const num = (v: number | undefined, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const PI = Math.PI;

function derive(state: MathState) {
  const r = Math.max(1, num(state.radius, 5));
  const diameter = 2 * r;
  const circumference = Math.floor(2 * PI * r);
  const area = Math.floor(PI * r * r);
  return { r, diameter, area, circumference };
}

function buildScenes(state: MathState): Scene[] {
  const { r, diameter, area, circumference } = derive(state);
  return [
    {
      id: 'ci-1',
      caption: `一个半径为 ${fmt(r)} 的圆，直径 = 2 × ${fmt(r)} = ${fmt(diameter)}。把圆平均分成 16 个小扇形。`,
      formula: `半径 r = ${fmt(r)} · 直径 d = 2r = ${fmt(diameter)}`,
      durationMs: 2400,
    },
    {
      id: 'ci-2',
      caption: `把 16 个小扇形剪开，一个正着一个倒着排成一排，拼成的图形近似一个长方形。`,
      formula: `16 个小扇形 → 近似长方形`,
      durationMs: 2600,
    },
    {
      id: 'ci-3',
      caption: `长方形的长 = 圆周长的一半 = πr ≈ ${fmt(PI * r)}，宽 = 半径 r = ${fmt(r)}。`,
      formula: `长 = πr ≈ ${fmt(PI * r)} · 宽 = r = ${fmt(r)}`,
      durationMs: 2800,
    },
    {
      id: 'ci-4',
      caption: `所以圆的面积 = 长 × 宽 = πr × r = πr² ≈ ${fmt(area)}；周长 C = 2πr ≈ ${fmt(circumference)}。`,
      formula: `面积 = πr² ≈ ${fmt(area)} · 周长 = 2πr ≈ ${fmt(circumference)}`,
      durationMs: 3200,
    },
  ];
}

function CircleScene({ state, step, progress }: StoryboardProps) {
  const { r, area, circumference } = derive(state);
  const cx = 150;
  const cy = 185;
  const R = 100;

  const stripOp = appear(step, 1, progress);
  const labOp = appear(step, 2, progress);
  const finOp = appear(step, 3, progress);

  // 拼成的近似长方形：长 πr、宽 r → 宽高比 π
  const W = 392;
  const H = W / PI;
  const sx = 60;
  const sy = 190 - H / 2;
  const seg = W / 8;
  const tris: Array<{ d: string; fill: string }> = [];
  for (let i = 0; i < 8; i += 1) {
    const xa = sx + i * seg;
    tris.push({
      d: `M${xa} ${sy} L${xa + seg} ${sy} L${xa + seg / 2} ${sy + H} Z`,
      fill: i % 2 === 0 ? P.primarySoft : P.amberSoft,
    });
    tris.push({
      d: `M${xa} ${sy + H} L${xa + seg} ${sy + H} L${xa + seg / 2} ${sy} Z`,
      fill: i % 2 === 0 ? P.amberSoft : P.primarySoft,
    });
  }

  return (
    <g>
      {/* 左侧：圆 + 16 个扇形 */}
      <g opacity={1 - stripOp} visibility={stripOp < 0.99 ? 'visible' : 'hidden'}>
        <circle cx={cx} cy={cy} r={R} fill={P.primarySoft} stroke={P.primary} strokeWidth={2.5} />
        {Array.from({ length: 16 }, (_, i) => {
          const a = (i / 16) * 2 * PI;
          return (
            <line
              key={i}
              x1={cx}
              y1={cy}
              x2={cx + Math.cos(a) * R}
              y2={cy + Math.sin(a) * R}
              stroke={P.primary}
              strokeWidth={1.4}
              opacity={0.7}
            />
          );
        })}
        <circle cx={cx} cy={cy} r={4} fill={P.primary} />
        <line x1={cx} y1={cy} x2={cx + R} y2={cy} stroke={P.amber} strokeWidth={2.5} />
        <Txt x={cx + R / 2} y={cy + 22} size={18} fill={P.amber}>
          {`r = ${fmt(r)}`}
        </Txt>
      </g>

      {/* 右侧：拼成的近似长方形（16 个小扇形正倒相间） */}
      <g opacity={stripOp} visibility={stripOp > 0 ? 'visible' : 'hidden'}>
        {tris.map((t, i) => (
          <path key={i} d={t.d} fill={t.fill} stroke={P.primary} strokeWidth={1.2} opacity={0.9} />
        ))}
        <rect x={sx} y={sy} width={W} height={H} fill="none" stroke={P.green} strokeWidth={2.5} />
        <line x1={sx} y1={sy + H + 26} x2={sx + W} y2={sy + H + 26} stroke={P.green} strokeWidth={2} />
        <line x1={sx} y1={sy + H + 20} x2={sx} y2={sy + H + 32} stroke={P.green} strokeWidth={2} />
        <line x1={sx + W} y1={sy + H + 20} x2={sx + W} y2={sy + H + 32} stroke={P.green} strokeWidth={2} />
        <Txt x={sx + W / 2} y={sy + H + 20} size={17} fill={P.green}>
          {`长 = 圆周长的一半 = πr ≈ ${fmt(PI * r)}`}
        </Txt>
        <line x1={sx - 16} y1={sy} x2={sx - 16} y2={sy + H} stroke={P.amber} strokeWidth={2} />
        <Txt x={sx - 22} y={sy + H / 2 + 6} size={17} fill={P.amber} anchor="end">
          {`宽 = r`}
        </Txt>
      </g>

      {/* 第 3 步补充 */}
      <g opacity={labOp} visibility={labOp > 0 ? 'visible' : 'hidden'}>
        <Txt x={260} y={44} size={18} fill={P.ink}>
          {`长 × 宽 = (πr) × r = πr²`}
        </Txt>
      </g>

      {/* 第 4 步：结论 */}
      <g opacity={finOp} visibility={finOp > 0 ? 'visible' : 'hidden'}>
        <Txt x={260} y={344} size={18} weight={700} fill={P.green}>
          {`面积 = π × ${fmt(r)}² ≈ ${fmt(area)} · 周长 = 2π × ${fmt(r)} ≈ ${fmt(circumference)}`}
        </Txt>
      </g>
    </g>
  );
}

export const circle: StoryboardSpec = {
  title: '圆形面积',
  icon: '⭕',
  subtitle: '把圆切成 16 个小扇形拼成近似长方形：长 = πr，宽 = r → 面积 = πr²',
  buildScenes,
  Component: CircleScene,
};

export default circle;
