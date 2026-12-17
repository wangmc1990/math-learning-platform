'use client';

import React from 'react';
import { P, Txt, HBracket, fmt } from '../primitives';
import type { Scene, StoryboardSpec } from '../types';
import { jSpec, gv, F, EqBoard, Badge, Pt, Seg, Poly, Axes, RightMark, AngleMark, Tri, type P2 } from './kit';

const o = (step: number, at: number, p: number) => gv(step, at, p);

// ── 勾股定理的逆定理 ────────────────────────────────────────
const pythagoreanInverse = jSpec({
  id: 'pythagorean-inverse', title: '勾股定理的逆定理', icon: '🔺',
  subtitle: '若 a² + b² = c²（c 为最大边），则这个三角形是直角三角形，c 所对的角是 90°',
  scenes: (d) => [
    { id: 'pi-1', caption: `三角形三边：${fmt(d.a)}、${fmt(d.b)}、${fmt(d.c)}，最大边是 ${fmt(d.c)}。`, durationMs: 2600 },
    { id: 'pi-2', caption: `算两短边的平方和：${fmt(d.a)}² + ${fmt(d.b)}² = ${fmt(d.a * d.a)} + ${fmt(d.b * d.b)} = ${fmt(d.a * d.a + d.b * d.b)}。`, formula: `${fmt(d.a)}² + ${fmt(d.b)}² = ${fmt(d.a * d.a + d.b * d.b)}`, durationMs: 3000 },
    { id: 'pi-3', caption: `最大边的平方：${fmt(d.c)}² = ${fmt(d.c * d.c)}，两者相等。`, formula: `${fmt(d.c)}² = ${fmt(d.c * d.c)}`, durationMs: 2800 },
    { id: 'pi-4', caption: `a² + b² = c²，所以它是直角三角形，最大边所对的角是 90°。`, formula: 'a² + b² = c² ⇒ ∠C = 90°', durationMs: 3000 },
  ],
  Body: ({ d, step, p }) => {
    const A: P2 = [120, 250], B: P2 = [120, 110];
    const sc = 260 / d.c;
    const C: P2 = [120 + d.a * sc, 250];
    return (
      <g>
        <Poly pts={[A, B, C]} fill={P.primarySoft} stroke={P.ink} w={2.5} />
        <RightMark v={A} p1={B} p2={C} size={12} />
        <Txt x={A[0] - 12} y={A[1] + 16} size={14} fill={P.ink}>A</Txt>
        <Txt x={B[0] - 12} y={B[1] - 6} size={14} fill={P.ink}>B</Txt>
        <Txt x={C[0] + 12} y={C[1] + 12} size={14} fill={P.ink}>C</Txt>
        <Txt x={A[0] - 24} y={(A[1] + B[1]) / 2} size={13} fill={P.muted}>{F(d.b)}</Txt>
        <Txt x={(A[0] + C[0]) / 2} y={A[1] + 26} size={13} fill={P.muted}>{F(d.a)}</Txt>
        <g {...o(step, 1, p)}>
          <Txt x={380} y={120} size={16} fill={P.primary}>{F(d.a)}² + {F(d.b)}² = {F(d.a * d.a + d.b * d.b)}</Txt>
        </g>
        <g {...o(step, 2, p)}>
          <Txt x={380} y={152} size={16} fill={P.amber}>{F(d.c)}² = {F(d.c * d.c)}</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={260} y={326} size={16} fill={P.green}>a² + b² = c² ⇒ 直角三角形</Txt>
        </g>
      </g>
    );
  },
});

