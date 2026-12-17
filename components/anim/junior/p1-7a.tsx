'use client';

import React from 'react';
import { P, Txt, Bar, HBracket, CarIcon, appear, fmt } from '../primitives';
import type { Scene, StoryboardSpec } from '../types';
import { jd, jSpec, gv, F, NumAxis, EqBoard, Badge, Pt, Seg, AngleMark, along, type P2 } from './kit';

const o = (step: number, at: number, p: number) => gv(step, at, p);

// ── 有理数混合运算 ─────────────────────────────────────────────
const rationalOps = jSpec({
  id: 'rational-ops', title: '有理数混合运算', icon: '➗',
  subtitle: '先乘方，再括号，再乘除，最后加减；负号在乘方外面要先算乘方',
  scenes: (d) => [
    { id: 'ro-1', caption: `原式：−${d.a}² + ${d.b} × (${d.c} − ${d.a})。按「乘方 → 括号 → 乘除 → 加减」的顺序一步步来。`, durationMs: 2400 },
    { id: 'ro-2', caption: `先算乘方：−${d.a}² 表示 ${d.a}² 的相反数，等于 −(${d.a}×${d.a}) = −${d.sq}。`, formula: `−${fmt(d.a)}² = −${fmt(d.sq)}`, durationMs: 2600 },
    { id: 'ro-3', caption: `再算括号：${d.c} − ${d.a} = ${fmt(d.par)}。`, formula: `${fmt(d.c)} − ${fmt(d.a)} = ${fmt(d.par)}`, durationMs: 2200 },
    { id: 'ro-4', caption: `再算乘法：${d.b} × (${fmt(d.par)}) = ${fmt(d.mul)}。`, formula: `${fmt(d.b)} × (${fmt(d.par)}) = ${fmt(d.mul)}`, durationMs: 2200 },
    { id: 'ro-5', caption: `最后算加减：−${fmt(d.sq)} + (${fmt(d.mul)}) = ${fmt(d.result)}。`, formula: `−${fmt(d.sq)} + (${fmt(d.mul)}) = ${fmt(d.result)}`, durationMs: 2600 },
  ],
  Body: ({ d, step, p }) => {
    const a = d.a, b = d.b, c = d.c, sq = d.sq, par = d.par, mul = d.mul, res = d.result;
    return (
      <g>
        <EqBoard
          step={step}
          p={p}
          y0={78}
          gap={54}
          size={21}
          lines={[
            { text: `−${F(a)}² + ${F(b)} × (${F(c)} − ${F(a)})`, at: 0, note: '原式' },
            { text: `= −${F(sq)} + ${F(b)} × (${F(c)} − ${F(a)})`, at: 1, note: `乘方：−${F(a)}² = −(${F(a)}×${F(a)}) = −${F(sq)}`, color: P.primary },
            { text: `= −${F(sq)} + ${F(b)} × (${F(par)})`, at: 2, note: `括号：${F(c)} − ${F(a)} = ${F(par)}`, color: P.primary },
            { text: `= −${F(sq)} + (${F(mul)})`, at: 3, note: `乘法：${F(b)} × (${F(par)}) = ${F(mul)}`, color: P.amber },
            { text: `= ${F(res)}`, at: 4, note: '加减：−' + F(sq) + ' + (' + F(mul) + ')', color: P.green },
          ]}
        />
      </g>
    );
  },
});

