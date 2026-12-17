'use client';

import React from 'react';
import { P, Txt, HBracket, appear, fmt } from '../primitives';
import type { Scene, StoryboardSpec } from '../types';
import { jSpec, gv, F, EqBoard, Badge, Pt, Seg, Poly, Tri, AngleMark, RightMark, type P2 } from './kit';

const o = (step: number, at: number, p: number) => gv(step, at, p);
const D2R = Math.PI / 180;

// ── 幂的运算 ─────────────────────────────────────────────────
const powerRules = jSpec({
  id: 'power-rules', title: '幂的运算', icon: '🧠',
  subtitle: '同底数幂相乘：指数相加；幂的乘方：指数相乘；积的乘方：每个因式分别乘方',
  scenes: (d) => [
    { id: 'pw-1', caption: `同底数幂相乘：${fmt(d.a)}^${fmt(d.m)} · ${fmt(d.a)}^${fmt(d.n)}，底数不变，指数相加。`, formula: `${fmt(d.a)}^${fmt(d.m)} · ${fmt(d.a)}^${fmt(d.n)} = ${fmt(d.a)}^${fmt(d.add)}`, durationMs: 2800 },
    { id: 'pw-2', caption: `所以结果是 ${fmt(d.a)}^${fmt(d.add)} = ${fmt(d.v1)}。`, formula: `aᵐ · aⁿ = aᵐ⁺ⁿ`, durationMs: 2400 },
    { id: 'pw-3', caption: `幂的乘方：(${fmt(d.a)}^${fmt(d.m)})^${fmt(d.n)}，底数不变，指数相乘 ${fmt(d.m)}×${fmt(d.n)} = ${fmt(d.mul)}。`, formula: `(${fmt(d.a)}^${fmt(d.m)})^${fmt(d.n)} = ${fmt(d.a)}^${fmt(d.mul)} = ${fmt(d.v2)}`, durationMs: 3000 },
    { id: 'pw-4', caption: `积的乘方：每个因式分别乘方，再把结果相乘；a⁰ = 1（a ≠ 0），a⁻ⁿ = 1/aⁿ。`, formula: '(ab)ⁿ = aⁿbⁿ', durationMs: 2800 },
  ],
  Body: ({ d, step, p }) => {
    const a = d.a, m = d.m, n = d.n;
    const box = (x: number, y: number, base: number, exp: number, color: string, label?: string) => (
      <g>
        <rect x={x} y={y} width={64} height={54} rx={10} fill={P.white} stroke={color} strokeWidth={2.5} />
        <Txt x={x + 28} y={y + 38} size={26} fill={color}>{F(base)}</Txt>
        <Txt x={x + 50} y={y + 20} size={17} fill={color}>{F(exp)}</Txt>
        {label ? <Txt x={x + 32} y={y + 76} size={13} fill={P.muted}>{label}</Txt> : null}
      </g>
    );
    return (
      <g>
        <g {...o(step, 0, p)}>
          {box(70, 60, a, m, P.primary, '底数 ' + F(a))}
          <Txt x={160} y={95} size={26} fill={P.ink}>·</Txt>
          {box(180, 60, a, n, P.primary)}
          <Txt x={268} y={95} size={26} fill={P.ink}>=</Txt>
          {box(300, 60, a, m + n, P.green, '指数相加')}
        </g>
        <g {...o(step, 2, p)}>
          <Txt x={260} y={180} size={19} fill={P.amber}>({F(a)}^{F(m)})^{F(n)} = {F(a)}^{F(m * n)} = {F(d.v2)}</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={260} y={218} size={18} fill={P.primary}>(ab)ⁿ = aⁿ · bⁿ　　a⁰ = 1（a≠0）　　a⁻ⁿ = 1/aⁿ</Txt>
        </g>
        <EqBoard
          step={step}
          p={p}
          y0={280}
          gap={40}
          size={19}
          lines={[
            { text: `aᵐ · aⁿ = aᵐ⁺ⁿ：${F(a)}^${F(m)} · ${F(a)}^${F(n)} = ${F(a)}^${F(m + n)} = ${F(d.v1)}`, at: 1, color: P.green },
            { text: `(aᵐ)ⁿ = aᵐⁿ：(${F(a)}^${F(m)})^${F(n)} = ${F(a)}^${F(m * n)} = ${F(d.v2)}`, at: 2, color: P.green },
          ]}
        />
      </g>
    );
  },
});

// ── 乘法公式 ─────────────────────────────────────────────────
const multiplicationIdentity = jSpec({
  id: 'multiplication-identity', title: '乘法公式（平方差·完全平方）', icon: '🟦',
  subtitle: '(a+b)² = a² + 2ab + b²（面积拼图）；(a+b)(a−b) = a² − b²',
  scenes: (d) => [
    { id: 'mi-1', caption: `画一个边长为 (a + b) 的正方形，它的面积是 (a + b)²。`, durationMs: 2200 },
    { id: 'mi-2', caption: `把它切成四块：a²、ab、ab、b²。`, formula: `S = a² + ab + ab + b²`, durationMs: 2600 },
    { id: 'mi-3', caption: `四块面积加起来就是 (a + b)² = a² + 2ab + b² = ${fmt(d.sum)}。`, formula: `(${fmt(d.a)} + ${fmt(d.b)})² = ${fmt(d.sq)} + ${fmt(d.twoab)} + ${fmt(d.b2)} = ${fmt(d.sum)}`, durationMs: 3000 },
    { id: 'mi-4', caption: `平方差公式：(${fmt(d.a)} + ${fmt(d.b)})(${fmt(d.a)} − ${fmt(d.b)}) = ${fmt(d.a)}² − ${fmt(d.b)}² = ${fmt(d.sq)} − ${fmt(d.b2)} = ${fmt(d.diff)}。`, formula: '(a + b)(a − b) = a² − b²', durationMs: 3000 },
  ],
  Body: ({ d, step, p }) => {
    const S = 168, Sx = 34, Sy = 78;
    const aw = S * (d.a / (d.a + d.b)), bw = S - aw;
    const a2 = aw * (aw / S) * S / S; // placeholder to keep simple geometry: split proportionally in both directions
    const aH = S * (d.a / (d.a + d.b));
    const cellFill = { p: P.primarySoft, a: P.amberSoft, b: P.greenSoft };
    return (
      <g>
        <g {...o(step, 0, p)}>
          <rect x={Sx} y={Sy} width={S} height={S} fill={P.white} stroke={P.ink} strokeWidth={2.5} />
          <HBracket x1={Sx} x2={Sx + S} y={Sy - 14} label={`a + b = ${F(d.a + d.b)}`} color={P.ink} size={15} />
        </g>
        <g {...o(step, 1, p)}>
          <rect x={Sx} y={Sy} width={aw} height={aH} fill={cellFill.p} stroke={P.white} strokeWidth={2} />
          <rect x={Sx + aw} y={Sy} width={bw} height={aH} fill={cellFill.a} stroke={P.white} strokeWidth={2} />
          <rect x={Sx} y={Sy + aH} width={aw} height={S - aH} fill={cellFill.a} stroke={P.white} strokeWidth={2} />
          <rect x={Sx + aw} y={Sy + aH} width={bw} height={S - aH} fill={cellFill.b} stroke={P.white} strokeWidth={2} />
          <Txt x={Sx + aw / 2} y={Sy + aH / 2 + 5} size={17} fill={P.primary}>a²</Txt>
          <Txt x={Sx + aw + bw / 2} y={Sy + aH / 2 + 5} size={16} fill={P.amber}>ab</Txt>
          <Txt x={Sx + aw / 2} y={Sy + aH + (S - aH) / 2 + 5} size={16} fill={P.amber}>ab</Txt>
          <Txt x={Sx + aw + bw / 2} y={Sy + aH + (S - aH) / 2 + 5} size={17} fill={P.green}>b²</Txt>
        </g>
        <g {...o(step, 2, p)}>
          <Txt x={360} y={128} size={19} fill={P.primary}>(a + b)² = a² + 2ab + b²</Txt>
          <Txt x={360} y={162} size={17} fill={P.ink}>= {F(d.sq)} + {F(d.twoab)} + {F(d.b2)}</Txt>
          <Txt x={360} y={194} size={20} fill={P.green}>= {F(d.sum)}</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={360} y={244} size={19} fill={P.amber}>(a + b)(a − b) = a² − b²</Txt>
          <Txt x={360} y={276} size={17} fill={P.ink}>= {F(d.sq)} − {F(d.b2)} = {F(d.diff)}</Txt>
        </g>
        {step < 3 ? <Txt x={360} y={250} size={14} fill={P.muted}>a = {F(d.a)}，b = {F(d.b)}</Txt> : null}
      </g>
    );
  },
});