// ── 平方根与立方根 ──────────────────────────────────────────
const squareCubeRoot = jSpec({
  id: 'square-cube-root', title: '平方根与立方根', icon: '√',
  subtitle: '√x = n ⇒ x = n²；∛y = n ⇒ y = n³；负数没有平方根',
  scenes: (d) => [
    { id: 'sr-1', caption: `若 √x = ${fmt(d.n)}，两边平方：x = ${fmt(d.n)}² = ${fmt(d.sq)}。`, formula: `x = ${fmt(d.n)}² = ${fmt(d.sq)}`, durationMs: 2800 },
    { id: 'sr-2', caption: `正数有两个平方根，它们互为相反数：±${fmt(d.n)}。`, formula: `±√${fmt(d.sq)} = ±${fmt(d.n)}`, durationMs: 2800 },
    { id: 'sr-3', caption: `若 ∛y = ${fmt(d.n)}，两边立方：y = ${fmt(d.n)}³ = ${fmt(d.cube)}。`, formula: `y = ${fmt(d.n)}³ = ${fmt(d.cube)}`, durationMs: 2800 },
    { id: 'sr-4', caption: `注意：负数没有平方根，但负数的立方根是负数。`, durationMs: 2600 },
  ],
  Body: ({ d, step, p }) => {
    const S = 28;
    return (
      <g>
        <g {...o(step, 0, p)}>
          <rect x={70} y={130} width={d.n * S} height={d.n * S} fill={P.primarySoft} stroke={P.primary} strokeWidth={2.5} />
          <Txt x={70 + (d.n * S) / 2} y={130 + (d.n * S) / 2 + 5} size={16} fill={P.primary}>{d.n}</Txt>
          <Txt x={70 + (d.n * S) / 2} y={130 - 12} size={14} fill={P.muted}>面积 = {F(d.sq)}</Txt>
        </g>
        <g {...o(step, 2, p)}>
          <rect x={320} y={120} width={70} height={70} fill={P.amberSoft} stroke={P.amber} strokeWidth={2.5} />
          <Txt x={355} y={160} size={15} fill={P.amber}>V</Txt>
          <Txt x={355} y={108} size={14} fill={P.amber}>体积 = {F(d.cube)}</Txt>
          <Txt x={355} y={212} size={13} fill={P.muted}>棱长 = {F(d.n)}</Txt>
        </g>
        <g {...o(step, 1, p)}>
          <Txt x={260} y={296} size={16} fill={P.primary}>√{F(d.sq)} = {F(d.n)}，平方根是 ±{F(d.n)}</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={260} y={332} size={14} fill={P.green}>负数没有平方根 · 立方根只有一个</Txt>
        </g>
      </g>
    );
  },
});

// ── 平行线的证明 ────────────────────────────────────────────
const parallelProof = jSpec({
  id: 'parallel-proof', title: '平行线的证明', icon: '📜',
  subtitle: '两直线平行 ⇒ 同位角相等、内错角相等、同旁内角互补（和 180°）',
  scenes: (d) => [
    { id: 'pp-1', caption: `已知：直线 a ∥ b，被第三条直线 c 所截，∠1 = ${fmt(d.a)}°。`, durationMs: 2800 },
    { id: 'pp-2', caption: `∠1 与 ∠2 是同旁内角：两直线平行，同旁内角互补。`, formula: '∠1 + ∠2 = 180°', durationMs: 2800 },
    { id: 'pp-3', caption: `所以 ∠2 = 180° − ${fmt(d.a)}° = ${fmt(d.b)}°。`, formula: `∠2 = 180° − ${fmt(d.a)}° = ${fmt(d.b)}°`, durationMs: 2800 },
    { id: 'pp-4', caption: `写证明：每一步都要写出依据——「两直线平行，同旁内角互补」。`, durationMs: 2600 },
  ],
  Body: ({ d, step, p }) => {
    const y1 = 140, y2 = 240;
    const X = (y: number) => 190 + (y - 140) * 0.9;
    const cTop: P2 = [X(y1) + 40, y1], cBot: P2 = [X(y2) + 40, y2];
    const qP: P2 = [X(y1), y1], qQ: P2 = [X(y2), y2];
    const right: P2 = [qP[0] + 120, qP[1]], down: P2 = [qP[0] + 50, qP[1] + 100];
    return (
      <g>
        <line x1={40} y1={y1} x2={480} y2={y1} stroke={P.ink} strokeWidth={2.5} />
        <line x1={40} y1={y2} x2={480} y2={y2} stroke={P.ink} strokeWidth={2.5} />
        <line x1={cTop[0]} y1={cTop[1]} x2={cBot[0]} y2={cBot[1]} stroke={P.ink} strokeWidth={2.5} />
        <Txt x={452} y={y1 - 8} size={14} fill={P.ink}>a</Txt>
        <Txt x={452} y={y2 - 8} size={14} fill={P.ink}>b</Txt>
        <g {...o(step, 0, p)}>
          <AngleMark v={qP} p1={right} p2={down} r={30} label={`∠1=${F(d.a)}°`} color={P.primary} size={13} />
        </g>
        <g {...o(step, 1, p)}>
          <AngleMark v={qQ} p1={[qQ[0] - 100, qQ[1]]} p2={[qQ[0] - 40, qQ[1] - 80]} r={30} label={`∠2=?`} color={P.amber} size={13} />
          <Txt x={260} y={62} size={16} fill={P.amber}>∠1 + ∠2 = 180°</Txt>
        </g>
        <g {...o(step, 2, p)}>
          <Txt x={350} y={206} size={15} fill={P.green}>∠2 = {F(d.b)}°</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={260} y={326} size={14} fill={P.muted}>依据：两直线平行，同旁内角互补</Txt>
        </g>
      </g>
    );
  },
});