// ── 数轴·绝对值与距离 ─────────────────────────────────────────
const absoluteDistance = jSpec({
  id: 'absolute-distance', title: '数轴·绝对值与距离', icon: '📏',
  subtitle: '两点距离 = |a − b|；中点 = (a+b)÷2；|x−a|+|x−b| 在两点之间最小',
  scenes: (d) => [
    { id: 'ad-1', caption: `数轴上标出点 A（${fmt(d.lo)}）和点 B（${fmt(d.hi)}）。`, durationMs: 2200 },
    { id: 'ad-2', caption: `A、B 两点间的距离 = |${fmt(d.hi)} − ${fmt(d.lo)}| = ${fmt(d.dist)}。`, formula: `|a − b| = ${fmt(d.dist)}`, durationMs: 2400 },
    { id: 'ad-3', caption: `AB 的中点表示的数 = (${fmt(d.lo)} + ${fmt(d.hi)}) ÷ 2 = ${fmt(d.mid)}，它到两端距离相等。`, formula: `(a + b) ÷ 2 = ${fmt(d.mid)}`, durationMs: 2600 },
    { id: 'ad-4', caption: `点 P 在数轴上滑动：当 P 落在 A、B 之间时，|x − a| + |x − b| 恒等于 ${fmt(d.dist)}——这就是最小值。`, formula: `|x − a| + |x − b| ≥ ${fmt(d.dist)}`, durationMs: 3200 },
  ],
  Body: ({ d, step, p }) => {
    const lo = d.lo, hi = d.hi, vmax = 12;
    const X = (v: number) => 50 + (v / vmax) * 420;
    const y = 220;
    const px = lo + (hi - lo) * Math.min(1, Math.max(0, p));
    return (
      <g>
        <NumAxis x0={50} x1={470} y={y} vmin={0} vmax={vmax} ticks={12} />
        <g {...o(step, 0, p)}>
          <Pt x={X(lo)} y={y} label={`A ${F(lo)}`} labelDy={34} />
          <Pt x={X(hi)} y={y} label={`B ${F(hi)}`} labelDy={34} />
        </g>
        <g {...o(step, 1, p)}>
          <HBracket x1={X(lo)} x2={X(hi)} y={y - 44} label={`距离 = ${F(d.dist)}`} color={P.primary} size={17} />
        </g>
        <g {...o(step, 2, p)}>
          <Pt x={X(d.mid)} y={y} label={`中点 ${F(d.mid)}`} color={P.amber} labelDy={-22} />
          <HBracket x1={X(lo)} x2={X(d.mid)} y={y - 74} label={`${F(d.dist / 2)}`} color={P.amber} size={15} />
          <HBracket x1={X(d.mid)} x2={X(hi)} y={y - 74} label={`${F(d.dist / 2)}`} color={P.amber} size={15} />
        </g>
        <g {...o(step, 3, p)}>
          <circle cx={X(px)} cy={y} r={9} fill={P.green} opacity={0.85} />
          <Txt x={X(px)} y={y - 26} size={15} fill={P.green}>P（x = {F(px)}）</Txt>
          <Txt x={260} y={96} size={19} fill={P.green}>|x − a| + |x − b| = {F(d.dist)}（最小）</Txt>
        </g>
        {step >= 3 ? <Txt x={260} y={132} size={14} fill={P.muted}>x 在 A、B 之间时，两段距离之和 = AB</Txt> : null}
      </g>
    );
  },
});

