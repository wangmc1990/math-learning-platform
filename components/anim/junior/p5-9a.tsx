'use client';

import React, { useEffect, useRef, useState } from 'react';
import { P, Txt, appear, fmt } from '../primitives';
import type { Scene, StoryboardSpec } from '../types';
import { jSpec, gv, F, EqBoard, Badge, Pt, Seg, Poly, Axes, curvePath, RightMark, AngleMark, type P2 } from './kit';
import { HBracket } from '../primitives';

const o = (step: number, at: number, p: number) => gv(step, at, p);

// ── 矩形 ────────────────────────────────────────────────────
const rectangle = jSpec({
  id: 'rectangle', title: '矩形', icon: '▭',
  subtitle: '四个角都是直角；对角线相等且互相平分；斜边中线 = 斜边一半',
  scenes: (d) => [
    { id: 'rc-1', caption: `矩形 ABCD 中，AB = ${fmt(d.w)}，AD = ${fmt(d.h)}，四个角都是 90°。`, durationMs: 2600 },
    { id: 'rc-2', caption: `对角线相等且互相平分：AC = BD = √(${fmt(d.w)}² + ${fmt(d.h)}²) ≈ ${fmt(d.diag)}。`, formula: `AC = BD = ${fmt(d.diag)}`, durationMs: 3000 },
    { id: 'rc-3', caption: `O 是对角线交点：OA = OB = OC = OD = ${fmt(d.half)}——直角三角形斜边上的中线等于斜边的一半。`, formula: `OB = AC ÷ 2 = ${fmt(d.half)}`, durationMs: 3200 },
    { id: 'rc-4', caption: `面积 = ${fmt(d.w)} × ${fmt(d.h)} = ${fmt(d.area)}，周长 = 2×(${fmt(d.w)} + ${fmt(d.h)}) = ${fmt(2 * (d.w + d.h))}。`, formula: `S = ${fmt(d.area)}`, durationMs: 3000 },
  ],
  Body: ({ d, step, p }) => {
    const s = Math.min(24, 200 / Math.max(d.w, d.h));
    const A: P2 = [90, 90], B: P2 = [90 + d.w * s, 90], C: P2 = [90 + d.w * s, 90 + d.h * s], Dp: P2 = [90, 90 + d.h * s];
    const O: P2 = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2];
    return (
      <g>
        <Poly pts={[A, B, C, Dp]} fill={P.primarySoft} stroke={P.ink} w={2.5} />
        <RightMark v={A} p1={B} p2={Dp} size={11} />
        <RightMark v={B} p1={A} p2={C} size={11} />
        <RightMark v={C} p1={B} p2={Dp} size={11} />
        <RightMark v={Dp} p1={A} p2={C} size={11} />
        <Txt x={A[0] - 12} y={A[1] - 4} size={14} fill={P.ink}>A</Txt>
        <Txt x={B[0] + 10} y={B[1] - 4} size={14} fill={P.ink}>B</Txt>
        <Txt x={C[0] + 10} y={C[1] + 14} size={14} fill={P.ink}>C</Txt>
        <Txt x={Dp[0] - 12} y={Dp[1] + 14} size={14} fill={P.ink}>D</Txt>
        <Txt x={(A[0] + B[0]) / 2} y={A[1] - 10} size={13} fill={P.muted}>AB = {F(d.w)}</Txt>
        <Txt x={A[0] - 26} y={(A[1] + Dp[1]) / 2} size={13} fill={P.muted}>AD = {F(d.h)}</Txt>
        <g {...o(step, 1, p)}>
          <Seg a={A} b={C} color={P.amber} w={2.5} />
          <Seg a={B} b={Dp} color={P.amber} w={2.5} />
          <Txt x={C[0] + 40} y={(A[1] + C[1]) / 2} size={15} fill={P.amber}>AC = {F(d.diag)}</Txt>
        </g>
        <g {...o(step, 2, p)}>
          <Pt x={O[0]} y={O[1]} label="O" labelDx={10} labelDy={14} color={P.green} r={4} />
          <Txt x={O[0] + 12} y={O[1] - 8} size={13} fill={P.green}>OA = OB = {F(d.half)}</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={260} y={330} size={17} fill={P.green}>面积 = {F(d.area)}，周长 = {F(2 * (d.w + d.h))}</Txt>
        </g>
      </g>
    );
  },
});