// ── 线段垂直平分线·角平分线 ──────────────────────────────────
const perpBisector = jSpec({
  id: 'perp-bisector', title: '线段垂直平分线·角平分线', icon: '📏',
  subtitle: '垂直平分线上的点到线段两端距离相等：PA = PB',
  scenes: (d) => [
    { id: 'pb-1', caption: `线段 AB = ${fmt(d.L)}，作它的垂直平分线，交 AB 于 M。`, durationMs: 2600 },
    { id: 'pb-2', caption: `点 P 在垂直平分线上，到 AB 的距离 PM = ${fmt(d.h)}。`, durationMs: 2600 },
    { id: 'pb-3', caption: `AM = MB = ${fmt(d.L)} ÷ 2 = ${fmt(d.half)}。`, formula: `AM = MB = ${fmt(d.half)}`, durationMs: 2600 },
    { id: 'pb-4', caption: `PA = PB = √(${fmt(d.half)}² + ${fmt(d.h)}²) ≈ ${fmt(d.PA)}——垂直平分线上的点到两端等距。`, formula: `PA = PB ≈ ${fmt(d.PA)}`, durationMs: 3200 },
  ],
  Body: ({ d, step, p }) => {
    const A: P2 = [90, 240], B: P2 = [400, 240];
    const M: P2 = [(A[0] + B[0]) / 2, 240];
    const sc = 180 / Math.max(1, d.h);
    const pP: P2 = [M[0], 240 - d.h * sc];
    return (
      <g>
        <Seg a={A} b={B} color={P.ink} w={3} />
        <Txt x={A[0] - 14} y={A[1] + 18} size={14} fill={P.ink}>A</Txt>
        <Txt x={B[0] + 12} y={B[1] + 18} size={14} fill={P.ink}>B</Txt>
        <g {...o(step, 0, p)}>
          <line x1={M[0]} y1={240 - 140} x2={M[0]} y2={240 + 50} stroke={P.amber} strokeWidth={2} strokeDasharray="6 4" />
          <RightMark v={M} p1={A} p2={pP} size={11} />
          <Pt x={M[0]} y={240} label="M" color={P.amber} labelDy={22} />
        </g>
        <g {...o(step, 1, p)}>
          <Pt x={pP[0]} y={pP[1]} label="P" color={P.primary} labelDx={12} labelDy={-6} />
          <Txt x={M[0] - 36} y={(240 + pP[1]) / 2} size={13} fill={P.muted}>{F(d.h)}</Txt>
        </g>
        <g {...o(step, 2, p)}>
          <Txt x={(A[0] + M[0]) / 2} y={276} size={13} fill={P.muted}>{F(d.half)}</Txt>
          <Txt x={(B[0] + M[0]) / 2} y={276} size={13} fill={P.muted}>{F(d.half)}</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Seg a={pP} b={A} color={P.primary} w={2.5} />
          <Seg a={pP} b={B} color={P.primary} w={2.5} />
          <Txt x={M[0] + 80} y={pP[1] + 34} size={15} fill={P.green}>PA = PB ≈ {F(d.PA)}</Txt>
        </g>
      </g>
    );
  },
});

