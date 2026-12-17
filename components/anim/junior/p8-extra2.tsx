'use client';

import React from 'react';
import { P, Txt, HBracket, fmt } from '../primitives';
import type { Scene, StoryboardSpec } from '../types';
import { jSpec, gv, F, EqBoard, Badge, Pt, Seg, Poly, Axes, curvePath, RightMark, AngleMark, Tri, along, type P2 } from './kit';

const o = (step: number, at: number, p: number) => gv(step, at, p);

// ── 等腰/等边三角形的证明 ────────────────────────────────────
const isoscelesProof = jSpec({
  id: 'isosceles-proof', title: '等腰/等边三角形的证明', icon: '🔺',
  subtitle: '30° 角所对的直角边等于斜边的一半；三边比 1 : √3 : 2',
  scenes: (d) => [
    { id: 'ip-1', caption: `Rt△ABC 中 ∠C = 90°，∠A = 30°，斜边 AB = ${fmt(d.c)}。`, durationMs: 2400 },
    { id: 'ip-2', caption: `30° 角所对的直角边 BC = 斜边的一半 = ${fmt(d.ac)}。`, formula: `BC = AB ÷ 2 = ${fmt(d.ac)}`, durationMs: 2800 },
    { id: 'ip-3', caption: `用勾股定理求另一直角边：AC = √(${fmt(d.c)}² − ${fmt(d.ac)}²) ≈ ${fmt(d.bc)}。`, formula: `AC = √3/2 × AB ≈ ${fmt(d.bc)}`, durationMs: 3000 },
    { id: 'ip-4', caption: `所以 30°-60°-90° 的三边比是 1 : √3 : 2。`, formula: 'BC : AC : AB = 1 : √3 : 2', durationMs: 2600 },
  ],
  Body: ({ d, step, p }) => {
    const A: P2 = [70, 250], C: P2 = [360, 250];
    const scale = 290 / Math.max(1, d.bc);
    const B: P2 = [360, 250 - d.bc * scale];
    const s = Math.min(1, 1);
    return (
      <g>
        <Poly pts={[A, B, C]} fill={P.primarySoft} stroke={P.ink} w={2.5} />
        <RightMark v={C} p1={A} p2={B} size={13} />
        <Txt x={A[0] - 12} y={A[1] + 16} size={14} fill={P.ink}>A</Txt>
        <Txt x={B[0] + 10} y={B[1] - 6} size={14} fill={P.ink}>B</Txt>
        <Txt x={C[0] + 12} y={C[1] + 16} size={14} fill={P.ink}>C</Txt>
        <AngleMark v={A} p1={C} p2={B} r={34} label="30°" color={P.amber} size={14} />
        <g {...o(step, 1, p)}>
          <Txt x={(B[0] + C[0]) / 2 + 30} y={(B[1] + C[1]) / 2} size={14} fill={P.primary}>BC = {F(d.ac)}</Txt>
          <Txt x={(A[0] + B[0]) / 2 - 10} y={(A[1] + B[1]) / 2 - 12} size={14} fill={P.primary}>AB = {F(d.c)}</Txt>
        </g>
        <g {...o(step, 2, p)}>
          <Txt x={(A[0] + C[0]) / 2} y={A[1] + 30} size={14} fill={P.green}>AC ≈ {F(d.bc)}</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={260} y={322} size={16} fill={P.green}>BC : AC : AB = 1 : √3 : 2</Txt>
        </g>
        {s ? null : null}
      </g>
    );
  },
});