// ── 三线八角·平行线 ──────────────────────────────────────────
function parallelGeom(_d: Record<string, number>): { P: P2; Q: P2 } {
  return { P: [300, 100], Q: [215, 255] };
}

const parallelLines = jSpec({
  id: 'parallel-lines', title: '三线八角·平行线判定与性质', icon: '∥',
  subtitle: '两直线平行 ⇒ 同位角相等、内错角相等、同旁内角互补',
  scenes: (d) => [
    { id: 'pl-1', caption: `两条平行线被第三条直线所截，得到 8 个角。已知一个同位角是 ${fmt(d.angle)}°。`, durationMs: 2600 },
    { id: 'pl-2', caption: `两直线平行 ⇒ 同位角相等：另一个同位角也是 ${fmt(d.angle)}°。`, formula: `同位角相等 ⇔ 两直线平行`, durationMs: 2800 },
    { id: 'pl-3', caption: `两直线平行 ⇒ 内错角相等：内错角 = ${fmt(d.alt)}°。`, formula: `内错角 = ${fmt(d.alt)}°`, durationMs: 2600 },
    { id: 'pl-4', caption: `两直线平行 ⇒ 同旁内角互补：同旁内角 = 180° − ${fmt(d.angle)}° = ${fmt(d.same)}°。`, formula: `同旁内角 = ${fmt(d.same)}°（两角和 = 180°）`, durationMs: 3000 },
  ],
  Body: ({ d, step, p }) => {
    const { P: PP, Q: QQ } = parallelGeom(d);
    const upP: P2 = [PP[0] + 70, PP[1] - 80];
    const downQ: P2 = [QQ[0] - 70, QQ[1] + 80];
    const E = (x: number, y: number): P2 => [x, y];
    return (
      <g>
        <line x1={60} y1={PP[1]} x2={460} y2={PP[1]} stroke={P.ink} strokeWidth={3} />
        <line x1={60} y1={QQ[1]} x2={460} y2={QQ[1]} stroke={P.ink} strokeWidth={3} />
        <line x1={QQ[0] - 60} y1={QQ[1] + 80} x2={PP[0] + 60} y2={PP[1] - 80} stroke={P.ink} strokeWidth={2.5} />
        <Txt x={466} y={PP[1] + 5} size={14} fill={P.muted}>l₁</Txt>
        <Txt x={466} y={QQ[1] + 5} size={14} fill={P.muted}>l₂</Txt>
        <Txt x={120} y={230} size={14} fill={P.muted}>l₁ ∥ l₂</Txt>
        <g {...o(step, 0, p)}>
          <AngleMark v={PP} p1={E(460, PP[1])} p2={upP} r={30} label={`${F(d.angle)}°`} color={P.primary} size={15} />
        </g>
        <g {...o(step, 1, p)}>
          <AngleMark v={QQ} p1={E(460, QQ[1])} p2={[QQ[0] + 70, QQ[1] - 80]} r={30} label={`${F(d.angle)}°`} color={P.primary} size={15} />
        </g>
        <g {...o(step, 2, p)}>
          <AngleMark v={PP} p1={E(60, PP[1])} p2={downQ} r={34} label={`${F(d.alt)}°`} color={P.green} size={15} />
          <Txt x={260} y={330} size={17} fill={P.green}>内错角相等：∠ = {F(d.alt)}°</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <AngleMark v={PP} p1={E(460, PP[1])} p2={downQ} r={44} label={`${F(d.same)}°`} color={P.amber} size={15} />
          <Txt x={260} y={330} size={17} fill={P.amber}>同旁内角互补：{F(d.angle)}° + {F(d.same)}° = 180°</Txt>
        </g>
      </g>
    );
  },
});