// ── 中心对称与坐标变化 ──────────────────────────────────────
const centralSymmetry = jSpec({
  id: 'central-symmetry', title: '中心对称与坐标变化', icon: '🔄',
  subtitle: '关于原点对称：(x, y) → (−x, −y)；关于 x 轴对称：(x, y) → (x, −y)',
  scenes: (d) => [
    { id: 'cs-1', caption: `点 P 的坐标是 (${fmt(d.x)}, ${fmt(d.y)})。`, durationMs: 2400 },
    { id: 'cs-2', caption: `关于原点中心对称，相当于绕原点旋转 180°。`, durationMs: 2600 },
    { id: 'cs-3', caption: `横纵坐标都变成相反数：P′(${fmt(d.rx)}, ${fmt(d.ry)})。`, formula: `(x, y) → (−x, −y) = (${fmt(d.rx)}, ${fmt(d.ry)})`, durationMs: 3000 },
    { id: 'cs-4', caption: `如果关于 x 轴对称，则只是纵坐标变号：(${fmt(d.x)}, ${fmt(d.ay)})。`, durationMs: 2800 },
  ],
  Body: ({ d, step, p }) => {
    const ox = 260, oy = 180, sc = 34;
    const Px = ox + d.x * sc, Py = oy - d.y * sc;
    const Qx = ox - d.x * sc, Qy = oy + d.y * sc;
    return (
      <g>
        <Axes cx={ox} cy={oy} r={4} scale={sc} />
        <g {...o(step, 0, p)}>
          <Pt x={Px} y={Py} label={`P(${F(d.x)}, ${F(d.y)})`} color={P.primary} labelDx={16} labelDy={-8} />
        </g>
        <g {...o(step, 1, p)}>
          <line x1={Px} y1={Py} x2={Qx} y2={Qy} stroke={P.amber} strokeWidth={1.5} strokeDasharray="5 4" />
          <Txt x={ox + 8} y={oy + 16} size={13} fill={P.amber}>180°</Txt>
        </g>
        <g {...o(step, 2, p)}>
          <Pt x={Qx} y={Qy} label={`P′(${F(d.rx)}, ${F(d.ry)})`} color={P.green} labelDx={-16} labelDy={16} />
        </g>
        <g {...o(step, 3, p)}>
          <Pt x={Px} y={oy + d.y * sc} label={`(${F(d.x)}, ${F(d.ay)})`} color={P.amber} labelDx={16} labelDy={16} />
        </g>
        <g {...o(step, 2, p)}>
          <Txt x={260} y={330} size={15} fill={P.green}>关于原点：(x, y) → (−x, −y)</Txt>
        </g>
      </g>
    );
  },
});

