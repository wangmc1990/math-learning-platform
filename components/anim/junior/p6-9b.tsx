'use client';

import React from 'react';
import { P, Txt, appear, fmt } from '../primitives';
import type { Scene, StoryboardSpec } from '../types';
import { jSpec, gv, F, EqBoard, Pt, Seg, Poly, Axes, curvePath, RightMark, AngleMark, type P2 } from './kit';

const o = (step: number, at: number, p: number) => gv(step, at, p);
const D2R = Math.PI / 180;

// ── 锐角三角函数定义 ─────────────────────────────────────────
const rightTrigonometry = jSpec({
  id: 'right-trigonometry', title: '锐角三角函数定义', icon: '📐',
  subtitle: 'sin A = 对边/斜边，cos A = 邻边/斜边，tan A = 对边/邻边',
  scenes: (d) => [
    { id: 'rt-1', caption: `Rt△ABC 中，∠C = 90°，∠A = ${fmt(d.deg)}°，斜边 c = ${fmt(d.hyp)}。`, durationMs: 2600 },
    { id: 'rt-2', caption: `∠A 的对边 = c·sin A ≈ ${fmt(d.opp)}，所以 sin A = 对边 ÷ 斜边 ≈ ${fmt(d.sin)}。`, formula: `sin A = ${fmt(d.opp)} ÷ ${fmt(d.hyp)} ≈ ${fmt(d.sin)}`, durationMs: 3200 },
    { id: 'rt-3', caption: `∠A 的邻边 = c·cos A ≈ ${fmt(d.adj)}，所以 cos A = 邻边 ÷ 斜边 ≈ ${fmt(d.cos)}。`, formula: `cos A = ${fmt(d.adj)} ÷ ${fmt(d.hyp)} ≈ ${fmt(d.cos)}`, durationMs: 3200 },
    { id: 'rt-4', caption: `tan A = 对边 ÷ 邻边 ≈ ${fmt(d.opp)} ÷ ${fmt(d.adj)} ≈ ${fmt(d.tan)}。`, formula: `tan A = ${fmt(d.opp)} ÷ ${fmt(d.adj)} ≈ ${fmt(d.tan)}`, durationMs: 3000 },
    { id: 'rt-5', caption: `∠A 越大，sin A 越大（在 0 到 1 之间），cos A 反而越小。`, durationMs: 2800 },
  ],
  Body: ({ d, step, p }) => {
    const hp = Math.min(200, d.hyp * 16);
    const A: P2 = [70, 280];
    const C: P2 = [A[0] + hp * Math.cos(d.deg * D2R), 280];
    const B: P2 = [C[0], 280 - hp * Math.sin(d.deg * D2R)];
    return (
      <g>
        <Poly pts={[A, B, C]} fill={P.primarySoft} stroke={P.ink} w={2.5} />
        <RightMark v={C} p1={A} p2={B} size={12} />
        <Txt x={A[0] - 12} y={A[1] + 18} size={14} fill={P.ink}>A</Txt>
        <Txt x={B[0] + 10} y={B[1] - 4} size={14} fill={P.ink}>B</Txt>
        <Txt x={C[0] + 10} y={C[1] + 16} size={14} fill={P.ink}>C</Txt>
        <AngleMark v={A} p1={C} p2={B} r={30} label={`${F(d.deg)}°`} color={P.primary} size={13} />
        <Txt x={(A[0] + C[0]) / 2} y={C[1] + 20} size={13} fill={P.amber}>邻边 ≈ {F(d.adj)}</Txt>
        <Txt x={C[0] - 16} y={(B[1] + C[1]) / 2} size={13} fill={P.green} anchor="end">对边 ≈ {F(d.opp)}</Txt>
        <Txt x={(A[0] + B[0]) / 2 - 24} y={(A[1] + B[1]) / 2} size={13} fill={P.primary}>斜边 {F(d.hyp)}</Txt>
        <g {...o(step, 1, p)}>
          <Txt x={380} y={86} size={17} fill={P.primary}>sin A = 对 ÷ 斜</Txt>
          <Txt x={380} y={112} size={15} fill={P.primary}>≈ {F(d.sin)}</Txt>
        </g>
        <g {...o(step, 2, p)}>
          <Txt x={380} y={160} size={17} fill={P.amber}>cos A = 邻 ÷ 斜</Txt>
          <Txt x={380} y={186} size={15} fill={P.amber}>≈ {F(d.cos)}</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={380} y={234} size={17} fill={P.green}>tan A = 对 ÷ 邻</Txt>
          <Txt x={380} y={260} size={15} fill={P.green}>≈ {F(d.tan)}</Txt>
        </g>
      </g>
    );
  },
});

