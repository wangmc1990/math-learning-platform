'use client';

import React from 'react';
import { P, Txt, HBracket, appear, fmt } from '../primitives';
import type { Scene, StoryboardSpec } from '../types';
import { jSpec, gv, F, EqBoard, Badge, Pt, Seg, Poly, Axes, curvePath, NumAxis, type P2 } from './kit';

const o = (step: number, at: number, p: number) => gv(step, at, p);

// ── 勾股定理与弦图 ───────────────────────────────────────────
const pythagorean = jSpec({
  id: 'pythagorean', title: '勾股定理与弦图', icon: '📐',
  subtitle: '直角三角形两直角边的平方和等于斜边的平方：a² + b² = c²',
  scenes: (d) => [
    { id: 'py-1', caption: `Rt△ABC 中，∠C = 90°，两条直角边 a = ${fmt(d.a)}，b = ${fmt(d.b)}，斜边是 c。`, durationMs: 2600 },
    { id: 'py-2', caption: `以两条直角边向外作正方形：面积分别是 a² = ${fmt(d.a2)} 和 b² = ${fmt(d.b2)}。`, durationMs: 2600 },
    { id: 'py-3', caption: `勾股定理（赵爽弦图）：a² + b² = c² ⇒ c² = ${fmt(d.a2)} + ${fmt(d.b2)} = ${fmt(d.c2)}。`, formula: `a² + b² = c²`, durationMs: 3000 },
    { id: 'py-4', caption: `所以斜边 c = √${fmt(d.c2)} ≈ ${fmt(d.c)}。`, formula: `c = √${fmt(d.c2)} ≈ ${fmt(d.c)}`, durationMs: 2600 },
  ],
  Body: ({ d, step, p }) => {
    const s = Math.min(15, 100 / Math.max(d.a, d.b));
    const C: P2 = [215, 222], A: P2 = [215, 222 - d.a * s], B: P2 = [215 + d.b * s, 222];
    const sa = d.a * s, sb = d.b * s;
    return (
      <g>
        <Poly pts={[A, B, C]} fill={P.primarySoft} stroke={P.ink} w={2.5} />
        <Txt x={A[0] - 12} y={A[1] + 14} size={14} fill={P.ink}>A</Txt>
        <Txt x={B[0] + 8} y={B[1] + 16} size={14} fill={P.ink}>B</Txt>
        <Txt x={C[0] - 14} y={C[1] + 14} size={14} fill={P.ink}>C</Txt>
        <Txt x={C[0] - 16} y={C[1] - sa / 2} size={14} fill={P.primary}>a={F(d.a)}</Txt>
        <Txt x={C[0] + sb / 2} y={C[1] + 18} size={14} fill={P.amber}>b={F(d.b)}</Txt>
        <Txt x={(A[0] + B[0]) / 2 + 26} y={(A[1] + B[1]) / 2 - 6} size={15} fill={P.green}>c</Txt>
        <path d={`M${C[0]} ${C[1] - 12} L${C[0] + 12} ${C[1] - 12} L${C[0] + 12} ${C[1]}`} fill="none" stroke={P.muted} strokeWidth={2} />
        <g {...o(step, 1, p)}>
          <rect x={C[0] - sa} y={C[1] - sa} width={sa} height={sa} fill={P.primarySoft} stroke={P.primary} strokeWidth={2} opacity={0.9} />
          <rect x={C[0]} y={C[1]} width={sb} height={sb} fill={P.amberSoft} stroke={P.amber} strokeWidth={2} opacity={0.9} />
          <Txt x={C[0] - sa / 2} y={C[1] - sa / 2 + 5} size={15} fill={P.primary}>a²={F(d.a2)}</Txt>
          <Txt x={C[0] + sb / 2} y={C[1] + sb / 2 + 5} size={15} fill={P.amber}>b²={F(d.b2)}</Txt>
        </g>
        <g {...o(step, 2, p)}>
          <rect x={336} y={78} width={170} height={92} rx={10} fill={P.white} stroke={P.green} strokeWidth={2} />
          <Txt x={421} y={112} size={17} fill={P.green}>a² + b² = c²</Txt>
          <Txt x={421} y={138} size={15} fill={P.ink}>{F(d.a2)} + {F(d.b2)} = {F(d.c2)}</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={421} y={208} size={18} fill={P.primary}>c = √{F(d.c2)}</Txt>
          <Txt x={421} y={236} size={18} fill={P.primary}>≈ {F(d.c)}</Txt>
        </g>
        {step >= 1 ? <Txt x={260} y={342} size={13} fill={P.muted}>赵爽弦图：大正方形面积 = 4 个直角三角形 + 中间小正方形</Txt> : null}
      </g>
    );
  },
});