// ── 菱形 ────────────────────────────────────────────────────
const rhombus = jSpec({
  id: 'rhombus', title: '菱形', icon: '◆',
  subtitle: '四边相等；对角线互相垂直且平分；面积 = 对角线乘积 ÷ 2',
  scenes: (d) => [
    { id: 'rh-1', caption: `菱形 ABCD 的四条边都相等。对角线 AC = ${fmt(d.d1)}，BD = ${fmt(d.d2)}。`, durationMs: 2800 },
    { id: 'rh-2', caption: `对角线互相垂直且平分：四个小三角形都是直角三角形。`, durationMs: 2600 },
    { id: 'rh-3', caption: `边长 = √((${fmt(d.d1 / 2)})² + (${fmt(d.d2 / 2)})²) = ${fmt(d.side)}。`, formula: `AB = √((d₁/2)² + (d₂/2)²) = ${fmt(d.side)}`, durationMs: 3200 },
    { id: 'rh-4', caption: `面积 = d₁ × d₂ ÷ 2 = ${fmt(d.d1)} × ${fmt(d.d2)} ÷ 2 = ${fmt(d.area)}。`, formula: `S = d₁·d₂ ÷ 2 = ${fmt(d.area)}`, durationMs: 3000 },
  ],
  Body: ({ d, step, p }) => {
    const s = Math.min(24, 190 / Math.max(d.d1, d.d2));
    const cx0 = 230, cy0 = 190;
    const A: P2 = [cx0 - (d.d1 * s) / 2, cy0], C: P2 = [cx0 + (d.d1 * s) / 2, cy0];
    const B: P2 = [cx0, cy0 - (d.d2 * s) / 2], Dp: P2 = [cx0, cy0 + (d.d2 * s) / 2];
    const O2: P2 = [cx0, cy0];
    return (
      <g>
        <Poly pts={[A, B, C, Dp]} fill={P.primarySoft} stroke={P.ink} w={2.5} />
        <Txt x={A[0] - 12} y={A[1] + 16} size={14} fill={P.ink}>A</Txt>
        <Txt x={B[0]} y={B[1] - 10} size={14} fill={P.ink}>B</Txt>
        <Txt x={C[0] + 12} y={C[1] + 16} size={14} fill={P.ink}>C</Txt>
        <Txt x={Dp[0]} y={Dp[1] + 20} size={14} fill={P.ink}>D</Txt>
        <g {...o(step, 0, p)}>
          <Txt x={(A[0] + B[0]) / 2 - 14} y={(A[1] + B[1]) / 2} size={12} fill={P.primary}>=</Txt>
          <Txt x={(B[0] + C[0]) / 2 + 14} y={(B[1] + C[1]) / 2} size={12} fill={P.primary}>=</Txt>
          <Txt x={(C[0] + Dp[0]) / 2 + 14} y={(C[1] + Dp[1]) / 2} size={12} fill={P.primary}>=</Txt>
          <Txt x={(A[0] + Dp[0]) / 2 - 14} y={(A[1] + Dp[1]) / 2} size={12} fill={P.primary}>=</Txt>
        </g>
        <g {...o(step, 1, p)}>
          <Seg a={A} b={C} color={P.amber} w={2} dash="6 4" />
          <Seg a={B} b={Dp} color={P.amber} w={2} dash="6 4" />
          <RightMark v={O2} p1={A} p2={B} size={11} />
          <Txt x={cx0 - 20} y={cy0 - 8} size={12} fill={P.amber}>AC={F(d.d1)}</Txt>
          <Txt x={cx0 + 12} y={cy0 - 70} size={12} fill={P.amber}>BD={F(d.d2)}</Txt>
        </g>
        <g {...o(step, 2, p)}>
          <Txt x={390} y={130} size={15} fill={P.green}>AB = {F(d.side)}</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={260} y={340} size={17} fill={P.green}>S = {F(d.d1)} × {F(d.d2)} ÷ 2 = {F(d.area)}</Txt>
        </g>
      </g>
    );
  },
});