// ── 解直角三角形及应用 ───────────────────────────────────────
const solveRightTriangle = jSpec({
  id: 'solve-right-triangle', title: '解直角三角形及应用', icon: '🏗️',
  subtitle: '仰角/俯角：tan θ = 高度 ÷ 水平距离；坡度 i = h : l',
  scenes: (d) => [
    { id: 'sr-1', caption: `从地面上的点 A 看塔顶，仰角 θ = ${fmt(d.deg)}°，A 到塔底的水平距离是 ${fmt(d.d)} m。`, durationMs: 3000 },
    { id: 'sr-2', caption: `在 Rt△ 中，tan θ = 对边 ÷ 邻边 = 塔高 ÷ 水平距离。`, formula: `tan θ = h ÷ d`, durationMs: 2600 },
    { id: 'sr-3', caption: `所以塔高 h = d × tan θ = ${fmt(d.d)} × ${fmt(d.tan)} ≈ ${fmt(d.h)} m。`, formula: `h = ${fmt(d.d)} × tan ${fmt(d.deg)}° ≈ ${fmt(d.h)} m`, durationMs: 3200 },
    { id: 'sr-4', caption: `坡度 i = 铅直高度 h : 水平宽度 l（常写成 1 : m）；从塔顶看 A 的俯角等于在 A 看塔顶的仰角。`, durationMs: 3200 },
  ],
  Body: ({ d, step, p }) => {
    const y0 = 300, ax = 80, bx = 240;
    const ty = Math.max(50, y0 - 150 * Math.tan(d.deg * D2R));
    const A: P2 = [ax, y0], T: P2 = [bx, y0], Top: P2 = [bx, ty];
    return (
      <g>
        <line x1={40} y1={y0} x2={480} y2={y0} stroke={P.muted} strokeWidth={2} />
        <Poly pts={[A, T, Top]} fill={P.primarySoft} stroke={P.ink} w={2.5} />
        <RightMark v={T} p1={A} p2={Top} size={12} />
        <Pt x={A[0]} y={A[1]} label="A" labelDy={18} />
        <Pt x={T[0]} y={T[1]} label="塔底" labelDy={18} color={P.muted} r={3} />
        <Pt x={Top[0]} y={Top[1]} label="塔顶" labelDx={28} labelDy={4} color={P.green} />
        <AngleMark v={A} p1={T} p2={Top} r={44} label={`${F(d.deg)}°`} color={P.primary} size={14} />
        <Txt x={(A[0] + T[0]) / 2} y={y0 + 22} size={14} fill={P.amber}>水平距离 {F(d.d)} m</Txt>
        <g {...o(step, 2, p)}>
          <Txt x={bx + 12} y={(y0 + ty) / 2} size={15} fill={P.green}>h ≈ {F(d.h)} m</Txt>
        </g>
        <g {...o(step, 1, p)}>
          <Txt x={360} y={80} size={17} fill={P.primary}>tan {F(d.deg)}° = h ÷ {F(d.d)}</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={260} y={344} size={14} fill={P.muted}>坡度 i = h : l　·　俯角 = 仰角（内错角相等）</Txt>
        </g>
      </g>
    );
  },
});