// ── 位似 ────────────────────────────────────────────────────
const homothety = jSpec({
  id: 'homothety', title: '位似', icon: '🔍',
  subtitle: '以原点为位似中心、位似比 k：(x, y) → (kx, ky) 或 (−kx, −ky)',
  scenes: (d) => [
    { id: 'hm-1', caption: `以原点 O 为位似中心，把点 A(${fmt(d.x)}, ${fmt(d.y)}) 按位似比 ${fmt(d.k)} 放大。`, durationMs: 2800 },
    { id: 'hm-2', caption: `对应点 A′ 的坐标 = (${fmt(d.k)}×${fmt(d.x)}, ${fmt(d.k)}×${fmt(d.y)}) = (${fmt(d.x2)}, ${fmt(d.y2)})。`, formula: `A′(${fmt(d.x2)}, ${fmt(d.y2)})`, durationMs: 3000 },
    { id: 'hm-3', caption: `A、O、A′ 三点共线，OA′ = ${fmt(d.k)} × OA。`, formula: `OA′ = ${fmt(d.k)} · OA`, durationMs: 2600 },
        { id: 'hm-4', caption: `在原点另一侧还有位似图形：A″(${fmt(d.nx2)}, ${fmt(d.ny2)})，位似比是 −${fmt(d.k)}。`, formula: `A″(${fmt(d.nx2)}, ${fmt(d.ny2)})`, durationMs: 3000 },
  ],
  Body: ({ d, step, p }) => {
    const ox = 260, oy = 180;
    const maxAbs = Math.max(1, Math.abs(d.x), Math.abs(d.y), Math.abs(d.x2), Math.abs(d.y2), Math.abs(d.nx2), Math.abs(d.ny2));
    const sc = Math.min(24, 130 / maxAbs);
    const Ax = ox + d.x * sc, Ay = oy - d.y * sc;
    const Bx = ox + d.x2 * sc, By = oy - d.y2 * sc;
    const Cx = ox + d.nx2 * sc, Cy = oy - d.ny2 * sc;
    return (
      <g>
        <line x1={ox - 150} y1={oy} x2={ox + 160} y2={oy} stroke={P.ink} strokeWidth={1.5} />
        <line x1={ox} y1={oy + 140} x2={ox} y2={oy - 140} stroke={P.ink} strokeWidth={1.5} />
        <Txt x={ox - 12} y={oy + 16} size={12} fill={P.muted}>O</Txt>
        <g {...o(step, 0, p)}>
          <Pt x={Ax} y={Ay} label={`A(${F(d.x)}, ${F(d.y)})`} color={P.primary} labelDx={14} labelDy={16} />
        </g>
        <g {...o(step, 1, p)}>
          <line x1={ox} y1={oy} x2={Bx} y2={By} stroke={P.green} strokeWidth={2} />
          <Pt x={Bx} y={By} label={`A′(${F(d.x2)}, ${F(d.y2)})`} color={P.green} labelDx={16} labelDy={-6} />
        </g>
        <g {...o(step, 3, p)}>
          <line x1={ox} y1={oy} x2={Cx} y2={Cy} stroke={P.amber} strokeWidth={2} strokeDasharray="5 4" />
          <Pt x={Cx} y={Cy} label={`A″(${F(d.nx2)}, ${F(d.ny2)})`} color={P.amber} labelDx={-16} labelDy={14} />
        </g>
        <g {...o(step, 2, p)}>
          <Txt x={260} y={330} size={15} fill={P.green}>OA′ = {F(d.k)} × OA</Txt>
        </g>
      </g>
    );
  },
});