// ── 一元二次方程解法 ─────────────────────────────────────────
const quadraticEquation = jSpec({
  id: 'quadratic-equation', title: '一元二次方程解法', icon: '🧮',
  subtitle: '因式分解法 / 公式法：x = (−b ± √Δ) ÷ (2a)',
  scenes: (d) => [
    { id: 'qe-1', caption: `解方程：x² − ${fmt(d.sum)}x + ${fmt(d.prod)} = 0。`, durationMs: 2400 },
    { id: 'qe-2', caption: `因式分解：找两个数，和为 ${fmt(d.sum)}、积为 ${fmt(d.prod)}，就是 ${fmt(d.r1)} 和 ${fmt(d.r2)}。`, formula: `(x − ${fmt(d.r1)})(x − ${fmt(d.r2)}) = 0`, durationMs: 3200 },
    { id: 'qe-3', caption: `所以 x₁ = ${fmt(d.r1)}，x₂ = ${fmt(d.r2)}。`, formula: `x₁ = ${fmt(d.r1)}，x₂ = ${fmt(d.r2)}`, durationMs: 2600 },
    { id: 'qe-4', caption: `也可以用公式法：a = 1，b = −${fmt(d.sum)}，c = ${fmt(d.prod)}，Δ = b² − 4ac = ${fmt(d.disc)}。`, formula: `Δ = ${fmt(d.disc)}`, durationMs: 3200 },
    { id: 'qe-5', caption: `x = (${fmt(d.sum)} ± √${fmt(d.disc)}) ÷ 2 ⇒ x₁ = ${fmt(d.r1)}，x₂ = ${fmt(d.r2)} ✓`, durationMs: 3000 },
  ],
  Body: ({ d, step, p }) => (
    <g>
      <EqBoard
        step={step}
        p={p}
        y0={72}
        gap={54}
        size={21}
        lines={[
          { text: `x² − ${F(d.sum)}x + ${F(d.prod)} = 0`, at: 0, note: '原方程（a=1）' },
          { text: `(x − ${F(d.r1)})(x − ${F(d.r2)}) = 0`, at: 1, note: `${F(d.r1)}×${F(d.r2)}=${F(d.prod)}，${F(d.r1)}+${F(d.r2)}=${F(d.sum)}`, color: P.primary },
          { text: `x₁ = ${F(d.r1)}，x₂ = ${F(d.r2)}`, at: 2, note: '因式分解法', color: P.green },
          { text: `Δ = (−${F(d.sum)})² − 4×1×${F(d.prod)} = ${F(d.disc)}`, at: 3, note: '公式法：Δ = b² − 4ac', color: P.amber },
          { text: `x = (${F(d.sum)} ± √${F(d.disc)}) ÷ 2 ⇒ x₁ = ${F(d.r1)}，x₂ = ${F(d.r2)}`, at: 4, note: 'x = (−b ± √Δ) ÷ (2a)', color: P.primary },
        ]}
      />
    </g>
  ),
});

// ── 判别式与根的情况 ─────────────────────────────────────────
const quadraticDiscriminant = jSpec({
  id: 'quadratic-discriminant', title: '判别式与根的情况', icon: '🔍',
  subtitle: 'Δ = b² − 4ac：Δ>0 两个不等实根；Δ=0 两个相等实根；Δ<0 无实数根',
  scenes: (d) => [
    { id: 'qd-1', caption: `二次函数 y = ${fmt(d.a)}x² ${d.b >= 0 ? '+ ' + fmt(d.b) : '− ' + fmt(Math.abs(d.b))}x ${d.c >= 0 ? '+ ' + fmt(d.c) : '− ' + fmt(Math.abs(d.c))}，看它的图像与 x 轴的交点。`, durationMs: 3200 },
    { id: 'qd-2', caption: `计算判别式：Δ = b² − 4ac = (${fmt(d.b)})² − 4×${fmt(d.a)}×(${fmt(d.c)}) = ${fmt(d.disc)}。`, formula: `Δ = ${fmt(d.disc)}`, durationMs: 3200 },
    { id: 'qd-3', caption: d.disc > 0 ? `Δ > 0 ⇒ 方程有两个不相等的实数根。` : d.disc === 0 ? `Δ = 0 ⇒ 方程有两个相等的实数根。` : `Δ < 0 ⇒ 方程没有实数根。`, durationMs: 2600 },
    { id: 'qd-4', caption: `抛物线与 x 轴的交点有 ${fmt(d.count)} 个——交点个数 = 实根的个数。`, formula: `交点数 = ${fmt(d.count)}`, durationMs: 2800 },
  ],
  Body: ({ d, step, p }) => {
    const sc = 30, ox = 260, oy = 195, r = 5;
    const X = (v: number) => ox + v * sc;
    const Y = (v: number) => oy - v * sc;
    const fn = (x: number) => d.a * x * x + d.b * x + d.c;
    const disc = d.disc;
    const r1 = disc >= 0 ? (-d.b - Math.sqrt(disc)) / (2 * d.a) : NaN;
    const r2 = disc >= 0 ? (-d.b + Math.sqrt(disc)) / (2 * d.a) : NaN;
    const inR = (v: number) => Number.isFinite(v) && Math.abs(v) <= r && Math.abs(fn(v)) <= r + 1;
    return (
      <g>
        <Axes cx={ox} cy={oy} r={r} scale={sc} />
        <path d={curvePath(fn, -r, r, ox, oy, sc, 5.4)} fill="none" stroke={P.primary} strokeWidth={3} />
        <g {...o(step, 1, p)}>
          <Txt x={410} y={58} size={16} fill={P.amber}>Δ = {F(disc)}</Txt>
        </g>
        <g {...o(step, 2, p)}>
          {disc > 0 && inR(r1) ? <Pt x={X(r1)} y={Y(0)} label={`x₁=${F(r1)}`} labelDy={22} color={P.green} r={4.5} /> : null}
          {disc > 0 && inR(r2) ? <Pt x={X(r2)} y={Y(0)} label={`x₂=${F(r2)}`} labelDy={22} color={P.green} r={4.5} /> : null}
          {disc === 0 && inR(r1) ? <Pt x={X(r1)} y={Y(0)} label={`x₁=x₂=${F(r1)}`} labelDy={22} color={P.green} r={4.5} /> : null}
          <Txt x={260} y={336} size={17} fill={disc < 0 ? P.red : disc === 0 ? P.amber : P.green}>
            {disc > 0 ? 'Δ > 0：两个不相等的实数根' : disc === 0 ? 'Δ = 0：两个相等的实数根' : 'Δ < 0：没有实数根'}
          </Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={120} y={60} size={14} fill={P.muted}>与 x 轴交点：{F(d.count)} 个</Txt>
        </g>
      </g>
    );
  },
});