// ── 实数·二次根式 ────────────────────────────────────────────
const realRadical = jSpec({
  id: 'real-radical', title: '实数·二次根式', icon: '√',
  subtitle: '√(a²b) = a√b：把完全平方因数开出来，化成最简二次根式',
  scenes: (d) => [
    { id: 'rr-1', caption: `√${fmt(d.a)} 表示面积为 ${fmt(d.a)} 的正方形边长，它在 ${Math.floor(Math.sqrt(d.a))} 和 ${Math.floor(Math.sqrt(d.a)) + 1} 之间。`, durationMs: 3000 },
    { id: 'rr-2', caption: `分解被开方数：${fmt(d.a)} = ${fmt(d.outside * d.outside)} × ${fmt(d.inside)}，其中 ${fmt(d.outside * d.outside)} 是完全平方数。`, formula: `${fmt(d.a)} = ${fmt(d.outside)}² × ${fmt(d.inside)}`, durationMs: 3000 },
    { id: 'rr-3', caption: `化简：√${fmt(d.a)} = √(${fmt(d.outside)}² × ${fmt(d.inside)}) = ${fmt(d.outside)}√${fmt(d.inside)}。`, formula: `√${fmt(d.a)} = ${fmt(d.outside)}√${fmt(d.inside)}`, durationMs: 3000 },
    { id: 'rr-4', caption: `近似值：√${fmt(d.a)} ≈ ${fmt(d.decimal)}，它在数轴上有唯一的位置。`, formula: `√${fmt(d.a)} ≈ ${fmt(d.decimal)}`, durationMs: 2800 },
  ],
  Body: ({ d, step, p }) => {
    const vmax = Math.max(10, Math.ceil(d.a / 6) * 6);
    const val = Math.sqrt(d.a);
    const X = (v: number) => 50 + (v / vmax) * 420;
    return (
      <g>
        <g {...o(step, 0, p)}>
          <Txt x={260} y={78} size={26} fill={P.primary}>√{F(d.a)}</Txt>
          <Txt x={260} y={110} size={15} fill={P.muted}>{Math.floor(val)}² = {Math.floor(val) ** 2} &lt; {F(d.a)} &lt; {Math.ceil(val) ** 2} = {Math.ceil(val)}²</Txt>
        </g>
        <g {...o(step, 1, p)}>
          <Txt x={260} y={156} size={19} fill={P.ink}>{F(d.a)} = {F(d.outside)}² × {F(d.inside)}</Txt>
        </g>
        <g {...o(step, 2, p)}>
          <Txt x={260} y={196} size={21} fill={P.green}>√{F(d.a)} = {F(d.outside)}√{F(d.inside)}</Txt>
        </g>
        <NumAxis x0={50} x1={470} y={270} vmin={0} vmax={vmax} ticks={6} />
        <g {...o(step, 3, p)}>
          <circle cx={X(val)} cy={270} r={7} fill={P.amber} />
          <Txt x={X(val)} y={246} size={15} fill={P.amber}>√{F(d.a)} ≈ {F(d.decimal)}</Txt>
        </g>
      </g>
    );
  },
});