// ── 不等式应用（方案选择）────────────────────────────────────
const inequalityApp = jSpec({
  id: 'inequality-app', title: '不等式应用（方案选择）', icon: '⚖️',
  subtitle: '办卡：y = p + b·x；不办卡：y = a·x；p + b·x < a·x ⇒ x > p ÷ (a − b)',
  scenes: (d) => [
    { id: 'ia-1', caption: `单次票价 ${fmt(d.a)} 元；办卡 ${fmt(d.p)} 元后每次 ${fmt(d.b)} 元。`, durationMs: 2600 },
    { id: 'ia-2', caption: `列不等式：${fmt(d.p)} + ${fmt(d.b)}x < ${fmt(d.a)}x。`, formula: `${fmt(d.p)} + ${fmt(d.b)}x < ${fmt(d.a)}x`, durationMs: 2600 },
    { id: 'ia-3', caption: `移项：(${fmt(d.a)} − ${fmt(d.b)})x > ${fmt(d.p)}，即 ${fmt(d.a - d.b)}x > ${fmt(d.p)}。`, formula: `${fmt(d.a - d.b)}x > ${fmt(d.p)}`, durationMs: 2800 },
    { id: 'ia-4', caption: `x > ${fmt(d.x0)}，所以至少去 ${fmt(d.minX)} 次，办卡才合算。`, formula: `至少 ${fmt(d.minX)} 次`, durationMs: 3000 },
  ],
  Body: ({ d, step, p }) => {
    const ox = 60, oy = 170, sc = 32;
    const maxX = Math.max(6, Math.ceil(d.x0) + 3);
    const X = (v: number) => ox + (v / maxX) * 400;
    const mid = X(d.x0);
    const end = Math.min(mid + 40, 486);
    return (
      <g>
        <line x1={ox} y1={oy} x2={ox + 440} y2={oy} stroke={P.ink} strokeWidth={2.5} />
        <Txt x={ox - 10} y={oy + 5} size={14} fill={P.muted}>0</Txt>
        <g {...o(step, 2, p)}>
          <line x1={mid} y1={oy} x2={end} y2={oy} stroke={P.green} strokeWidth={3} />
          <Pt x={mid} y={oy} label={`${F(d.x0)}`} color={P.amber} labelDy={26} />
          <Txt x={Math.min(mid + 80, 460)} y={oy - 16} size={15} fill={P.green}>x &gt; {F(d.x0)}</Txt>
          <circle cx={end} cy={oy} r={6} fill="none" stroke={P.green} strokeWidth={2.5} />
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={260} y={286} size={17} fill={P.green}>至少 {F(d.minX)} 次办卡才合算</Txt>
        </g>
        <g {...o(step, 0, p)}>
          <Txt x={260} y={62} size={15} fill={P.primary}>单次 {F(d.a)} 元 · 办卡 {F(d.p)} 元 + 每次 {F(d.b)} 元</Txt>
        </g>
        <g {...o(step, 1, p)}>
          <Txt x={260} y={92} size={15} fill={P.amber}>{F(d.p)} + {F(d.b)}x &lt; {F(d.a)}x</Txt>
        </g>
      </g>
    );
  },
});

// ── 分式化简求值 ────────────────────────────────────────────
const fractionSimplify = jSpec({
  id: 'fraction-simplify', title: '分式化简求值', icon: '➗',
  subtitle: '(x²−a²)/(x²−2ax+a²) = (x+a)/(x−a)：先因式分解、约分，再代入',
  scenes: (d) => [
    { id: 'fs-1', caption: `化简：(x² − ${fmt(d.a * d.a)}) ÷ (x² − ${fmt(2 * d.a)}x + ${fmt(d.a * d.a)})。`, durationMs: 2600 },
    { id: 'fs-2', caption: `分子用平方差：x² − ${fmt(d.a * d.a)} = (x + ${fmt(d.a)})(x − ${fmt(d.a)})。`, formula: `x² − ${fmt(d.a * d.a)} = (x+${fmt(d.a)})(x−${fmt(d.a)})`, durationMs: 3000 },
    { id: 'fs-3', caption: `分母用完全平方：x² − ${fmt(2 * d.a)}x + ${fmt(d.a * d.a)} = (x − ${fmt(d.a)})²。`, formula: `分母 = (x − ${fmt(d.a)})²`, durationMs: 3000 },
    { id: 'fs-4', caption: `约去一个 (x − ${fmt(d.a)})：化简为 (x + ${fmt(d.a)}) ÷ (x − ${fmt(d.a)})。`, formula: `(x + ${fmt(d.a)}) / (x − ${fmt(d.a)})`, durationMs: 2800 },
    { id: 'fs-5', caption: `代入 x = ${fmt(d.v)}：(${fmt(d.v)} + ${fmt(d.a)}) ÷ (${fmt(d.v)} − ${fmt(d.a)}) = ${fmt(d.value)}。`, formula: `原式 = ${fmt(d.value)}`, durationMs: 3000 },
  ],
  Body: ({ d, step, p }) => (
    <g>
      <EqBoard step={step} p={p} y0={68} gap={52} size={19} lines={[
        { text: `(x² − ${F(d.a * d.a)}) / (x² − ${F(2 * d.a)}x + ${F(d.a * d.a)})`, at: 0, note: '原式' },
        { text: `= (x + ${F(d.a)})(x − ${F(d.a)}) / (x − ${F(d.a)})²`, at: 2, note: '因式分解：平方差 / 完全平方', color: P.primary },
        { text: `= (x + ${F(d.a)}) / (x − ${F(d.a)})`, at: 3, note: `约分（x ≠ ${F(d.a)}）`, color: P.amber },
        { text: `x = ${F(d.v)}：(${F(d.v)} + ${F(d.a)}) ÷ (${F(d.v)} − ${F(d.a)}) = ${F(d.value)}`, at: 4, note: '代入求值', color: P.green },
      ]} />
      <g {...o(step, 1, p)}>
        <Txt x={260} y={318} size={13} fill={P.muted}>分母不能为 0：x ≠ {F(d.a)}</Txt>
      </g>
    </g>
  ),
});

