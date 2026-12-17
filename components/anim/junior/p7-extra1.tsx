'use client';

import React from 'react';
import { P, Txt, HBracket, appear, fmt } from '../primitives';
import type { Scene, StoryboardSpec } from '../types';
import { jSpec, gv, F, EqBoard, Badge, Pt, Seg, Poly, Axes, curvePath, RightMark, Tri, type P2 } from './kit';

const o = (step: number, at: number, p: number) => gv(step, at, p);

// ── 正方体展开与折叠 ─────────────────────────────────────────
const solidNet = jSpec({
  id: 'solid-net', title: '正方体展开与折叠', icon: '🧊',
  subtitle: '1-4-1 展开图：中间四个面排成一排，相对面「隔一个」，顶面与底面相对',
  scenes: (d) => [
    { id: 'sn-1', caption: `把正方体沿棱剪开铺平：中间 4 个面排成一排，顶面接在第 ${fmt(d.p)} 列的上方。`, durationMs: 2600 },
    { id: 'sn-2', caption: `相对面「隔一个」：第 1 列与第 3 列相对，第 2 列与第 4 列相对。`, formula: '隔一个 → 相对面', durationMs: 2800 },
    { id: 'sn-3', caption: `顶面在第 ${fmt(d.p)} 列，与它相对的是哪一列？第 ${fmt(d.oppCol)} 列的侧面「隔一个」对着它。`, formula: `与顶面相对：第 ${fmt(d.oppCol)} 列侧面`, durationMs: 3000 },
    { id: 'sn-4', caption: `顶面和底面永远相对；正方体一共有 11 种展开图。`, formula: '11 种展开图', durationMs: 2600 },
  ],
  Body: ({ d, step, p }) => {
    const S = 46, x0 = 130, y0 = 150;
    const cols = [0, 1, 2, 3].map((i) => [x0 + i * S, y0] as P2);
    const top: P2 = [x0 + (d.p - 1) * S, y0 - S];
    const bot: P2 = [x0 + (d.q - 1) * S, y0 + S];
    const oppX = x0 + (d.oppCol - 1) * S;
    const cell = (x: number, y: number, key: string, fill: string) => (
      <rect key={key} x={x} y={y} width={S} height={S} fill={fill} stroke={P.ink} strokeWidth={2.5} rx={3} />
    );
    return (
      <g>
        {cols.map((c, i) => cell(c[0], c[1], 'c' + i, i === d.p - 1 ? P.amberSoft : P.primarySoft))}
        {cell(top[0], top[1], 't', P.amberSoft)}
        {cell(bot[0], bot[1], 'b', P.greenSoft)}
        <Txt x={top[0] + S / 2} y={top[1] + S / 2 + 5} size={14} fill={P.amber}>顶</Txt>
        <Txt x={bot[0] + S / 2} y={bot[1] + S / 2 + 5} size={14} fill={P.green}>底</Txt>
        {[1, 2, 3, 4].map((n) => (
          <Txt key={n} x={x0 + (n - 1) * S + S / 2} y={y0 + S / 2 + 5} size={13} fill={P.muted}>{n}</Txt>
        ))}
        <g {...o(step, 1, p)}>
          <Seg a={[x0 + S / 2, y0 - 14]} b={[x0 + 2 * S + S / 2, y0 - 14]} color={P.primary} w={2} dash="5 4" />
          <Txt x={x0 + 1.5 * S} y={y0 - 22} size={14} fill={P.primary}>第 1 列 ↔ 第 3 列</Txt>
          <Seg a={[x0 + S + S / 2, y0 + S + 22]} b={[x0 + 3 * S + S / 2, y0 + S + 22]} color={P.primary} w={2} dash="5 4" />
          <Txt x={x0 + 2.5 * S} y={y0 + S + 40} size={14} fill={P.primary}>第 2 列 ↔ 第 4 列</Txt>
        </g>
        <g {...o(step, 2, p)}>
          <rect x={oppX} y={y0} width={S} height={S} fill="none" stroke={P.green} strokeWidth={3.5} rx={3} />
          <Txt x={oppX + S / 2} y={y0 + S / 2 + 5} size={14} fill={P.green}>{d.oppCol}</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={260} y={332} size={17} fill={P.green}>11 种展开图 · 相对面「隔一个」</Txt>
        </g>
      </g>
    );
  },
});