// ── 整式加减·合并同类项 ────────────────────────────────────────
const polynomialAdd = jSpec({
  id: 'polynomial-add', title: '整式加减·合并同类项', icon: '🧮',
  subtitle: '去括号（负号全变号）→ 找同类项 → 合并系数',
  scenes: (d) => [
    { id: 'pa-1', caption: `原式：(${fmt(d.a)}x² + ${fmt(d.b)}x + ${fmt(d.c)}) − (${fmt(d.d)}x² − ${fmt(d.b)}x)。`, durationMs: 2200 },
    { id: 'pa-2', caption: `去括号：括号前是「−」，括号里每一项都要变号。`, formula: `= ${fmt(d.a)}x² + ${fmt(d.b)}x + ${fmt(d.c)} − ${fmt(d.d)}x² + ${fmt(d.b)}x`, durationMs: 2800 },
    { id: 'pa-3', caption: `找同类项：x² 项、x 项、常数项各归各。`, durationMs: 2400 },
    { id: 'pa-4', caption: `合并同类项：系数相加，字母和指数不变。`, formula: `x²: ${fmt(d.a)}−${fmt(d.d)}=${fmt(d.p2)}；x: ${fmt(d.b)}+${fmt(d.b)}=${fmt(d.p1)}`, durationMs: 2600 },
    { id: 'pa-5', caption: `结果：${fmt(d.p2)}x² + ${fmt(d.p1)}x + ${fmt(d.p0)}。`, formula: `${fmt(d.p2)}x² + ${fmt(d.p1)}x + ${fmt(d.p0)}`, durationMs: 2400 },
  ],
  Body: ({ d, step, p }) => (
    <g>
      <EqBoard
        step={step}
        p={p}
        y0={72}
        gap={56}
        size={20}
        lines={[
          { text: `(${F(d.a)}x² + ${F(d.b)}x + ${F(d.c)}) − (${F(d.d)}x² − ${F(d.b)}x)`, at: 0, note: '原式' },
          { text: `= ${F(d.a)}x² + ${F(d.b)}x + ${F(d.c)} − ${F(d.d)}x² + ${F(d.b)}x`, at: 1, note: '去括号：括号前是「−」，各项变号', color: P.primary },
          { text: `同类项：x² → ${F(d.a)}x² − ${F(d.d)}x²　x → ${F(d.b)}x + ${F(d.b)}x　常数 ${F(d.c)}`, at: 2, note: '找同类项', color: P.amber },
          { text: `= (${F(d.a)} − ${F(d.d)})x² + (${F(d.b)} + ${F(d.b)})x + ${F(d.c)}`, at: 3, note: '系数相加', color: P.primary },
          { text: `= ${F(d.p2)}x² + ${F(d.p1)}x + ${F(d.p0)}`, at: 4, note: '合并完成', color: P.green },
        ]}
      />
    </g>
  ),
});

// ── 图形/数字规律探究 ─────────────────────────────────────────
const patternRule = jSpec({
  id: 'pattern-rule', title: '图形/数字规律探究', icon: '🔷',
  subtitle: '第 1 个 4 根，每多一个正方形多 3 根：第 n 个 = 3n + 1',
  scenes: (d) => [
    { id: 'pr-1', caption: `第 1 个图形：1 个正方形，用 4 根小棒。`, durationMs: 2200 },
    { id: 'pr-2', caption: `每多摆一个正方形，只需要再加 3 根小棒（左边那根是共用的）。`, formula: '4 → 7 → 10 → …', durationMs: 2600 },
    { id: 'pr-3', caption: `列出前几个：第 1 个 4 根，第 2 个 7 根，第 3 个 10 根——每次多 3。`, formula: '4, 7, 10, 13, …', durationMs: 2600 },
    { id: 'pr-4', caption: `所以第 n 个 = 4 + 3(n − 1) = 3n + 1。`, formula: '3n + 1', durationMs: 2600 },
    { id: 'pr-5', caption: `第 ${fmt(d.n)} 个图形需要 3×${fmt(d.n)} + 1 = ${fmt(d.sticks)} 根小棒。`, formula: `3×${fmt(d.n)} + 1 = ${fmt(d.sticks)}`, durationMs: 2600 },
  ],
  Body: ({ d, step, p }) => {
    const n = Math.min(10, Math.max(1, Math.round(d.n)));
    const side = 40, x0 = 70, y0 = 170;
    const shown = step === 0 ? 1 : step === 1 ? Math.min(2, n) : n;
    const cells = [];
    for (let i = 0; i < shown; i++) {
      const x = x0 + i * side;
      const fresh = i > 0 && step === 1;
      const color = fresh ? P.amber : P.primary;
      const w = fresh ? 4 : 2.5;
      cells.push(
        <g key={i}>
          <line x1={x} y1={y0} x2={x + side} y2={y0} stroke={color} strokeWidth={w} />
          <line x1={x + side} y1={y0} x2={x + side} y2={y0 + side} stroke={color} strokeWidth={w} />
          <line x1={x} y1={y0 + side} x2={x + side} y2={y0 + side} stroke={color} strokeWidth={w} />
          {i === 0 ? <line x1={x} y1={y0} x2={x} y2={y0 + side} stroke={color} strokeWidth={w} /> : null}
          <Txt x={x + side / 2} y={y0 + side + 26} size={13} fill={P.muted}>{i + 1}</Txt>
        </g>,
      );
    }
    return (
      <g>
        <line x1={x0} y1={y0 + side} x2={x0 + shown * side} y2={y0 + side} stroke={P.line} strokeWidth={1} />
        {cells}
        <g {...o(step, 1, p)}>
          <Txt x={x0 + side * 1.5} y={y0 + side + 52} size={15} fill={P.amber}>第 2 个：多 3 根</Txt>
        </g>
        <EqBoard
          step={step}
          p={p}
          y0={92}
          gap={40}
          size={19}
          lines={[
            { text: `第 1 个：4 根`, at: 0 },
            { text: `第 2 个：4 + 3 = 7 根`, at: 1 },
            { text: `第 3 个：4 + 3 + 3 = 10 根`, at: 2 },
            { text: `第 n 个：4 + 3(n − 1) = 3n + 1`, at: 3, color: P.primary },
          ]}
        />
        <Badge at={4} step={step} p={p} y={318} text={`第 ${F(d.n)} 个图形：3×${F(d.n)} + 1 = ${F(d.sticks)} 根`} />
      </g>
    );
  },
});

