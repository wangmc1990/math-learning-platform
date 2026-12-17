'use client';

import React from 'react';
import { P, Txt, appear, fmt } from '../primitives';
import type { Scene, StoryboardSpec } from '../types';
import { jSpec, gv, F, EqBoard, Pt, Seg, Poly, RightMark, AngleMark, Axes, NumAxis, type P2 } from './kit';

const o = (step: number, at: number, p: number) => gv(step, at, p);
const D2R = Math.PI / 180;

// ── 直角三角形全等与斜边中线 ─────────────────────────────────
const rightTriangleHl = jSpec({
  id: 'right-triangle-hl', title: '直角三角形全等与斜边中线', icon: '🔺',
  subtitle: 'HL 判定；斜边中线 = 斜边一半；30° 所对直角边 = 斜边一半',
  scenes: (d) => [
    { id: 'rh-1', caption: `Rt△ABC 中，∠C = 90°，∠A = 30°，BC = ${fmt(d.a)}（30° 所对的直角边）。`, durationMs: 2600 },
    { id: 'rh-2', caption: `30° 所对直角边 = 斜边的一半 ⇒ 斜边 AB = 2×${fmt(d.a)} = ${fmt(d.hyp)}。`, formula: `AB = 2a = ${fmt(d.hyp)}`, durationMs: 2800 },
    { id: 'rh-3', caption: `另一直角边 AC = √3·a ≈ ${fmt(d.other)}；三边之比 1 : √3 : 2。`, formula: `AC = √3 a ≈ ${fmt(d.other)}`, durationMs: 2600 },
    { id: 'rh-4', caption: `斜边上的中线 CM = AB ÷ 2 = ${fmt(d.median)}；直角三角形斜边中线 = 斜边一半。`, formula: `CM = AB ÷ 2 = ${fmt(d.median)}`, durationMs: 3000 },
    { id: 'rh-5', caption: `全等判定：斜边和一条直角边对应相等的两个直角三角形全等（HL）。`, formula: 'HL：斜边 + 一条直角边', durationMs: 3000 },
  ],
  Body: ({ d, step, p }) => {
    const s = 14;
    const C: P2 = [100, 262], B: P2 = [100, 262 - d.a * s], A: P2 = [100 + d.a * s * Math.sqrt(3), 262];
    const M: P2 = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
    return (
      <g>
        <Poly pts={[A, B, C]} fill={P.primarySoft} stroke={P.ink} w={2.5} />
        <RightMark v={C} p1={A} p2={B} size={12} />
        <Pt x={A[0]} y={A[1]} label="A" labelDx={12} labelDy={16} />
        <Pt x={B[0]} y={B[1]} label="B" labelDy={-10} />
        <Pt x={C[0]} y={C[1]} label="C" labelDx={-12} labelDy={16} />
        <AngleMark v={A} p1={C} p2={B} r={26} label="30°" color={P.primary} size={13} />
        <Txt x={C[0] - 26} y={(B[1] + C[1]) / 2} size={13} fill={P.amber}>a={F(d.a)}</Txt>
        <g {...o(step, 1, p)}>
          <Txt x={(A[0] + B[0]) / 2 + 22} y={(A[1] + B[1]) / 2 - 10} size={14} fill={P.green}>AB = {F(d.hyp)}</Txt>
        </g>
        <g {...o(step, 2, p)}>
          <Txt x={(A[0] + C[0]) / 2} y={C[1] + 20} size={14} fill={P.amber}>AC ≈ {F(d.other)}</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Seg a={C} b={M} color={P.green} w={2.5} dash="6 4" />
          <Pt x={M[0]} y={M[1]} label="M" labelDx={10} labelDy={-8} color={P.green} r={3.5} />
          <Txt x={M[0] + 30} y={M[1] + 30} size={14} fill={P.green}>CM = {F(d.median)}</Txt>
        </g>
        <g {...o(step, 4, p)}>
          <rect x={318} y={80} width={188} height={104} rx={10} fill={P.white} stroke={P.primary} strokeWidth={2} />
          <Txt x={412} y={116} size={16} fill={P.primary}>HL 判定</Txt>
          <Txt x={412} y={144} size={13} fill={P.ink}>斜边相等 + 一条直角边相等</Txt>
          <Txt x={412} y={168} size={13} fill={P.ink}>⇒ 两个直角三角形全等</Txt>
        </g>
      </g>
    );
  },
});