// ── 平行线拐点模型 ───────────────────────────────────────────
const parallelBend = jSpec({
  id: 'parallel-bend', title: '平行线拐点模型', icon: '🦵',
  subtitle: '过拐点作平行线：猪蹄型 ∠E = ∠A + ∠C；铅笔头型三角和 360°',
  scenes: (d) => [
    { id: 'pb-1', caption: `AB ∥ CD，点 E 在两条平行线之间，∠A = ${fmt(d.A)}°，∠C = ${fmt(d.C)}°。`, durationMs: 2600 },
    { id: 'pb-2', caption: `过拐点 E 作 EF ∥ AB，那么 EF 也平行于 CD。`, durationMs: 2400 },
    { id: 'pb-3', caption: `内错角相等：∠AEF = ∠A = ${fmt(d.A)}°，∠CEF = ∠C = ${fmt(d.C)}°。`, durationMs: 3000 },
    { id: 'pb-4', caption: `所以 ∠AEC = ∠A + ∠C = ${fmt(d.A)}° + ${fmt(d.C)}° = ${fmt(d.E)}°。`, formula: `∠E = ∠A + ∠C = ${fmt(d.E)}°`, durationMs: 3000 },
    { id: 'pb-5', caption: `另一类「铅笔头」型：三个角相加 = 360°，即 ∠E = 360° − (∠A + ∠C) = ${fmt(d.pencil)}°。`, formula: `∠E + ∠A + ∠C = 360°`, durationMs: 3000 },
  ],
  Body: ({ d, step, p }) => {
    const A: P2 = [110, 88], B: P2 = [450, 88], C: P2 = [250, 280], D: P2 = [60, 280];
    const E: P2 = [370, 186], Fp: P2 = [110, 186];
    return (
      <g>
        <Seg a={A} b={B} color={P.ink} w={3} />
        <Seg a={D} b={C} color={P.ink} w={3} />
        <Seg a={A} b={E} color={P.primary} w={2.5} />
        <Seg a={C} b={E} color={P.primary} w={2.5} />
        <Pt x={A[0]} y={A[1]} label="A" labelDy={-12} />
        <Pt x={B[0]} y={B[1]} label="B" labelDy={-12} r={3} color={P.muted} />
        <Pt x={C[0]} y={C[1]} label="C" labelDy={16} />
        <Pt x={D[0]} y={D[1]} label="D" labelDy={16} r={3} color={P.muted} />
        <Pt x={E[0]} y={E[1]} label="E" labelDx={14} labelDy={4} color={P.amber} />
        <g {...o(step, 0, p)}>
          <AngleMark v={A} p1={B} p2={E} r={30} label={`${F(d.A)}°`} color={P.primary} size={15} />
          <AngleMark v={C} p1={D} p2={E} r={30} label={`${F(d.C)}°`} color={P.primary} size={15} />
        </g>
        <g {...o(step, 1, p)}>
          <Seg a={E} b={Fp} color={P.green} w={2.5} dash="7 5" />
          <Txt x={Fp[0] - 8} y={Fp[1] - 8} size={15} fill={P.green}>F</Txt>
          <Txt x={170} y={182} size={14} fill={P.green}>EF ∥ AB ∥ CD</Txt>
        </g>
        <g {...o(step, 2, p)}>
          <AngleMark v={E} p1={Fp} p2={A} r={26} label={`${F(d.A)}°`} color={P.green} size={14} />
          <AngleMark v={E} p1={Fp} p2={C} r={44} label={`${F(d.C)}°`} color={P.amber} size={14} />
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={420} y={230} size={18} fill={P.green}>∠AEC = {F(d.E)}°</Txt>
        </g>
        <g {...o(step, 4, p)}>
          <rect x={74} y={300} width={372} height={42} rx={10} fill={P.amberSoft} stroke={P.amber} strokeWidth={1.5} />
          <Txt x={260} y={327} size={16} fill={P.amber}>铅笔头型：∠E + ∠A + ∠C = 360°（∠E = {F(d.pencil)}°）</Txt>
        </g>
      </g>
    );
  },
});

// ── 三角形边角关系 ───────────────────────────────────────────
function triFromAngles(A: number, B: number, C: number) {
  const Bp: P2 = [130, 276], Cp: P2 = [390, 276], BC = 260;
  const AB = (BC * Math.sin(C * D2R)) / Math.sin(A * D2R);
  const k = Math.min(1, (Bp[1] - 46) / Math.max(1e-6, AB * Math.sin(B * D2R)));
  const Ap: P2 = [Bp[0] + Math.cos(B * D2R) * AB * k, Bp[1] - Math.sin(B * D2R) * AB * k];
  return { A: Ap, B: Bp, C: Cp };
}

const triangleAngles = jSpec({
  id: 'triangle-angles', title: '三角形边角关系', icon: '🔺',
  subtitle: '内角和 180°；外角 = 不相邻两内角之和；两边之和大于第三边',
  scenes: (d) => [
    { id: 'ta-1', caption: `在 △ABC 中，∠A = ${fmt(d.A)}°，∠B = ${fmt(d.B)}°。`, durationMs: 2200 },
    { id: 'ta-2', caption: `内角和 180°：∠C = 180° − ${fmt(d.A)}° − ${fmt(d.B)}° = ${fmt(d.C)}°。`, formula: `∠A + ∠B + ∠C = 180°`, durationMs: 2800 },
    { id: 'ta-3', caption: `延长 BC 到 D：∠A 处的外角 ∠ACD = ∠A + ∠B = ${fmt(d.outer)}°（不相邻两内角之和）。`, formula: `外角 = 不相邻两内角之和 = ${fmt(d.outer)}°`, durationMs: 3000 },
    { id: 'ta-4', caption: `边的性质：两边之和大于第三边，大角对大边。`, formula: `AB + AC > BC`, durationMs: 2400 },
  ],
  issue: (d) => (d.A + d.B >= 180 ? '两个角加起来要小于 180°：请把 ∠A 或 ∠B 调小。' : null),
  Body: ({ d, step, p }) => {
    const { A, B, C } = triFromAngles(d.A, d.B, d.C);
    const D: P2 = [C[0] + 60, C[1]];
    return (
      <g>
        <Poly pts={[A, B, C]} fill={P.primarySoft} stroke={P.ink} w={2.5} />
        <Txt x={A[0]} y={A[1] - 10} size={15} fill={P.ink}>A</Txt>
        <Txt x={B[0] - 12} y={B[1] + 18} size={15} fill={P.ink}>B</Txt>
        <Txt x={C[0] + 10} y={C[1] + 18} size={15} fill={P.ink}>C</Txt>
        <g {...o(step, 0, p)}>
          <AngleMark v={A} p1={B} p2={C} r={26} label={`${F(d.A)}°`} color={P.primary} size={14} />
          <AngleMark v={B} p1={A} p2={C} r={26} label={`${F(d.B)}°`} color={P.primary} size={14} />
        </g>
        <g {...o(step, 1, p)}>
          <AngleMark v={C} p1={A} p2={B} r={26} label={`${F(d.C)}°`} color={P.green} size={14} />
          <Txt x={260} y={320} size={18} fill={P.green}>∠A + ∠B + ∠C = {F(d.A)}° + {F(d.B)}° + {F(d.C)}° = 180°</Txt>
        </g>
        <g {...o(step, 2, p)}>
          <Seg a={C} b={D} color={P.muted} w={2.5} dash="6 4" />
          <Pt x={D[0]} y={D[1]} label="D" labelDy={18} r={3} color={P.muted} />
          <AngleMark v={C} p1={A} p2={D} r={34} label={`${F(d.outer)}°`} color={P.amber} size={14} />
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={260} y={344} size={15} fill={P.muted}>大角对大边：∠C 最大 ⇒ AB 最长；两边之和 &gt; 第三边</Txt>
        </g>
      </g>
    );
  },
});