// ── 二次函数图像与性质 ───────────────────────────────────────
const quadraticFunction = jSpec({
  id: 'quadratic-function', title: '二次函数图像与性质', icon: '📈',
  subtitle: 'y = a(x − h)² + k：a 定开口，对称轴 x = h，顶点 (h, k)，顶点处取最值',
  scenes: (d) => [
    { id: 'qf-1', caption: `二次函数 y = ${fmt(d.a)}(x ${d.h >= 0 ? '− ' + fmt(d.h) : '+ ' + fmt(Math.abs(d.h))})² ${d.k >= 0 ? '+ ' + fmt(d.k) : '− ' + fmt(Math.abs(d.k))}，写成顶点式。`, durationMs: 3200 },
    { id: 'qf-2', caption: `对称轴是直线 x = ${fmt(d.h)}，顶点坐标是 (${fmt(d.h)}, ${fmt(d.k)})。`, formula: `对称轴 x = ${fmt(d.h)}；顶点 (${fmt(d.h)}, ${fmt(d.k)})`, durationMs: 3000 },
    { id: 'qf-3', caption: `a = ${fmt(d.a)} > 0，开口向上，顶点处取最小值 ${fmt(d.vertexY)}。`, formula: `a > 0 ⇒ 开口向上，最小值 y = ${fmt(d.vertexY)}`, durationMs: 3000 },
    { id: 'qf-4', caption: `与 y 轴交点：令 x = 0，y = ${fmt(d.y0)}。`, formula: `x = 0 ⇒ y = ${fmt(d.y0)}`, durationMs: 2600 },
    { id: 'qf-5', caption: `增减性：对称轴左侧 y 随 x 增大而减小，右侧 y 随 x 增大而增大。`, durationMs: 2800 },
  ],
  Body: ({ d, step, p }) => {
    const sc = 25, ox = 260, oy = 185, r = 6;
    const X = (v: number) => ox + v * sc, Y = (v: number) => oy - v * sc;
    const fn = (x: number) => d.a * (x - d.h) * (x - d.h) + d.k;
    return (
      <g>
        <Axes cx={ox} cy={oy} r={r} scale={sc} />
        <path d={curvePath(fn, -r, r, ox, oy, sc, 5.6)} fill="none" stroke={P.primary} strokeWidth={3} />
        <g {...o(step, 1, p)}>
          <line x1={X(d.h)} y1={Y(-r)} x2={X(d.h)} y2={Y(r)} stroke={P.amber} strokeWidth={2} strokeDasharray="6 5" />
          <Pt x={X(d.h)} y={Y(d.k)} label={`(${F(d.h)}, ${F(d.k)})`} labelDy={d.k < 0 ? 22 : -12} color={P.amber} r={4.5} />
          <Txt x={X(d.h) + 30} y={Y(r) - 6} size={13} fill={P.amber}>x = {F(d.h)}</Txt>
        </g>
        <g {...o(step, 2, p)}>
          <Txt x={110} y={66} size={15} fill={P.green}>{d.a > 0 ? '开口向上，最小值 = ' + F(d.vertexY) : '开口向下'}</Txt>
        </g>
        <g {...o(step, 3, p)}>
          {Math.abs(d.y0) <= r ? (
            <Pt x={X(0)} y={Y(d.y0)} label={`(0, ${F(d.y0)})`} labelDx={44} labelDy={-8} color={P.green} r={4} />
          ) : (
            <Txt x={110} y={96} size={14} fill={P.green}>= {F(d.y0)}（超出画面）</Txt>
          )}
        </g>
        <g {...o(step, 4, p)}>
          <Txt x={260} y={344} size={14} fill={P.muted}>对称轴左侧递减，右侧递增</Txt>
        </g>
      </g>
    );
  },
});

// ── 二次函数与一元二次方程 ───────────────────────────────────
const quadraticFunctionEq = jSpec({
  id: 'quadratic-function-eq', title: '二次函数与一元二次方程', icon: '✖️',
  subtitle: 'y = 0 的根 = 抛物线与 x 轴交点的横坐标；图像在 x 轴上方 ⇔ 函数值 > 0',
  scenes: (d) => [
    { id: 'fx-1', caption: `抛物线 y = ${fmt(d.a)}(x − ${fmt(d.r1)})(x − ${fmt(d.r2)})。`, durationMs: 2400 },
    { id: 'fx-2', caption: `令 y = 0，得 (x − ${fmt(d.r1)})(x − ${fmt(d.r2)}) = 0，所以 x₁ = ${fmt(d.r1)}，x₂ = ${fmt(d.r2)}——方程的两个根就是图像与 x 轴交点的横坐标。`, formula: `x₁ = ${fmt(d.r1)}，x₂ = ${fmt(d.r2)}`, durationMs: 3400 },
    { id: 'fx-3', caption: `Δ = b² − 4ac = ${fmt(d.b * d.b - 4 * d.a * d.c)} > 0，所以抛物线与 x 轴有两个交点。`, durationMs: 2800 },
    { id: 'fx-4', caption: `a = ${fmt(d.a)} > 0 开口向上：图像在 x 轴上方（y > 0）的部分是 x < ${fmt(d.r1)} 或 x > ${fmt(d.r2)}。`, formula: `y > 0 ⇒ x < ${fmt(d.r1)} 或 x > ${fmt(d.r2)}`, durationMs: 3400 },
    { id: 'fx-5', caption: `图像在 x 轴下方（y < 0）的部分是 ${fmt(d.r1)} < x < ${fmt(d.r2)}。`, formula: `y < 0 ⇒ ${fmt(d.r1)} < x < ${fmt(d.r2)}`, durationMs: 3000 },
  ],
  Body: ({ d, step, p }) => {
    const sc = 24, ox = 260, oy = 205, r = 6;
    const X = (v: number) => ox + v * sc, Y = (v: number) => oy - v * sc;
    const fn = (x: number) => d.a * (x - d.r1) * (x - d.r2);
    return (
      <g>
        <Axes cx={ox} cy={oy} r={r} scale={sc} />
        <path d={curvePath(fn, -r, r, ox, oy, sc, 5.8)} fill="none" stroke={P.primary} strokeWidth={3} />
        <g {...o(step, 1, p)}>
          <Pt x={X(d.r1)} y={Y(0)} label={`(${F(d.r1)}, 0)`} labelDy={22} color={P.green} r={4.5} />
          <Pt x={X(d.r2)} y={Y(0)} label={`(${F(d.r2)}, 0)`} labelDy={22} color={P.green} r={4.5} />
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={100} y={64} size={15} fill={P.green}>x &lt; {F(d.r1)} 或 x &gt; {F(d.r2)}：y &gt; 0</Txt>
        </g>
        <g {...o(step, 4, p)}>
          <rect x={X(d.r1)} y={Y(0) - 8} width={Math.max(0, X(d.r2) - X(d.r1))} height={16} fill={P.redSoft} opacity={0.7} />
          <Txt x={260} y={344} size={15} fill={P.red}>{F(d.r1)} &lt; x &lt; {F(d.r2)}：y &lt; 0</Txt>
        </g>
        {step >= 2 ? <Txt x={400} y={70} size={14} fill={P.amber}>Δ = {F(d.b * d.b - 4 * d.a * d.c)} &gt; 0</Txt> : null}
      </g>
    );
  },
});