// ── 一元一次不等式（组） ─────────────────────────────────────
const inequalitySolve = jSpec({
  id: 'inequality-solve', title: '一元一次不等式（组）', icon: '🚦',
  subtitle: '系数化为 1 时除以负数要变号；解集在数轴上表示',
  scenes: (d) => [
    { id: 'iq-1', caption: `解不等式：−2x + ${fmt(d.a)} > ${fmt(d.b)}。`, durationMs: 2200 },
    { id: 'iq-2', caption: `移项：−2x > ${fmt(d.b)} − ${fmt(d.a)} = ${fmt(d.b - d.a)}。`, formula: `−2x > ${fmt(d.b - d.a)}`, durationMs: 2600 },
    { id: 'iq-3', caption: `两边同除以 −2，不等号方向改变：x < ${fmt(d.bound)}。`, formula: `x < ${fmt(d.b - d.a)} ÷ (−2) ⇒ x < ${fmt(d.bound)}`, durationMs: 3200 },
    { id: 'iq-4', caption: `数轴表示：x < ${fmt(d.bound)} 用空心点、向左画；不等式组把两个解集取公共部分（同大取大、同小取小）。`, durationMs: 3200 },
  ],
  Body: ({ d, step, p }) => {
    const vmin = Math.min(-8, Math.floor(d.bound - 4));
    const vmax = Math.max(8, Math.ceil(d.bound + 4));
    const X = (v: number) => 50 + ((v - vmin) / (vmax - vmin)) * 420;
    const y = 250;
    return (
      <g>
        <EqBoard
          step={step}
          p={p}
          y0={74}
          gap={48}
          size={20}
          lines={[
            { text: `−2x + ${F(d.a)} > ${F(d.b)}`, at: 0, note: '原不等式' },
            { text: `−2x > ${F(d.b)} − ${F(d.a)} = ${F(d.b - d.a)}`, at: 1, note: '移项：过不等号变号', color: P.primary },
            { text: `x < ${F(d.bound)}`, at: 2, note: '两边同除以 −2，不等号方向改变', color: P.amber },
          ]}
        />
        <g {...o(step, 3, p)}>
          <NumAxis x0={50} x1={470} y={y} vmin={vmin} vmax={vmax} ticks={8} />
          <line x1={X(d.bound)} y1={y} x2={X(vmin)} y2={y} stroke={P.green} strokeWidth={7} opacity={0.35} />
          <circle cx={X(d.bound)} cy={y} r={7} fill={P.white} stroke={P.green} strokeWidth={3} />
          <Txt x={X(d.bound)} y={y - 22} size={16} fill={P.green}>x &lt; {F(d.bound)}</Txt>
          <Txt x={260} y={322} size={14} fill={P.muted}>空心点表示取不到；若是不等号带等号则用实心点</Txt>
        </g>
      </g>
    );
  },
});