// ── 统计图的选择与读取 ───────────────────────────────────────
const statChart = jSpec({
  id: 'stat-chart', title: '统计图的选择与读取', icon: '📊',
  subtitle: '扇形圆心角 = 占比 × 360°；条形看多少、折线看趋势、扇形看占比',
  scenes: (d) => [
    { id: 'sc-1', caption: `全班 ${fmt(d.n)} 人，喜欢篮球的有 ${fmt(d.k)} 人。`, durationMs: 2400 },
    { id: 'sc-2', caption: `先算占比：${fmt(d.k)} ÷ ${fmt(d.n)} = ${fmt(d.pct)}%。`, formula: `占比 = ${fmt(d.k)} ÷ ${fmt(d.n)} = ${fmt(d.pct)}%`, durationMs: 2800 },
    { id: 'sc-3', caption: `扇形统计图中，圆心角 = 占比 × 360° = ${fmt(d.pct)}% × 360° = ${fmt(d.deg)}°。`, formula: `圆心角 = ${fmt(d.pct)}% × 360° = ${fmt(d.deg)}°`, durationMs: 3000 },
    { id: 'sc-4', caption: `选图口诀：条形图看数量多少，折线图看变化趋势，扇形图看部分占整体。`, durationMs: 2800 },
  ],
  Body: ({ d, step, p }) => {
    const cx0 = 165, cy0 = 190, R = 92;
    const a = (Math.max(0.01, Math.min(1, d.k / d.n)) * 360) * (Math.PI / 180);
    const sx = cx0, sy = cy0 - R;
    const ex = cx0 + R * Math.sin(a), ey = cy0 - R * Math.cos(a);
    const large = a > Math.PI ? 1 : 0;
    const dPath = `M${cx0} ${cy0} L${sx} ${sy} A${R} ${R} 0 ${large} 1 ${ex} ${ey} Z`;
    const bars = [0, 1, 2].map((i) => ({ x: 320 + i * 52, h: [70, 110, 52][i] }));
    return (
      <g>
        <g {...o(step, 2, p)}>
          <circle cx={cx0} cy={cy0} r={R} fill={P.grid} stroke={P.ink} strokeWidth={2} />
          <path d={dPath} fill={P.primarySoft} stroke={P.primary} strokeWidth={2.5} />
        </g>
        <g {...o(step, 0, p)}>
          <Txt x={cx0} y={cy0 - R - 16} size={15} fill={P.primary}>篮球 {F(d.k)} 人 / 全班 {F(d.n)} 人</Txt>
        </g>
        <g {...o(step, 1, p)}>
          <Txt x={cx0} y={cy0 + R + 28} size={15} fill={P.amber}>占比 = {F(d.pct)}%</Txt>
        </g>
        <g {...o(step, 2, p)}>
          <Txt x={cx0 + 46} y={cy0 - 26} size={15} fill={P.green}>{F(d.deg)}°</Txt>
        </g>
        <g {...o(step, 3, p)}>
          {bars.map((b, i) => (
            <rect key={i} x={b.x} y={300 - b.h} width={30} height={b.h} fill={P.amberSoft} stroke={P.amber} strokeWidth={2} rx={3} />
          ))}
          <line x1={306} y1={300} x2={478} y2={300} stroke={P.ink} strokeWidth={2} />
          <Txt x={392} y={330} size={13} fill={P.muted}>条形图：看数量多少</Txt>
        </g>
      </g>
    );
  },
});