// ── 平行线分线段成比例·黄金分割 ─────────────────────────────
const parallelSegmentProportion = jSpec({
  id: 'parallel-segment-proportion', title: '平行线分线段成比例·黄金分割', icon: '📐',
  subtitle: 'DE ∥ BC ⇒ AD : DB = AE : EC；黄金比 ≈ 0.618',
  scenes: (d) => [
    { id: 'ps-1', caption: `在 △ABC 中，DE ∥ BC，AD = ${fmt(d.a)}，DB = ${fmt(d.b)}。`, durationMs: 2600 },
    { id: 'ps-2', caption: `平行线分线段成比例：AD : DB = AE : EC。`, formula: `AD : DB = AE : EC`, durationMs: 2600 },
    { id: 'ps-3', caption: `已知 AE = ${fmt(d.c)}，所以 EC = AE × DB ÷ AD = ${fmt(d.c)}×${fmt(d.b)} ÷ ${fmt(d.a)} ≈ ${fmt(d.d)}。`, formula: `EC = ${fmt(d.c)} × ${fmt(d.b)} ÷ ${fmt(d.a)} ≈ ${fmt(d.d)}`, durationMs: 3200 },
    { id: 'ps-4', caption: `顺便记住黄金比：(√5 − 1) ÷ 2 ≈ 0.618。`, formula: '黄金比 ≈ 0.618', durationMs: 2600 },
  ],
  Body: ({ d, step, p }) => {
    const A: P2 = [260, 60];
    const B: P2 = [80, 290], C: P2 = [440, 290];
    const t = d.a / (d.a + d.b);
    const Dp: P2 = [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t];
    const E: P2 = [A[0] + (C[0] - A[0]) * t, A[1] + (C[1] - A[1]) * t];
    return (
      <g>
        <Poly pts={[A, B, C]} fill={P.primarySoft} stroke={P.ink} w={2.5} />
        <Txt x={A[0]} y={A[1] - 12} size={14} fill={P.ink}>A</Txt>
        <Txt x={B[0] - 14} y={B[1] + 14} size={14} fill={P.ink}>B</Txt>
        <Txt x={C[0] + 14} y={C[1] + 14} size={14} fill={P.ink}>C</Txt>
        <g {...o(step, 1, p)}>
          <Seg a={Dp} b={E} color={P.amber} w={3} />
          <Txt x={Dp[0] - 18} y={Dp[1] - 4} size={14} fill={P.amber}>D</Txt>
          <Txt x={E[0] + 18} y={E[1] - 4} size={14} fill={P.amber}>E</Txt>
          <Txt x={(A[0] + Dp[0]) / 2 - 22} y={(A[1] + Dp[1]) / 2} size={13} fill={P.primary}>{F(d.a)}</Txt>
          <Txt x={(Dp[0] + B[0]) / 2 - 22} y={(Dp[1] + B[1]) / 2 + 6} size={13} fill={P.primary}>{F(d.b)}</Txt>
        </g>
        <g {...o(step, 2, p)}>
          <Txt x={(A[0] + E[0]) / 2 + 22} y={(A[1] + E[1]) / 2} size={13} fill={P.green}>{F(d.c)}</Txt>
          <Txt x={(E[0] + C[0]) / 2 + 24} y={(E[1] + C[1]) / 2 + 6} size={13} fill={P.green}>EC ≈ {F(d.d)}</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={260} y={338} size={14} fill={P.muted}>黄金比 (√5−1)/2 ≈ 0.618</Txt>
        </g>
      </g>
    );
  },
});

// ── 投影与三视图 ────────────────────────────────────────────
const threeView = jSpec({
  id: 'three-view', title: '投影与三视图', icon: '🎥',
  subtitle: '主视图 a×c、左视图 b×c、俯视图 a×b；长对正、高平齐、宽相等',
  scenes: (d) => [
    { id: 'th-1', caption: `一个长 ${fmt(d.a)}、宽 ${fmt(d.b)}、高 ${fmt(d.c)} 的长方体，用平行光从正面照射得到主视图。`, durationMs: 3000 },
    { id: 'th-2', caption: `主视图是 ${fmt(d.a)}×${fmt(d.c)} 的长方形，左视图是 ${fmt(d.b)}×${fmt(d.c)}，俯视图是 ${fmt(d.a)}×${fmt(d.b)}。`, durationMs: 3000 },
    { id: 'th-3', caption: `俯视图有 ${fmt(d.up)} 个小正方形，主视图有 ${fmt(d.a * d.c)} 个。`, formula: `俯视图 = ${fmt(d.a)}×${fmt(d.b)} = ${fmt(d.up)}`, durationMs: 3000 },
    { id: 'th-4', caption: `一共用了 ${fmt(d.a)}×${fmt(d.b)}×${fmt(d.c)} = ${fmt(d.count)} 个小正方体。`, formula: `总数 = ${fmt(d.count)}`, durationMs: 2800 },
  ],
  Body: ({ d, step, p }) => {
    const S = 22;
    return (
      <g>
        <g {...o(step, 1, p)}>
          <rect x={70} y={90} width={d.a * S} height={d.c * S} fill={P.primarySoft} stroke={P.primary} strokeWidth={2.5} />
          <Txt x={70 + (d.a * S) / 2} y={82} size={13} fill={P.primary}>主视图</Txt>
          <rect x={220} y={90} width={d.b * S} height={d.c * S} fill={P.amberSoft} stroke={P.amber} strokeWidth={2.5} />
          <Txt x={220 + (d.b * S) / 2} y={82} size={13} fill={P.amber}>左视图</Txt>
        </g>
        <g {...o(step, 2, p)}>
          <rect x={70} y={230} width={d.a * S} height={d.b * S} fill={P.greenSoft} stroke={P.green} strokeWidth={2.5} />
          <Txt x={70 + (d.a * S) / 2} y={230 + d.b * S + 20} size={13} fill={P.green}>俯视图（{F(d.up)} 个）</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={380} y={200} size={16} fill={P.green}>总数 = {F(d.count)}</Txt>
        </g>
      </g>
    );
  },
});