// ── 多边形内角和与外角和 ────────────────────────────────────
const polygonAngles = jSpec({
  id: 'polygon-angles', title: '多边形内角和与外角和', icon: '⬟',
  subtitle: '内角和 = (n−2)×180°；外角和恒为 360°；对角线 = n(n−3)÷2',
  scenes: (d) => [
    { id: 'py-1', caption: `${fmt(d.n)} 边形从一个顶点出发，可以分成 ${fmt(d.tri)} 个三角形。`, durationMs: 2800 },
    { id: 'py-2', caption: `内角和 = (${fmt(d.n)} − 2) × 180° = ${fmt(d.sum)}°。`, formula: `(n − 2) × 180° = ${fmt(d.sum)}°`, durationMs: 3000 },
    { id: 'py-3', caption: `外角和与边数无关，永远是 360°。`, formula: '外角和 = 360°', durationMs: 2400 },
    { id: 'py-4', caption: `对角线总数 = n(n−3) ÷ 2 = ${fmt(d.n)}×${fmt(d.n - 3)} ÷ 2 = ${fmt(d.diag)} 条。`, formula: `对角线 = ${fmt(d.diag)} 条`, durationMs: 3000 },
  ],
  Body: ({ d, step, p }) => {
    const cx0 = 250, cy0 = 185, R = 118;
    const n = d.n;
    const pts: P2[] = [];
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
      pts.push([cx0 + R * Math.cos(a), cy0 + R * Math.sin(a)]);
    }
    return (
      <g>
        <Poly pts={pts} fill={P.primarySoft} stroke={P.ink} w={2.5} />
        {pts.map((q, i) => <Pt key={i} x={q[0]} y={q[1]} r={3.5} color={P.ink} />)}
        <g {...o(step, 1, p)}>
          {pts.slice(1, n - 1).map((q, i) => (
            <Seg key={i} a={pts[0]} b={q} color={P.amber} w={2} dash="5 4" />
          ))}
          <Txt x={cx0} y={cy0 + R + 36} size={16} fill={P.amber}>分成了 {F(d.tri)} 个三角形</Txt>
        </g>
        <g {...o(step, 2, p)}>
          <Txt x={260} y={44} size={16} fill={P.primary}>内角和 = {F(d.sum)}°</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={260} y={336} size={15} fill={P.green}>对角线 {F(d.diag)} 条 · 外角和 360°</Txt>
        </g>
      </g>
    );
  },
});