// ── 线段中点与线段和差 ─────────────────────────────────────────
const segmentMidpoint = jSpec({
  id: 'segment-midpoint', title: '线段中点与线段和差', icon: '➖',
  subtitle: 'M、N 分别是 AC、CB 的中点 ⇒ MN = AB ÷ 2（与 C 的位置无关）',
  scenes: (d) => [
    { id: 'sm-1', caption: `线段 AB = ${fmt(d.L)}，点 C 在 AB 上，AC = ${fmt(d.c)}，CB = ${fmt(d.bc)}。`, durationMs: 2400 },
    { id: 'sm-2', caption: `M 是 AC 的中点：AM = MC = ${fmt(d.c)} ÷ 2 = ${fmt(d.mc)}。`, formula: `MC = AC ÷ 2 = ${fmt(d.mc)}`, durationMs: 2600 },
    { id: 'sm-3', caption: `N 是 CB 的中点：CN = NB = ${fmt(d.bc)} ÷ 2 = ${fmt(d.cn)}。`, formula: `CN = CB ÷ 2 = ${fmt(d.cn)}`, durationMs: 2600 },
    { id: 'sm-4', caption: `MN = MC + CN = ${fmt(d.mc)} + ${fmt(d.cn)} = ${fmt(d.mn)}，恰好是 AB 的一半。`, formula: `MN = AB ÷ 2 = ${fmt(d.mn)}`, durationMs: 3000 },
  ],
  issue: (d) => (d.c >= d.L ? '点 C 要在线段 AB 上：请把 AC 调小，或把 AB 调大。' : null),
  Body: ({ d, step, p }) => {
    const x0 = 60, x1 = 460, y = 170;
    const X = (v: number) => x0 + (v / d.L) * (x1 - x0);
    const xc = X(d.c), xm = X(d.c / 2), xn = X(d.c + d.bc / 2);
    return (
      <g>
        <Seg a={[x0, y]} b={[x1, y]} color={P.ink} w={3} />
        <Pt x={x0} y={y} label="A" labelDy={-12} />
        <Pt x={x1} y={y} label="B" labelDy={-12} />
        <g {...o(step, 0, p)}>
          <Pt x={xc} y={y} label="C" color={P.amber} labelDy={-12} />
          <HBracket x1={x0} x2={xc} y={y + 46} label={`AC = ${F(d.c)}`} color={P.amber} size={16} above={false} />
          <HBracket x1={xc} x2={x1} y={y + 46} label={`CB = ${F(d.bc)}`} color={P.muted} size={16} above={false} />
        </g>
        <g {...o(step, 1, p)}>
          <Pt x={xm} y={y} label="M" color={P.primary} labelDy={34} />
          <HBracket x1={x0} x2={xm} y={y - 44} label={`${F(d.mc)}`} color={P.primary} size={15} />
          <HBracket x1={xm} x2={xc} y={y - 44} label={`${F(d.mc)}`} color={P.primary} size={15} />
        </g>
        <g {...o(step, 2, p)}>
          <Pt x={xn} y={y} label="N" color={P.green} labelDy={34} />
          <HBracket x1={xc} x2={xn} y={y - 74} label={`${F(d.cn)}`} color={P.green} size={15} />
          <HBracket x1={xn} x2={x1} y={y - 74} label={`${F(d.cn)}`} color={P.green} size={15} />
        </g>
        <g {...o(step, 3, p)}>
          <rect x={xm} y={y - 14} width={xn - xm} height={28} fill={P.amberSoft} stroke={P.amber} strokeWidth={2} rx={6} />
          <Txt x={260} y={y + 110} size={19} fill={P.green}>MN = MC + CN = {F(d.mc)} + {F(d.cn)} = {F(d.mn)} = AB ÷ 2</Txt>
        </g>
      </g>
    );
  },
});