// ── 半角模型（拓展）─────────────────────────────────────────
const halfAngleModel = jSpec({
  id: 'half-angle-model', title: '半角模型（拓展）', icon: '◩',
  subtitle: '正方形中 ∠EAF = 45°：旋转 90° 造全等，EF = BE + DF',
  scenes: (d) => [
    { id: 'ha-1', caption: `正方形 ABCD 边长 ${fmt(d.a)}，E、F 分别在 BC、CD 上，∠EAF = 45°。`, durationMs: 3000 },
    { id: 'ha-2', caption: `把 △ABE 绕点 A 旋转 90°，B 与 D 重合，得到 △ADG。`, durationMs: 2800 },
    { id: 'ha-3', caption: `旋转后 BE = DG，∠GAF = 45° = ∠EAF，AE = AG。`, formula: `∠GAF = 45° = ∠EAF`, durationMs: 3000 },
    { id: 'ha-4', caption: `△AEF ≌ △AGF，所以 EF = FG = BE + DF = ${fmt(d.x)} + ${fmt(d.y)} = ${fmt(d.ef)}。`, formula: `EF = BE + DF = ${fmt(d.ef)}`, durationMs: 3200 },
  ],
  Body: ({ d, step, p }) => {
    const S = Math.min(150, 190 / Math.max(1, d.a)) * 1.1;
    const x0 = 130, y0 = 110;
    const A: P2 = [x0, y0], B: P2 = [x0 + S, y0], C: P2 = [x0 + S, y0 + S], Dp: P2 = [x0, y0 + S];
    const E: P2 = [B[0], y0 + S * (d.x / d.a)];
    const Fp: P2 = [x0 + S * (1 - d.y / d.a), Dp[1]];
    const G: P2 = [x0 - S * (d.x / d.a), y0];
    return (
      <g>
        <Poly pts={[A, B, C, Dp]} fill={P.primarySoft} stroke={P.ink} w={2.5} />
        <Txt x={A[0] - 12} y={A[1] - 6} size={14} fill={P.ink}>A</Txt>
        <Txt x={B[0] + 10} y={B[1] - 6} size={14} fill={P.ink}>B</Txt>
        <Txt x={C[0] + 10} y={C[1] + 12} size={14} fill={P.ink}>C</Txt>
        <Txt x={Dp[0] - 12} y={Dp[1] + 12} size={14} fill={P.ink}>D</Txt>
        <g {...o(step, 0, p)}>
          <Seg a={A} b={E} color={P.amber} w={2.5} />
          <Seg a={A} b={Fp} color={P.amber} w={2.5} />
          <Seg a={E} b={Fp} color={P.green} w={2.5} />
          <Txt x={B[0] + 20} y={(B[1] + E[1]) / 2} size={13} fill={P.amber}>{F(d.x)}</Txt>
          <Txt x={(Fp[0] + Dp[0]) / 2} y={Dp[1] - 8} size={13} fill={P.amber}>{F(d.y)}</Txt>
        </g>
        <g {...o(step, 1, p)}>
          <Poly pts={[A, Dp, G]} fill={P.greenSoft} stroke={P.green} w={2} dash="5 4" />
          <Txt x={G[0]} y={G[1] - 8} size={13} fill={P.green}>G</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={260} y={318} size={16} fill={P.green}>EF = BE + DF = {F(d.ef)}</Txt>
        </g>
      </g>
    );
  },
});