// ── 频数直方图 ──────────────────────────────────────────────
const frequencyHistogram = jSpec({
  id: 'frequency-histogram', title: '频数直方图', icon: '📶',
  subtitle: '频数之和 = 总数；小长方形的高 = 频数 ÷ 组距',
  scenes: (d) => [
    { id: 'fh-1', caption: `把数据分成 ${fmt(d.k)} 组，组距为 ${fmt(d.d)}，频数依次是 2, 4, 6, 8, 10, 12 的前 ${fmt(d.k)} 个。`, durationMs: 2800 },
    { id: 'fh-2', caption: `把所有频数加起来：总数 = ${fmt(d.total)}，这就是数据的总个数。`, formula: `频数之和 = ${fmt(d.total)}`, durationMs: 2600 },
    { id: 'fh-3', caption: `直方图中小长方形的高 = 频数 ÷ 组距，最高的那一组高 = ${fmt(d.maxf)} ÷ ${fmt(d.d)} = ${fmt(d.maxH)}。`, formula: `高 = 频数 ÷ 组距 = ${fmt(d.maxH)}`, durationMs: 3000 },
    { id: 'fh-4', caption: `注意：直方图的柱子是紧挨着的，表示数据连续分组。`, durationMs: 2400 },
  ],
  Body: ({ d, step, p }) => {
    const x0 = 60, y0 = 290, bw = 58, unitH = 12;
    const freqs: number[] = [];
    for (let i = 0; i < d.k; i++) freqs.push(2 + i * 2);
    return (
      <g>
        <line x1={x0 - 8} y1={y0} x2={x0 + d.k * bw + 12} y2={y0} stroke={P.ink} strokeWidth={2} />
        <line x1={x0} y1={y0 + 8} x2={x0} y2={y0 - 190} stroke={P.ink} strokeWidth={2} />
        <Txt x={x0 - 4} y={y0 - 200} size={13} fill={P.muted} anchor="end">频数</Txt>
        {freqs.map((f, i) => {
          const h = Math.min(170, f * unitH);
          const isMax = f === d.maxf;
          return (
            <g key={i}>
              <rect x={x0 + i * bw} y={y0 - h} width={bw - 2} height={h} fill={isMax && step >= 1 ? P.amberSoft : P.primarySoft} stroke={isMax && step >= 1 ? P.amber : P.primary} strokeWidth={2} />
              <Txt x={x0 + i * bw + bw / 2} y={y0 - h - 8} size={13} fill={P.ink}>{f}</Txt>
              <Txt x={x0 + i * bw + bw / 2} y={y0 + 22} size={12} fill={P.muted}>第{i + 1}组</Txt>
            </g>
          );
        })}
        <g {...o(step, 1, p)}>
          <Txt x={390} y={110} size={17} fill={P.primary}>总数 = {F(d.total)}</Txt>
          <Txt x={390} y={136} size={13} fill={P.muted}>频数之和</Txt>
        </g>
        <g {...o(step, 2, p)}>
          <Txt x={390} y={176} size={15} fill={P.amber}>最高 = {F(d.maxf)} ÷ {F(d.d)} = {F(d.maxH)}</Txt>
          <Txt x={390} y={198} size={13} fill={P.muted}>高 = 频数 ÷ 组距</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={260} y={340} size={14} fill={P.muted}>柱紧挨着：数据是连续分组的</Txt>
        </g>
      </g>
    );
  },
});