// ── 正方形与中点四边形 ──────────────────────────────────────
const squareSpec = jSpec({
  id: 'square-midpoint', title: '正方形与中点四边形', icon: '◼️',
  subtitle: '矩形各边中点连成菱形：边长 = 对角线的一半',
  scenes: (d) => [
    { id: 'sq-1', caption: `矩形 ABCD：AB = ${fmt(d.w)}，AD = ${fmt(d.h)}。`, durationMs: 2400 },
    { id: 'sq-2', caption: `对角线 AC = BD = √(${fmt(d.w)}² + ${fmt(d.h)}²) ≈ ${fmt(d.diag)}。`, formula: `AC = √(w²+h²) ≈ ${fmt(d.diag)}`, durationMs: 3000 },
    { id: 'sq-3', caption: `各边中点 E、F、G、H 顺次连接：EF = FG = GH = HE = 对角线的一半 ≈ ${fmt(d.mid)}。`, formula: `EF = AC ÷ 2 ≈ ${fmt(d.mid)}`, durationMs: 3200 },
    { id: 'sq-4', caption: `四条边相等的中点四边形是菱形；若原四边形对角线垂直，中点四边形是矩形。`, durationMs: 2800 },
  ],
  Body: ({ d, step, p }) => {
    const sc = Math.min(16, 190 / Math.max(d.w, d.h));
    const x0 = 90, y0 = 85;
    const W = d.w * sc, H = d.h * sc;
    const A: P2 = [x0, y0], B: P2 = [x0 + W, y0], C: P2 = [x0 + W, y0 + H], Dp: P2 = [x0, y0 + H];
    const mid = (p1: P2, p2: P2): P2 => [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2];
    const pE = mid(A, B), pF = mid(B, C), pG = mid(C, Dp), pH = mid(Dp, A);
    return (
      <g>
        <Poly pts={[A, B, C, Dp]} fill={P.primarySoft} stroke={P.ink} w={2.5} />
        <Txt x={A[0] - 12} y={A[1] - 4} size={14} fill={P.ink}>A</Txt>
        <Txt x={B[0] + 10} y={B[1] - 4} size={14} fill={P.ink}>B</Txt>
        <Txt x={C[0] + 10} y={C[1] + 14} size={14} fill={P.ink}>C</Txt>
        <Txt x={Dp[0] - 12} y={Dp[1] + 14} size={14} fill={P.ink}>D</Txt>
        <g {...o(step, 1, p)}>
          <Seg a={A} b={C} color={P.amber} w={2.5} />
          <Seg a={B} b={Dp} color={P.amber} w={2.5} />
          <Txt x={(A[0] + C[0]) / 2 + 26} y={(A[1] + C[1]) / 2 - 8} size={14} fill={P.amber}>{F(d.diag)}</Txt>
        </g>
        <g {...o(step, 2, p)}>
          <Poly pts={[pE, pF, pG, pH]} fill={P.greenSoft} stroke={P.green} w={2.5} />
          <Pt x={pE[0]} y={pE[1]} label="E" color={P.green} labelDy={-10} r={4} />
          <Pt x={pF[0]} y={pF[1]} label="F" color={P.green} labelDx={12} labelDy={4} r={4} />
          <Pt x={pG[0]} y={pG[1]} label="G" color={P.green} labelDy={18} r={4} />
          <Pt x={pH[0]} y={pH[1]} label="H" color={P.green} labelDx={-14} labelDy={4} r={4} />
          <Txt x={x0 + W + 34} y={y0 + H / 2} size={14} fill={P.green}>EF ≈ {F(d.mid)}</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={260} y={334} size={15} fill={P.green}>中点四边形：对角线相等 → 菱形</Txt>
        </g>
      </g>
    );
  },
});

// ── 一元二次方程应用题 ──────────────────────────────────────
const quadraticApplication = jSpec({
  id: 'quadratic-application', title: '一元二次方程应用题', icon: '📈',
  subtitle: '平均增长率：a(1+x)² = b；增长两次乘 (1+x)²',
  scenes: (d) => [
    { id: 'qa-1', caption: `第一年产量 ${fmt(d.a)} 吨，每年平均增长 ${fmt(d.r)}%。`, durationMs: 2400 },
    { id: 'qa-2', caption: `设增长率为 x：${fmt(d.a)}(1 + x)² = 两年后产量。`, formula: `${fmt(d.a)}(1 + x)² = b`, durationMs: 2800 },
    { id: 'qa-3', caption: `一年后：${fmt(d.a)} × (1 + ${fmt(d.r / 100)}) ≈ ${fmt(d.one)} 吨。`, formula: `一年后 = ${fmt(d.one)} 吨`, durationMs: 2800 },
    { id: 'qa-4', caption: `两年后：${fmt(d.one)} × (1 + ${fmt(d.r / 100)}) ≈ ${fmt(d.b)} 吨。`, formula: `两年后 ≈ ${fmt(d.b)} 吨`, durationMs: 3000 },
    { id: 'qa-5', caption: `反解增长率：x = √(b ÷ a) − 1，负根要舍去。`, durationMs: 2600 },
  ],
  Body: ({ d, step, p }) => {
    const x0 = 90, y0 = 285, bw = 76, unit = 200 / Math.max(1, d.b);
    const bars = [
      { label: '第 1 年', v: d.a, color: P.primary },
      { label: '第 2 年', v: d.one, color: P.amber },
      { label: '第 3 年', v: d.b, color: P.green },
    ];
    return (
      <g>
        <line x1={x0 - 30} y1={y0} x2={x0 + 340} y2={y0} stroke={P.ink} strokeWidth={2} />
        {bars.map((b, i) => {
          const h = Math.min(210, b.v * unit);
          const show = step >= (i === 0 ? 0 : i === 1 ? 2 : 3);
          return (
            <g key={i} opacity={show ? 1 : 0.25}>
              <rect x={x0 + i * 110} y={y0 - h} width={bw} height={h} fill={P.primarySoft} stroke={b.color} strokeWidth={2.5} rx={4} />
              <Txt x={x0 + i * 110 + bw / 2} y={y0 - h - 10} size={13} fill={b.color}>{F(b.v)}</Txt>
              <Txt x={x0 + i * 110 + bw / 2} y={y0 + 22} size={13} fill={P.muted}>{b.label}</Txt>
            </g>
          );
        })}
        <g {...o(step, 1, p)}>
          <Txt x={400} y={110} size={15} fill={P.primary}>a(1+x)²</Txt>
          <Txt x={400} y={138} size={13} fill={P.muted}>x = {F(d.r)}%</Txt>
        </g>
        <g {...o(step, 4, p)}>
          <Txt x={260} y={332} size={15} fill={P.green}>增长率 x = √(b ÷ a) − 1 = {F(d.r / 100)}</Txt>
        </g>
      </g>
    );
  },
});