// ── 全等三角形判定 ───────────────────────────────────────────
function sasTri(ax: number, ay: number, a: number, b: number, ang: number, s = 14): { A: P2; B: P2; C: P2 } {
  const A: P2 = [ax, ay];
  const B: P2 = [ax + a * s, ay];
  const C: P2 = [ax + Math.cos(ang * D2R) * b * s, ay - Math.sin(ang * D2R) * b * s];
  return { A, B, C };
}

const congruentTriangles = jSpec({
  id: 'congruent-triangles', title: '全等三角形判定', icon: '🔁',
  subtitle: 'SSS / SAS / ASA / AAS / HL：对应边、对应角分别相等',
  scenes: (d) => [
    { id: 'ct-1', caption: `△ABC 和 △DEF 中，AB = DE = ${fmt(d.a)}，AC = DF = ${fmt(d.b)}。`, durationMs: 2400 },
    { id: 'ct-2', caption: `夹角 ∠A = ∠D = ${fmt(d.angle)}°——两边及其夹角分别相等。`, durationMs: 2600 },
    { id: 'ct-3', caption: `满足 SAS，所以 △ABC ≌ △DEF。`, formula: `AB = DE，∠A = ∠D，AC = DF ⇒ △ABC ≌ △DEF（SAS）`, durationMs: 2800 },
    { id: 'ct-4', caption: `全等三角形对应边相等：BC = EF = ${fmt(d.bc)}。`, formula: `BC = EF = ${fmt(d.bc)}`, durationMs: 2600 },
    { id: 'ct-5', caption: `判定方法：SSS、SAS、ASA、AAS；直角三角形还可以用 HL（斜边和一条直角边）。`, durationMs: 2800 },
  ],
  Body: ({ d, step, p }) => {
    const t1 = sasTri(60, 240, d.a, d.b, d.angle);
    const t2 = sasTri(290, 240, d.a, d.b, d.angle);
    const label = (t: { A: P2; B: P2; C: P2 }, n: string, color = P.ink) => (
      <>
        <Txt x={t.A[0] - 10} y={t.A[1] + 18} size={15} fill={color}>{n[0]}</Txt>
        <Txt x={t.B[0]} y={t.B[1] + 20} size={15} fill={color}>{n[1]}</Txt>
        <Txt x={t.C[0]} y={t.C[1] - 10} size={15} fill={color}>{n[2]}</Txt>
      </>
    );
    return (
      <g>
        <Poly pts={[t1.A, t1.B, t1.C]} fill={P.primarySoft} stroke={P.primary} w={2.5} />
        <Poly pts={[t2.A, t2.B, t2.C]} fill={P.amberSoft} stroke={P.amber} w={2.5} />
        {label(t1, 'ABC')}
        {label(t2, 'DEF')}
        {/* 边标记：AB/DE 一杠，AC/DF 两杠 */}
        <Txt x={(t1.A[0] + t1.B[0]) / 2} y={t1.A[1] - 8} size={13} fill={P.primary}>AB={F(d.a)}</Txt>
        <Txt x={(t2.A[0] + t2.B[0]) / 2} y={t2.A[1] - 8} size={13} fill={P.amber}>DE={F(d.a)}</Txt>
        <g {...o(step, 1, p)}>
          <AngleMark v={t1.A} p1={t1.B} p2={t1.C} r={28} label={`${F(d.angle)}°`} color={P.red} size={13} />
          <AngleMark v={t2.A} p1={t2.B} p2={t2.C} r={28} label={`${F(d.angle)}°`} color={P.red} size={13} />
        </g>
        <g {...o(step, 2, p)}>
          <Txt x={260} y={300} size={18} fill={P.green}>△ABC ≌ △DEF（SAS）</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={260} y={330} size={16} fill={P.primary}>BC = EF = {F(d.bc)}</Txt>
        </g>
        <g {...o(step, 4, p)}>
          <Txt x={260} y={74} size={16} fill={P.muted}>SSS · SAS · ASA · AAS · HL（直角三角形）</Txt>
        </g>
      </g>
    );
  },
});

// ── 手拉手模型 ───────────────────────────────────────────────
const handInHand = jSpec({
  id: 'hand-in-hand', title: '手拉手模型', icon: '🤝',
  subtitle: '共顶点的两个等腰三角形（顶角相等）⇒ 旋转全等：BD = CE，夹角 = 顶角',
  scenes: (d) => [
    { id: 'hh-1', caption: `△ABC 与 △ADE 都是等腰三角形，顶角 ∠BAC = ∠DAE = ${fmt(d.theta)}°。`, durationMs: 2600 },
    { id: 'hh-2', caption: `连接 BD、CE：AB = AC，AD = AE，∠BAD = ∠CAE ⇒ △ABD ≌ △ACE（SAS）。`, durationMs: 3200 },
    { id: 'hh-3', caption: `全等三角形对应边相等：BD = CE = ${fmt(d.bd)}。`, formula: `BD = CE`, durationMs: 2600 },
    { id: 'hh-4', caption: `BD 与 CE 的夹角等于顶角 θ = ${fmt(d.theta)}°。`, formula: `夹角 = ∠BAC = ${fmt(d.theta)}°`, durationMs: 2800 },
  ],
  Body: ({ d, step, p }) => {
    const A: P2 = [200, 265];
    const th = d.theta;
    const L = 130, L2 = 95, delta = 34;
    const pt = (deg: number, r: number): P2 => [A[0] + r * Math.cos(deg * D2R), A[1] - r * Math.sin(deg * D2R)];
    const B = pt(76, L), C = pt(76 - th, L);
    const Dp = pt(76 - delta, L2), E = pt(76 - delta - th, L2);
    return (
      <g>
        <Poly pts={[A, B, C]} fill={P.primarySoft} stroke={P.primary} w={2.5} />
        <Poly pts={[A, Dp, E]} fill={P.amberSoft} stroke={P.amber} w={2.5} />
        <Txt x={A[0] - 6} y={A[1] + 22} size={15} fill={P.ink}>A</Txt>
        <Txt x={B[0] + 8} y={B[1] - 6} size={15} fill={P.primary}>B</Txt>
        <Txt x={C[0]} y={C[1] - 10} size={15} fill={P.primary}>C</Txt>
        <Txt x={Dp[0] + 8} y={Dp[1]} size={15} fill={P.amber}>D</Txt>
        <Txt x={E[0] - 6} y={E[1] + 4} size={15} fill={P.amber}>E</Txt>
        <AngleMark v={A} p1={B} p2={C} r={26} label={`${F(th)}°`} color={P.primary} size={13} />
        <g {...o(step, 1, p)}>
          <Seg a={B} b={Dp} color={P.green} w={3} />
          <Seg a={C} b={E} color={P.green} w={3} />
        </g>
        <g {...o(step, 2, p)}>
          <Txt x={430} y={130} size={17} fill={P.green}>BD = CE</Txt>
          <Txt x={430} y={158} size={14} fill={P.muted}>（{F(d.bd)}）</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={430} y={214} size={17} fill={P.amber}>夹角 = θ</Txt>
          <Txt x={430} y={242} size={15} fill={P.amber}>= {F(th)}°</Txt>
        </g>
        <g {...o(step, 1, p)}>
          <Txt x={260} y={336} size={16} fill={P.primary}>△ABD ≌ △ACE（SAS）</Txt>
        </g>
      </g>
    );
  },
});