// ── 二次函数与几何综合 ───────────────────────────────────────
const quadraticGeometry = jSpec({
  id: 'quadratic-geometry', title: '二次函数与几何综合', icon: '🎯',
  subtitle: '动点设坐标 → 面积 = ½·底·高；顶点处高最大，面积取最大值',
  scenes: (d) => [
    { id: 'qg-1', caption: `抛物线 y = −x² + ${fmt(d.r * d.r)} 与 x 轴交于 A(−${fmt(d.r)}, 0)、B(${fmt(d.r)}, 0)，所以 AB = ${fmt(d.base)}。`, durationMs: 3200 },
    { id: 'qg-2', caption: `设点 P 在抛物线上，坐标为 (x, −x² + ${fmt(d.r * d.r)})；△PAB 的底 AB = ${fmt(d.base)}，高 = |y_P|。`, durationMs: 3200 },
    { id: 'qg-3', caption: `S△PAB = ½ × ${fmt(d.base)} × |y_P| = ${fmt(d.r)} × |−x² + ${fmt(d.r * d.r)}|。`, formula: `S = ½ · AB · |y_P|`, durationMs: 3200 },
    { id: 'qg-4', caption: `当 P 在顶点 (0, ${fmt(d.heightMax)}) 时高最大 = ${fmt(d.heightMax)}，面积最大 = ${fmt(d.r)} × ${fmt(d.heightMax)} = ${fmt(d.areaMax)}。`, formula: `S 最大 = ${fmt(d.areaMax)}`, durationMs: 3400 },
    { id: 'qg-5', caption: `注意分类讨论：P 可以在 x 轴上方，也可以在下方（此时纵坐标为负，面积取绝对值）。`, durationMs: 3000 },
  ],
  Body: ({ d, step, p }) => {
    const ox = 260, oy = 290, halfW = Math.min(190, d.r * 36);
    const topY = 70;
    const X = (x: number) => ox + (x / d.r) * halfW;
    const Y = (y: number) => oy - (y / (d.r * d.r)) * (oy - topY);
    const fn = (x: number) => -x * x + d.r * d.r;
    const xP = step >= 3 ? 0 : step === 2 ? (-0.75 + p * 1.5) * d.r : 0.6 * d.r;
    const Ppt: P2 = [X(xP), Y(fn(xP))];
    return (
      <g>
        <line x1={40} y1={oy} x2={480} y2={oy} stroke={P.ink} strokeWidth={2} />
        <Poly pts={[[X(-d.r), oy], [X(d.r), oy], Ppt]} fill={P.primarySoft} stroke={P.primary} w={2.5} />
        <path d={curvePath((x) => fn(x), -d.r, d.r, ox, oy, (oy - topY) / (d.r * d.r) * 1, 1)} fill="none" stroke="none" />
        {Array.from({ length: 41 }).map((_, i) => {
          const x = -d.r + (2 * d.r * i) / 40;
          const px = X(x), py = Y(fn(x));
          if (i === 0) return <circle key={i} cx={px} cy={py} r={0.1} fill="none" />;
          const xPrev = -d.r + (2 * d.r * (i - 1)) / 40;
          return <line key={i} x1={X(xPrev)} y1={Y(fn(xPrev))} x2={px} y2={py} stroke={P.primary} strokeWidth={3} opacity={0.55} />;
        })}
        <Pt x={X(-d.r)} y={oy} label={`A(−${F(d.r)})`} labelDy={20} />
        <Pt x={X(d.r)} y={oy} label={`B(${F(d.r)})`} labelDy={20} />
        <Pt x={Ppt[0]} y={Ppt[1]} label="P" labelDy={-10} color={P.amber} />
        <g {...o(step, 3, p)}>
          <Seg a={Ppt} b={[Ppt[0], oy]} color={P.green} w={2} dash="5 4" />
          <RightMark v={[Ppt[0], oy]} p1={Ppt} p2={[X(d.r), oy]} size={10} color={P.green} />
          <Txt x={ox + 70} y={(topY + oy) / 2} size={15} fill={P.green}>高最大 = {F(d.heightMax)}</Txt>
        </g>
        <Txt x={260} y={330} size={17} fill={P.green}>S 最大 = {F(d.areaMax)}</Txt>
      </g>
    );
  },
});