// ── 韦达定理 ────────────────────────────────────────────────
const vieta = jSpec({
  id: 'vieta', title: '根与系数的关系（韦达）', icon: '🔗',
  subtitle: 'x₁ + x₂ = −b/a，x₁·x₂ = c/a；x₁² + x₂² = (x₁+x₂)² − 2x₁x₂',
  scenes: (d) => [
    { id: 'vt-1', caption: `一元二次方程 x² − ${fmt(d.sum)}x + ${fmt(d.prod)} = 0，其中 a = 1，b = −${fmt(d.sum)}，c = ${fmt(d.prod)}。`, durationMs: 3000 },
    { id: 'vt-2', caption: `两根之和：x₁ + x₂ = −b/a = ${fmt(d.sum)}。`, formula: `x₁ + x₂ = −b/a = ${fmt(d.sum)}`, durationMs: 2600 },
    { id: 'vt-3', caption: `两根之积：x₁·x₂ = c/a = ${fmt(d.prod)}。`, formula: `x₁·x₂ = c/a = ${fmt(d.prod)}`, durationMs: 2600 },
    { id: 'vt-4', caption: `x₁² + x₂² = (x₁ + x₂)² − 2x₁x₂ = ${fmt(d.sum)}² − 2×${fmt(d.prod)} = ${fmt(d.sqsum)}。`, formula: `x₁² + x₂² = ${fmt(d.sqsum)}`, durationMs: 3200 },
    { id: 'vt-5', caption: `验证：两根是 ${fmt(d.r1)} 和 ${fmt(d.r2)}：${fmt(d.r1)} + ${fmt(d.r2)} = ${fmt(d.sum)} ✓，${fmt(d.r1)} × ${fmt(d.r2)} = ${fmt(d.prod)} ✓`, durationMs: 3200 },
  ],
  Body: ({ d, step, p }) => (
    <g>
      <EqBoard
        step={step}
        p={p}
        y0={70}
        gap={52}
        size={20}
        lines={[
          { text: `x² − ${F(d.sum)}x + ${F(d.prod)} = 0（a=1，b=−${F(d.sum)}，c=${F(d.prod)}）`, at: 0, note: '原方程' },
          { text: `x₁ + x₂ = −b ÷ a = ${F(d.sum)}`, at: 1, note: '两根之和', color: P.primary },
          { text: `x₁ · x₂ = c ÷ a = ${F(d.prod)}`, at: 2, note: '两根之积', color: P.primary },
          { text: `x₁² + x₂² = (${F(d.sum)})² − 2×${F(d.prod)} = ${F(d.sqsum)}`, at: 3, note: '配方变形', color: P.amber },
          { text: `验证：${F(d.r1)} + ${F(d.r2)} = ${F(d.sum)} ✓　${F(d.r1)} × ${F(d.r2)} = ${F(d.prod)} ✓`, at: 4, note: '两根为 ' + F(d.r1) + '、' + F(d.r2), color: P.green },
        ]}
      />
    </g>
  ),
});