// ── 平面直角坐标系 ───────────────────────────────────────────
const coordPlane = jSpec({
  id: 'coord-plane', title: '平面直角坐标系', icon: '🗺️',
  subtitle: '象限符号；关于 x 轴、y 轴、原点对称；点的平移',
  scenes: (d) => [
    { id: 'cp-1', caption: `在坐标系中描出点 P(${fmt(d.x)}, ${fmt(d.y)})，它在第一象限（横、纵坐标都为正）。`, durationMs: 2600 },
    { id: 'cp-2', caption: `关于 x 轴对称：横坐标不变，纵坐标变相反数 ⇒ (${fmt(d.x)}, ${fmt(-d.y)})。`, formula: `(x, y) → (x, −y)`, durationMs: 2800 },
    { id: 'cp-3', caption: `关于 y 轴对称 (−${fmt(d.x)}, ${fmt(d.y)})；关于原点对称 (−${fmt(d.x)}, ${fmt(-d.y)})。`, formula: `(x, y) → (−x, y)；(x, y) → (−x, −y)`, durationMs: 3000 },
    { id: 'cp-4', caption: `向右平移 ${fmt(d.dx)} 个单位：横坐标加 ${fmt(d.dx)}，纵坐标不变 ⇒ (${fmt(d.tx)}, ${fmt(d.y)})。`, formula: `(x, y) → (x + ${fmt(d.dx)}, y)`, durationMs: 2800 },
  ],
  Body: ({ d, step, p }) => {
    const sc = 17, ox = 260, oy = 178;
    const X = (v: number) => ox + v * sc, Y = (v: number) => oy - v * sc;
    return (
      <g>
        <Axes cx={ox} cy={oy} r={10} scale={sc} />
        <g {...o(step, 0, p)}>
          <Seg a={[X(d.x), Y(0)]} b={[X(d.x), Y(d.y)]} color={P.primary} w={1.8} dash="4 4" />
          <Seg a={[X(0), Y(d.y)]} b={[X(d.x), Y(d.y)]} color={P.primary} w={1.8} dash="4 4" />
          <Pt x={X(d.x)} y={Y(d.y)} label={`P(${F(d.x)}, ${F(d.y)})`} labelDy={-14} />
        </g>
        <g {...o(step, 1, p)}>
          <Pt x={X(d.x)} y={Y(-d.y)} label={`(${F(d.x)}, ${F(-d.y)})`} labelDy={22} color={P.amber} />
          <Seg a={[X(d.x), Y(d.y)]} b={[X(d.x), Y(-d.y)]} color={P.amber} w={1.5} dash="4 4" />
          <Txt x={X(d.x) + 44} y={Y(0) + 4} size={12} fill={P.amber}>关于 x 轴</Txt>
        </g>
        <g {...o(step, 2, p)}>
          <Pt x={X(-d.x)} y={Y(d.y)} label={`(${F(-d.x)}, ${F(d.y)})`} labelDy={-14} color={P.green} />
          <Pt x={X(-d.x)} y={Y(-d.y)} label={`(${F(-d.x)}, ${F(-d.y)})`} labelDy={22} color={P.red} />
        </g>
        <g {...o(step, 3, p)}>
          <Pt x={X(d.tx)} y={Y(d.y)} label={`(${F(d.tx)}, ${F(d.y)})`} labelDy={-14} color={P.primary} r={5} />
          <path d={`M${X(d.x)} ${Y(d.y) - 12} L${X(d.tx)} ${Y(d.y) - 12}`} stroke={P.primary} strokeWidth={2} markerEnd="" />
          <Txt x={(X(d.x) + X(d.tx)) / 2} y={Y(d.y) - 18} size={13} fill={P.primary}>+{F(d.dx)}</Txt>
        </g>
      </g>
    );
  },
});