// ── 平移与旋转 ───────────────────────────────────────────────
const translationRotation = jSpec({
  id: 'translation-rotation', title: '平移与旋转', icon: '🔄',
  subtitle: '平移：形状大小方向都不变；旋转：对应点到旋转中心等距、对应角相等',
  scenes: (d) => [
    { id: 'tr-1', caption: `画出 △T，三个顶点是 (0, 0)、(2, 0)、(1, 2)。`, durationMs: 2400 },
    { id: 'tr-2', caption: `向右平移 ${fmt(d.dx)}、向上平移 ${fmt(d.dy)}：横坐标加 ${fmt(d.dx)}，纵坐标加 ${fmt(d.dy)}。`, formula: `(x, y) → (x + ${fmt(d.dx)}, y + ${fmt(d.dy)})`, durationMs: 3000 },
    { id: 'tr-3', caption: `平移前后图形形状、大小、方向都不变，对应点连线平行且相等。`, durationMs: 2600 },
    { id: 'tr-4', caption: `绕原点旋转 ${fmt(d.angle)}°：对应点到原点的距离相等，对应角相等（旋转 180° 时 (x,y)→(−x,−y)）。`, formula: `旋转中心 O，旋转角 ${fmt(d.angle)}°`, durationMs: 3200 },
  ],
  Body: ({ d, step, p }) => {
    const sc = 23, ox = 260, oy = 190, r = 7;
    const X = (v: number) => ox + v * sc, Y = (v: number) => oy - v * sc;
    const tri: P2[] = [[0, 0], [2, 0], [1, 2]];
    const toS = (pts: P2[]) => pts.map(([x, y]) => [X(x), Y(y)] as P2);
    const t2: P2[] = tri.map(([x, y]) => [x + d.dx, y + d.dy]);
    const ang = (d.angle * p) * D2R;
    const rot: P2[] = tri.map(([x, y]) => [x * Math.cos(ang) - y * Math.sin(ang), x * Math.sin(ang) + y * Math.cos(ang)]);
    return (
      <g>
        <Axes cx={ox} cy={oy} r={r} scale={sc} />
        <Poly pts={toS(tri)} fill={P.primarySoft} stroke={P.primary} w={2.5} />
        <g {...o(step, 1, p)}>
          <Poly pts={toS(t2)} fill={P.amberSoft} stroke={P.amber} w={2.5} dash="6 4" />
          {tri.map((pt, i) => (
            <Seg key={i} a={toS([pt])[0]} b={toS([t2[i]])[0]} color={P.muted} w={1.5} dash="4 4" />
          ))}
        </g>
        <g {...o(step, 3, p)}>
          <Poly pts={toS(rot)} fill={P.greenSoft} stroke={P.green} w={2.5} />
        </g>
        <Txt x={70} y={60} size={14} fill={P.primary}>原图形</Txt>
        {step >= 1 ? <Txt x={330} y={60} size={14} fill={P.amber}>平移 ({F(d.dx)}, {F(d.dy)})</Txt> : null}
        {step >= 3 ? <Txt x={200} y={344} size={14} fill={P.green}>旋转 {F(d.angle)}°</Txt> : null}
      </g>
    );
  },
});