// ── 列表与树状图求概率 ──────────────────────────────────────
const probabilityTree = jSpec({
  id: 'probability-tree', title: '列表与树状图求概率', icon: '🌳',
  subtitle: '不放回摸两个球：总情况数 n(n−1)÷2，看树状图数符合条件的情况',
  scenes: (d) => [
    { id: 'pt-1', caption: `袋中有 ${fmt(d.r)} 个红球、${fmt(d.w)} 个白球，共 ${fmt(d.n)} 个，一次摸出两个。`, durationMs: 2800 },
    { id: 'pt-2', caption: `所有等可能结果 = ${fmt(d.n)}×${fmt(d.n - 1)} ÷ 2 = ${fmt(d.ways)} 种。`, formula: `总情况数 = ${fmt(d.ways)}`, durationMs: 2800 },
    { id: 'pt-3', caption: `两个都是红球：${fmt(d.r)}×${fmt(d.r - 1)} ÷ 2 = ${fmt(d.both)} 种；一红一白：${fmt(d.r)}×${fmt(d.w)} = ${fmt(d.mixed)} 种。`, formula: `两红 ${fmt(d.both)} 种，一红一白 ${fmt(d.mixed)} 种`, durationMs: 3200 },
    { id: 'pt-4', caption: `所以 P(两红) = ${fmt(d.both)} ÷ ${fmt(d.ways)} ≈ ${fmt(d.pBoth)}。`, formula: `P = ${fmt(d.both)} / ${fmt(d.ways)}`, durationMs: 2800 },
  ],
  Body: ({ d, step, p }) => {
    const cx0 = 260, y0 = 70;
    const l1: P2[] = [[150, 150], [370, 150]];
    const l2: P2[] = [[70, 235], [190, 235], [330, 235], [450, 235]];
    return (
      <g>
        <circle cx={cx0} cy={y0} r={18} fill={P.primarySoft} stroke={P.primary} strokeWidth={2} />
        <Txt x={cx0} y={y0 + 5} size={13} fill={P.primary}>摸2球</Txt>
        <g {...o(step, 1, p)}>
          <Seg a={[cx0 - 10, y0 + 16]} b={l1[0]} color={P.muted} w={2} />
          <Seg a={[cx0 + 10, y0 + 16]} b={l1[1]} color={P.muted} w={2} />
          <Txt x={l1[0][0]} y={l1[0][1] - 8} size={14} fill={P.ink}>红</Txt>
          <Txt x={l1[1][0]} y={l1[1][1] - 8} size={14} fill={P.ink}>白</Txt>
        </g>
        <g {...o(step, 2, p)}>
          {[0, 1].map((i) => [0, 1].map((j) => (
            <Seg key={`${i}-${j}`} a={l1[i]} b={l2[i * 2 + j]} color={P.muted} w={1.5} />
          )))}
          {['红', '白', '红', '白'].map((t, i) => (
            <Txt key={i} x={l2[i][0]} y={l2[i][1] + 22} size={13} fill={P.muted}>{t}</Txt>
          ))}
          <Txt x={260} y={292} size={15} fill={P.amber}>总情况 {F(d.ways)} 种 · 两红 {F(d.both)} 种 · 一红一白 {F(d.mixed)} 种</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={260} y={328} size={16} fill={P.green}>P(两红) = {F(d.both)} ÷ {F(d.ways)} ≈ {F(d.pBoth)}</Txt>
        </g>
      </g>
    );
  },
});