// ── 一次函数 y = kx + b ──────────────────────────────────────
const linearFunction = jSpec({
  id: 'linear-function', title: '一次函数 y = kx + b', icon: '📈',
  subtitle: 'k 决定增减（k>0 上升）；b 是与 y 轴交点的纵坐标',
  scenes: (d) => [
    { id: 'lf-1', caption: `一次函数 y = ${fmt(d.k)}x ${d.b >= 0 ? '+ ' + fmt(d.b) : '− ' + fmt(Math.abs(d.b))}：x = 0 时 y = ${fmt(d.b)}；x = 1 时 y = ${fmt(d.at1)}。`, durationMs: 3000 },
    { id: 'lf-2', caption: `描出这两点并连线，得到一条直线（两点确定一条直线）。`, durationMs: 2600 },
    { id: 'lf-3', caption: `k = ${fmt(d.k)} > 0：直线从左到右上升，y 随 x 增大而增大。`, formula: `k > 0 ⇒ y 随 x 增大而增大`, durationMs: 2800 },
    { id: 'lf-4', caption: `b = ${fmt(d.b)} 是直线与 y 轴交点 (0, ${fmt(d.b)}) 的纵坐标（截距）。`, formula: `与 y 轴交于 (0, b)`, durationMs: 2800 },
    { id: 'lf-5', caption: `把直线 y = ${fmt(d.k)}x ${d.b > 0 ? '向上' : d.b < 0 ? '向下' : ''}平移 ${fmt(Math.abs(d.b))} 个单位，就得到 y = ${fmt(d.k)}x ${d.b >= 0 ? '+ ' + fmt(d.b) : '− ' + fmt(Math.abs(d.b))}。`, durationMs: 3000 },
  ],
  Body: ({ d, step, p }) => {
    const sc = 17, ox = 260, oy = 185, r = 8;
    const X = (v: number) => ox + v * sc, Y = (v: number) => oy - v * sc;
    const fn = (x: number) => d.k * x + d.b;
    const path = curvePath(fn, -r, r, ox, oy, sc, 8.2);
    return (
      <g>
        <Axes cx={ox} cy={oy} r={r} scale={sc} />
        <g {...o(step, 1, p)}>
          <path d={path} fill="none" stroke={P.primary} strokeWidth={3} />
        </g>
        <g {...o(step, 0, p)}>
          <Pt x={X(0)} y={Y(d.b)} label={`(0, ${F(d.b)})`} labelDx={42} labelDy={-10} color={P.amber} />
          <Pt x={X(1)} y={Y(d.at1)} label={`(1, ${F(d.at1)})`} labelDx={42} labelDy={8} color={P.green} />
        </g>
        <g {...o(step, 2, p)}>
          <Txt x={100} y={70} size={16} fill={P.green}>k = {F(d.k)} &gt; 0，直线上升</Txt>
        </g>
        <g {...o(step, 4, p)}>
          <path d={curvePath((x) => d.k * x, -r, r, ox, oy, sc, 8.2)} fill="none" stroke={P.muted} strokeWidth={2} strokeDasharray="7 5" />
          <Txt x={400} y={70} size={14} fill={P.muted}>虚线：y = {F(d.k)}x</Txt>
        </g>
        <Txt x={260} y={344} size={15} fill={P.primary}>y = {F(d.k)}x {d.b >= 0 ? '+ ' + F(d.b) : '− ' + F(Math.abs(d.b))}</Txt>
      </g>
    );
  },
});

// ── 一次函数与方程/不等式 ────────────────────────────────────
const linearFunctionEq = jSpec({
  id: 'linear-function-eq', title: '一次函数与方程/不等式', icon: '📉',
  subtitle: '与 x 轴交点的横坐标 = 方程的解；图像在 x 轴上方 = 不等式的解集',
  scenes: (d) => [
    { id: 'lq-1', caption: `画出直线 y = ${fmt(d.k)}x ${d.b >= 0 ? '+ ' + fmt(d.b) : '− ' + fmt(Math.abs(d.b))}。`, durationMs: 2400 },
    { id: 'lq-2', caption: `直线与 x 轴交于 (${fmt(d.root)}, 0)，横坐标 ${fmt(d.root)} 就是方程 ${fmt(d.k)}x ${d.b >= 0 ? '+ ' + fmt(d.b) : '− ' + fmt(Math.abs(d.b))} = 0 的解。`, formula: `x = −b ÷ k = ${fmt(d.root)}`, durationMs: 3200 },
    { id: 'lq-3', caption: `图像在 x 轴上方（y > 0）的部分对应 x > ${fmt(d.root)}，这就是 ${fmt(d.k)}x ${d.b >= 0 ? '+ ' + fmt(d.b) : '− ' + fmt(Math.abs(d.b))} > 0 的解集。`, formula: `解集：x > ${fmt(d.root)}`, durationMs: 3200 },
    { id: 'lq-4', caption: `图像在 x 轴下方（y < 0）的部分对应 x < ${fmt(d.root)}，即 ${fmt(d.k)}x ${d.b >= 0 ? '+ ' + fmt(d.b) : '− ' + fmt(Math.abs(d.b))} < 0 的解集。`, formula: `解集：x < ${fmt(d.root)}`, durationMs: 3200 },
    { id: 'lq-5', caption: `所以：解方程、解不等式，都可以「看图像」——看直线与 x 轴的交点和上下位置。`, durationMs: 2800 },
  ],
  Body: ({ d, step, p }) => {
    const sc = 30, ox = 260, oy = 185, r = 5;
    const X = (v: number) => ox + v * sc, Y = (v: number) => oy - v * sc;
    const fn = (x: number) => d.k * x + d.b;
    const root = d.root;
    return (
      <g>
        <Axes cx={ox} cy={oy} r={r} scale={sc} />
        <path d={curvePath(fn, -r, r, ox, oy, sc, 5.2)} fill="none" stroke={P.primary} strokeWidth={3} />
        <g {...o(step, 1, p)}>
          <Pt x={X(root)} y={Y(0)} label={`(${F(root)}, 0)`} labelDy={22} color={P.amber} r={5} />
          <Seg a={[X(root), Y(0)]} b={[X(root), Y(fn(root) + 0.6)]} color={P.amber} w={1.8} dash="4 4" />
        </g>
        <g {...o(step, 2, p)}>
          <rect x={X(root)} y={Y(0) - 26} width={Math.max(0, X(r) - X(root))} height={26} fill={P.greenSoft} opacity={0.55} />
          <Txt x={430} y={oy - 44} size={15} fill={P.green}>y &gt; 0：x &gt; {F(root)}</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <rect x={X(-r)} y={Y(0)} width={Math.max(0, X(root) - X(-r))} height={26} fill={P.redSoft} opacity={0.55} />
          <Txt x={100} y={oy + 48} size={15} fill={P.red}>y &lt; 0：x &lt; {F(root)}</Txt>
        </g>
        <g {...o(step, 4, p)}>
          <Txt x={260} y={60} size={16} fill={P.primary}>方程的解 ⇔ 与 x 轴交点的横坐标</Txt>
        </g>
      </g>
    );
  },
});