// ── 整式的乘法 ──────────────────────────────────────────────
const polyMultiply = jSpec({
  id: 'poly-multiply', title: '整式的乘法', icon: '✖️',
  subtitle: '(x+a)(x+b) = x² + (a+b)x + ab：逐项相乘，再合并同类项',
  scenes: (d) => [
    { id: 'pm-1', caption: `计算 (x + ${fmt(d.a)})(x + ${fmt(d.b)})。`, durationMs: 2200 },
    { id: 'pm-2', caption: `用分配律逐项相乘：x·x、x·${fmt(d.b)}、${fmt(d.a)}·x、${fmt(d.a)}·${fmt(d.b)}。`, formula: `x·x + ${fmt(d.b)}x + ${fmt(d.a)}x + ${fmt(d.prod)}`, durationMs: 3000 },
    { id: 'pm-3', caption: `合并同类项：x² + ${fmt(d.sum)}x + ${fmt(d.prod)}。`, formula: `x² + ${fmt(d.sum)}x + ${fmt(d.prod)}`, durationMs: 2800 },
    { id: 'pm-4', caption: `一次项系数 = ${fmt(d.a)} + ${fmt(d.b)} = ${fmt(d.sum)}，常数项 = ${fmt(d.a)} × ${fmt(d.b)} = ${fmt(d.prod)}。`, formula: `一次项系数 ${fmt(d.sum)}，常数项 ${fmt(d.prod)}`, durationMs: 2800 },
  ],
  Body: ({ d, step, p }) => {
    const sc = 26, ox = 120, oy = 250;
    const w = 3 * sc, h = 3 * sc;
    return (
      <g>
        <g {...o(step, 0, p)}>
          <rect x={ox} y={oy - h} width={w} height={h} fill={P.primarySoft} stroke={P.ink} strokeWidth={2} />
          <Txt x={ox + w / 2} y={oy - h / 2 + 5} size={15} fill={P.primary}>x</Txt>
          <Txt x={ox - 16} y={oy - h / 2 + 5} size={15} fill={P.primary}>x</Txt>
          <Txt x={ox + w + 24} y={oy - h + 18} size={14} fill={P.amber}>+{F(d.a)}</Txt>
          <Txt x={ox + w + 24} y={oy + 4} size={14} fill={P.amber}>+{F(d.b)}</Txt>
        </g>
        <g {...o(step, 1, p)}>
          <EqBoard step={step} p={p} y0={70} gap={40} size={18} lines={[
            { text: `(x + ${F(d.a)})(x + ${F(d.b)})`, at: 1, note: '原式' },
            { text: `= x² + ${F(d.b)}x + ${F(d.a)}x + ${F(d.a * d.b)}`, at: 1, note: '逐项相乘', color: P.primary },
          ]} />
        </g>
        <g {...o(step, 2, p)}>
          <EqBoard step={step} p={p} y0={70} gap={40} size={18} lines={[
            { text: `(x + ${F(d.a)})(x + ${F(d.b)})`, at: 0 },
            { text: `= x² + ${F(d.a)}x + ${F(d.b)}x + ${F(d.a * d.b)}`, at: 2 },
            { text: `= x² + ${F(d.sum)}x + ${F(d.prod)}`, at: 2, note: `一次项系数 ${F(d.a)}+${F(d.b)}=${F(d.sum)}，常数项 ${F(d.a)}×${F(d.b)}=${F(d.prod)}`, color: P.green },
          ]} />
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={260} y={330} size={16} fill={P.green}>(x+{F(d.a)})(x+{F(d.b)}) = x² + {F(d.sum)}x + {F(d.prod)}</Txt>
        </g>
      </g>
    );
  },
});