// ── 蝴蝶模型 / 一半模型（拓展）──────────────────────────────
const butterflyArea = jSpec({
  id: 'butterfly-area', title: '蝴蝶模型 / 一半模型（拓展）', icon: '🦋',
  subtitle: '梯形对角线分四个三角形：两腰三角形面积相等（蝴蝶翅膀）',
  scenes: (d) => [
    { id: 'ba-1', caption: `梯形上底 ${fmt(d.a)}、下底 ${fmt(d.b)}、高 ${fmt(d.h)}，两条对角线相交于点 O。`, durationMs: 3000 },
    { id: 'ba-2', caption: `上下两个三角形相似：面积比 = ${fmt(d.a)}² : ${fmt(d.b)}²。`, formula: `S上 : S下 = a² : b²`, durationMs: 2800 },
    { id: 'ba-3', caption: `上方三角形面积 = ${fmt(d.a)}²×${fmt(d.h)} ÷ 2(${fmt(d.a)}+${fmt(d.b)}) ≈ ${fmt(d.top)}。`, formula: `S上 ≈ ${fmt(d.top)}`, durationMs: 3000 },
    { id: 'ba-4', caption: `蝴蝶的两只翅膀面积相等：左 = 右 ≈ ${fmt(d.side)}。`, formula: `S左 = S右 ≈ ${fmt(d.side)}`, durationMs: 3000 },
  ],
  Body: ({ d, step, p }) => {
    const a = d.a, b = d.b, h = d.h;
    const sc = Math.min(34, 220 / b);
    const cx0 = 260;
    const y1 = 120, y2 = 120 + h * sc * 0.55;
    const A: P2 = [cx0 - (a * sc) / 2, y1], B: P2 = [cx0 + (a * sc) / 2, y1];
    const C: P2 = [cx0 + (b * sc) / 2, y2], D: P2 = [cx0 - (b * sc) / 2, y2];
    const ty = 1 - a / (a + b);
    const O: P2 = [cx0, y1 + (y2 - y1) * (b / (a + b))];
    return (
      <g>
        <Poly pts={[A, B, C, D]} fill={P.primarySoft} stroke={P.ink} w={2.5} />
        <Txt x={A[0] - 12} y={A[1] - 4} size={14} fill={P.ink}>A</Txt>
        <Txt x={B[0] + 12} y={B[1] - 4} size={14} fill={P.ink}>B</Txt>
        <Txt x={C[0] + 12} y={C[1] + 14} size={14} fill={P.ink}>C</Txt>
        <Txt x={D[0] - 12} y={D[1] + 14} size={14} fill={P.ink}>D</Txt>
        <g {...o(step, 1, p)}>
          <Poly pts={[A, B, O]} fill={P.amberSoft} stroke={P.amber} w={2} />
          <Poly pts={[D, C, O]} fill={P.amberSoft} stroke={P.amber} w={2} />
          <Txt x={cx0} y={y1 + 26} size={13} fill={P.amber}>S上 = {F(d.top)}</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Poly pts={[A, D, O]} fill={P.greenSoft} stroke={P.green} w={2} />
          <Poly pts={[B, C, O]} fill={P.greenSoft} stroke={P.green} w={2} />
          <Txt x={cx0 - 70} y={y2 - 8} size={13} fill={P.green}>左 = {F(d.side)}</Txt>
          <Txt x={cx0 + 70} y={y2 - 8} size={13} fill={P.green}>右 = {F(d.side)}</Txt>
        </g>
        <g {...o(step, 2, p)}>
          <Txt x={260} y={330} size={16} fill={P.primary}>S上 ≈ {F(d.top)}</Txt>
        </g>
        {ty ? null : null}
      </g>
    );
  },
});

export const p10Specs: Record<string, StoryboardSpec> = Object.fromEntries([
  pythagoreanInverse, squareCubeRoot, parallelProof, perpBisector, centralSymmetry, homothety, parallelSegmentProportion, threeView, halfAngleModel, butterflyArea,
]);