// ── 二元一次方程组·消元 ─────────────────────────────────────
const linearSystem = jSpec({
  id: 'linear-system', title: '二元一次方程组·消元', icon: '⚖️',
  subtitle: '加减消元：两式相加消去 y，解出 x 再回代',
  scenes: (d) => [
    { id: 'ls-1', caption: `解方程组：① x + y = ${fmt(d.s)}，② x − y = ${fmt(d.d)}。`, durationMs: 2400 },
    { id: 'ls-2', caption: `① + ②（加减消元）：(x + x) + (y − y) = ${fmt(d.s)} + ${fmt(d.d)} ⇒ 2x = ${fmt(d.s + d.d)}。`, formula: `① + ②：2x = ${fmt(d.s + d.d)}`, durationMs: 3200 },
    { id: 'ls-3', caption: `解得 x = (${fmt(d.s)} + ${fmt(d.d)}) ÷ 2 = ${fmt(d.x)}。`, formula: `x = ${fmt(d.x)}`, durationMs: 2400 },
    { id: 'ls-4', caption: `把 x = ${fmt(d.x)} 代回 ①：y = ${fmt(d.s)} − ${fmt(d.x)} = ${fmt(d.y)}。`, formula: `y = ${fmt(d.y)}`, durationMs: 2800 },
    { id: 'ls-5', caption: `验算：${fmt(d.x)} + ${fmt(d.y)} = ${fmt(d.s)} ✓，${fmt(d.x)} − ${fmt(d.y)} = ${fmt(d.d)} ✓`, durationMs: 2800 },
  ],
  issue: (d) => (Math.abs((d.s + d.d) % 2) > 1e-9 ? '「和」与「差」奇偶不同，解出来是小数；一般让它们同奇偶。' : null),
  Body: ({ d, step, p }) => (
    <g>
      <EqBoard
        step={step}
        p={p}
        y0={74}
        gap={56}
        size={21}
        lines={[
          { text: `① x + y = ${F(d.s)}　　② x − y = ${F(d.d)}`, at: 0, note: '原方程组' },
          { text: `① + ②：2x = ${F(d.s)} + ${F(d.d)} = ${F(d.s + d.d)}`, at: 1, note: '加减消元：y 被消去', color: P.primary },
          { text: `x = ${F(d.x)}`, at: 2, note: '系数化为 1', color: P.primary },
          { text: `y = ${F(d.s)} − ${F(d.x)} = ${F(d.y)}`, at: 3, note: '把 x 代回 ① 求 y', color: P.amber },
          { text: `验算：${F(d.x)} + ${F(d.y)} = ${F(d.s)} ✓　${F(d.x)} − ${F(d.y)} = ${F(d.d)} ✓`, at: 4, note: '代入两个方程都成立', color: P.green },
        ]}
      />
    </g>
  ),
});