function circlePts(ox: number, oy: number, R: number, deg: number): P2 {
  return [ox + R * Math.cos(deg * D2R), oy - R * Math.sin(deg * D2R)];
}

// ── 垂径定理 ────────────────────────────────────────────────
const circleChord = jSpec({
  id: 'circle-chord', title: '垂径定理', icon: '⭕',
  subtitle: '垂直于弦的直径平分弦及其所对弧；半径² = 弦心距² + 半弦²',
  scenes: (d) => [
    { id: 'cc-1', caption: `⊙O 的半径 r = ${fmt(d.r)}，弦 AB 到圆心 O 的距离（弦心距）d = ${fmt(d.d)}。`, durationMs: 2800 },
    { id: 'cc-2', caption: `过 O 作 OC ⊥ AB 于 C：垂径定理——C 是 AB 的中点，AC = CB，并且平分弧 AB。`, durationMs: 3000 },
    { id: 'cc-3', caption: `连接半径 OA，得到 Rt△OAC：OA² = OC² + AC²。`, formula: `r² = d² + (AB/2)²`, durationMs: 2800 },
    { id: 'cc-4', caption: `AC = √(${fmt(d.r)}² − ${fmt(d.d)}²) = ${fmt(d.half)}，所以 AB = 2 × ${fmt(d.half)} = ${fmt(d.ab)}。`, formula: `AB = 2√(r² − d²) = ${fmt(d.ab)}`, durationMs: 3400 },
  ],
  Body: ({ d, step, p }) => {
    const ox = 260, oy = 185, R = 110;
    const unit = R / d.r;
    const dy = d.d * unit;
    const half = Math.sqrt(Math.max(0, d.r * d.r - d.d * d.d)) * unit;
    const O: P2 = [ox, oy], C: P2 = [ox, oy + dy], A: P2 = [ox - half, oy + dy], B: P2 = [ox + half, oy + dy];
    return (
      <g>
        <circle cx={ox} cy={oy} r={R} fill={P.primarySoft} stroke={P.primary} strokeWidth={2.5} />
        <Pt x={ox} y={oy} label="O" labelDx={-14} labelDy={16} />
        <Seg a={A} b={B} color={P.amber} w={3} />
        <Pt x={A[0]} y={A[1]} label="A" labelDy={18} r={4} />
        <Pt x={B[0]} y={B[1]} label="B" labelDy={18} r={4} />
        <g {...o(step, 1, p)}>
          <Seg a={O} b={C} color={P.green} w={2.5} dash="6 4" />
          <Pt x={C[0]} y={C[1]} label="C" labelDx={-6} labelDy={18} color={P.green} r={4} />
          <RightMark v={C} p1={O} p2={B} size={11} color={P.green} />
          <Txt x={C[0] + 10} y={C[1] - 10} size={12} fill={P.green}>AC = CB</Txt>
        </g>
        <g {...o(step, 2, p)}>
          <Seg a={O} b={A} color={P.primary} w={2.5} />
          <Txt x={(O[0] + A[0]) / 2 - 14} y={(O[1] + A[1]) / 2} size={13} fill={P.primary}>r={F(d.r)}</Txt>
          <Txt x={ox - 30} y={oy + dy / 2 + 4} size={12} fill={P.green}>d={F(d.d)}</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={260} y={342} size={17} fill={P.green}>AB = 2 × {F(d.half)} = {F(d.ab)}</Txt>
        </g>
      </g>
    );
  },
});