// ── 一线三等角（K 字型） ──────────────────────────────────────
const kLineAngle = jSpec({
  id: 'k-line-angle', title: '一线三等角（K 字型）', icon: '📏',
  subtitle: '一条直线上三个直角 ⇒ △ABP ∽ △PCE，AB/PC = BP/CE',
  scenes: (d) => [
    { id: 'kl-1', caption: `B、P、C 在一条直线上，AB ⊥ BC，CE ⊥ BC，AP ⊥ PE（一线三垂直）。`, durationMs: 2800 },
    { id: 'kl-2', caption: `同角的余角相等：∠BAP = ∠EPC，又 ∠B = ∠C = 90° ⇒ △ABP ∽ △PCE。`, formula: `∠BAP = ∠EPC（同角的余角相等）`, durationMs: 3200 },
    { id: 'kl-3', caption: `相似对应边成比例：AB ÷ PC = BP ÷ CE。`, formula: `AB/PC = BP/CE`, durationMs: 2600 },
    { id: 'kl-4', caption: `所以 PC = AB × CE ÷ BP = ${fmt(d.a)} × ${fmt(d.c)} ÷ ${fmt(d.b)} = ${fmt(d.pc)}。`, formula: `PC = ${fmt(d.pc)}`, durationMs: 3000 },
  ],
  Body: ({ d, step, p }) => {
    const B: P2 = [80, 270];
    const bpPx = 70 + d.b * 12, abPx = 50 + d.a * 10, cePx = 50 + d.c * 10;
    const pcPx = Math.max(30, Math.min(200, bpPx * (d.pc / d.b)));
    const Pp: P2 = [B[0] + bpPx, 270];
    const C: P2 = [Pp[0] + pcPx, 270];
    const A: P2 = [B[0], 270 - abPx];
    const E: P2 = [C[0], 270 - cePx];
    return (
      <g>
        <Seg a={B} b={C} color={P.ink} w={3} />
        <Seg a={B} b={A} color={P.primary} w={2.5} />
        <Seg a={Pp} b={A} color={P.primary} w={2.5} />
        <Seg a={Pp} b={E} color={P.amber} w={2.5} />
        <Seg a={C} b={E} color={P.amber} w={2.5} />
        <Pt x={B[0]} y={B[1]} label="B" labelDy={18} />
        <Pt x={Pp[0]} y={Pp[1]} label="P" labelDy={18} color={P.amber} />
        <Pt x={C[0]} y={C[1]} label="C" labelDy={18} />
        <Pt x={A[0]} y={A[1]} label={`A (${F(d.a)})`} labelDy={-12} color={P.primary} />
        <Pt x={E[0]} y={E[1]} label={`E (${F(d.c)})`} labelDy={-12} color={P.amber} />
        <RightMark v={B} p1={A} p2={Pp} size={12} />
        <RightMark v={C} p1={Pp} p2={E} size={12} />
        <RightMark v={Pp} p1={A} p2={E} size={12} color={P.green} />
        <Txt x={(B[0] + Pp[0]) / 2} y={B[1] + 34} size={13} fill={P.muted}>BP={F(d.b)}</Txt>
        <g {...o(step, 1, p)}>
          <AngleMark v={A} p1={B} p2={Pp} r={24} label="" color={P.green} />
          <AngleMark v={Pp} p1={E} p2={C} r={24} label="" color={P.green} />
          <Txt x={300} y={84} size={16} fill={P.green}>∠BAP = ∠EPC</Txt>
        </g>
        <g {...o(step, 2, p)}>
          <Txt x={330} y={320} size={17} fill={P.primary}>AB/PC = BP/CE</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={260} y={348} size={17} fill={P.green}>PC = {F(d.a)}×{F(d.c)}÷{F(d.b)} = {F(d.pc)}</Txt>
        </g>
      </g>
    );
  },
});