// ── 平均数·中位数·众数 ───────────────────────────────────────
const dataAnalysis = jSpec({
  id: 'data-analysis', title: '平均数·中位数·众数', icon: '📊',
  subtitle: '平均数、中位数、众数从不同角度看一组数据',
  scenes: (d) => [
    { id: 'da-1', caption: `一组数据 ${fmt(d.a)}、${fmt(d.b)}、${fmt(d.c)}、${fmt(d.d)}、${fmt(d.c)}，先从小到大排序。`, durationMs: 2600 },
    { id: 'da-2', caption: `平均数 = (${fmt(d.a)} + ${fmt(d.b)} + ${fmt(d.c)} + ${fmt(d.d)} + ${fmt(d.c)}) ÷ 5 = ${fmt(d.sum)} ÷ 5 = ${fmt(d.mean)}。`, formula: `x̄ = ${fmt(d.mean)}`, durationMs: 3000 },
    { id: 'da-3', caption: `排序后正中间的数是 ${fmt(d.median)}，所以中位数 = ${fmt(d.median)}。`, formula: `中位数 = ${fmt(d.median)}`, durationMs: 2600 },
    { id: 'da-4', caption: `${fmt(d.c)} 出现了两次，出现次数最多，所以众数 = ${fmt(d.c)}。`, formula: `众数 = ${fmt(d.c)}`, durationMs: 2600 },
  ],
  Body: ({ d, step, p }) => {
    const arr = [d.a, d.b, d.c, d.d, d.c];
    const sorted = [...arr].sort((x, y) => x - y);
    const list = step === 0 ? arr : sorted;
    const baseY = 250, hmax = 130;
    const barH = (v: number) => (v / 9) * hmax;
    const x0 = 90, bw = 46;
    return (
      <g>
        <Txt x={260} y={64} size={16} fill={step === 0 ? P.muted : P.primary}>{step === 0 ? `原数据：${arr.map(F).join('、')}` : `排序后：${sorted.map(F).join('、')}`}</Txt>
        <line x1={60} y1={baseY} x2={460} y2={baseY} stroke={P.ink} strokeWidth={2} />
        {list.map((v, i) => (
          <g key={i}>
            <rect x={x0 + i * bw + 8} y={baseY - barH(v)} width={bw - 16} height={barH(v)} rx={4} fill={P.primarySoft} stroke={P.primary} strokeWidth={2} />
            <Txt x={x0 + i * bw + bw / 2} y={baseY - barH(v) - 8} size={14} fill={P.ink}>{F(v)}</Txt>
          </g>
        ))}
        <g {...o(step, 2, p)}>
          <line x1={x0 + 2.5 * bw - 8} y1={baseY - 8} x2={x0 + 2.5 * bw - 8} y2={baseY - barH(sorted[2]) - 26} stroke={P.green} strokeWidth={2} strokeDasharray="4 4" />
          <Txt x={x0 + 2.5 * bw + 64} y={baseY - hmax - 4} size={14} fill={P.green}>中位数 = {F(d.median)}</Txt>
        </g>
        <g {...o(step, 1, p)}>
          <line x1={60} y1={baseY - barH(d.mean)} x2={460} y2={baseY - barH(d.mean)} stroke={P.amber} strokeWidth={2} strokeDasharray="7 5" />
          <Txt x={412} y={baseY - barH(d.mean) - 8} size={14} fill={P.amber}>平均数 = {F(d.mean)}</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={260} y={310} size={17} fill={P.green}>众数 = {F(d.mode)}（出现次数最多）</Txt>
        </g>
      </g>
    );
  },
});

export const p3Specs: Record<string, StoryboardSpec> = Object.fromEntries([
  pythagorean, realRadical, coordPlane, linearFunction, linearFunctionEq, linearSystem, dataAnalysis,
]);