// ── 圆周角定理 ──────────────────────────────────────────────
const circleAngle = jSpec({
  id: 'circle-angle', title: '圆周角定理', icon: '🔵',
  subtitle: '同弧所对的圆周角 = 圆心角的一半；直径所对的圆周角是 90°',
  scenes: (d) => [
    { id: 'ca-1', caption: `在 ⊙O 中，弧 AB 所对的圆心角 ∠AOB = ${fmt(d.theta)}°。`, durationMs: 2600 },
    { id: 'ca-2', caption: `C 是圆上一点，∠ACB 是弧 AB 所对的圆周角：∠ACB = ∠AOB ÷ 2 = ${fmt(d.inscribed)}°。`, formula: `∠ACB = ∠AOB ÷ 2 = ${fmt(d.inscribed)}°`, durationMs: 3200 },
    { id: 'ca-3', caption: `C 在优弧上移动，∠ACB 的度数始终不变——同弧所对的圆周角相等。`, durationMs: 3000 },
    { id: 'ca-4', caption: `特别地：当 AB 是直径（圆心角 180°）时，直径所对的圆周角是直角 90°。`, formula: `直径所对的圆周角 = 90°`, durationMs: 3000 },
  ],
  Body: ({ d, step, p }) => {
    const ox = 260, oy = 190, R = 108, th = Math.max(20, d.theta);
    const A = circlePts(ox, oy, R, 90 + th / 2);
    const B = circlePts(ox, oy, R, 90 - th / 2);
    const cDeg = step >= 3 ? 270 : 270 + (step === 2 ? (p - 0.5) * 50 : 0);
    const C = circlePts(ox, oy, R, cDeg);
    const O: P2 = [ox, oy];
    return (
      <g>
        <circle cx={ox} cy={oy} r={R} fill={P.primarySoft} stroke={P.primary} strokeWidth={2.5} />
        <Pt x={ox} y={oy} label="O" labelDx={-14} labelDy={16} />
        <Seg a={O} b={A} color={P.primary} w={2} />
        <Seg a={O} b={B} color={P.primary} w={2} />
        <Pt x={A[0]} y={A[1]} label="A" labelDy={-10} r={4} />
        <Pt x={B[0]} y={B[1]} label="B" labelDy={-10} r={4} />
        <AngleMark v={O} p1={A} p2={B} r={28} label={`${F(th)}°`} color={P.primary} size={13} />
        <Seg a={C} b={A} color={P.amber} w={2.5} />
        <Seg a={C} b={B} color={P.amber} w={2.5} />
        <Pt x={C[0]} y={C[1]} label="C" labelDx={14} labelDy={4} color={P.amber} r={4} />
        <g {...o(step, 1, p)}>
          <AngleMark v={C} p1={A} p2={B} r={28} label={`${F(d.inscribed)}°`} color={P.amber} size={13} />
        </g>
        <g {...o(step, 2, p)}>
          <Txt x={260} y={336} size={16} fill={P.amber}>同弧所对的圆周角相等</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <RightMark v={C} p1={A} p2={B} size={11} color={P.green} />
          <Txt x={260} y={336} size={16} fill={P.green}>直径所对的圆周角 = 90°</Txt>
        </g>
      </g>
    );
  },
});