// ── 倍长中线 ────────────────────────────────────────────────
const doubleMedian = jSpec({
  id: 'double-median', title: '倍长中线', icon: '↔️',
  subtitle: '延长中线一倍构造全等：AB + AC > 2AD',
  scenes: (d) => [
    { id: 'dm-1', caption: `△ABC 中，AD 是 BC 边上的中线：BD = DC。`, durationMs: 2400 },
    { id: 'dm-2', caption: `延长 AD 到 E，使 DE = AD，连接 CE——这就是「倍长中线」。`, durationMs: 2800 },
    { id: 'dm-3', caption: `△ABD ≌ △ECD（SAS）：BD = CD，∠ADB = ∠EDC，AD = ED ⇒ CE = AB = ${fmt(d.ab)}。`, formula: `CE = AB = ${fmt(d.ab)}`, durationMs: 3200 },
    { id: 'dm-4', caption: `在 △ACE 中，AC + CE > AE ⇒ ${fmt(d.ac)} + ${fmt(d.ab)} > 2AD = ${fmt(d.ae)}。`, formula: `AB + AC > 2AD`, durationMs: 3200 },
  ],
  issue: (d) => (d.ok ? null : '这样的三边组不成三角形：需要 |AB−AC| < 2AD < AB+AC。'),
  Body: ({ d, step, p }) => {
    const A: P2 = [235, 62], B: P2 = [110, 200], C: P2 = [400, 200], Dm: P2 = [255, 200];
    const E = (d.ae ? [2 * Dm[0] - A[0], Math.min(340, 2 * Dm[1] - A[1])] : [275, 338]) as P2;
    return (
      <g>
        <Poly pts={[A, B, C]} fill={P.primarySoft} stroke={P.ink} w={2.5} />
        <Seg a={A} b={Dm} color={P.primary} w={3} />
        <Pt x={A[0]} y={A[1]} label="A" labelDy={-10} />
        <Pt x={B[0]} y={B[1]} label="B" labelDy={18} />
        <Pt x={C[0]} y={C[1]} label="C" labelDy={18} />
        <Pt x={Dm[0]} y={Dm[1]} label="D" labelDy={18} color={P.primary} />
        <Txt x={(B[0] + Dm[0]) / 2} y={214} size={12} fill={P.muted}>BD</Txt>
        <Txt x={(Dm[0] + C[0]) / 2} y={214} size={12} fill={P.muted}>DC</Txt>
        <g {...o(step, 1, p)}>
          <Seg a={Dm} b={E} color={P.amber} w={2.5} dash="7 4" />
          <Seg a={C} b={E} color={P.amber} w={2.5} />
          <Pt x={E[0]} y={E[1]} label="E" labelDy={18} color={P.amber} />
        </g>
        <g {...o(step, 2, p)}>
          <Poly pts={[A, B, Dm]} fill={P.greenSoft} stroke={P.green} w={2} />
          <Poly pts={[E, C, Dm]} fill={P.greenSoft} stroke={P.green} w={2} />
          <Txt x={420} y={110} size={15} fill={P.green}>CE = AB = {F(d.ab)}</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={260} y={344} size={17} fill={P.primary}>{F(d.ac)} + {F(d.ab)} = {F(d.ac + d.ab)} &gt; 2AD = {F(d.ae)}</Txt>
        </g>
      </g>
    );
  },
});

// ── 轴对称与垂直平分线 ───────────────────────────────────────
const axialSymmetry = jSpec({
  id: 'axial-symmetry', title: '轴对称与垂直平分线', icon: '🪞',
  subtitle: '对称轴垂直平分对应点的连线；垂直平分线上的点到两端距离相等',
  scenes: (d) => [
    { id: 'ax-1', caption: `直线 l 是对称轴，点 A 到 l 的距离是 ${fmt(d.d)}。`, durationMs: 2200 },
    { id: 'ax-2', caption: `作 A 关于 l 的对称点 A′：l 垂直平分 AA′，AA′ = 2d = ${fmt(d.aa)}。`, formula: `AA′ = 2d = ${fmt(d.aa)}`, durationMs: 2800 },
    { id: 'ax-3', caption: `对称轴 l ⊥ AA′，且交点 M 是 AA′ 的中点。`, durationMs: 2400 },
    { id: 'ax-4', caption: `在 l 上任取一点 P：PA = PA′——垂直平分线上的点到线段两端距离相等。`, formula: `PA = PA′`, durationMs: 3000 },
  ],
  Body: ({ d, step, p }) => {
    const axisX = 260, yA = 130, yB = 265;
    const dx = Math.min(150, 26 * d.d);
    const A: P2 = [axisX - dx, yA], A2: P2 = [axisX + dx, yA];
    const M: P2 = [axisX, yA];
    const Pp: P2 = [axisX, yB];
    return (
      <g>
        <line x1={axisX} y1={34} x2={axisX} y2={336} stroke={P.primary} strokeWidth={2.5} strokeDasharray="8 6" />
        <Txt x={axisX + 12} y={46} size={15} fill={P.primary}>l</Txt>
        <g {...o(step, 0, p)}>
          <Pt x={A[0]} y={A[1]} label="A" labelDy={-10} />
          <HBracket x1={A[0]} x2={axisX} y={yA - 30} label={`d = ${F(d.d)}`} color={P.muted} size={14} />
        </g>
        <g {...o(step, 1, p)}>
          <Pt x={A2[0]} y={A2[1]} label="A′" labelDy={-10} color={P.amber} />
          <Seg a={A} b={A2} color={P.amber} w={2} dash="5 4" />
          <Txt x={axisX} y={yA + 30} size={15} fill={P.amber}>AA′ = {F(d.aa)}</Txt>
        </g>
        <g {...o(step, 2, p)}>
          <RightMark v={M} p1={A} p2={[axisX, yA - 20]} size={12} />
          <Txt x={M[0] + 26} y={yA - 14} size={13} fill={P.muted}>中点</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Seg a={Pp} b={A} color={P.green} w={2.5} />
          <Seg a={Pp} b={A2} color={P.green} w={2.5} />
          <Pt x={Pp[0]} y={Pp[1]} label="P" labelDx={14} labelDy={4} color={P.green} />
          <Txt x={Pp[0] - 70} y={210} size={14} fill={P.green}>PA</Txt>
          <Txt x={Pp[0] + 56} y={210} size={14} fill={P.green}>PA′</Txt>
          <Txt x={260} y={330} size={17} fill={P.green}>PA = PA′ = {F(d.mdist)}</Txt>
        </g>
      </g>
    );
  },
});

// ── 等腰三角形·三线合一 ──────────────────────────────────────
const isoscelesTriangle = jSpec({
  id: 'isosceles-triangle', title: '等腰三角形·三线合一', icon: '📐',
  subtitle: '等边对等角；顶角平分线 = 底边中线 = 底边高',
  scenes: (d) => [
    { id: 'is-1', caption: `等腰 △ABC 中，AB = AC，顶角 ∠A = ${fmt(d.apex)}°。`, durationMs: 2400 },
    { id: 'is-2', caption: `等边对等角：∠B = ∠C = (180° − ${fmt(d.apex)}°) ÷ 2 = ${fmt(d.base)}°。`, formula: `∠B = ∠C = ${fmt(d.base)}°`, durationMs: 2800 },
    { id: 'is-3', caption: `作顶角平分线 AD：三线合一，AD 也是底边 BC 的中线和高。`, durationMs: 2600 },
    { id: 'is-4', caption: `所以 BD = DC，AD ⊥ BC；若顶角是 60°，这个三角形就是等边三角形。`, formula: `BD = DC，AD ⊥ BC`, durationMs: 3000 },
  ],
  Body: ({ d, step, p }) => {
    const A: P2 = [260, 70];
    const L = 200, half = (d.apex / 2) * D2R;
    const B: P2 = [A[0] - L * Math.sin(half), A[1] + L * Math.cos(half)];
    const C: P2 = [A[0] + L * Math.sin(half), A[1] + L * Math.cos(half)];
    const Dm: P2 = [A[0], B[1]];
    return (
      <g>
        <Poly pts={[A, B, C]} fill={P.primarySoft} stroke={P.ink} w={2.5} />
        <Txt x={A[0]} y={A[1] - 10} size={15} fill={P.ink}>A</Txt>
        <Txt x={B[0] - 12} y={B[1] + 18} size={15} fill={P.ink}>B</Txt>
        <Txt x={C[0] + 12} y={C[1] + 18} size={15} fill={P.ink}>C</Txt>
        <AngleMark v={A} p1={B} p2={C} r={26} label={`${F(d.apex)}°`} color={P.primary} size={13} />
        <g {...o(step, 1, p)}>
          <AngleMark v={B} p1={A} p2={C} r={26} label={`${F(d.base)}°`} color={P.amber} size={13} />
          <AngleMark v={C} p1={A} p2={B} r={26} label={`${F(d.base)}°`} color={P.amber} size={13} />
        </g>
        <g {...o(step, 2, p)}>
          <Seg a={A} b={Dm} color={P.green} w={2.5} dash="6 4" />
          <Pt x={Dm[0]} y={Dm[1]} label="D" labelDy={18} color={P.green} />
        </g>
        <g {...o(step, 3, p)}>
          <RightMark v={Dm} p1={A} p2={C} size={12} color={P.green} />
          <Txt x={(B[0] + Dm[0]) / 2} y={Dm[1] + 32} size={13} fill={P.green}>BD</Txt>
          <Txt x={(C[0] + Dm[0]) / 2} y={Dm[1] + 32} size={13} fill={P.green}>DC</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={260} y={336} size={16} fill={P.green}>AD 既是角平分线，也是中线、高（三线合一）</Txt>
        </g>
      </g>
    );
  },
});

