'use client';

import React from 'react';
import type { MathState } from '@/core/mathEngine';
import { P, Txt, appear, fmt } from '../primitives';
import type { Scene, StoryboardProps, StoryboardSpec } from '../types';

const num = (v: number | undefined, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);

function derive(state: MathState) {
  const rawH = Math.round(num(state.hour, 3));
  const h = (((rawH - 1) % 12) + 12) % 12 + 1; // 折算到 1..12
  const m = (((Math.round(num(state.minute, 4)) % 60) + 60) % 60);
  const hourAngle = Math.floor((h + m / 60) * 30); // 与 mathEngine 一致（取整）
  const minuteAngle = m * 6;
  const raw = Math.abs(hourAngle - minuteAngle) % 360;
  const angle = raw > 180 ? 360 - raw : raw;
  return { h, m, hourAngle, minuteAngle, angle };
}

function buildScenes(state: MathState): Scene[] {
  const { h, m, hourAngle, minuteAngle, angle } = derive(state);
  return [
    {
      id: 'ck-1',
      caption: `${fmt(h)} 点 ${fmt(m)} 分。钟面一圈 360°，平均分成 12 个大格，每个大格 30°。`,
      formula: `一圈 360° ÷ 12 格 = 每格 30°`,
      durationMs: 2600,
    },
    {
      id: 'ck-2',
      caption: `分针 1 分钟走 1 小格 = 6°。走了 ${fmt(m)} 分钟，分针角度 = ${fmt(m)} × 6° = ${fmt(minuteAngle)}°。`,
      formula: `分针 = ${fmt(m)} × 6° = ${fmt(minuteAngle)}°`,
      durationMs: 3000,
    },
    {
      id: 'ck-3',
      caption: `时针 1 小时走 30°，还会跟着分钟再多走一点：时针角度 =（${fmt(h)} + ${fmt(m)}/60）× 30° = ${fmt(hourAngle)}°。`,
      formula: `时针 = (${fmt(h)} + ${fmt(m)}/60) × 30° = ${fmt(hourAngle)}°`,
      durationMs: 3200,
    },
    {
      id: 'ck-4',
      caption: `夹角 = |时针角度 − 分针角度| = |${fmt(hourAngle)} − ${fmt(minuteAngle)}|，取小于 180° 的那个角 = ${fmt(angle)}°。`,
      formula: `夹角 = |${fmt(hourAngle)}° − ${fmt(minuteAngle)}°| = ${fmt(angle)}°`,
      durationMs: 3000,
    },
  ];
}

function ClockScene({ state, step, progress }: StoryboardProps) {
  const { hourAngle, minuteAngle, angle } = derive(state);
  const cx = 260;
  const cy = 190;
  const R = 128;

  const minOp = appear(step, 1, progress);
  const hourOp = appear(step, 2, progress);
  const angOp = appear(step, 3, progress);

  const pt = (deg: number, len: number) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return { x: cx + Math.cos(a) * len, y: cy + Math.sin(a) * len };
  };

  const hEnd = pt(hourAngle, R * 0.55);
  const mEnd = pt(minuteAngle, R * 0.88);

  // 夹角圆弧：取两条针之间较小的那个角
  const a1 = Math.min(hourAngle, minuteAngle);
  const a2 = Math.max(hourAngle, minuteAngle);
  const span = a2 - a1;
  const useShort = span <= 180;
  const arcFrom = useShort ? a1 : a2;
  const arcTo = useShort ? a2 : a1 + 360;
  const arcSpan = arcTo - arcFrom;
  const p1 = pt(arcFrom, 52);
  const p2 = pt(arcTo, 52);
  const arcPath =
    'M' + p1.x + ' ' + p1.y + ' A52 52 0 ' + (arcSpan > 180 ? 1 : 0) + ' 1 ' + p2.x + ' ' + p2.y;

  return (
    <g>
      {/* 钟面 */}
      <circle cx={cx} cy={cy} r={R} fill={P.white} stroke={P.primary} strokeWidth={3} />
      {Array.from({ length: 60 }, (_, i) => {
        const deg = i * 6;
        const isHour = i % 5 === 0;
        const pA = pt(deg, R - (isHour ? 16 : 8));
        const pB = pt(deg, R);
        return (
          <line
            key={i}
            x1={pA.x}
            y1={pA.y}
            x2={pB.x}
            y2={pB.y}
            stroke={isHour ? P.ink : P.line}
            strokeWidth={isHour ? 2.5 : 1.2}
          />
        );
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const p = pt((i + 1) * 30, R - 30);
        return (
          <Txt key={i} x={p.x} y={p.y + 5} size={15} fill={P.muted}>
            {i + 1}
          </Txt>
        );
      })}

      {/* 分针 */}
      <line
        x1={cx}
        y1={cy}
        x2={cx + (mEnd.x - cx) * (step === 0 ? 1 : minOp)}
        y2={cy + (mEnd.y - cy) * (step === 0 ? 1 : minOp)}
        stroke={P.green}
        strokeWidth={5}
        strokeLinecap="round"
      />
      {/* 时针 */}
      <line
        x1={cx}
        y1={cy}
        x2={cx + (hEnd.x - cx) * (step === 0 ? 1 : hourOp)}
        y2={cy + (hEnd.y - cy) * (step === 0 ? 1 : hourOp)}
        stroke={P.primary}
        strokeWidth={7}
        strokeLinecap="round"
      />
      <circle cx={cx} cy={cy} r={6} fill={P.ink} />

      {/* 第 4 步：夹角圆弧 */}
      <g opacity={angOp} visibility={angOp > 0 ? 'visible' : 'hidden'}>
        <path d={arcPath} fill="none" stroke={P.red} strokeWidth={3} />
        <Txt x={260} y={64} size={19} weight={700} fill={P.red}>
          {`夹角 = ${fmt(angle)}°`}
        </Txt>
      </g>

      {/* 标注：分针角度 / 时针角度 */}
      <g opacity={minOp} visibility={minOp > 0 ? 'visible' : 'hidden'}>
        <Txt x={cx + 148} y={74} size={15} fill={P.green} anchor="start">
          {`分针 ${fmt(minuteAngle)}°`}
        </Txt>
      </g>
      <g opacity={hourOp} visibility={hourOp > 0 ? 'visible' : 'hidden'}>
        <Txt x={cx + 148} y={98} size={15} fill={P.primary} anchor="start">
          {`时针 ${fmt(hourAngle)}°`}
        </Txt>
      </g>

      {/* 第 1 步：大格提示 */}
      <g opacity={1 - minOp} visibility={step === 0 ? 'visible' : 'hidden'}>
        <Txt x={260} y={54} size={18} fill={P.primary}>
          {`12 个大格 · 每格 30°`}
        </Txt>
      </g>
    </g>
  );
}

export const clock: StoryboardSpec = {
  title: '钟表问题',
  icon: '🕒',
  subtitle: '分针每分钟 6°，时针每小时 30°（还随分钟多走一点）→ 夹角 = 两针角度之差',
  buildScenes,
  Component: ClockScene,
};

export default clock;