// ── 因式分解 ────────────────────────────────────────────────
const factorization = jSpec({
  id: 'factorization', title: '因式分解', icon: '🧩',
  subtitle: '一提公因式，二套公式，三检查：a x² + 2ac x + a c² = a(x + c)²',
  scenes: (d) => [
    { id: 'fz-1', caption: `把 ${fmt(d.a)}x² + ${fmt(d.mid)}x + ${fmt(d.last)} 分解因式。三项都有公因式 ${fmt(d.a)}。`, durationMs: 2800 },
    { id: 'fz-2', caption: `一提公因式：提出 ${fmt(d.a)}，得到 ${fmt(d.a)}(x² + ${fmt(d.mid / d.a)}x + ${fmt(d.last / d.a)})。`, formula: `= ${fmt(d.a)}(x² + ${fmt(2 * d.c)}x + ${fmt(d.c * d.c)})`, durationMs: 3000 },
    { id: 'fz-3', caption: `二套公式：括号里是完全平方式 x² + 2·${fmt(d.c)}·x + ${fmt(d.c)}² = (x + ${fmt(d.c)})²。`, formula: `= ${fmt(d.a)}(x + ${fmt(d.c)})²`, durationMs: 3000 },
    { id: 'fz-4', caption: `三检查：把 ${fmt(d.a)}(x + ${fmt(d.c)})² 展开，正好等于原式 ✓。`, durationMs: 2600 },
    { id: 'fz-5', caption: `当 x = 1 时，原式 = ${fmt(d.a)}×(1 + ${fmt(d.c)})² = ${fmt(d.val)}。`, formula: `${fmt(d.a)}×${fmt(1 + d.c)}² = ${fmt(d.val)}`, durationMs: 2800 },
  ],
  Body: ({ d, step, p }) => (
    <g>
      <EqBoard
        step={step}
        p={p}
        y0={72}
        gap={54}
        size={20}
        lines={[
          { text: `${F(d.a)}x² + ${F(d.mid)}x + ${F(d.last)}`, at: 0, note: '原式（三项）' },
          { text: `= ${F(d.a)}(x² + ${F(d.mid / d.a)}x + ${F(d.last / d.a)})`, at: 1, note: '一提：提公因式 ' + F(d.a), color: P.primary },
          { text: `= ${F(d.a)}(x + ${F(d.c)})²`, at: 2, note: `二套：完全平方公式（${F(d.c)}² = ${F(d.c * d.c)}）`, color: P.green },
          { text: `展开检查：${F(d.a)}(x² + ${F(2 * d.c)}x + ${F(d.c * d.c)}) ✓`, at: 3, note: '三检查', color: P.muted },
          { text: `x = 1 时：${F(d.a)} × (1 + ${F(d.c)})² = ${F(d.val)}`, at: 4, note: '求代数式的值', color: P.amber },
        ]}
      />
      {step >= 2 ? <Txt x={260} y={344} size={13} fill={P.muted}>平方差公式：a² − b² = (a + b)(a − b) 也常用来分解因式</Txt> : null}
    </g>
  ),
});

// ── 分式方程与增根 ───────────────────────────────────────────
const fractionalEquation = jSpec({
  id: 'fractional-equation', title: '分式方程与增根', icon: '➗',
  subtitle: '去分母 → 解整式方程 → 必须验根（使分母为 0 的是增根）',
  scenes: (d) => [
    { id: 'fe-1', caption: `解分式方程：(x + ${fmt(d.a)})/(x − 1) = ${fmt(d.b)}/(x − 1) + 2。最简公分母是 (x − 1)。`, durationMs: 3000 },
    { id: 'fe-2', caption: `两边同乘 (x − 1) 去分母：x + ${fmt(d.a)} = ${fmt(d.b)} + 2(x − 1)。`, formula: `x + ${fmt(d.a)} = ${fmt(d.b)} + 2(x − 1)`, durationMs: 3200 },
    { id: 'fe-3', caption: `去括号、移项：x + ${fmt(d.a)} = ${fmt(d.b)} + 2x − 2 ⇒ x = ${fmt(d.a)} − ${fmt(d.b)} + 2 = ${fmt(d.sol)}。`, formula: `x = ${fmt(d.sol)}`, durationMs: 3200 },
    { id: 'fe-4', caption: d.extraneous ? `验根：把 x = ${fmt(d.sol)} 代入 x − 1，得 0 ⇒ 是增根，必须舍去，原方程无解。` : `验根：把 x = ${fmt(d.sol)} 代入 x − 1，得 ${fmt(d.sol - 1)} ≠ 0 ⇒ 是原方程的解。`, formula: d.extraneous ? 'x − 1 = 0 ⇒ 增根，原方程无解' : `x − 1 = ${fmt(d.sol - 1)} ≠ 0 ⇒ 是原方程的解`, durationMs: 3400 },
  ],
  Body: ({ d, step, p }) => (
    <g>
      <EqBoard
        step={step}
        p={p}
        y0={76}
        gap={58}
        size={20}
        lines={[
          { text: `(x + ${F(d.a)})/(x − 1) = ${F(d.b)}/(x − 1) + 2`, at: 0, note: '原分式方程' },
          { text: `x + ${F(d.a)} = ${F(d.b)} + 2(x − 1)`, at: 1, note: '两边同乘最简公分母 (x − 1)', color: P.primary },
          { text: `x + ${F(d.a)} = ${F(d.b)} + 2x − 2`, at: 2, note: '去括号', color: P.primary },
          { text: `x = ${F(d.sol)}`, at: 3, note: '移项、合并', color: P.amber },
          { text: d.extraneous ? `检验：x − 1 = 0，x = ${F(d.sol)} 是增根，舍去 ⇒ 原方程无解` : `检验：x − 1 = ${F(d.sol - 1)} ≠ 0，x = ${F(d.sol)} 是原方程的解`, at: 4, color: d.extraneous ? P.red : P.green },
        ]}
      />
    </g>
  ),
});