// ── k 的几何意义 ────────────────────────────────────────────
const inverseKGeometry = jSpec({
  id: 'inverse-k-geometry', title: 'k 的几何意义', icon: '📐',
  subtitle: 'y = k/x 上一点 P(x, y)：向两轴作垂线，矩形面积 = |k|，三角形面积 = |k| ÷ 2',
  scenes: (d) => [
    { id: 'ik-1', caption: `反比例函数 y = ${fmt(d.k)}/x 的图像上取一点 P，横坐标 x = ${fmt(d.x)}。`, durationMs: 2600 },
    { id: 'ik-2', caption: `纵坐标 y = ${fmt(d.k)} ÷ ${fmt(d.x)} = ${fmt(d.y)}，所以 x·y = ${fmt(d.k)}。`, formula: `y = k/x = ${fmt(d.k)}/${fmt(d.x)} = ${fmt(d.y)}`, durationMs: 3000 },
    { id: 'ik-3', caption: `过 P 向 x 轴、y 轴作垂线，围成的矩形面积 = x·y = |k| = ${fmt(d.rect)}。`, formula: `S矩形 = |k| = ${fmt(d.rect)}`, durationMs: 3000 },
    { id: 'ik-4', caption: `连接 OP，三角形面积 = |k| ÷ 2 = ${fmt(d.tri)}。`, formula: `S三角形 = |k| ÷ 2 = ${fmt(d.tri)}`, durationMs: 2800 },
  ],
  Body: ({ d, step, p }) => {
    const ox = 150, oy = 262, sc = 24;
    const r = 4;
    const fn = (x: number) => (x <= 0 ? NaN : d.k / x);
    const px = d.x, py = d.k / d.x;
    const showP = px <= r && py <= r;
    const PX = ox + Math.min(px, r) * sc, PY = oy - Math.min(py, r) * sc;
    return (
      <g>
        <Axes cx={ox} cy={oy} r={r} scale={sc} />
        <path d={curvePath((x) => fn(x), 0.2, r, ox, oy, sc, 5.2)} fill="none" stroke={P.primary} strokeWidth={3} />
        {showP ? (
          <>
            <g {...o(step, 1, p)}>
              <Pt x={PX} y={PY} label={`P(${F(px)}, ${F(py)})`} color={P.amber} labelDx={16} labelDy={-8} />
              <Seg a={[PX, PY]} b={[PX, oy]} color={P.muted} w={1.5} dash="4 4" />
              <Seg a={[PX, PY]} b={[ox, PY]} color={P.muted} w={1.5} dash="4 4" />
            </g>
            <g {...o(step, 2, p)}>
              <rect x={ox} y={PY} width={PX - ox} height={oy - PY} fill={P.amberSoft} opacity={0.55} stroke={P.amber} strokeWidth={2} />
              <Txt x={ox + (PX - ox) / 2} y={PY + (oy - PY) / 2 + 5} size={15} fill={P.amber}>S = {F(d.rect)}</Txt>
            </g>
            <g {...o(step, 3, p)}>
              <Poly pts={[[ox, oy], [PX, oy], [PX, PY]]} fill={P.greenSoft} stroke={P.green} w={2} />
              <Txt x={ox + (PX - ox) / 2 + 18} y={oy - 10} size={14} fill={P.green}>S = {F(d.tri)}</Txt>
            </g>
          </>
        ) : (
          <g {...o(step, 2, p)}>
            <Txt x={260} y={60} size={15} fill={P.amber}>x·y = k = {F(d.k)}，矩形面积 = {F(d.rect)}</Txt>
          </g>
        )}
      </g>
    );
  },
});