// ── 变量之间的关系·读图 ──────────────────────────────────────
const functionGraphRead = jSpec({
  id: 'function-graph-read', title: '变量之间的关系·读图', icon: '📈',
  subtitle: '横轴时间、纵轴路程；平的 = 停下，上升 = 走，下降 = 返回',
  scenes: (d) => [
    { id: 'fg-1', caption: `去程速度 ${fmt(d.v)} 千米/时，走了 ${fmt(d.t)} 小时，路程 = ${fmt(d.dist)} 千米。`, formula: `路程 = 速度 × 时间 = ${fmt(d.dist)} km`, durationMs: 2600 },
    { id: 'fg-2', caption: `图像水平的一段表示路程不变——原地停留了 ${fmt(d.s)} 小时。`, formula: '水平 = 停留', durationMs: 2400 },
    { id: 'fg-3', caption: `返程速度 ${fmt(d.w)} 千米/时，原路返回需要 ${fmt(d.back)} 小时。`, formula: `返程时间 = ${fmt(d.dist)} ÷ ${fmt(d.w)} = ${fmt(d.back)} h`, durationMs: 2800 },
    { id: 'fg-4', caption: `往返总时间 = ${fmt(d.t)} + ${fmt(d.s)} + ${fmt(d.back)} = ${fmt(d.total)} 小时，最远距离 ${fmt(d.dist)} 千米。`, formula: `总时间 = ${fmt(d.total)} h`, durationMs: 3000 },
  ],
  Body: ({ d, step, p }) => {
    const ox = 70, oy = 290, W = 390, H = 220;
    const tmax = Math.max(2, d.total * 1.15);
    const smax = Math.max(1, d.dist * 1.25);
    const X = (t: number) => ox + (t / tmax) * W;
    const Y = (s: number) => oy - (s / smax) * H;
    const pts: P2[] = [
      [X(0), Y(0)],
      [X(d.t), Y(d.dist)],
      [X(d.t + d.s), Y(d.dist)],
      [X(d.total), Y(0)],
    ];
    const path = pts.map((q, i) => `${i === 0 ? 'M' : 'L'}${q[0]} ${q[1]}`).join(' ');
    return (
      <g>
        <line x1={ox} y1={oy} x2={ox + W + 12} y2={oy} stroke={P.ink} strokeWidth={2} />
        <line x1={ox} y1={oy + 8} x2={ox} y2={oy - H - 16} stroke={P.ink} strokeWidth={2} />
        <Txt x={ox + W + 6} y={oy + 22} size={13} fill={P.muted}>t/h</Txt>
        <Txt x={ox - 18} y={oy - H - 20} size={13} fill={P.muted}>s/km</Txt>
        <path d={path} fill="none" stroke={P.primary} strokeWidth={3} />
        <g {...o(step, 0, p)}>
          <Seg a={pts[0]} b={pts[1]} color={P.primary} w={3} />
          <Txt x={(pts[0][0] + pts[1][0]) / 2 - 20} y={(pts[0][1] + pts[1][1]) / 2 - 8} size={13} fill={P.primary}>去程 v={F(d.v)}</Txt>
        </g>
        <g {...o(step, 1, p)}>
          <Seg a={pts[1]} b={pts[2]} color={P.amber} w={4} />
          <Txt x={(pts[1][0] + pts[2][0]) / 2} y={pts[1][1] - 12} size={13} fill={P.amber}>停留 {F(d.s)}h</Txt>
        </g>
        <g {...o(step, 2, p)}>
          <Seg a={pts[2]} b={pts[3]} color={P.green} w={3} />
          <Txt x={(pts[2][0] + pts[3][0]) / 2 + 24} y={(pts[2][1] + pts[3][1]) / 2} size={13} fill={P.green}>返回 {F(d.back)}h</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={250} y={60} size={16} fill={P.green}>最远 {F(d.dist)} km · 往返共 {F(d.total)} h</Txt>
        </g>
      </g>
    );
  },
});

