'use client';

import React from 'react';
import { P, Txt, fmt } from '../primitives';
import type { Scene, StoryboardSpec } from '../types';
import { jSpec, gv, F, EqBoard, Badge, Pt, Seg, Poly, Axes, curvePath, AngleMark, type P2 } from './kit';

const o = (step: number, at: number, p: number) => gv(step, at, p);

// ── 圆内接四边形 ────────────────────────────────────────────
const circleInscribedQuad = jSpec({
  id: 'circle-inscribed-quad', title: '圆内接四边形', icon: '🔲',
  subtitle: '圆内接四边形的对角互补：∠A + ∠C = 180°；外角 = 内对角',
  scenes: (d) => [
    { id: 'cq-1', caption: `四边形 ABCD 的四个顶点都在 ⊙O 上，∠A = ${fmt(d.A)}°。`, durationMs: 2600 },
    { id: 'cq-2', caption: `∠A 所对的弧是 BD，∠C 所对的弧也是 BD（另一侧）。`, durationMs: 2600 },
    { id: 'cq-3', caption: `两弧合起来是整个圆，所以 ∠A + ∠C = 180°。`, formula: `∠A + ∠C = 180°`, durationMs: 2800 },
    { id: 'cq-4', caption: `∠C = 180° − ${fmt(d.A)}° = ${fmt(d.C)}°；外角也等于它的内对角。`, formula: `∠C = 180° − ${fmt(d.A)}° = ${fmt(d.C)}°`, durationMs: 3000 },
  ],
  Body: ({ d, step, p }) => {
    const ox = 260, oy = 185, R = 110;
    const ang = [-100, 20, 95, 170];
    const pts: P2[] = ang.map((a) => [ox + R * Math.cos((a * Math.PI) / 180), oy + R * Math.sin((a * Math.PI) / 180)]);
    const [A, B, C, D] = pts;
    return (
      <g>
        <circle cx={ox} cy={oy} r={R} fill="none" stroke={P.muted} strokeWidth={2} />
        <Poly pts={pts} fill={P.primarySoft} stroke={P.ink} w={2.5} />
        <Pt x={A[0]} y={A[1]} label="A" color={P.primary} labelDx={-14} labelDy={-4} />
        <Pt x={B[0]} y={B[1]} label="B" color={P.ink} labelDx={12} labelDy={-4} />
        <Pt x={C[0]} y={C[1]} label="C" color={P.ink} labelDx={12} labelDy={14} />
        <Pt x={D[0]} y={D[1]} label="D" color={P.ink} labelDx={-14} labelDy={14} />
        <g {...o(step, 0, p)}>
          <AngleMark v={A} p1={B} p2={D} r={30} label={`${F(d.A)}°`} color={P.primary} size={13} />
        </g>
        <g {...o(step, 1, p)}>
          <Seg a={B} b={D} color={P.amber} w={2} dash="5 4" />
          <Txt x={ox} y={oy + 5} size={13} fill={P.amber}>对角线 BD</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <AngleMark v={C} p1={B} p2={D} r={30} label={`${F(d.C)}°`} color={P.green} size={13} />
        </g>
        <g {...o(step, 2, p)}>
          <Txt x={260} y={336} size={16} fill={P.green}>∠A + ∠C = 180°</Txt>
        </g>
      </g>
    );
  },
});

// ── 二次函数三种表达式 ──────────────────────────────────────
const quadraticFunctionForm = jSpec({
  id: 'quadratic-function-form', title: '二次函数三种表达式', icon: '📉',
  subtitle: '交点式 y = a(x−r₁)(x−r₂) 展开 → 一般式 y = ax² + bx + c',
  scenes: (d) => [
    { id: 'qf-1', caption: `已知抛物线交点式 y = ${fmt(d.a)}(x − ${fmt(d.r1)})(x − ${fmt(d.r2)})。`, durationMs: 2600 },
    { id: 'qf-2', caption: `展开：y = ${fmt(d.a)}x² ${d.b >= 0 ? '+ ' + fmt(d.b) : '− ' + fmt(Math.abs(d.b))}x ${d.c >= 0 ? '+ ' + fmt(d.c) : '− ' + fmt(Math.abs(d.c))}。`, formula: `b = −a(r₁+r₂) = ${fmt(d.b)}`, durationMs: 3000 },
    { id: 'qf-3', caption: `常数项 c = a·r₁·r₂ = ${fmt(d.c)}；抛物线与 x 轴交于 ${fmt(d.r1)} 和 ${fmt(d.r2)}。`, formula: `c = a·r₁·r₂ = ${fmt(d.c)}`, durationMs: 3000 },
    { id: 'qf-4', caption: `顶点式：配方可得 y = a(x − h)² + k，h = (${fmt(d.r1)}+${fmt(d.r2)})÷2 = ${fmt((d.r1 + d.r2) / 2)}。`, formula: `h = (r₁+r₂) ÷ 2 = ${fmt((d.r1 + d.r2) / 2)}`, durationMs: 3200 },
  ],
  Body: ({ d, step, p }) => {
    const ox = 260, oy = 200, sc = 28, r = 5;
    const fn = (x: number) => d.a * (x - d.r1) * (x - d.r2);
    return (
      <g>
        <Axes cx={ox} cy={oy} r={r} scale={sc} />
        <path d={curvePath(fn, -r, r, ox, oy, sc, 5.4)} fill="none" stroke={P.primary} strokeWidth={3} />
        <g {...o(step, 1, p)}>
          <Pt x={ox + d.r1 * sc} y={oy} label={`(${F(d.r1)}, 0)`} color={P.green} labelDy={22} r={4.5} />
          <Pt x={ox + d.r2 * sc} y={oy} label={`(${F(d.r2)}, 0)`} color={P.green} labelDy={22} r={4.5} />
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={260} y={60} size={15} fill={P.amber}>对称轴 x = {F((d.r1 + d.r2) / 2)}</Txt>
        </g>
        <g {...o(step, 2, p)}>
          <Txt x={260} y={332} size={15} fill={P.green}>b = {F(d.b)}，c = {F(d.c)}</Txt>
        </g>
      </g>
    );
  },
});