// ── 相似三角形判定与性质 ─────────────────────────────────────
const similarTriangles = jSpec({
  id: 'similar-triangles', title: '相似三角形判定与性质', icon: '🔻',
  subtitle: 'AA / SAS / SSS；周长比 = k，面积比 = k²，对应高之比 = k',
  scenes: (d) => [
    { id: 'st-1', caption: `△ABC ∽ △DEF，相似比（对应边之比）k = ${fmt(d.k)}。`, durationMs: 2400 },
    { id: 'st-2', caption: `判定：两角分别相等（AA）、两边成比例且夹角相等（SAS）、三边成比例（SSS）。`, durationMs: 3000 },
    { id: 'st-3', caption: `相似三角形周长的比 = 相似比 k = ${fmt(d.k)}。`, formula: `C₁ : C₂ = k = ${fmt(d.k)}`, durationMs: 2800 },
    { id: 'st-4', caption: `相似三角形面积的比 = k² = ${fmt(d.k)}² = ${fmt(d.areaRatio)}。`, formula: `S₁ : S₂ = k² = ${fmt(d.areaRatio)}`, durationMs: 2800 },
    { id: 'st-5', caption: `对应高的比、对应中线的比、对应角平分线的比都等于相似比 k = ${fmt(d.k)}。`, durationMs: 2800 },
  ],
  Body: ({ d, step, p }) => {
    const k = d.k;
    const small: P2[] = [[40, 250], [150, 250], [170, 120]];
    const big: P2[] = small.map(([x, y]) => [260 + (x - 40) * k * 0.75, 270 - (270 - y) * k * 0.75] as P2);
    return (
      <g>
        <Poly pts={small} fill={P.primarySoft} stroke={P.primary} w={2.5} />
        <Poly pts={big} fill={P.amberSoft} stroke={P.amber} w={2.5} />
        <Txt x={80} y={280} size={14} fill={P.primary}>△ABC</Txt>
        <Txt x={350} y={296} size={14} fill={P.amber}>△DEF</Txt>
        <AngleMark v={small[0]} p1={small[1]} p2={small[2]} r={22} label="" color={P.primary} />
        <AngleMark v={big[0]} p1={big[1]} p2={big[2]} r={22 * k * 0.75} label="" color={P.amber} />
        <g {...o(step, 2, p)}>
          <Txt x={120} y={60} size={17} fill={P.primary}>周长比 = k = {F(k)}</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={390} y={60} size={17} fill={P.amber}>面积比 = k² = {F(d.areaRatio)}</Txt>
        </g>
        <g {...o(step, 4, p)}>
          <Txt x={260} y={330} size={15} fill={P.green}>对应高之比 = k = {F(k)}</Txt>
        </g>
      </g>
    );
  },
});

// ── 相似基本构图（A 字型 / 8 字型 / 母子型） ──────────────────
const similarFigures = jSpec({
  id: 'similar-figures', title: '相似基本构图', icon: '🅰️',
  subtitle: 'A 字型、8 字型、母子型：找等角，列比例线段',
  scenes: (d) => [
    { id: 'sf-1', caption: `A 字型：在 △ABC 中，DE ∥ BC。`, durationMs: 2200 },
    { id: 'sf-2', caption: `DE ∥ BC ⇒ ∠ADE = ∠B，∠AED = ∠C ⇒ △ADE ∽ △ABC（AA）。`, durationMs: 2800 },
    { id: 'sf-3', caption: `对应边成比例：AD ÷ AB = AE ÷ AC = DE ÷ BC。`, formula: `AD/AB = AE/AC = DE/BC`, durationMs: 2800 },
    { id: 'sf-4', caption: `AD : DB = ${fmt(d.r)} : 1，所以 AD : AB = ${fmt(d.r)} : ${fmt(d.r + 1)}，DE = 6 × ${fmt(d.r)} ÷ ${fmt(d.r + 1)} = ${fmt(d.de)}。`, formula: `DE = ${fmt(d.de)}`, durationMs: 3400 },
    { id: 'sf-5', caption: `另外两种：8 字型（AB ∥ CD ⇒ △ABO ∽ △DCO）；母子型（射影定理：CD² = AD·BD，AC² = AD·AB）。`, durationMs: 3400 },
  ],
  Body: ({ d, step, p }) => {
    const t = d.r / (d.r + 1);
    const A: P2 = [260, 56], B: P2 = [70, 286], C: P2 = [450, 286];
    const D: P2 = [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t];
    const E: P2 = [A[0] + (C[0] - A[0]) * t, A[1] + (C[1] - A[1]) * t];
    return (
      <g>
        <Poly pts={[A, B, C]} fill={P.primarySoft} stroke={P.ink} w={2.5} />
        <Txt x={A[0]} y={A[1] - 10} size={15} fill={P.ink}>A</Txt>
        <Txt x={B[0] - 12} y={B[1] + 18} size={15} fill={P.ink}>B</Txt>
        <Txt x={C[0] + 12} y={C[1] + 18} size={15} fill={P.ink}>C</Txt>
        <Pt x={D[0]} y={D[1]} label="D" labelDx={-14} color={P.primary} r={4} />
        <Pt x={E[0]} y={E[1]} label="E" labelDx={14} color={P.primary} r={4} />
        <g {...o(step, 1, p)}>
          <Seg a={D} b={E} color={P.green} w={3} />
          <Poly pts={[A, D, E]} fill={P.greenSoft} stroke={P.green} w={1.8} />
        </g>
        <Txt x={(B[0] + C[0]) / 2} y={C[1] + 24} size={14} fill={P.muted}>BC = 6</Txt>
        <g {...o(step, 3, p)}>
          <Txt x={260} y={334} size={16} fill={P.green}>AD : DB = {F(d.r)} : 1 ⇒ DE = {F(d.de)}</Txt>
        </g>
        <g {...o(step, 4, p)}>
          <Txt x={116} y={70} size={13} fill={P.amber}>8 字型：△ABO ∽ △DCO</Txt>
          <Txt x={376} y={70} size={13} fill={P.amber}>母子型：CD² = AD·BD</Txt>
        </g>
      </g>
    );
  },
});