// ── 将军饮马 ────────────────────────────────────────────────
const drinkingHorse = jSpec({
  id: 'general-drinking-horse', title: '将军饮马（最短路径）', icon: '🐎',
  subtitle: '作 A 关于河岸的对称点 A′，连 A′B 交河岸于 P：PA + PB 最短',
  scenes: (d) => [
    { id: 'dh-1', caption: `河岸 l 是一条直线，A、B 在河岸同侧，要在河岸上找点 P 使 PA + PB 最小。`, durationMs: 3000 },
    { id: 'dh-2', caption: `作点 A 关于河岸 l 的对称点 A′：PA = PA′ 对河岸上任意点 P 都成立。`, durationMs: 2800 },
    { id: 'dh-3', caption: `连接 A′B，与河岸的交点就是所求的点 P——把折线拉直了。`, durationMs: 2800 },
    { id: 'dh-4', caption: `最短路程 = A′B = √(${fmt(d.xb)}² + (${fmt(d.ha)}+${fmt(d.hb)})²) = ${fmt(d.minlen)}。`, formula: `PA + PB = A′B = ${fmt(d.minlen)}`, durationMs: 3200 },
  ],
  Body: ({ d, step, p }) => {
    const y0 = 250;
    const ha = d.ha * 20, hb = d.hb * 20, xb = d.xb * 28;
    const A: P2 = [180, y0 - ha], B: P2 = [180 + xb, y0 - hb], A2: P2 = [180, y0 + ha];
    const Ppx = 180 + xb * (ha / (ha + hb));
    const Pp: P2 = [Ppx, y0];
    const wob = step >= 3 ? Math.sin(p * Math.PI * 2) * 46 : 0;
    const P2p: P2 = [Ppx + wob, y0];
    return (
      <g>
        <rect x={30} y={y0} width={460} height={18} fill="#dbeafe" />
        <line x1={30} y1={y0} x2={490} y2={y0} stroke={P.primary} strokeWidth={2.5} />
        <Txt x={470} y={y0 - 10} size={14} fill={P.primary}>河岸 l</Txt>
        <Pt x={A[0]} y={A[1]} label="A" labelDy={-10} />
        <Pt x={B[0]} y={B[1]} label="B" labelDy={-10} color={P.amber} />
        <Seg a={A} b={A2} color={P.muted} w={1.8} dash="5 4" opacity={step >= 1 ? 1 : 0.25} />
        <g {...o(step, 1, p)}>
          <Pt x={A2[0]} y={A2[1]} label="A′" labelDy={20} color={P.green} />
          <RightMark v={[A[0], y0]} p1={A} p2={Pp} size={12} color={P.muted} />
        </g>
        <g {...o(step, 2, p)}>
          <Seg a={A2} b={B} color={P.green} w={3} />
          <Pt x={Pp[0]} y={Pp[1]} label="P" labelDy={-12} color={P.green} />
          <Seg a={A} b={Pp} color={P.primary} w={2.5} />
          <Seg a={B} b={Pp} color={P.amber} w={2.5} />
        </g>
        <g {...o(step, 3, p)}>
          <Pt x={P2p[0]} y={P2p[1]} label="P′" labelDy={-12} color={P.red} />
          <Seg a={A2} b={P2p} color={P.red} w={1.8} dash="5 4" />
          <Seg a={B} b={P2p} color={P.red} w={1.8} dash="5 4" />
          <Txt x={260} y={330} size={17} fill={P.green}>最短路程 A′B = {F(d.minlen)}（P 距 A 正下方 {F(d.px)}）</Txt>
        </g>
      </g>
    );
  },
});

