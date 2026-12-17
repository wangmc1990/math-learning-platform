'use client';

import React from 'react';
import type { MathState } from '@/core/mathEngine';
import { P, Txt, appear, fmt } from '../primitives';
import type { Scene, StoryboardProps, StoryboardSpec } from '../types';

const num = (v: number | undefined, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);

function derive(state: MathState) {
  const speed = Math.max(1, num(state.speed, 10));
  const train = Math.max(1, num(state.trainLength, 8));
  const bridge = Math.max(1, num(state.bridgeLength, 16));
  const totalDistance = train + bridge;
  const crossTime = totalDistance / speed;
  const onDistance = Math.max(0, bridge - train);
  const onTime = onDistance / speed;
  return { speed, train, bridge, totalDistance, crossTime, onDistance, onTime };
}

function getIssue(state: MathState): string | null {
  const { bridge, train } = derive(state);
  if (bridge <= train) return '桥比火车短（或一样长）时，「火车完全在桥上」这种情况不存在；把桥调长或把车调短。';
  return null;
}

function buildScenes(state: MathState): Scene[] {
  const { speed, train, bridge, totalDistance, crossTime, onTime } = derive(state);
  return [
    {
      id: 'tb-1',
      caption: `火车长 ${fmt(train)}，桥长 ${fmt(bridge)}，速度 ${fmt(speed)}（每秒走 ${fmt(speed)}）。`,
      formula: `车长 ${fmt(train)} · 桥长 ${fmt(bridge)} · 速度 ${fmt(speed)}`,
      durationMs: 2600,
    },
    {
      id: 'tb-2',
      caption: `完全过桥：从车头进桥，到车尾离桥，火车要走的路程 = 车长 + 桥长 = ${fmt(train)} + ${fmt(bridge)} = ${fmt(totalDistance)}。`,
      formula: `过桥路程 = 车长 + 桥长 = ${fmt(totalDistance)}`,
      durationMs: 3200,
    },
    {
      id: 'tb-3',
      caption: `完全过桥时间 =（车长 + 桥长）÷ 速度 = ${fmt(totalDistance)} ÷ ${fmt(speed)} = ${fmt(crossTime)}。`,
      formula: `过桥时间 = ${fmt(totalDistance)} ÷ ${fmt(speed)} = ${fmt(crossTime)}`,
      durationMs: 3000,
    },
    {
      id: 'tb-4',
      caption: `完全在桥上：从车尾上桥到车头到桥的另一端，走的路程 = 桥长 − 车长 = ${fmt(bridge)} − ${fmt(train)} = ${fmt(Math.max(0, bridge - train))}，时间 = ${fmt(onTime)}。`,
      formula: `在桥时间 = (${fmt(bridge)} − ${fmt(train)}) ÷ ${fmt(speed)} = ${fmt(onTime)}`,
      durationMs: 3400,
    },
  ];
}

