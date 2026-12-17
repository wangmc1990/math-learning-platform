'use client';

import React from 'react';
import type { MathState } from '@/core/mathEngine';
import { CarIcon, P, Txt, appear, fmt } from '../primitives';
import type { Scene, StoryboardProps, StoryboardSpec } from '../types';

const num = (v: number | undefined, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);

function derive(state: MathState) {
  const speed = Math.max(1, num(state.speed, 20));
  const time = Math.max(1, Math.round(num(state.time, 4)));
  const distance = speed * time;
  return { speed, time, distance };
}

function buildScenes(state: MathState): Scene[] {
  const { speed, time, distance } = derive(state);
  return [
    {
      id: 'di-1',
      caption: `速度 ${fmt(speed)} 千米/时，意思就是每 1 小时走 ${fmt(speed)} 千米（图上 1 段）。`,
      formula: `1 小时 → ${fmt(speed)} 千米`,
      durationMs: 2600,
    },
    {
      id: 'di-2',
      caption: `走了 ${fmt(time)} 小时，就是 ${fmt(time)} 段，每段都是 ${fmt(speed)} 千米。`,
      formula: `${fmt(time)} 段 × ${fmt(speed)} 千米`,
      durationMs: 2600,
    },
    {
      id: 'di-3',
      caption: `所以路程 = 速度 × 时间 = ${fmt(speed)} × ${fmt(time)} = ${fmt(distance)} 千米。`,
      formula: `路程 = ${fmt(speed)} × ${fmt(time)} = ${fmt(distance)} 千米`,
      durationMs: 2800,
    },
    {
      id: 'di-4',
      caption: `三个量知二求一：路程 ÷ 时间 = 速度（${fmt(distance)} ÷ ${fmt(time)} = ${fmt(speed)}）；路程 ÷ 速度 = 时间（${fmt(distance)} ÷ ${fmt(speed)} = ${fmt(time)}）。`,
      formula: `速度 = 路程 ÷ 时间 · 时间 = 路程 ÷ 速度`,
      durationMs: 3200,
    },
  ];
}

function DistanceScene({ state, step, progress }: StoryboardProps) {
  const { speed, time, distance } = derive(state);
  const x0 = 50;
  const W = 420;
  const y = 232;
  const seg = W / time;

  const segOp = appear(step, 1, progress);
  const runOp = appear(step, 2, progress);
  const backOp = appear(step, 3, progress);

  // 车的位置：第 3 步沿整段路跑完
  const carX = x0 + W * Math.min(1, progress);
  const carY = y - 18;

  const labelsEvery = time <= 12 ? 1 : Math.ceil(time / 10);

  return (
    <g>
      {/* 数轴 / 路线 */}
      <line x1={x0} y1={y} x2={x0 + W} y2={y} stroke={P.line} strokeWidth={3} strokeLinecap="round" />
      <line x1={x0} y1={y - 8} x2={x0} y2={y + 8} stroke={P.ink} strokeWidth={2} />
      <line x1={x0 + W} y1={y - 8} x2={x0 + W} y2={y + 8} stroke={P.ink} strokeWidth={2} />

      {/* 每一段的刻度 */}
      {Array.from({ length: time }, (_, i) => {
        const x = x0 + (i + 1) * seg;
        return (
          <line key={i} x1={x} y1={y - 7} x2={x} y2={y + 7} stroke={P.primary} strokeWidth={1.6} opacity={0.75} />
        );
      })}

      {/* 第 2 步：第一段高亮 = 1 小时走的路 */}
      <g opacity={Math.max(1 - segOp, 0)} visibility={step === 0 ? 'visible' : 'hidden'}>
        <rect x={x0} y={y - 5} width={seg} height={10} rx={4} fill={P.amber} />
        <rect x={x0} y={y - 5} width={Math.min(seg, seg * Math.max(0.15, progress))} height={10} rx={4} fill={P.amber} />
        <Txt x={x0 + seg / 2} y={y - 34} size={17} fill={P.amber}>
          {`1 小时走 ${fmt(speed)} 千米`}
        </Txt>
      </g>

      {/* 第 2 步：所有段逐个亮起 */}
      <g opacity={segOp} visibility={segOp > 0 ? 'visible' : 'hidden'}>
        {Array.from({ length: time }, (_, i) => {
          const on = i < segOp * time;
          return on ? <rect key={i} x={x0 + i * seg + 1} y={y - 5} width={Math.max(0, seg - 2)} height={10} rx={3} fill={P.primary} opacity={0.85} /> : null;
        })}
        <Txt x={x0 + seg / 2} y={y + 32} size={15} fill={P.primary}>
          {`每段 ${fmt(speed)} 千米`}
        </Txt>
      </g>

      {/* 第 3 步：小汽车跑完全程 */}
      <g opacity={runOp} visibility={runOp > 0 ? 'visible' : 'hidden'}>
        <rect x={x0} y={y - 5} width={W * Math.min(1, progress)} height={10} rx={4} fill={P.green} opacity={0.8} />
        <CarIcon x={carX} y={carY} color={P.green} facing="right" label={fmt(speed)} />
        <Txt x={x0 + W / 2} y={y + 38} size={17} fill={P.green}>
          {`${fmt(time)} 小时走 ${fmt(speed)} × ${fmt(time)} = ${fmt(distance)} 千米`}
        </Txt>
      </g>

      {/* 第 4 步：三个量互相推导 */}
      <g opacity={backOp} visibility={backOp > 0 ? 'visible' : 'hidden'}>
        <Txt x={260} y={62} size={17} fill={P.ink}>
          {`速度 = ${fmt(distance)} ÷ ${fmt(time)} = ${fmt(speed)}`}
        </Txt>
        <Txt x={260} y={92} size={17} fill={P.ink}>
          {`时间 = ${fmt(distance)} ÷ ${fmt(speed)} = ${fmt(time)}`}
        </Txt>
      </g>

      {/* 刻度数字（不多时显示） */}
      {time <= 12
        ? Array.from({ length: time }, (_, i) => (
            <Txt key={`h${i}`} x={x0 + i * seg} y={y + 24} size={13} fill={P.muted} opacity={step >= 1 ? 1 : 0}>
              {`${i}h`}
            </Txt>
          ))
        : null}
      {labelsEvery > 1 ? (
        <Txt x={x0 + W} y={y + 24} size={13} fill={P.muted} anchor="end">
          {`${fmt(time)} 小时`}
        </Txt>
      ) : null}
    </g>
  );
}

export const distance: StoryboardSpec = {
  title: '行程问题',
  icon: '🚗',
  subtitle: '速度是每 1 小时走的路程：走几小时就有几段 → 路程 = 速度 × 时间',
  buildScenes,
  Component: DistanceScene,
};

export default distance;