// ── 最值三宝（压轴）─────────────────────────────────────────
const minPathAdvanced = jSpec({
  id: 'min-path-advanced', title: '最值三宝（压轴）', icon: '👑',
  subtitle: '费马点：等边三角形内一点到三顶点距离和最小 = √3 × 边长（旋转 60° 化折为直）',
  scenes: (d) => [
    { id: 'mp-1', caption: `等边三角形 ABC 的边长为 ${fmt(d.a)}，P 是三角形内一点。`, durationMs: 2600 },
    { id: 'mp-2', caption: `把 △ABP 绕点 B 旋转 60°，点 A 与点 C 重合，P 落到 P′。`, durationMs: 2800 },
    { id: 'mp-3', caption: `旋转后 BP = BP′，∠PBP′ = 60°，所以 △BPP′ 是等边三角形。`, formula: 'BP = BP′ = PP′', durationMs: 3000 },
    { id: 'mp-4', caption: `PA + PB + PC = P′C + P′P + PC ≥ P′C… 当四点共线时最短。`, durationMs: 3000 },
    { id: 'mp-5', caption: `最小值为 √3 × ${fmt(d.a)} ≈ ${fmt(d.sum)}，此时 P 就是费马点（三个张角都是 120°）。`, formula: `最小值 = √3 a ≈ ${fmt(d.sum)}`, durationMs: 3200 },
  ],
  Body: ({ d, step, p }) => {
    const side = Math.min(240, d.a * 22);
    const h = (side * Math.sqrt(3)) / 2;
    const A: P2 = [260, 300 - h], B: P2 = [260 - side / 2, 300], C: P2 = [260 + side / 2, 300];
    const cx0 = (A[0] + B[0] + C[0]) / 3, cy0 = (A[1] + B[1] + C[1]) / 3;
    const Pn: P2 = [cx0, cy0];
    const rot = (q: P2, c: P2, deg: number): P2 => {
      const r = (deg * Math.PI) / 180;
      const dx = q[0] - c[0], dy = q[1] - c[1];
      return [c[0] + dx * Math.cos(r) - dy * Math.sin(r), c[1] + dx * Math.sin(r) + dy * Math.cos(r)];
    };
    const Pp = rot(Pn, B, -60);
    return (
      <g>
        <Poly pts={[A, B, C]} fill={P.primarySoft} stroke={P.ink} w={2.5} />
        <Txt x={A[0]} y={A[1] - 10} size={14} fill={P.ink}>A</Txt>
        <Txt x={B[0] - 14} y={B[1] + 16} size={14} fill={P.ink}>B</Txt>
        <Txt x={C[0] + 14} y={C[1] + 16} size={14} fill={P.ink}>C</Txt>
        <g {...o(step, 0, p)}>
          <Pt x={Pn[0]} y={Pn[1]} label="P" color={P.amber} labelDy={-10} />
          <Seg a={Pn} b={A} color={P.amber} w={2} />
          <Seg a={Pn} b={B} color={P.amber} w={2} />
          <Seg a={Pn} b={C} color={P.amber} w={2} />
        </g>
        <g {...o(step, 1, p)}>
          <Seg a={B} b={Pp} color={P.green} w={2} dash="5 4" />
          <Seg a={C} b={Pp} color={P.green} w={2} dash="5 4" />
          <Pt x={Pp[0]} y={Pp[1]} label="P′" color={P.green} labelDx={12} labelDy={-8} />
        </g>
        <g {...o(step, 2, p)}>
          <Poly pts={[B, Pn, Pp]} fill={P.greenSoft} stroke={P.green} w={2} />
        </g>
        <g {...o(step, 4, p)}>
          <Txt x={260} y={334} size={16} fill={P.green}>PA+PB+PC ≥ √3 a ≈ {F(d.sum)}</Txt>
        </g>
      </g>
    );
  },
});

export const p11Specs: Record<string, StoryboardSpec> = Object.fromEntries([
  circleInscribedQuad, quadraticFunctionForm, minPathAdvanced,
]);