// ── 勾股定理应用 ────────────────────────────────────────────
const pythagoreanApp = jSpec({
  id: 'pythagorean-app', title: '勾股定理应用', icon: '🪜',
  subtitle: '梯长² = 离墙² + 高²；下滑后重新用勾股定理求高度',
  scenes: (d) => [
    { id: 'pa-1', caption: `梯脚离墙 ${fmt(d.a)} 米，梯顶离地 ${fmt(d.h)} 米，墙面与地面成直角。`, durationMs: 2400 },
    { id: 'pa-2', caption: `梯长² = ${fmt(d.a)}² + ${fmt(d.h)}²，梯长 ≈ ${fmt(d.L)} 米。`, formula: `L = √(${fmt(d.a)}² + ${fmt(d.h)}²) ≈ ${fmt(d.L)}`, durationMs: 3000 },
    { id: 'pa-3', caption: `梯脚向外滑动 1 米，离墙变成 ${fmt(d.a + 1)} 米，梯长不变。`, formula: `离墙 ${fmt(d.a)} → ${fmt(d.a + 1)} 米`, durationMs: 2600 },
    { id: 'pa-4', caption: `新高度 = √(${fmt(d.L)}² − ${fmt(d.a + 1)}²) ≈ ${fmt(d.h2)} 米，梯顶下滑了。`, formula: `h′ = √(L² − (a+1)²) ≈ ${fmt(d.h2)}`, durationMs: 3000 },
  ],
  Body: ({ d, step, p }) => {
    const bx = 90, by = 280, sc = 26;
    const footX = bx + d.a * sc;
    const topY = by - d.h * sc;
    const L = Math.sqrt(d.a * d.a + d.h * d.h);
    const a2 = d.a + 1;
    const h2 = Math.sqrt(Math.max(0, L * L - a2 * a2));
    const foot2X = bx + a2 * sc, top2Y = by - h2 * sc;
    return (
      <g>
        <line x1={bx} y1={by} x2={bx + 250} y2={by} stroke={P.ink} strokeWidth={3} />
        <line x1={bx} y1={by + 10} x2={bx} y2={by - 230} stroke={P.ink} strokeWidth={3} />
        <RightMark v={[bx, by]} p1={[bx + 40, by]} p2={[bx, by - 40]} size={12} />
        <g {...o(step, 0, p)}>
          <Seg a={[bx, topY]} b={[footX, by]} color={P.primary} w={4} />
          <Txt x={footX + 18} y={by + 26} size={13} fill={P.muted}>{F(d.a)} m</Txt>
          <Txt x={bx - 26} y={topY + 20} size={13} fill={P.muted}>{F(d.h)} m</Txt>
        </g>
        <g {...o(step, 1, p)}>
          <Txt x={300} y={90} size={16} fill={P.primary}>L = √({F(d.a)}² + {F(d.h)}²) ≈ {F(d.L)} m</Txt>
        </g>
        <g {...o(step, 2, p)}>
          <Seg a={[bx, top2Y]} b={[foot2X, by]} color={P.green} w={4} />
          <Pt x={foot2X} y={by} label={`${F(a2)} m`} color={P.green} labelDy={24} />
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={300} y={126} size={16} fill={P.green}>h′ ≈ {F(d.h2)} m</Txt>
          <Txt x={300} y={152} size={13} fill={P.muted}>梯长不变，用勾股定理重算</Txt>
        </g>
      </g>
    );
  },
});

