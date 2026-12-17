'use client';

import React from 'react';
import type { MathState } from '@/core/mathEngine';
import { P, Txt, appear, fmt } from '../primitives';
import type { Scene, StoryboardProps, StoryboardSpec } from '../types';

const num = (v: number | undefined, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);

function derive(state: MathState) {
  const objects = Math.max(1, Math.round(num(state.objects, 10)));
  const drawers = Math.max(1, Math.round(num(state.drawers, 3)));
  const q = Math.floor(objects / drawers);
  const r = objects % drawers;
  const minimum = r > 0 ? q + 1 : q;
  return { objects, drawers, q, r, minimum };
}

function buildScenes(state: MathState): Scene[] {
  const { objects, drawers, q, r, minimum } = derive(state);
  return [
    {
      id: 'dr-1',
      caption: `${fmt(objects)} 个物体，放进 ${fmt(drawers)} 个抽屉里，随便怎么放。`,
      formula: `${fmt(objects)} 个物体 → ${fmt(drawers)} 个抽屉`,
      durationMs: 2400,
    },
    {
      id: 'dr-2',
      caption: `先尽量平均分：${fmt(objects)} ÷ ${fmt(drawers)} = ${fmt(q)}${r > 0 ? ` 余 ${fmt(r)}` : ''}。先给每个抽屉放 ${fmt(q)} 个${r > 0 ? `，还剩 ${fmt(r)} 个` : ''}。`,
      formula: `${fmt(objects)} ÷ ${fmt(drawers)} = ${fmt(q)}${r > 0 ? ` … ${fmt(r)}` : ''}`,
      durationMs: 3000,
    },
    {
      id: 'dr-3',
      caption: r > 0
        ? `剩下的 ${fmt(r)} 个不管放进哪几个抽屉，总有一个抽屉至少放 ${fmt(q)} + 1 = ${fmt(minimum)} 个 —— 这就是鸽巢原理。`
        : `正好分完没有剩余，每个抽屉 ${fmt(q)} 个，所以总有一个抽屉至少有 ${fmt(minimum)} 个。`,
      formula: r > 0 ? `至少数 = ${fmt(q)} + 1 = ${fmt(minimum)}` : `至少数 = ${fmt(q)}`,
      durationMs: 3200,
    },
    {
      id: 'dr-4',
      caption: `所以：物体数 ÷ 抽屉数，除得尽就是商，除不尽就商加 1 —— 至少数 = ${fmt(minimum)} 个。`,
      formula: `至少数 = ⌈${fmt(objects)} ÷ ${fmt(drawers)}⌉ = ${fmt(minimum)}`,
      durationMs: 2800,
    },
  ];
}

function DrawerScene({ state, step, progress }: StoryboardProps) {
  const { objects, drawers, q, r, minimum } = derive(state);
  const cols = Math.min(drawers, 6);
  const rows = Math.ceil(drawers / cols);
  const boxW = Math.min(74, 420 / cols - 8);
  const boxH = rows > 1 ? 62 : 96;
  const gapX = 8;
  const gapY = 10;
  const gridW = cols * boxW + (cols - 1) * gapX;
  const x0 = 260 - gridW / 2;
  const y0 = 120;

  const fillOp = appear(step, 1, progress);
  const pileOp = appear(step, 2, progress);
  const resOp = appear(step, 3, progress);

  // 每个抽屉里的个数：先每屉 q 个，前 r 个再各加 1
  const counts = Array.from({ length: Math.min(drawers, 36) }, (_, i) => q + (i < r ? 1 : 0));

  return (
    <g>
      {/* 抽屉 */}
      {Array.from({ length: Math.min(drawers, 36) }, (_, d) => {
        const row = Math.floor(d / cols);
        const col = d % cols;
        const bx = x0 + col * (boxW + gapX);
        const by = y0 + row * (boxH + gapY);
        const isFullest = d === 0 && r > 0;
        const n = counts[d];
        const shown = Math.min(n, Math.floor((boxW * boxH) / 60));
        return (
          <g key={d}>
            <rect
              x={bx}
              y={by}
              width={boxW}
              height={boxH}
              rx={8}
              fill={isFullest && pileOp > 0.5 ? P.redSoft : P.canvas}
              stroke={isFullest && pileOp > 0.5 ? P.red : P.primary}
              strokeWidth={isFullest && pileOp > 0.5 ? 2.5 : 2}
            />
            {/* 抽屉里的点 */}
            {Array.from({ length: Math.min(shown, 14) }, (_, k) => {
              const cx = bx + 10 + (k % 5) * ((boxW - 20) / 5) + (boxW - 20) / 10;
              const cy = by + 14 + Math.floor(k / 5) * 13;
              return <circle key={k} cx={cx} cy={cy} r={4} fill={P.primary} opacity={0.35 + 0.65 * fillOp} />;
            })}
            {/* 个数的标注 */}
            {boxH > 80 ? (
              <Txt x={bx + boxW / 2} y={by + boxH - 10} size={15} fill={P.ink}>
                {`${fmt(n)} 个`}
              </Txt>
            ) : null}
          </g>
        );
      })}

      {drawers > 36 ? (
        <Txt x={260} y={y0 - 16} size={14} fill={P.muted}>
          {`（只画出前 36 个抽屉，共 ${fmt(drawers)} 个）`}
        </Txt>
      ) : null}

      {/* 第 2 步：平均分 */}
      <g opacity={fillOp} visibility={fillOp > 0 ? 'visible' : 'hidden'}>
        <Txt x={260} y={64} size={18} fill={P.primary}>
          {`${fmt(objects)} ÷ ${fmt(drawers)} = ${fmt(q)}${r > 0 ? ` 余 ${fmt(r)}` : ''}`}
        </Txt>
      </g>

      {/* 第 3 步：最满的抽屉 */}
      <g opacity={pileOp} visibility={pileOp > 0 ? 'visible' : 'hidden'}>
        {r > 0 ? (
          <Txt x={260} y={332} size={17} fill={P.red}>
            {`剩下的 ${fmt(r)} 个再放进前 ${fmt(r)} 个抽屉 → 这 ${fmt(r)} 个抽屉各有 ${fmt(minimum)} 个`}
          </Txt>
        ) : null}
      </g>

      {/* 第 4 步：结论 */}
      <g opacity={resOp} visibility={resOp > 0 ? 'visible' : 'hidden'}>
        <rect x={130} y={26} width={260} height={34} rx={10} fill={P.greenSoft} />
        <Txt x={260} y={49} size={17} weight={700} fill="#047857">
          {`总有一个抽屉至少 ${fmt(minimum)} 个`}
        </Txt>
      </g>
    </g>
  );
}

export const drawer: StoryboardSpec = {
  title: '抽屉原理',
  icon: '🗄️',
  subtitle: '物体平均分到抽屉里，剩下的不管放哪，总有一个抽屉至少再放 1 个',
  buildScenes,
  Component: DrawerScene,
};

export default drawer;
