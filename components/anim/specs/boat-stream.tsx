'use client';

import React from 'react';
import type { MathState } from '@/core/mathEngine';
import { HArrow, P, Txt, appear, fmt } from '../primitives';
import type { Scene, StoryboardProps, StoryboardSpec } from '../types';

const num = (v: number | undefined, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);

function derive(state: MathState) {
  const boat = Math.max(1, num(state.boatSpeed, 18));
  const stream = Math.max(1, num(state.streamSpeed, 5));
  const distance = Math.max(1, num(state.distance, 90));
  const down = boat + stream;
  const up = boat - stream;
  const downTime = up > 0 ? distance / down : 0;
  const upTime = up > 0 ? distance / up : 0;
  return { boat, stream, distance, down, up, downTime, upTime };
}

function getIssue(state: MathState): string | null {
  const { boat, stream } = derive(state);
  if (stream >= boat) return '水流速度要小于船在静水中的速度，否则逆流时船开不上去（逆流速度 ≤ 0）。';
  return null;
}

function buildScenes(state: MathState): Scene[] {
  const { boat, stream, distance, down, up, downTime, upTime } = derive(state);
  return [
    {
      id: 'bs-1',
      caption: `船在静水中的速度是 ${fmt(boat)}，水流速度是 ${fmt(stream)}。`,
      formula: `船速 ${fmt(boat)} · 水速 ${fmt(stream)}`,
      durationMs: 2400,
    },
    {
      id: 'bs-2',
      caption: `顺流时，水推着船走，两个速度加在一起：顺流速度 = 船速 + 水速 = ${fmt(boat)} + ${fmt(stream)} = ${fmt(down)}。`,
      formula: `顺流速度 = ${fmt(boat)} + ${fmt(stream)} = ${fmt(down)}`,
      durationMs: 2800,
    },
    {
      id: 'bs-3',
      caption: `逆流时，水顶着船走，要减去水速：逆流速度 = 船速 − 水速 = ${fmt(boat)} − ${fmt(stream)} = ${fmt(up)}。`,
      formula: `逆流速度 = ${fmt(boat)} − ${fmt(stream)} = ${fmt(up)}`,
      durationMs: 2800,
    },
    {
      id: 'bs-4',
      caption: `同样走 ${fmt(distance)}：顺流时间 = ${fmt(distance)} ÷ ${fmt(down)} = ${fmt(downTime)}；逆流时间 = ${fmt(distance)} ÷ ${fmt(up)} = ${fmt(upTime)}。`,
      formula: `顺流 ${fmt(distance)}÷${fmt(down)} = ${fmt(downTime)} · 逆流 ${fmt(distance)}÷${fmt(up)} = ${fmt(upTime)}`,
      durationMs: 3400,
    },
  ];
}

function BoatStreamScene({ state, step, progress }: StoryboardProps) {
  const { boat, stream, distance, down, up, downTime, upTime } = derive(state);
  const x0 = 50;
  const unit = 300 / Math.max(1, boat + stream);
  const bw = boat * unit;
  const sw = stream * unit;
  const dw = Math.min(420, down * unit);
  const uw = Math.max(4, up * unit);

  const downOp = appear(step, 1, progress);
  const upOp = appear(step, 2, progress);
  const timeOp = appear(step, 3, progress);

  return (
    <g>
      {/* 第 1 步：船速 + 水速 */}
      <Txt x={x0} y={66} size={16} fill={P.primary} anchor="start">
        {`船在静水中 ${fmt(boat)}`}
      </Txt>
      <HArrow x1={x0} x2={x0 + bw} y={84} color={P.primary} width={5} />
      <Txt x={x0 + bw / 2} y={104} size={15} fill={P.primary}>
        {`船速 ${fmt(boat)}`}
      </Txt>

      <Txt x={x0} y={140} size={16} fill={P.amber} anchor="start">
        {`水流 ${fmt(stream)}`}
      </Txt>
      <HArrow x1={x0} x2={x0 + sw} y={158} color={P.amber} width={5} />
      <Txt x={x0 + sw / 2} y={178} size={15} fill={P.amber}>
        {`水速 ${fmt(stream)}`}
      </Txt>

      {/* 第 2 步：顺流 = 船速 + 水速（同向接起来） */}
      <g opacity={downOp} visibility={downOp > 0 ? 'visible' : 'hidden'}>
        <HArrow x1={x0} x2={x0 + dw} y={222} color={P.green} width={6} />
        <line x1={x0 + bw} y1={210} x2={x0 + bw} y2={234} stroke={P.primary} strokeWidth={2} strokeDasharray="4 3" />
        <Txt x={x0 + dw / 2} y={246} size={16} fill={P.green}>
          {`顺流：${fmt(boat)} + ${fmt(stream)} = ${fmt(down)}`}
        </Txt>
      </g>

      {/* 第 3 步：逆流 = 船速 − 水速（反向抵消） */}
      <g opacity={upOp} visibility={upOp > 0 ? 'visible' : 'hidden'}>
        <HArrow x1={x0} x2={x0 + uw} y={288} color={P.red} width={6} />
        <HArrow x1={x0 + bw} x2={x0 + bw - sw} y={288} color={P.amber} width={4} />
        <Txt x={x0 + uw + 14} y={294} size={16} fill={P.red} anchor="start">
          {`逆流：${fmt(boat)} − ${fmt(stream)} = ${fmt(up)}`}
        </Txt>
      </g>

      {/* 第 4 步：时间对比 */}
      <g opacity={timeOp} visibility={timeOp > 0 ? 'visible' : 'hidden'}>
        <Txt x={260} y={36} size={17} fill={P.ink}>
          {`路程 ${fmt(distance)}：顺流 ${fmt(distance)} ÷ ${fmt(down)} = ${fmt(downTime)}`}
        </Txt>
        {distance > 0 ? (
          <>
            <Txt x={260} y={326} size={17} fill={P.ink}>
              {`逆流 ${fmt(distance)} ÷ ${fmt(up)} = ${fmt(upTime)}`}
            </Txt>
          </>
        ) : null}
      </g>

      {/* 第 4 步小提示 */}
      <Txt x={260} y={350} size={13} fill={P.muted} opacity={timeOp}>
        {`顺流时间 ${fmt(downTime)} · 逆流时间 ${fmt(upTime)}`}
      </Txt>
    </g>
  );
}

export const boatStream: StoryboardSpec = {
  title: '流水行船问题',
  icon: '⛵',
  subtitle: '顺流速度 = 船速 + 水速；逆流速度 = 船速 − 水速',
  buildScenes,
  Component: BoatStreamScene,
  getIssue,
};

export default boatStream;