// ── 角平分线与角的计算 ─────────────────────────────────────────
const angleBisector = jSpec({
  id: 'angle-bisector', title: '角平分线与角的计算', icon: '📐',
  subtitle: '角平分线把角分成两个相等的角；补角 180°−∠AOB，余角 90°−∠AOB',
  scenes: (d) => [
    { id: 'ab-1', caption: `画 ∠AOB：顶点 O，∠AOB = ${fmt(d.A)}°。`, durationMs: 2200 },
    { id: 'ab-2', caption: `作 ∠AOB 的平分线 OC：把 ∠AOB 分成两个相等的角。`, durationMs: 2400 },
    { id: 'ab-3', caption: `所以 ∠AOC = ∠COB = ${fmt(d.A)}° ÷ 2 = ${fmt(d.half)}°。`, formula: `∠AOC = ∠AOB ÷ 2 = ${fmt(d.half)}°`, durationMs: 2600 },
    { id: 'ab-4', caption: `∠AOB 的补角 = 180° − ${fmt(d.A)}° = ${fmt(d.supp)}°${d.A < 90 ? `；余角 = 90° − ${fmt(d.A)}° = ${fmt(d.comp)}°` : '（∠AOB ≥ 90°，没有余角）'}。`, formula: `补角 = 180° − ${fmt(d.A)}° = ${fmt(d.supp)}°`, durationMs: 3000 },
  ],
  Body: ({ d, step, p }) => {
    const O: P2 = [250, 300], R = 205;
    const rad = (x: number) => x * Math.PI / 180;
    const pt = (deg: number): P2 => [O[0] + R * Math.cos(rad(deg)), O[1] - R * Math.sin(rad(deg))];
    const B = pt(0), A = pt(d.A), C = pt(d.A / 2);
    return (
      <g>
        <Seg a={O} b={B} color={P.ink} w={3} />
        <Seg a={O} b={A} color={P.ink} w={3} />
        <Pt x={O[0]} y={O[1]} label="O" labelDx={-16} labelDy={18} />
        <Txt x={B[0] - 4} y={B[1] + 22} size={15} fill={P.ink}>B</Txt>
        <Txt x={A[0] + (A[0] < O[0] ? -14 : 6)} y={A[1] - 10} size={15} fill={P.ink}>A</Txt>
        <g {...o(step, 0, p)}>
          <AngleMark v={O} p1={B} p2={A} r={64} label={`${F(d.A)}°`} color={P.primary} size={17} />
        </g>
        <g {...o(step, 1, p)}>
          <Seg a={O} b={C} color={P.amber} w={3} dash="8 5" />
          <Txt x={C[0] + 8} y={C[1] - 8} size={15} fill={P.amber}>C</Txt>
          <AngleMark v={O} p1={B} p2={C} r={40} label="" color={P.amber} />
          <AngleMark v={O} p1={C} p2={A} r={40} label="" color={P.amber} />
        </g>
        <g {...o(step, 2, p)}>
          <Txt x={O[0] + 112} y={O[1] - 30} size={16} fill={P.amber}>∠BOC = {F(d.half)}°</Txt>
          <Txt x={Math.max(40, A[0] - 6)} y={Math.min(A[1] + 72, 250)} size={16} fill={P.amber}>∠AOC = {F(d.half)}°</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <line x1={O[0]} y1={O[1]} x2={O[0] - R} y2={O[1]} stroke={P.muted} strokeWidth={2} strokeDasharray="6 5" />
          <Txt x={O[0] - R + 4} y={O[1] + 22} size={14} fill={P.muted}>反向延长线</Txt>
          <AngleMark v={O} p1={A} p2={[O[0] - R, O[1]]} r={86} label={`补角 ${F(d.supp)}°`} color={P.green} size={15} />
        </g>
      </g>
    );
  },
});