// ── 切线的判定与性质·切线长 ──────────────────────────────────
const circleTangent = jSpec({
  id: 'circle-tangent', title: '切线的判定与性质·切线长', icon: '📌',
  subtitle: '切线 ⊥ 过切点的半径；从圆外一点引两条切线，切线长相等',
  scenes: (d) => [
    { id: 'ct-1', caption: `⊙O 的半径 r = ${fmt(d.r)}，点 P 到圆心 O 的距离 OP = ${fmt(d.d)}。过 P 作圆的切线，切点为 T。`, durationMs: 3000 },
    { id: 'ct-2', caption: `切线垂直于过切点的半径：∠OTP = 90°。`, formula: `OT ⊥ PT`, durationMs: 2600 },
    { id: 'ct-3', caption: `判定：经过半径的外端并且垂直于这条半径的直线，是圆的切线。`, durationMs: 2800 },
    { id: 'ct-4', caption: `从 P 引两条切线 PT、PT′：切线长相等，并且 OP 平分 ∠TPT′。`, formula: `PT = PT′`, durationMs: 2800 },
    { id: 'ct-5', caption: `在 Rt△OTP 中：PT = √(OP² − r²) = √(${fmt(d.d)}² − ${fmt(d.r)}²) = ${fmt(d.tangent)}。`, formula: `PT = √(OP² − r²) = ${fmt(d.tangent)}`, durationMs: 3400 },
  ],
  issue: (d) => (d.d <= d.r ? '点 P 必须在圆外：请把 OP 调大（大于半径 r）。' : null),
  Body: ({ d, step, p }) => {
    const ox = 210, oy = 190, unit = 17;
    const R = Math.min(140, d.r * unit), OP = Math.min(250, d.d * unit);
    const O: P2 = [ox, oy], Pp: P2 = [ox + OP, oy];
    const alpha = Math.acos(Math.min(1, Math.max(-1, R / OP)));
    const T = circlePts(ox, oy, R, -alpha * 180 / Math.PI * -1 + 180 - 0); // fallback below
    const Tu: P2 = [ox + R * Math.cos(alpha), oy - R * Math.sin(alpha)];
    const Tl: P2 = [ox + R * Math.cos(alpha), oy + R * Math.sin(alpha)];
    return (
      <g>
        <circle cx={ox} cy={oy} r={R} fill={P.primarySoft} stroke={P.primary} strokeWidth={2.5} />
        <Pt x={ox} y={oy} label="O" labelDx={-14} labelDy={16} />
        <Pt x={Pp[0]} y={Pp[1]} label="P" labelDx={14} labelDy={6} color={P.amber} />
        <Seg a={O} b={Pp} color={P.muted} w={1.8} dash="5 4" />
        <Seg a={O} b={Tu} color={P.primary} w={2.5} />
        <Seg a={Pp} b={Tu} color={P.amber} w={2.5} />
        <Pt x={Tu[0]} y={Tu[1]} label="T" labelDx={6} labelDy={-10} color={P.green} r={4} />
        <RightMark v={Tu} p1={O} p2={Pp} size={11} color={P.green} />
        <g {...o(step, 3, p)}>
          <Seg a={O} b={Tl} color={P.primary} w={2.5} />
          <Seg a={Pp} b={Tl} color={P.amber} w={2.5} dash="5 4" />
          <Pt x={Tl[0]} y={Tl[1]} label="T′" labelDx={6} labelDy={16} color={P.green} r={4} />
          <RightMark v={Tl} p1={O} p2={Pp} size={11} color={P.green} />
        </g>
        <Txt x={ox} y={340} size={16} fill={P.green}>PT = PT′ = {F(d.tangent)}</Txt>
      </g>
    );
  },
});

// ── 弧长、扇形面积与圆锥 ─────────────────────────────────────
const circleArcArea = jSpec({
  id: 'circle-arc-area', title: '弧长、扇形面积与圆锥', icon: '🍕',
  subtitle: '弧长 l = nπr/180；扇形面积 S = nπr²/360 = ½lr',
  scenes: (d) => [
    { id: 'cs-1', caption: `半径为 r = ${fmt(d.r)}、圆心角为 n = ${fmt(d.n)}° 的扇形。`, durationMs: 2600 },
    { id: 'cs-2', caption: `整个圆周长 2πr，圆心角 n° 占 360° 的 n/360，所以弧长 l = nπr ÷ 180 = ${fmt(d.arc)}。`, formula: `l = nπr ÷ 180 = ${fmt(d.arc)}`, durationMs: 3200 },
    { id: 'cs-3', caption: `整个圆面积 πr²，扇形面积 S = nπr² ÷ 360 = ${fmt(d.sector)}。`, formula: `S = nπr² ÷ 360 = ${fmt(d.sector)}`, durationMs: 3200 },
    { id: 'cs-4', caption: `扇形面积还等于 ½ l r；圆锥的侧面展开图是扇形，扇形弧长 = 底面周长 2πr。`, formula: `S = ½ l r`, durationMs: 3200 },
  ],
  Body: ({ d, step, p }) => {
    const ox = 250, oy = 190, R = 110;
    const n = d.n;
    const a0 = 110 + n / 2, a1 = 110 - n / 2;
    const P0 = circlePts(ox, oy, R, a0), P1 = circlePts(ox, oy, R, a1);
    const large = n > 180 ? 1 : 0;
    const path = `M${ox} ${oy} L${P0[0]} ${P0[1]} A${R} ${R} 0 ${large} 1 ${P1[0]} ${P1[1]} Z`;
    return (
      <g>
        <circle cx={ox} cy={oy} r={R} fill="none" stroke={P.line} strokeWidth={1.5} strokeDasharray="5 5" />
        <path d={path} fill={P.amberSoft} stroke={P.amber} strokeWidth={2.5} />
        <Pt x={ox} y={oy} label="O" labelDx={-14} labelDy={16} r={3.5} />
        <AngleMark v={[ox, oy]} p1={P0} p2={P1} r={30} label={`${F(n)}°`} color={P.amber} size={13} />
        <Txt x={ox + 36} y={oy + 8} size={13} fill={P.primary}>r = {F(d.r)}</Txt>
        <g {...o(step, 1, p)}>
          <Txt x={250} y={60} size={17} fill={P.primary}>l = {F(d.arc)}</Txt>
        </g>
        <g {...o(step, 2, p)}>
          <Txt x={250} y={332} size={17} fill={P.green}>S = {F(d.sector)}</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={250} y={88} size={13} fill={P.muted}>圆锥侧面展开：扇形弧长 = 2πr</Txt>
        </g>
      </g>
    );
  },
});