// ── 一次函数应用（方案/分段计费）────────────────────────────
const linearFunctionApp = jSpec({
  id: 'linear-function-app', title: '一次函数应用（方案/分段计费）', icon: '🧾',
  subtitle: 'y₁ = a + b·x，y₂ = c·x；两直线交点 = 费用相等的临界点',
  scenes: (d) => [
    { id: 'lf-1', caption: `方案 A：月租 ${fmt(d.a)} 元，每次 ${fmt(d.b)} 元，y₁ = ${fmt(d.a)} + ${fmt(d.b)}x。`, formula: `y₁ = ${fmt(d.a)} + ${fmt(d.b)}x`, durationMs: 2600 },
    { id: 'lf-2', caption: `方案 B：无月租，每次 ${fmt(d.c)} 元，y₂ = ${fmt(d.c)}x。`, formula: `y₂ = ${fmt(d.c)}x`, durationMs: 2400 },
    { id: 'lf-3', caption: `令 y₁ = y₂：${fmt(d.a)} + ${fmt(d.b)}x = ${fmt(d.c)}x，解得 x = ${fmt(d.x0)}。`, formula: `临界次数 x = ${fmt(d.x0)}`, durationMs: 3000 },
    { id: 'lf-4', caption: `每月 20 次时：方案 A 要 ${fmt(d.costA)} 元，方案 B 要 ${fmt(d.costB)} 元，选 ${d.costA <= d.costB ? 'A' : 'B'} 更省。`, formula: `x=20：${fmt(d.costA)} 元 vs ${fmt(d.costB)} 元`, durationMs: 3000 },
  ],
  Body: ({ d, step, p }) => {
    const ox = 70, oy = 290, W = 390, H = 215;
    const xmax = 30, ymax = Math.max(d.costA, d.costB, d.a) * 1.4 + 20;
    const X = (x: number) => ox + (x / xmax) * W;
    const Y = (y: number) => oy - Math.min(y, ymax) / ymax * H;
    return (
      <g>
        <line x1={ox} y1={oy} x2={ox + W + 12} y2={oy} stroke={P.ink} strokeWidth={2} />
        <line x1={ox} y1={oy + 8} x2={ox} y2={oy - H - 14} stroke={P.ink} strokeWidth={2} />
        <Txt x={ox + W + 10} y={oy + 22} size={12} fill={P.muted}>次数</Txt>
        <Txt x={ox - 16} y={oy - H - 16} size={12} fill={P.muted}>费用</Txt>
        <g {...o(step, 0, p)}>
          <line x1={X(0)} y1={Y(d.a)} x2={X(xmax)} y2={Y(d.a + d.b * xmax)} stroke={P.primary} strokeWidth={3} />
          <Txt x={X(xmax) - 20} y={Y(d.a + d.b * xmax) - 10} size={13} fill={P.primary}>A</Txt>
        </g>
        <g {...o(step, 1, p)}>
          <line x1={X(0)} y1={Y(0)} x2={X(xmax)} y2={Y(d.c * xmax)} stroke={P.amber} strokeWidth={3} />
          <Txt x={X(xmax) - 20} y={Y(d.c * xmax) + 20} size={13} fill={P.amber}>B</Txt>
        </g>
        <g {...o(step, 2, p)}>
          {d.x0 <= xmax ? <Pt x={X(d.x0)} y={Y(d.a + d.b * d.x0)} label={`x=${F(d.x0)}`} color={P.green} labelDy={-12} /> : null}
          <Txt x={180} y={250} size={14} fill={P.green}>临界 x = {F(d.x0)}</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <line x1={X(20)} y1={oy} x2={X(20)} y2={oy - H} stroke={P.green} strokeWidth={1.5} strokeDasharray="4 4" />
          <Txt x={250} y={54} size={15} fill={P.green}>20 次：A {F(d.costA)} 元 · B {F(d.costB)} 元</Txt>
        </g>
      </g>
    );
  },
});

// ── 方程组应用题 ────────────────────────────────────────────
const systemWordProblem = jSpec({
  id: 'system-word-problem', title: '方程组应用题', icon: '🐔',
  subtitle: '设鸡 x、兔 y：x + y = 头数，2x + 4y = 腿数；消元求解',
  scenes: (d) => [
    { id: 'sw-1', caption: `鸡兔同笼：共 ${fmt(d.h)} 个头、${fmt(d.legs)} 条腿。`, durationMs: 2400 },
    { id: 'sw-2', caption: `设鸡 x 只、兔 y 只，列方程组：x + y = ${fmt(d.h)}，2x + 4y = ${fmt(d.legs)}。`, formula: `x + y = ${fmt(d.h)}，2x + 4y = ${fmt(d.legs)}`, durationMs: 3000 },
    { id: 'sw-3', caption: `② − ①×2：2y = ${fmt(d.legs)} − ${fmt(2 * d.h)} = ${fmt(d.legs - 2 * d.h)}，所以 y = ${fmt(d.r)}。`, formula: `y = (${fmt(d.legs)} − 2×${fmt(d.h)}) ÷ 2 = ${fmt(d.r)}`, durationMs: 3200 },
    { id: 'sw-4', caption: `代回①：x = ${fmt(d.h)} − ${fmt(d.r)} = ${fmt(d.chicken)}。鸡 ${fmt(d.chicken)} 只，兔 ${fmt(d.r)} 只。`, formula: `x = ${fmt(d.chicken)}，y = ${fmt(d.r)}`, durationMs: 3000 },
  ],
  Body: ({ d, step, p }) => (
    <g>
      <EqBoard step={step} p={p} y0={76} gap={56} size={20} lines={[
        { text: `头：x + y = ${F(d.h)}`, at: 0, note: '设鸡 x 只、兔 y 只' },
        { text: `腿：2x + 4y = ${F(d.legs)}`, at: 1, note: '鸡 2 条腿，兔 4 条腿', color: P.primary },
        { text: `② − ①×2：2y = ${F(d.legs - 2 * d.h)} ⇒ y = ${F(d.r)}`, at: 2, note: '加减消元', color: P.amber },
        { text: `x = ${F(d.h)} − ${F(d.r)} = ${F(d.chicken)}`, at: 3, note: '回代', color: P.primary },
      ]} />
      <g {...o(step, 3, p)}>
        <Badge at={3} step={step} p={p} y={314} text={`鸡 ${F(d.chicken)} 只，兔 ${F(d.r)} 只`} />
      </g>
    </g>
  ),
});

