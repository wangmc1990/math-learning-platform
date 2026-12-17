'use client';

import React from 'react';
import type { MathState } from '@/core/mathEngine';
import { HBracket, P, Txt, appear, fmt } from '../primitives';
import type { Scene, StoryboardProps, StoryboardSpec } from '../types';

const num = (v: number | undefined, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d);

function derive(state: MathState) {
  const father = Math.max(1, num(state.fatherAge, 36));
  const child = Math.max(1, num(state.childAge, 8));
  const later = Math.max(1, Math.round(num(state.yearsLater, 4)));
  const diff = father - child;
  return { father, child, later, diff, fFuture: father + later, cFuture: child + later };
}

function getIssue(state: MathState): string | null {
  const { diff } = derive(state);
  if (diff <= 0) return '父亲的年龄要比孩子大：请把父亲年龄调大（或孩子年龄调小）。';
  return null;
}

function buildScenes(state: MathState): Scene[] {
  const { father, child, later, diff, fFuture, cFuture } = derive(state);
  return [
    {
      id: 'ag-1',
      caption: `今年父亲 ${fmt(father)} 岁，孩子 ${fmt(child)} 岁，两人相差 ${fmt(father)} − ${fmt(child)} = ${fmt(diff)} 岁。`,
      formula: `年龄差 = ${fmt(father)} − ${fmt(child)} = ${fmt(diff)}`,
      durationMs: 2600,
    },
    {
      id: 'ag-2',
      caption: `过 1 年，孩子长 1 岁，父亲也长 1 岁 —— 两个人都加同样多，差不变。`,
      formula: `两人同时 + 1 → 差不变`,
      durationMs: 2800,
    },
    {
      id: 'ag-3',
      caption: `过 ${fmt(later)} 年：父亲 ${fmt(father)}+${fmt(later)} = ${fmt(fFuture)} 岁，孩子 ${fmt(child)}+${fmt(later)} = ${fmt(cFuture)} 岁，仍然相差 ${fmt(diff)} 岁。`,
      formula: `${fmt(fFuture)} − ${fmt(cFuture)} = ${fmt(diff)}`,
      durationMs: 3200,
    },
    {
      id: 'ag-4',
      caption: `记住：年龄差永远不变。以后遇到「几年后父亲的年龄是孩子的几倍」，先抓住这个不变的差。`,
      formula: `年龄差 ${fmt(diff)} 岁 永远不变`,
      durationMs: 3000,
    },
  ];
}

function AgeScene({ state, step, progress }: StoryboardProps) {
  const { father, child, later, diff, fFuture, cFuture } = derive(state);
  const maxV = Math.max(fFuture, 1);
  const W = 330;
  const x0 = 60;
  const scale = W / maxV;
  const fw = Math.max(2, father * scale);
  const cw = Math.max(2, child * scale);
  const addW = later * scale;

  const addOp = appear(step, 1, progress);
  const futOp = appear(step, 2, progress);
  const ruleOp = appear(step, 3, progress);

  return (
    <g>
      {/* 今年：父亲 */}
      <rect x={x0} y={70} width={Math.max(0, fw)} height={38} rx={8} fill={P.primary} opacity={0.9} />
      <Txt x={x0 + fw / 2} y={95} size={17} fill={P.white}>
        {`父亲 ${fmt(father)}`}
      </Txt>
      {/* 今年：孩子 */}
      <rect x={x0} y={124} width={Math.max(0, cw)} height={38} rx={8} fill={P.amber} opacity={0.9} />
      <Txt x={x0 + cw / 2} y={149} size={17} fill="#78350f">
        {`孩子 ${fmt(child)}`}
      </Txt>

      {/* 年龄差 */}
      <HBracket x1={x0 + cw} x2={x0 + fw} y={180} label={`差 ${fmt(diff)} 岁`} color={P.red} size={17} above={false} />
      <line x1={x0 + cw} y1={124} x2={x0 + cw} y2={200} stroke={P.red} strokeWidth={1.6} strokeDasharray="4 4" />

      {/* 第 2/3 步：两个人都加上同样的 later 年 */}
      <g opacity={addOp} visibility={addOp > 0 ? 'visible' : 'hidden'}>
        <rect x={x0 + fw} y={70} width={addW * (step >= 2 ? 1 : Math.min(1, progress))} height={38} rx={8} fill={P.green} opacity={0.85} />
        <rect x={x0 + cw} y={124} width={addW * (step >= 2 ? 1 : Math.min(1, progress))} height={38} rx={8} fill={P.green} opacity={0.85} />
        <Txt x={x0 + fw + addW / 2} y={95} size={15} fill={P.white}>
          {`+${fmt(later)}`}
        </Txt>
        <Txt x={x0 + cw + addW / 2} y={149} size={15} fill={P.white}>
          {`+${fmt(later)}`}
        </Txt>
      </g>

      {/* 第 3 步：多年后 */}
      <g opacity={futOp} visibility={futOp > 0 ? 'visible' : 'hidden'}>
        <Txt x={x0} y={228} size={17} fill={P.ink} anchor="start">
          {`${fmt(later)} 年后：父亲 ${fmt(fFuture)} 岁，孩子 ${fmt(cFuture)} 岁`}
        </Txt>
        <Txt x={x0} y={256} size={17} fill={P.red} anchor="start">
          {`${fmt(fFuture)} − ${fmt(cFuture)} = ${fmt(diff)}，差还是 ${fmt(diff)} 岁`}
        </Txt>
      </g>

      {/* 第 4 步：结论 */}
      <g opacity={ruleOp} visibility={ruleOp > 0 ? 'visible' : 'hidden'}>
        <rect x={x0} y={278} width={400} height={44} rx={10} fill={P.greenSoft} />
        <Txt x={x0 + 200} y={306} size={18} weight={700} fill="#047857">
          {`年龄差 ${fmt(diff)} 岁 · 永远不变`}
        </Txt>
      </g>
    </g>
  );
}

export const age: StoryboardSpec = {
  title: '年龄问题',
  icon: '👨‍👦',
  subtitle: '两个人同时长岁数，年龄差永远不变',
  buildScenes,
  Component: AgeScene,
  getIssue,
};

export default age;