// ── 平行四边形 ───────────────────────────────────────────────
const parallelogramProps = jSpec({
  id: 'parallelogram-props', title: '平行四边形性质与判定', icon: '▱',
  subtitle: '对边平行且相等、对角相等、对角线互相平分',
  scenes: (d) => [
    { id: 'pg-1', caption: `▱ABCD 中，AB = ${fmt(d.base)}，AD = ${fmt(d.side)}，∠A = ${fmt(d.angle)}°。`, durationMs: 2600 },
    { id: 'pg-2', caption: `对边平行且相等：AB = CD = ${fmt(d.base)}，AD = BC = ${fmt(d.side)}。`, durationMs: 2800 },
    { id: 'pg-3', caption: `对角相等：∠A = ∠C，∠B = ∠D = ${fmt(180 - d.angle)}°（邻角互补）。`, durationMs: 2800 },
    { id: 'pg-4', caption: `对角线互相平分：AC 与 BD 的交点 O 是它们的中点。`, durationMs: 2600 },
    { id: 'pg-5', caption: `周长 = 2×(${fmt(d.base)}+${fmt(d.side)}) = ${fmt(d.perimeter)}；面积 = 底×高 = ${fmt(d.area)}。`, formula: `S = ${fmt(d.area)}`, durationMs: 3000 },
  ],
  Body: ({ d, step, p }) => {
    const s = 17;
    const A: P2 = [96, 280], B: P2 = [96 + d.base * s, 280];
    const D: P2 = [96 + d.side * s * Math.cos(d.angle * D2R), 280 - d.side * s * Math.sin(d.angle * D2R)];
    const C: P2 = [B[0] + (D[0] - A[0]), B[1] + (D[1] - A[1])];
    const O: P2 = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2];
    return (
      <g>
        <Poly pts={[A, B, C, D]} fill={P.primarySoft} stroke={P.ink} w={2.5} />
        <Txt x={A[0] - 12} y={A[1] + 16} size={15} fill={P.ink}>A</Txt>
        <Txt x={B[0] + 10} y={B[1] + 16} size={15} fill={P.ink}>B</Txt>
        <Txt x={C[0] + 12} y={C[1]} size={15} fill={P.ink}>C</Txt>
        <Txt x={D[0] - 12} y={D[1] + 4} size={15} fill={P.ink}>D</Txt>
        <AngleMark v={A} p1={B} p2={D} r={26} label={`${F(d.angle)}°`} color={P.primary} size={13} />
        <g {...o(step, 1, p)}>
          <Txt x={(A[0] + B[0]) / 2} y={A[1] + 22} size={13} fill={P.primary}>AB = {F(d.base)}</Txt>
          <Txt x={(A[0] + D[0]) / 2 - 20} y={(A[1] + D[1]) / 2} size={13} fill={P.amber}>AD = {F(d.side)}</Txt>
        </g>
        <g {...o(step, 2, p)}>
          <AngleMark v={C} p1={B} p2={D} r={26} label={`${F(d.angle)}°`} color={P.green} size={13} />
          <AngleMark v={B} p1={A} p2={C} r={26} label={`${F(180 - d.angle)}°`} color={P.amber} size={12} />
        </g>
        <g {...o(step, 3, p)}>
          <Seg a={A} b={C} color={P.amber} w={2} dash="6 4" />
          <Seg a={B} b={D} color={P.amber} w={2} dash="6 4" />
          <Pt x={O[0]} y={O[1]} label="O" labelDx={12} labelDy={4} color={P.amber} r={3.5} />
          <Txt x={O[0]} y={O[1] + 26} size={12} fill={P.amber}>AO = OC，BO = OD</Txt>
        </g>
        <g {...o(step, 4, p)}>
          <Txt x={260} y={330} size={16} fill={P.green}>周长 {F(d.perimeter)}，面积 {F(d.area)}</Txt>
        </g>
      </g>
    );
  },
});