// ── 折叠模型 ────────────────────────────────────────────────
const foldingModel = jSpec({
  id: 'folding-model', title: '折叠模型', icon: '📄',
  subtitle: '折叠 = 轴对称：对应边相等；设 x，用勾股定理列方程',
  scenes: (d) => [
    { id: 'fm-1', caption: `矩形 ABCD 中，AB = ${fmt(d.w)}，BC = ${fmt(d.h)}。把 △ABC 沿对角线 AC 折叠，点 B 落在 B′。`, durationMs: 3000 },
    { id: 'fm-2', caption: `折叠 = 轴对称：∠B′AC = ∠BAC；又 AB ∥ CD ⇒ ∠ECA = ∠BAC，所以 ∠EAC = ∠ECA ⇒ EA = EC。`, durationMs: 3400 },
    { id: 'fm-3', caption: `设 EC = x，则 AE = x，DE = AB − x = ${fmt(d.w)} − x。`, formula: `EC = AE = x，DE = ${fmt(d.w)} − x`, durationMs: 2800 },
    { id: 'fm-4', caption: `在 Rt△ADE 中：AD² + DE² = AE² ⇒ ${fmt(d.h)}² + (${fmt(d.w)} − x)² = x²。`, formula: `${fmt(d.h)}² + (${fmt(d.w)} − x)² = x²`, durationMs: 3000 },
    { id: 'fm-5', caption: `解得 x = (${fmt(d.w)}² + ${fmt(d.h)}²) ÷ (2×${fmt(d.w)}) = ${fmt(d.x)}；重叠部分面积 = ½·x·${fmt(d.h)} = ${fmt(d.area)}。`, formula: `x = ${fmt(d.x)}，S = ${fmt(d.area)}`, durationMs: 3200 },
  ],
  Body: ({ d, step, p }) => {
    const w = d.w, h = d.h;
    const s = Math.min(26, 150 / w, 120 / Math.max(1, h));
    const A: P2 = [90, 60], B: P2 = [90 + w * s, 60], Dp: P2 = [90, 60 + h * s], C: P2 = [90 + w * s, 60 + h * s];
    // 把 B 关于直线 AC 反射得到 B'
    const ux = C[0] - A[0], uy = C[1] - A[1];
    const len2 = ux * ux + uy * uy;
    const t = ((B[0] - A[0]) * ux + (B[1] - A[1]) * uy) / len2;
    const fx = A[0] + t * ux, fy = A[1] + t * uy;
    const B2: P2 = [2 * fx - B[0], 2 * fy - B[1]];
    const X = (ec: number): P2 => [C[0] - ec * s, C[1]];
    const E = X(d.x);
    return (
      <g>
        <Poly pts={[A, B, C, Dp]} fill={P.white} stroke={P.ink} w={2.5} />
        <Seg a={A} b={C} color={P.muted} w={1.8} dash="5 4" />
        <Txt x={A[0] - 10} y={A[1] + 6} size={13} fill={P.ink}>A</Txt>
        <Txt x={B[0]} y={B[1] - 8} size={13} fill={P.ink}>B</Txt>
        <Txt x={C[0] + 10} y={C[1] + 6} size={13} fill={P.ink}>C</Txt>
        <Txt x={Dp[0] - 10} y={Dp[1] + 6} size={13} fill={P.ink}>D</Txt>
        <g {...o(step, 1, p)}>
          <Poly pts={[A, B2, C]} fill={P.primarySoft} stroke={P.primary} w={2} dash="6 4" />
          <Txt x={B2[0]} y={B2[1] - 8} size={13} fill={P.primary}>B′</Txt>
        </g>
        <g {...o(step, 2, p)}>
          <Seg a={A} b={E} color={P.amber} w={2.5} />
          <Pt x={E[0]} y={E[1]} label="E" labelDx={0} labelDy={18} color={P.amber} r={3.5} />
          <Txt x={(E[0] + C[0]) / 2} y={C[1] + 16} size={12} fill={P.amber}>x</Txt>
          <Txt x={(Dp[0] + E[0]) / 2} y={Dp[1] - 6} size={12} fill={P.muted}>{F(Math.max(0, d.w - d.x))}</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <RightMark v={Dp} p1={A} p2={E} size={11} />
          <Txt x={360} y={110} size={16} fill={P.green}>AD² + DE² = AE²</Txt>
          <Txt x={360} y={138} size={15} fill={P.green}>{F(h)}² + ({F(w)}−x)² = x²</Txt>
        </g>
        <g {...o(step, 4, p)}>
          <Txt x={360} y={196} size={17} fill={P.primary}>x = {F(d.x)}</Txt>
          <Txt x={360} y={226} size={16} fill={P.amber}>S = ½·x·{F(h)} = {F(d.area)}</Txt>
        </g>
      </g>
    );
  },
});

// ── 等可能事件的概率 ─────────────────────────────────────────
const probabilityBasic = jSpec({
  id: 'probability-basic', title: '等可能事件的概率', icon: '🎲',
  subtitle: 'P(事件) = 有利结果数 ÷ 所有等可能结果数',
  scenes: (d) => [
    { id: 'pr-1', caption: `袋子里有 ${fmt(d.red)} 个红球、${fmt(d.white)} 个白球，共 ${fmt(d.total)} 个。每个球被摸到的可能性相同。`, durationMs: 2800 },
    { id: 'pr-2', caption: `有利结果（摸到红球）有 ${fmt(d.red)} 种，所有等可能结果有 ${fmt(d.total)} 种。`, durationMs: 2600 },
    { id: 'pr-3', caption: `P(摸到红球) = ${fmt(d.red)} ÷ ${fmt(d.total)} = ${fmt(d.p)}（约 ${fmt(d.pct)}%）。`, formula: `P = ${fmt(d.red)}/${fmt(d.total)} ≈ ${fmt(d.p)}`, durationMs: 3000 },
    { id: 'pr-4', caption: `概率在 0 到 1 之间：P = 1 是必然事件，P = 0 是不可能事件。`, formula: `0 ≤ P ≤ 1`, durationMs: 2400 },
  ],
  Body: ({ d, step, p }) => {
    const red = Math.round(d.red), white = Math.round(d.white);
    const items: React.ReactNode[] = [];
    for (let i = 0; i < red; i++) {
      const x = 80 + (i % 5) * 46, y = 100 + Math.floor(i / 5) * 46;
      items.push(<circle key={'r' + i} cx={x} cy={y} r={16} fill="#ef4444" opacity={step >= 1 ? 1 : 0.55} />);
    }
    for (let i = 0; i < white; i++) {
      const x = 80 + (i % 5) * 46, y = 190 + Math.floor(i / 5) * 46;
      items.push(<circle key={'w' + i} cx={x} cy={y} r={16} fill={P.white} stroke={P.muted} strokeWidth={2} />);
    }
    return (
      <g>
        <rect x={48} y={62} width={256} height={224} rx={22} fill={P.primarySoft} stroke={P.primary} strokeWidth={2} strokeDasharray="7 5" />
        {items}
        <Txt x={176} y={310} size={14} fill={P.muted}>红 {red} 个 · 白 {white} 个 · 共 {red + white} 个</Txt>
        <g {...o(step, 2, p)}>
          <rect x={330} y={96} width={168} height={84} rx={12} fill={P.white} stroke={P.green} strokeWidth={2} />
          <Txt x={414} y={130} size={19} fill={P.green}>P(红) = {red}/{red + white}</Txt>
          <Txt x={414} y={162} size={19} fill={P.primary}>= {F(d.p)}</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={414} y={230} size={14} fill={P.muted}>0 ≤ P ≤ 1</Txt>
          <Txt x={414} y={256} size={14} fill={P.muted}>P = 1 必然 · P = 0 不可能</Txt>
        </g>
      </g>
    );
  },
});

export const p2Specs: Record<string, StoryboardSpec> = Object.fromEntries([
  powerRules, multiplicationIdentity, parallelLines, parallelBend, triangleAngles, congruentTriangles, handInHand, kLineAngle, doubleMedian, axialSymmetry, isoscelesTriangle, drinkingHorse, foldingModel, probabilityBasic,
]);