// ── 一元一次方程解法 ───────────────────────────────────────────
const linearEquation = jSpec({
  id: 'linear-equation', title: '一元一次方程解法', icon: '⚖️',
  subtitle: '去括号 → 移项 → 合并同类项 → 系数化为 1 → 验根',
  scenes: (d) => [
    { id: 'le-1', caption: `解方程：3(x + ${fmt(d.a)}) − 2(x − 1) = ${fmt(d.b)}。`, durationMs: 2200 },
    { id: 'le-2', caption: `去括号：3x + ${fmt(d.l3a)} − 2x + 2 = ${fmt(d.b)}（注意 −2×(−1) = +2）。`, formula: `3x + ${fmt(d.l3a)} − 2x + 2 = ${fmt(d.b)}`, durationMs: 2600 },
    { id: 'le-3', caption: `移项：含 x 的项移到左边，常数项移到右边（过等号要变号）。`, formula: `3x − 2x = ${fmt(d.b)} − ${fmt(d.l3a)} − 2`, durationMs: 2600 },
    { id: 'le-4', caption: `合并同类项、系数化为 1：x = ${fmt(d.x)}。`, formula: `x = ${fmt(d.b)} − ${fmt(d.l3a)} − 2 = ${fmt(d.x)}`, durationMs: 2600 },
    { id: 'le-5', caption: `验根：左边 = 3×(${fmt(d.x)} + ${fmt(d.a)}) − 2×(${fmt(d.x)} − 1) = ${fmt(d.check)} = 右边 ✓`, formula: `x = ${fmt(d.x)}`, durationMs: 3000 },
  ],
  Body: ({ d, step, p }) => (
    <g>
      <EqBoard
        step={step}
        p={p}
        y0={70}
        gap={56}
        size={21}
        lines={[
          { text: `3(x + ${F(d.a)}) − 2(x − 1) = ${F(d.b)}`, at: 0, note: '原方程' },
          { text: `3x + ${F(d.l3a)} − 2x + 2 = ${F(d.b)}`, at: 1, note: '去括号', color: P.primary },
          { text: `3x − 2x = ${F(d.b)} − ${F(d.l3a)} − 2`, at: 2, note: '移项：过等号变号', color: P.amber },
          { text: `x = ${F(d.x)}`, at: 3, note: '合并同类项、系数化为 1', color: P.primary },
          { text: `检验：3×(${F(d.x)} + ${F(d.a)}) − 2×(${F(d.x)} − 1) = ${F(d.check)} ✓`, at: 4, note: '把 x 代回原方程，左右两边相等', color: P.green },
        ]}
      />
    </g>
  ),
});