// ── 30°·45°·60° 的三角函数值 ────────────────────────────────
const specialAngles = jSpec({
  id: 'special-angles', title: '30°·45°·60° 的三角函数值', icon: '📐',
  subtitle: '两个特殊直角三角形：1 : 1 : √2 与 1 : √3 : 2',
  scenes: (d) => [
    { id: 'sa-1', caption: `等腰直角三角形：直角边都是 ${fmt(d.a)}，斜边 = √2 × ${fmt(d.a)} ≈ ${fmt(d.hyp45)}。`, formula: `斜边 = √2a ≈ ${fmt(d.hyp45)}`, durationMs: 3000 },
    { id: 'sa-2', caption: `所以 sin45° = cos45° = √2/2 ≈ 0.707，tan45° = 1。`, formula: 'sin45° = cos45° = √2/2', durationMs: 2800 },
    { id: 'sa-3', caption: `30°-60°-90°：30° 所对边 ${fmt(d.b)}，斜边 = 2×${fmt(d.b)} = ${fmt(d.hyp30)}。`, formula: `斜边 = 2b = ${fmt(d.hyp30)}`, durationMs: 2800 },
    { id: 'sa-4', caption: `另一直角边 = √3 × ${fmt(d.b)} ≈ ${fmt(d.long30)}。`, formula: `长直角边 = √3b ≈ ${fmt(d.long30)}`, durationMs: 2800 },
    { id: 'sa-5', caption: `特殊值：sin30° = 1/2，cos30° = √3/2，tan60° = √3。`, durationMs: 2600 },
  ],
  Body: ({ d, step, p }) => {
    const A: P2 = [70, 260], C: P2 = [210, 260];
    const B: P2 = [70, 120];
    const pD: P2 = [300, 260], pE: P2 = [300, 140], pF: P2 = [430, 140];
    return (
      <g>
        <g {...o(step, 0, p)}>
          <Poly pts={[A, B, C]} fill={P.primarySoft} stroke={P.ink} w={2.5} />
          <RightMark v={A} p1={B} p2={C} size={12} />
          <Txt x={150} y={92} size={14} fill={P.primary}>斜边 {F(d.hyp45)}</Txt>
          <Txt x={140} y={278} size={13} fill={P.muted}>直角边 {F(d.a)}</Txt>
          <Txt x={A[0] - 14} y={196} size={13} fill={P.muted}>{F(d.a)}</Txt>
        </g>
        <g {...o(step, 2, p)}>
          <Poly pts={[pD, pE, pF]} fill={P.amberSoft} stroke={P.ink} w={2.5} />
          <RightMark v={pD} p1={pE} p2={pF} size={11} />
          <Txt x={370} y={128} size={13} fill={P.amber}>斜边 {F(d.hyp30)}</Txt>
          <Txt x={368} y={276} size={13} fill={P.muted}>短边 {F(d.b)}</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={368} y={206} size={13} fill={P.green}>长边 ≈ {F(d.long30)}</Txt>
        </g>
        <g {...o(step, 4, p)}>
          <Txt x={260} y={330} size={14} fill={P.green}>sin30°=½  cos30°=√3/2  tan60°=√3</Txt>
        </g>
      </g>
    );
  },
});

// ── 二次函数最值应用 ────────────────────────────────────────
const quadraticFunctionApp = jSpec({
  id: 'quadratic-function-app', title: '二次函数最值应用', icon: '💰',
  subtitle: '利润 w = (售价−成本)×销量：涨价 a 元，销量减少 k·a，开口向下，顶点取最大值',
  scenes: (d) => [
    { id: 'qf-1', caption: `进价 ${fmt(d.c)} 元，原售价 ${fmt(d.p0)} 元，每天卖 ${fmt(d.n0)} 件；每涨 1 元少卖 ${fmt(d.k)} 件。`, durationMs: 3000 },
    { id: 'qf-2', caption: `设涨价 a 元：单件利润 = ${fmt(d.p0 - d.c)} + a，销量 = ${fmt(d.n0)} − ${fmt(d.k)}a。`, formula: `w = (${fmt(d.p0 - d.c)} + a)(${fmt(d.n0)} − ${fmt(d.k)}a)`, durationMs: 3200 },
    { id: 'qf-3', caption: `这是开口向下的二次函数，顶点在 a = ${fmt(d.aStar)} 处。`, formula: `a = ${fmt(d.aStar)}`, durationMs: 2800 },
    { id: 'qf-4', caption: `涨价 ${fmt(d.aStar)} 元时利润最大，最大利润 ≈ ${fmt(d.maxW)} 元。`, formula: `w最大 ≈ ${fmt(d.maxW)} 元`, durationMs: 3000 },
  ],
  Body: ({ d, step, p }) => {
    const ox = 110, oy = 180, sc = 10;
    const w = (a: number) => (d.p0 + a - d.c) * (d.n0 - d.k * a);
    const r = 22;
    return (
      <g>
        <line x1={ox - 200} y1={oy} x2={ox + 260} y2={oy} stroke={P.ink} strokeWidth={2} />
        <line x1={ox} y1={oy + 30} x2={ox} y2={oy - 120} stroke={P.ink} strokeWidth={2} />
        <path d={curvePath(w, -r, r, ox, oy, sc, 32)} fill="none" stroke={P.primary} strokeWidth={3} />
        <Txt x={ox + 270} y={oy + 16} size={12} fill={P.muted}>涨价 a</Txt>
        <g {...o(step, 2, p)}>
          <Pt x={ox + d.aStar * sc} y={oy - Math.min(29, w(d.aStar) * sc)} color={P.amber} r={5} />
          <Txt x={ox + d.aStar * sc} y={oy - Math.min(29, w(d.aStar) * sc) - 12} size={13} fill={P.amber}>顶点 a = {F(d.aStar)}</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={260} y={328} size={16} fill={P.green}>最大利润 ≈ {F(d.maxW)} 元</Txt>
        </g>
      </g>
    );
  },
});