// ── 圆中模型（辅助线） ───────────────────────────────────────
const circleModel = jSpec({
  id: 'circle-model', title: '圆中模型（辅助线）', icon: '🧭',
  subtitle: '见直径想直角；连半径得等腰；弦→作弦心距；切线→连切点半径',
  scenes: (d) => [
    { id: 'cm-1', caption: `见直径想直角：AB 是直径，C 在圆上，连接 AC、BC，则 ∠ACB = 90°。`, durationMs: 3000 },
    { id: 'cm-2', caption: `连半径得等腰：OA = OC，所以 △OAC 是等腰三角形，∠OAC = ∠OCA。`, durationMs: 3000 },
    { id: 'cm-3', caption: `遇到弦，作弦心距：OD ⊥ EF 于 D，则 EF = 2 × √(r² − d²) = 2 × ${fmt(d.half)}。`, formula: `EF = 2√(r² − d²)`, durationMs: 3400 },
    { id: 'cm-4', caption: `遇到切线，连切点半径：半径 ⊥ 切线，得到直角三角形。`, durationMs: 2800 },
    { id: 'cm-5', caption: `口诀：见直径想直角，连半径得等腰，弦作弦心距，切线连半径。`, durationMs: 3000 },
  ],
  Body: ({ d, step, p }) => {
    const ox = 260, oy = 190, R = 110;
    const A: P2 = [ox - R, oy], B: P2 = [ox + R, oy], O: P2 = [ox, oy];
    const C = circlePts(ox, oy, R, 118);
    const dx = Math.sqrt(Math.max(0, d.r * d.r - d.d * d.d)) * (R / d.r);
    const dd = d.d * (R / d.r);
    const E: P2 = [ox - dx, oy + dd], Fp: P2 = [ox + dx, oy + dd], Dp: P2 = [ox, oy + dd];
    return (
      <g>
        <circle cx={ox} cy={oy} r={R} fill={P.primarySoft} stroke={P.primary} strokeWidth={2.5} />
        <Pt x={ox} y={oy} label="O" labelDx={-14} labelDy={16} r={3.5} />
        <Seg a={A} b={B} color={P.ink} w={3} />
        <Pt x={A[0]} y={A[1]} label="A" labelDy={18} r={3.5} />
        <Pt x={B[0]} y={B[1]} label="B" labelDy={18} r={3.5} />
        <Seg a={C} b={A} color={P.amber} w={2.5} />
        <Seg a={C} b={B} color={P.amber} w={2.5} />
        <Pt x={C[0]} y={C[1]} label="C" labelDx={10} labelDy={-8} color={P.amber} r={4} />
        <g {...o(step, 0, p)}>
          <RightMark v={C} p1={A} p2={B} size={11} color={P.green} />
          <Txt x={ox} y={66} size={15} fill={P.green}>直径所对圆周角 = 90°</Txt>
        </g>
        <g {...o(step, 1, p)}>
          <Seg a={O} b={C} color={P.green} w={2} dash="5 4" />
          <Txt x={ox + 36} y={104} size={12} fill={P.green}>OA = OC</Txt>
        </g>
        <g {...o(step, 2, p)}>
          <Seg a={E} b={Fp} color={P.primary} w={2.5} />
          <Seg a={O} b={Dp} color={P.amber} w={2} dash="5 4" />
          <RightMark v={Dp} p1={O} p2={Fp} size={10} color={P.amber} />
          <Pt x={E[0]} y={E[1]} label="E" labelDy={18} r={3.5} color={P.primary} />
          <Pt x={Fp[0]} y={Fp[1]} label="F" labelDy={18} r={3.5} color={P.primary} />
          <Pt x={Dp[0]} y={Dp[1]} label="D" labelDy={18} r={3.5} color={P.amber} />
        </g>
        <g {...o(step, 4, p)}>
          <Txt x={260} y={340} size={14} fill={P.muted}>见直径想直角 · 连半径得等腰 · 弦作弦心距 · 切线连半径</Txt>
        </g>
      </g>
    );
  },
});

export const p6Specs: Record<string, StoryboardSpec> = Object.fromEntries([
  rightTrigonometry, solveRightTriangle, quadraticFunction, quadraticFunctionEq, quadraticGeometry, circleChord, circleAngle, circleTangent, circleArcArea, circleModel,
]);