// ── 方差与稳定性 ────────────────────────────────────────────
const variance = jSpec({
  id: 'variance', title: '方差与稳定性', icon: '📉',
  subtitle: 's² = Σ(xᵢ − x̄)² ÷ n；平均数相同，方差小的更稳定',
  scenes: (d) => [
    { id: 'vr-1', caption: `甲组：${fmt(d.base - d.d)}, ${fmt(d.base + d.d)}, ${fmt(d.base)}, ${fmt(d.base)}；乙组：${fmt(d.base - 2 * d.d)}, ${fmt(d.base + 2 * d.d)}, ${fmt(d.base)}, ${fmt(d.base)}。`, durationMs: 3000 },
    { id: 'vr-2', caption: `两组平均数都是 ${fmt(d.base)}，看偏离平均数的程度。`, formula: `平均数 x̄ = ${fmt(d.base)}`, durationMs: 2400 },
    { id: 'vr-3', caption: `甲方差 = ${fmt(d.s2A)}，乙方差 = ${fmt(d.s2B)}。方差越小越稳定，所以甲组更稳定。`, formula: `s²甲 = ${fmt(d.s2A)}，s²乙 = ${fmt(d.s2B)}`, durationMs: 3200 },
    { id: 'vr-4', caption: `甲方差 = 2×${fmt(d.d)}² ÷ 4 = ${fmt(d.s2A)}；乙方差 = 2×(2×${fmt(d.d)})² ÷ 4 = ${fmt(d.s2B)}。`, durationMs: 3000 },
  ],
  Body: ({ d, step, p }) => {
    const ox = 260, sc = Math.min(34, 210 / (2 * d.d)), yA = 130, yB = 230;
    const X = (v: number) => ox + (v - d.base) * sc;
    const row = (vals: number[], y: number, color: string, label: string) => (
      <g>
        <line x1={110} y1={y} x2={430} y2={y} stroke={P.line} strokeWidth={1.5} />
        <Txt x={84} y={y + 5} size={16} fill={color}>{label}</Txt>
        {vals.map((v, i) => (
          <circle key={i} cx={X(v)} cy={y} r={6} fill={color} opacity={0.85} />
        ))}
        <line x1={X(d.base)} y1={y - 34} x2={X(d.base)} y2={y + 34} stroke={P.muted} strokeWidth={1.5} strokeDasharray="4 4" />
      </g>
    );
    return (
      <g>
        {row([d.base - d.d, d.base + d.d, d.base, d.base], yA, P.primary, '甲')}
        {row([d.base - 2 * d.d, d.base + 2 * d.d, d.base, d.base], yB, P.amber, '乙')}
        <g {...o(step, 1, p)}>
          <Txt x={260} y={62} size={15} fill={P.muted}>虚线 = 平均数 {F(d.base)}</Txt>
        </g>
        <g {...o(step, 2, p)}>
          <Txt x={260} y={310} size={16} fill={P.green}>甲 s² = {F(d.s2A)}　乙 s² = {F(d.s2B)}　→ 甲更稳定</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={260} y={338} size={13} fill={P.muted}>偏离越大，平方和越大，方差越大</Txt>
        </g>
      </g>
    );
  },
});

export const p7Specs: Record<string, StoryboardSpec> = Object.fromEntries([
  solidNet, statChart, frequencyHistogram, polyMultiply, functionGraphRead, pythagoreanApp, linearFunctionApp, systemWordProblem, variance,
]);