// ── 反比例函数 y = k/x ───────────────────────────────────────
const inverseProportion = jSpec({
  id: 'inverse-proportion', title: '反比例函数 y = k/x', icon: '📉',
  subtitle: 'k = xy；k > 0 时图像在第一、三象限，每个象限内 y 随 x 增大而减小',
  scenes: (d) => [
    { id: 'ip-1', caption: `反比例函数 y = ${fmt(d.k)}/x。列表：x = 1 时 y = ${fmt(d.k)}；x = 2 时 y = ${fmt(d.y2)}；x = 3 时 y = ${fmt(d.y3)}。`, durationMs: 3000 },
    { id: 'ip-2', caption: `描点、连线，得到双曲线：图像与坐标轴无限接近，但永不相交。`, durationMs: 2800 },
    { id: 'ip-3', caption: `k = ${fmt(d.k)} > 0：图像在第一、三象限。`, formula: `k > 0 ⇒ 一、三象限`, durationMs: 2600 },
    { id: 'ip-4', caption: `在每个象限内，y 随 x 的增大而减小；并且 k = xy。`, formula: `y = k/x，k = xy`, durationMs: 2800 },
  ],
  Body: ({ d, step, p }) => {
    const sc = 24, ox = 260, oy = 185, r = 6;
    const X = (v: number) => ox + v * sc;
    const Y = (v: number) => oy - v * sc;
    const fn = (x: number) => d.k / x;
    const pts: P2[] = [1, 2, 3].map((x) => [x, d.k / x] as P2).filter(([x, y]) => y <= r - 0.2);
    return (
      <g>
        <Axes cx={ox} cy={oy} r={r} scale={sc} />
        <g {...o(step, 1, p)}>
          <path d={curvePath(fn, 0.28, r + 0.4, ox, oy, sc, r + 1)} fill="none" stroke={P.primary} strokeWidth={3} />
          <path d={curvePath(fn, -r - 0.4, -0.28, ox, oy, sc, r + 1)} fill="none" stroke={P.primary} strokeWidth={3} />
        </g>
        <g {...o(step, 0, p)}>
          {pts.map(([x, y], i) => (
            <Pt key={i} x={X(x)} y={Y(y)} label={`(${F(x)}, ${F(y)})`} labelDx={30} labelDy={-8} color={P.amber} r={4} />
          ))}
          <Txt x={110} y={64} size={15} fill={P.amber}>k = xy = {F(d.k)}</Txt>
        </g>
        <g {...o(step, 2, p)}>
          <Txt x={70} y={100} size={14} fill={P.green}>第一象限</Txt>
          <Txt x={380} y={310} size={14} fill={P.green}>第三象限</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={260} y={344} size={16} fill={P.green}>在每个象限内：x 增大，y 减小</Txt>
        </g>
        {step >= 1 ? <Txt x={430} y={64} size={15} fill={P.primary}>y = {F(d.k)}/x</Txt> : null}
      </g>
    );
  },
});

// ── 拉窗帘模型（等积变形）· 可交互版（P0 试点：孩子自己动手拉） ──────────
// 按住 P 沿 l₂ 左右拖（或点 l₂ 上任意位置）：底 AB 与高 h 不变 → 面积始终不变。
// 拖动会留下“拉过的窗帘”残影，松手弹出「面积还是 S」徽章；参数滑块仍可同步。
const CM_AX = 112;      // A 的 x
const CM_Y1 = 278;      // l₁ 的 y
const CM_PX0 = 72;      // pos = 0 时 P 的 x
const CM_PXS = 37.5;    // 每 1 个 pos 对应的 x（pos 0..10 → x 72..447）
const cmPx = (pos: number) => Math.max(64, Math.min(456, CM_PX0 + pos * CM_PXS));