// ── 三角形中位线 ─────────────────────────────────────────────
const midline = jSpec({
  id: 'midline', title: '三角形中位线', icon: '📏',
  subtitle: '连接两边中点的线段平行于第三边，且等于第三边的一半',
  scenes: (d) => [
    { id: 'ml-1', caption: `△ABC 中，D、E 分别是 AB、AC 的中点。`, durationMs: 2400 },
    { id: 'ml-2', caption: `连接 DE：DE 就是 △ABC 的中位线。`, durationMs: 2400 },
    { id: 'ml-3', caption: `中位线定理：DE ∥ BC，且 DE = BC ÷ 2 = ${fmt(d.b)} ÷ 2 = ${fmt(d.de)}。`, formula: `DE = BC ÷ 2 = ${fmt(d.de)}`, durationMs: 3200 },
    { id: 'ml-4', caption: `顺次连接任意四边形各边中点，得到的四边形一定是平行四边形（中点四边形）。`, durationMs: 3000 },
  ],
  Body: ({ d, step, p }) => {
    const half = Math.min(150, d.b * 9);
    const A: P2 = [260, 64], B: P2 = [260 - half, 256], C: P2 = [260 + half, 256];
    const Dm: P2 = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
    const Em: P2 = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2];
    return (
      <g>
        <Poly pts={[A, B, C]} fill={P.primarySoft} stroke={P.ink} w={2.5} />
        <Txt x={A[0]} y={A[1] - 10} size={15} fill={P.ink}>A</Txt>
        <Txt x={B[0] - 12} y={B[1] + 18} size={15} fill={P.ink}>B</Txt>
        <Txt x={C[0] + 12} y={C[1] + 18} size={15} fill={P.ink}>C</Txt>
        <Pt x={Dm[0]} y={Dm[1]} label="D" labelDx={-14} color={P.primary} r={3.5} />
        <Pt x={Em[0]} y={Em[1]} label="E" labelDx={14} color={P.primary} r={3.5} />
        <Txt x={(B[0] + C[0]) / 2} y={C[1] + 22} size={14} fill={P.muted}>BC = {F(d.b)}</Txt>
        <g {...o(step, 1, p)}>
          <Seg a={Dm} b={Em} color={P.green} w={3} />
          <Txt x={260} y={(Dm[1] + Em[1]) / 2 - 10} size={14} fill={P.green}>DE</Txt>
        </g>
        <g {...o(step, 2, p)}>
          <polygon points={`${Dm[0]},${Dm[1]} ${Em[0]},${Em[1]} ${C[0]},${C[1]} ${B[0]},${B[1]}`} fill={P.greenSoft} opacity={0.35} />
          <Txt x={130} y={200} size={14} fill={P.green}>DE ∥ BC</Txt>
          <Txt x={400} y={150} size={15} fill={P.green}>DE = {F(d.de)}</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={260} y={332} size={15} fill={P.primary}>中点四边形：一定是平行四边形</Txt>
        </g>
      </g>
    );
  },
});

export const p4Specs: Record<string, StoryboardSpec> = Object.fromEntries([
  rightTriangleHl, inequalitySolve, translationRotation, factorization, fractionalEquation, parallelogramProps, midline,
]);