function TrainBridgeScene({ state, step, progress }: StoryboardProps) {
  const { speed, train, bridge, totalDistance, crossTime, onTime } = derive(state);
  const cell = Math.min(420 / (bridge + 2 * train), 20);
  const trainPx = Math.max(4, train * cell);
  const bridgePx = bridge * cell;
  const bx0 = 50 + trainPx;
  const y = 224;
  const trainY = y - 36;

  const moveOp = appear(step, 1, progress);
  const timeOp = appear(step, 2, progress);
  const onOp = appear(step, 3, progress);

  // 第 2 步起火车向前开：从「车头刚上桥」到「车尾刚离桥」
  const startX = bx0 - trainPx;
  const endX = bx0 + bridgePx;
  const travel = Math.min(1, progress);
  const tx = step >= 2 ? (step >= 3 ? endX : startX + (endX - startX) * travel) : startX;

  // 第 4 步：完全在桥上的位置范围
  const onStart = bx0; // 车尾刚上桥：车头在 bx0+trainPx
  const onEnd = bx0 + bridgePx - trainPx; // 车头刚到桥的另一端
  const onTx = onStart + Math.max(0, (onEnd - onStart) * progress);

  return (
    <g>
      {/* 桥 */}
      <rect x={bx0} y={y} width={bridgePx} height={20} rx={4} fill={P.primarySoft} stroke={P.primary} strokeWidth={2} />
      <Txt x={bx0 + bridgePx / 2} y={y + 44} size={17} fill={P.primary}>
        {`桥长 ${fmt(bridge)}`}
      </Txt>
      {/* 地面 */}
      <line x1={30} y1={y + 20} x2={494} y2={y + 20} stroke={P.line} strokeWidth={2} />

      {/* 火车 */}
      {step >= 3 ? (
        <g opacity={onOp} visibility={onOp > 0 ? 'visible' : 'hidden'}>
          <rect x={onTx} y={trainY} width={trainPx} height={32} rx={6} fill={P.green} />
          <Txt x={onTx + trainPx / 2} y={trainY + 22} size={14} fill={P.white}>
            {`${fmt(train)}`}
          </Txt>
        </g>
      ) : (
        <g>
          <rect x={tx} y={trainY} width={trainPx} height={32} rx={6} fill={P.amber} />
          <Txt x={tx + trainPx / 2} y={trainY + 22} size={14} fill="#78350f">
            {`车长 ${fmt(train)}`}
          </Txt>
        </g>
      )}

      {/* 第 2 步：总路程标注（车长 + 桥长） */}
      <g opacity={moveOp} visibility={moveOp > 0 ? 'visible' : 'hidden'}>
        <line x1={startX} y1={y + 62} x2={endX} y2={y + 62} stroke={P.green} strokeWidth={2} />
        <line x1={startX} y1={y + 56} x2={startX} y2={y + 68} stroke={P.green} strokeWidth={2} />
        <line x1={endX} y1={y + 56} x2={endX} y2={y + 68} stroke={P.green} strokeWidth={2} />
        <line x1={endX} y1={y + 56} x2={endX} y2={y + 68} stroke={P.green} strokeWidth={2} />
        <line x1={bx0} y1={y + 26} x2={bx0} y2={y + 72} stroke={P.muted} strokeWidth={1.5} strokeDasharray="4 4" />
        <line x1={bx0 + bridgePx} y1={y + 26} x2={bx0 + bridgePx} y2={y + 72} stroke={P.muted} strokeWidth={1.5} strokeDasharray="4 4" />
        <Txt x={(startX + endX) / 2} y={y + 88} size={17} fill={P.green}>
          {`要走的路程 = 车长 ${fmt(train)} + 桥长 ${fmt(bridge)} = ${fmt(totalDistance)}`}
        </Txt>
      </g>

      {/* 第 3 步：时间 */}
      <g opacity={timeOp} visibility={timeOp > 0 ? 'visible' : 'hidden'}>
        <Txt x={260} y={50} size={18} weight={700} fill={P.green}>
          {`完全过桥时间 = ${fmt(totalDistance)} ÷ ${fmt(speed)} = ${fmt(crossTime)}`}
        </Txt>
      </g>

      {/* 第 4 步：完全在桥上 */}
      <g opacity={onOp} visibility={onOp > 0 ? 'visible' : 'hidden'}>
        <line x1={bx0} y1={y - 46} x2={bx0 + bridgePx - trainPx} y2={y - 46} stroke={P.red} strokeWidth={2.5} />
        <line x1={bx0} y1={y - 52} x2={bx0} y2={y - 40} stroke={P.red} strokeWidth={2.5} />
        <line x1={bx0 + bridgePx - trainPx} y1={y - 52} x2={bx0 + bridgePx - trainPx} y2={y - 40} stroke={P.red} strokeWidth={2.5} />
        <Txt x={260} y={y - 62} size={16} fill={P.red}>
          {`完全在桥上走：桥长 ${fmt(bridge)} − 车长 ${fmt(train)} = ${fmt(Math.max(0, bridge - train))} → ${fmt(onTime)}`}
        </Txt>
      </g>
    </g>
  );
}

export const trainBridge: StoryboardSpec = {
  title: '火车过桥问题',
  icon: '🚄',
  subtitle: '完全过桥要走「车长 + 桥长」；完全在桥上的路程是「桥长 − 车长」',
  buildScenes,
  Component: TrainBridgeScene,
  getIssue,
};

export default trainBridge;