const curtainModel = jSpec({
  id: 'curtain-model', title: '拉窗帘模型（等积变形）', icon: '🪟',
  subtitle: '底 AB 不动、高 h 不变：P 在 l₂ 上随便滑，△PAB 的面积始终相等',
  scenes: (d) => [
    { id: 'cm-1', caption: `两条平行线 l₁ ∥ l₂，距离是 ${fmt(d.h)}。底边 AB 在 l₁ 上，AB = ${fmt(d.b)}。`, durationMs: 2600 },
    { id: 'cm-2', caption: `顶点 P 在 l₂ 上。△PAB 的底是 AB = ${fmt(d.b)}，高就是两平行线间的距离 ${fmt(d.h)}，所以面积 = ½ × ${fmt(d.b)} × ${fmt(d.h)} = ${fmt(d.area)}。`, durationMs: 3200 },
    { id: 'cm-3', caption: `动手拉一拉：按住 P 沿 l₂ 左右拖（也可以点 l₂ 上任意位置），像拉窗帘一样——盯住面积，它一直是 ${fmt(d.area)}！`, durationMs: 9000 },
    { id: 'cm-4', caption: `底不变、高不变，面积就不变：同底等高的三角形面积相等。`, formula: `S△PAB = ½ × ${fmt(d.b)} × ${fmt(d.h)} = ${fmt(d.area)}`, durationMs: 3200 },
  ],
  Body: ({ d, step, p, onStateChange }) => {
    const [dragging, setDragging] = useState(false);
    const [justReleased, setJustReleased] = useState(false);
    const [drags, setDrags] = useState(0);
    const ghostsRef = useRef<number[]>([]);
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);
    useEffect(() => { if (step < 2) ghostsRef.current = []; }, [step]);

    const canDrag = !!onStateChange && step >= 1;
    const gap = Math.min(128, Math.max(34, d.h * 16));
    const y1 = CM_Y1;
    const y2 = y1 - gap;
    const ax = CM_AX;
    const bx = ax + Math.min(176, d.b * 20);
    const px = cmPx(d.pos);
    const A: P2 = [ax, y1];
    const B: P2 = [bx, y1];
    const Pp: P2 = [px, y2];
    const ghosts = ghostsRef.current.filter((g) => Math.abs(g - d.pos) > 0.08);
    const gxs = ghosts.map(cmPx);
    const trailLo = gxs.length ? Math.min(...gxs, px) : px;
    const trailHi = gxs.length ? Math.max(...gxs, px) : px;
    const hNearRight = px > 396;

    const posFromClientX = (clientX: number, el: Element) => {
      const svg = el.closest('svg');
      if (!svg) return d.pos;
      const r = svg.getBoundingClientRect();
      if (!r.width) return d.pos;
      const vx = ((clientX - r.left) / r.width) * 520;
      return Math.round(Math.max(0, Math.min(10, (vx - CM_PX0) / CM_PXS)) * 20) / 20;
    };

    const moveTo = (clientX: number, el: Element) => {
      if (!onStateChange) return;
      const np = posFromClientX(clientX, el);
      if (Math.abs(np - d.pos) < 0.001) return;
      const gh = ghostsRef.current;
      if (gh.length === 0 || Math.abs(gh[gh.length - 1] - d.pos) > 0.22) gh.push(d.pos);
      if (gh.length > 24) gh.splice(0, gh.length - 24);
      onStateChange({ pos: np });
    };

    const onDown = (e: React.PointerEvent<SVGElement>) => {
      if (!canDrag) return;
      const el = e.currentTarget as Element;
      try { el.setPointerCapture(e.pointerId); } catch { /* noop */ }
      setDragging(true);
      setJustReleased(false);
      ghostsRef.current = [d.pos];
      moveTo(e.clientX, el);
    };
    const onMove = (e: React.PointerEvent<SVGElement>) => {
      if (!dragging) return;
      moveTo(e.clientX, e.currentTarget as Element);
    };
    const onUp = (e: React.PointerEvent<SVGElement>) => {
      if (!dragging) return;
      try { (e.currentTarget as Element).releasePointerCapture(e.pointerId); } catch { /* noop */ }
      setDragging(false);
      setDrags((c) => c + 1);
      setJustReleased(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setJustReleased(false), 1800);
    };
    const dragProps = {
      onPointerDown: onDown,
      onPointerMove: onMove,
      onPointerUp: onUp,
      onPointerCancel: onUp,
      style: { touchAction: 'none' as const, cursor: canDrag ? (dragging ? 'grabbing' : 'grab') : 'default' },
    };

    return (
      <g>
        {/* 顶部读数胶囊：底 · 高 · 面积（松手瞬间变绿强调“没变”） */}
        <g>
          <rect x={140} y={12} width={240} height={34} rx={17} fill={justReleased ? P.greenSoft : P.primarySoft} />
          <Txt x={260} y={35} size={15} fill={justReleased ? '#047857' : '#1d4ed8'}>
            {justReleased ? `✓ 拖完还是 ${F(d.area)}，没变！` : `底 ${F(d.b)} · 高 ${F(d.h)} → 面积 ${F(d.area)}`}
          </Txt>
        </g>
        {drags > 0 ? (
          <Txt x={36} y={34} size={13} fill={P.muted} anchor="start">已拉 {drags} 次</Txt>
        ) : null}

        {/* 平行线 l₁ / l₂ */}
        <line x1={36} y1={y1} x2={484} y2={y1} stroke={P.ink} strokeWidth={2.5} />
        <line x1={36} y1={y2} x2={484} y2={y2} stroke={P.ink} strokeWidth={2.5} />
        <Txt x={492} y={y1 - 6} size={13} fill={P.muted} anchor="end">l₁</Txt>
        <Txt x={492} y={y2 - 8} size={13} fill={P.muted} anchor="end">l₂</Txt>

        {/* 拉过的轨道（像拉开过的窗帘轨道） */}
        {step >= 2 && ghosts.length > 0 ? (
          <line x1={trailLo} y1={y2} x2={trailHi} y2={y2} stroke={P.amber} strokeWidth={9} strokeLinecap="round" opacity={0.24} />
        ) : null}

        {/* 残影三角形：越旧越淡，像窗帘被拉过留下的褶 */}
        {step >= 2 ? ghosts.map((g, i) => {
          const gx = cmPx(g);
          return (
            <polygon
              key={i}
              points={`${ax},${y1} ${bx},${y1} ${gx},${y2}`}
              fill={P.primary}
              opacity={0.03 + 0.09 * ((i + 1) / Math.max(1, ghosts.length))}
            />
          );
        }) : null}

        {/* 当前三角形 */}
        <Poly pts={[A, B, Pp]} fill={P.primarySoft} stroke={P.primary} w={2.5} opacity={dragging ? 0.95 : 1} />

        {/* 高（虚线 + 直角标记） */}
        <g {...o(step, 1, p)}>
          <line x1={Pp[0]} y1={y2} x2={Pp[0]} y2={y1} stroke={P.amber} strokeWidth={2} strokeDasharray="5 4" />
          <RightMark v={[Pp[0], y1]} p1={Pp} p2={A} size={10} color={P.muted} />
          <Txt x={hNearRight ? Pp[0] - 9 : Pp[0] + 9} y={(y1 + y2) / 2 + 5} size={13} fill={P.amber} anchor={hNearRight ? 'end' : 'start'}>
            高 {F(d.h)}
          </Txt>
        </g>

        {/* 底边 AB */}
        <Pt x={A[0]} y={A[1]} label="A" labelDy={20} color={P.ink} />
        <Pt x={B[0]} y={B[1]} label="B" labelDy={20} color={P.ink} />
        <HBracket x1={A[0]} x2={B[0]} y={y1 + 26} label={`AB = ${F(d.b)}（固定）`} color={P.primary} size={14} above={false} />

        {/* l₂ 上的拖动带（点/按任意位置把 P 拉过去），在 P 把手下面 */}
        {canDrag ? (
          <rect x={36} y={y2 - 38} width={448} height={76} fill="transparent" {...dragProps} />
        ) : null}

        {/* 可拖动把手 P */}
        <g {...(canDrag ? dragProps : {})}>
          {step >= 2 && !dragging ? (
            <circle className="anim-halo" cx={px} cy={y2} r={17} fill="none" stroke={P.amber} strokeWidth={2.5} />
          ) : null}
          {dragging ? <circle cx={px} cy={y2} r={24} fill={P.amber} opacity={0.2} /> : null}
          <circle cx={px} cy={y2} r={30} fill="transparent" />
          <circle cx={px} cy={y2} r={8.5} fill={P.amber} stroke="#ffffff" strokeWidth={2.5} />
          <Txt x={px} y={y2 - 20} size={14} fill="#b45309">
            {dragging ? '拉着呢…' : step >= 2 ? '按住左右拖 ↔' : 'P'}
          </Txt>
        </g>

        {/* 结论步：面积公式 */}
        <g {...o(step, 3, p)}>
          <Txt x={260} y={y1 + 74} size={18} fill={P.green}>S = ½ × {F(d.b)} × {F(d.h)} = {F(d.area)}（同底等高，面积相等）</Txt>
        </g>
      </g>
    );
  },
});

export const p5Specs: Record<string, StoryboardSpec> = Object.fromEntries([
  rectangle, rhombus, quadraticEquation, quadraticDiscriminant, vieta, similarTriangles, similarFigures, inverseProportion, curtainModel,
]);