// ── 一元一次方程应用题（相遇） ─────────────────────────────────
const linearWordProblem = jSpec({
  id: 'linear-word-problem', title: '一元一次方程应用题', icon: '🚗',
  subtitle: '设 x 小时相遇：vA·x + vB·x = 路程 → x = 路程 ÷ (vA + vB)',
  scenes: (d) => [
    { id: 'lw-1', caption: `甲、乙两地相距 ${fmt(d.dist)} 千米。A 车速度 ${fmt(d.vA)}，B 车速度 ${fmt(d.vB)}，同时相向出发。`, durationMs: 2600 },
    { id: 'lw-2', caption: `设 x 小时后相遇。相遇时 A 车走了 ${fmt(d.vA)}x，B 车走了 ${fmt(d.vB)}x。`, formula: `${fmt(d.vA)}x + ${fmt(d.vB)}x = ${fmt(d.dist)}`, durationMs: 3200 },
    { id: 'lw-3', caption: `两段路程加起来正好是全程：(${fmt(d.vA)} + ${fmt(d.vB)})x = ${fmt(d.dist)}。`, formula: `(${fmt(d.vA)} + ${fmt(d.vB)})x = ${fmt(d.dist)}`, durationMs: 2600 },
    { id: 'lw-4', caption: `解得 x = ${fmt(d.dist)} ÷ ${fmt(d.vA + d.vB)} = ${fmt(d.t)}（小时）。`, formula: `x = ${fmt(d.t)} 小时`, durationMs: 2600 },
    { id: 'lw-5', caption: `验算：A 走 ${fmt(d.sa)} 千米，B 走 ${fmt(d.sb)} 千米，${fmt(d.sa)} + ${fmt(d.sb)} = ${fmt(d.dist)} ✓`, formula: `${fmt(d.sa)} + ${fmt(d.sb)} = ${fmt(d.dist)}`, durationMs: 3000 },
  ],
  Body: ({ d, step, p }) => {
    const x0 = 55, x1 = 465, y = 190;
    const W = x1 - x0;
    const prog = step >= 2 ? 1 : step === 1 ? p : 0;
    const fracA = d.sa / d.dist;
    const fracB = d.sb / d.dist;
    const xa = x0 + W * fracA * prog;
    const xb = x1 - W * fracB * prog;
    return (
      <g>
        <line x1={x0} y1={y + 14} x2={x1} y2={y + 14} stroke={P.line} strokeWidth={2} />
        <Pt x={x0} y={y + 14} label="甲地" labelDy={30} r={3} color={P.muted} />
        <Pt x={x1} y={y + 14} label="乙地" labelDy={30} r={3} color={P.muted} />
        <CarIcon x={xa} y={y} color={P.primary} label="A" facing="right" />
        <CarIcon x={xb} y={y} color={P.amber} label="B" facing="left" />
        <g {...o(step, 2, p)}>
          <HBracket x1={x0} x2={x0 + W * fracA} y={y - 52} label={`A 走了 ${F(d.sa)} km`} color={P.primary} size={15} />
          <HBracket x1={x0 + W * fracA} x2={x1} y={y - 52} label={`B 走了 ${F(d.sb)} km`} color={P.amber} size={15} />
        </g>
        <EqBoard
          step={step}
          p={p}
          y0={286}
          gap={0}
          size={19}
          lines={[{ text: `x = 路程 ÷ (vA + vB) = ${F(d.dist)} ÷ (${F(d.vA)} + ${F(d.vB)}) = ${F(d.t)} 小时`, at: 3, color: P.green }]}
        />
        {step === 1 ? <Txt x={xp(d)} y={120} size={17} fill={P.primary}>设 x 小时后相遇</Txt> : null}
      </g>
    );
  },
});

function xp(d: Record<string, number>) {
  return 260;
}

export const p1Specs: Record<string, StoryboardSpec> = Object.fromEntries([
  rationalOps, absoluteDistance, polynomialAdd, patternRule, segmentMidpoint, angleBisector, linearEquation, linearWordProblem,
]);