// ── 动点与存在性问题 ────────────────────────────────────────
const movingPoint = jSpec({
  id: 'moving-point', title: '动点与存在性问题', icon: '🏃',
  subtitle: '设时间 t：S△PBQ = ½ t(L−t)，t = L/2 时面积最大 = L²/8',
  scenes: (d) => [
    { id: 'mp-1', caption: `正方形 ABCD 边长 ${fmt(d.L)}，P 从 A 沿 AB、Q 从 B 沿 BC 同时出发，速度都是 1。`, durationMs: 3000 },
    { id: 'mp-2', caption: `经过 t 秒：BP = ${fmt(d.L)} − t，BQ = t，△PBQ 是直角三角形。`, formula: `BP = L − t，BQ = t`, durationMs: 3000 },
    { id: 'mp-3', caption: `S = ½ × BP × BQ = ½ t(${fmt(d.L)} − t)，是开口向下的二次函数。`, formula: `S = ½ t(L − t)`, durationMs: 3000 },
    { id: 'mp-4', caption: `t = L/2 = ${fmt(d.tStar)} 秒时面积最大，最大面积 = L²/8 = ${fmt(d.areaMax)}。`, formula: `t = ${fmt(d.tStar)}，S最大 = ${fmt(d.areaMax)}`, durationMs: 3000 },
  ],
  Body: ({ d, step, p }) => {
    const x0 = 110, y0 = 100, side = 180;
    const A: P2 = [x0, y0], B: P2 = [x0 + side, y0], C: P2 = [x0 + side, y0 + side], Dp: P2 = [x0, y0 + side];
    const frac = step === 0 ? 0 : step >= 3 ? 0.5 : 0.3;
    const t = d.L * frac;
    const pP: P2 = [x0 + (t / d.L) * side, y0];
    const Q: P2 = [x0 + side, y0 + (t / d.L) * side];
    return (
      <g>
        <Poly pts={[A, B, C, Dp]} fill={P.primarySoft} stroke={P.ink} w={2.5} />
        <Txt x={A[0] - 14} y={A[1] - 6} size={14} fill={P.ink}>A</Txt>
        <Txt x={B[0] + 10} y={B[1] - 6} size={14} fill={P.ink}>B</Txt>
        <Txt x={C[0] + 10} y={C[1] + 14} size={14} fill={P.ink}>C</Txt>
        <Txt x={Dp[0] - 14} y={Dp[1] + 14} size={14} fill={P.ink}>D</Txt>
        <g {...o(step, 1, p)}>
          <Poly pts={[pP, B, Q]} fill={P.amberSoft} stroke={P.amber} w={2.5} />
          <RightMark v={B} p1={pP} p2={Q} size={11} />
          <Pt x={pP[0]} y={pP[1]} label="P" color={P.amber} labelDy={-10} />
          <Pt x={Q[0]} y={Q[1]} label="Q" color={P.amber} labelDx={12} />
          <Txt x={(pP[0] + B[0]) / 2} y={y0 - 14} size={13} fill={P.primary}>BP = {F(d.L - t)}</Txt>
          <Txt x={B[0] + 16} y={(B[1] + Q[1]) / 2} size={13} fill={P.primary}>BQ = {F(t)}</Txt>
        </g>
        <g {...o(step, 2, p)}>
          <Txt x={400} y={140} size={15} fill={P.primary}>S = ½t({F(d.L)}−t)</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={400} y={270} size={15} fill={P.green}>t = {F(d.tStar)} s</Txt>
          <Txt x={400} y={296} size={15} fill={P.green}>S最大 = {F(d.areaMax)}</Txt>
        </g>
      </g>
    );
  },
});

export const p8Specs: Record<string, StoryboardSpec> = Object.fromEntries([
  isoscelesProof, inequalityApp, fractionSimplify, polygonAngles, squareSpec, quadraticApplication, probabilityTree, inverseKGeometry, specialAngles, quadraticFunctionApp, movingPoint,
]);
