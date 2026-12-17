'use client';

import React from 'react';
import type { StoryboardSpec } from '../types';
import { pSpec, gv, Chip, Line, Arrow, Frac, P, Txt, F } from './kit';

const S = (id: string, cfg: Omit<Parameters<typeof pSpec>[0], 'id'>): [string, StoryboardSpec] => pSpec({ ...cfg, id });

/* ───────────── 17. 小数加减法 ───────────── */
const decimalAddSub = S('decimal-meaning-ops', {
  title: '小数加减法', icon: '➕', subtitle: '小数点对齐（相同数位对齐）',
  scenes: (d) => [
    { id: 'da-1', caption: `计算 ${F(d.x)} + ${F(d.y)}：先把小数点对齐，也就是相同数位对齐。`, durationMs: 2400 },
    { id: 'da-2', caption: `按整数加法算：${d.A} + ${d.B} = ${d.A + d.B}，点上小数点得 ${d.result}。`, formula: `${F(d.x)} + ${F(d.y)} = ${d.result}`, durationMs: 2600 },
    { id: 'da-3', caption: `减法同样对齐：${F(d.x)} − ${F(d.y)} = ${d.diff}。`, formula: `${F(d.x)} − ${F(d.y)} = ${d.diff}`, durationMs: 2400 },
    { id: 'da-4', caption: `得数的小数点要和横线上的小数点对齐。`, durationMs: 2200 },
  ],
  Body: ({ d, step, p }) => (
    <g>
      <Txt x={360} y={86} size={32} weight={700} fill={P.ink} anchor="end">{F(d.x)}</Txt>
      <Txt x={360} y={134} size={32} weight={700} fill={P.ink} anchor="end">+ {F(d.y)}</Txt>
      <line x1={240} y1={150} x2={372} y2={150} stroke={P.ink} strokeWidth={2.5} />
      <g {...gv(step, 1, p)}>
        <Txt x={360} y={196} size={32} weight={700} fill={P.green} anchor="end">{d.result}</Txt>
      </g>
      <Line y={250} step={step} at={2} p={p} size={22} color={P.amber}>{F(d.x)} − {F(d.y)} = {d.diff}</Line>
      <Line y={306} step={step} at={3} p={p} size={16} color={P.muted}>小数点对齐 = 相同数位对齐</Line>
    </g>
  ),
});

/* ───────────── 18. 负数与数轴初步 ───────────── */
const negativeNumber = S('negative-number', {
  title: '负数与数轴初步', icon: '🌡️', subtitle: '0 左边是负数，右边是正数',
  scenes: (d) => [
    { id: 'nn-1', caption: `在数轴上，0 的左边是负数，右边是正数；0 既不是正数也不是负数。`, durationMs: 2400 },
    { id: 'nn-2', caption: `最低气温 ${d.cold}℃，最高气温 ${d.hot}℃，在数轴上它们分别位于 0 的两边。`, durationMs: 2400 },
    { id: 'nn-3', caption: `温差 = 最高 − 最低 = ${d.hot} − (${d.cold}) = ${d.diff}℃。`, formula: `${d.hot} − (${d.cold}) = ${d.diff}`, durationMs: 2800 },
    { id: 'nn-4', caption: `所以这天的温差是 ${d.diff}℃。`, formula: `温差 = ${d.diff}℃`, durationMs: 2200 },
  ],
  Body: ({ d, step, p }) => {
    const x0 = 60, x1 = 460, y = 200;
    const X = (v: number) => x0 + ((v + 20) / 40) * (x1 - x0);
    const ticks = [-20, -10, 0, 10, 20];
    return (
      <g>
        <line x1={x0 - 14} y1={y} x2={x1 + 14} y2={y} stroke={P.ink} strokeWidth={2.5} />
        {ticks.map((t) => (
          <g key={t}>
            <line x1={X(t)} y1={y - 7} x2={X(t)} y2={y + 7} stroke={t === 0 ? P.ink : P.muted} strokeWidth={t === 0 ? 3 : 1.5} />
            <Txt x={X(t)} y={y + 28} size={14} fill={P.muted}>{t}</Txt>
          </g>
        ))}
        <g {...gv(step, 1, p)}>
          <circle cx={X(Math.max(-20, d.cold))} cy={y} r={7} fill={P.primary} />
          <Txt x={X(Math.max(-20, d.cold))} y={y - 22} size={16} fill={P.primary}>{d.cold}℃</Txt>
          <circle cx={X(Math.min(20, d.hot))} cy={y} r={7} fill={P.red} />
          <Txt x={X(Math.min(20, d.hot))} y={y - 22} size={16} fill={P.red}>{d.hot}℃</Txt>
        </g>
        <g {...gv(step, 2, p)}>
          <line x1={X(Math.max(-20, d.cold))} y1={y + 46} x2={X(Math.min(20, d.hot))} y2={y + 46} stroke={P.amber} strokeWidth={3} />
          <Txt x={(X(Math.max(-20, d.cold)) + X(Math.min(20, d.hot))) / 2} y={y + 70} size={18} fill={P.amber} weight={700}>温差 {d.diff}℃</Txt>
        </g>
        <Line y={84} step={step} at={0} p={p} size={18} color={P.muted}>负数 ← 0 → 正数</Line>
      </g>
    );
  },
});

/* ───────────── 19. 找规律与等差数列求和 ───────────── */
const sequenceSum = S('sequence-sum', {
  title: '找规律与等差数列求和', icon: '📈', subtitle: '第 n 项 = 首项 + (n − 1) × 公差',
  scenes: (d) => [
    { id: 'ss-1', caption: `数列：${d.a1}, ${d.a1 + d.d}, ${d.a1 + 2 * d.d}, … 首项是 ${d.a1}，公差是 ${d.d}。`, durationMs: 2400 },
    { id: 'ss-2', caption: `第 ${d.n} 项 = 首项 + (n − 1) × 公差 = ${d.a1} + ${d.n - 1} × ${d.d} = ${d.an}。`, formula: `${d.a1} + ${d.n - 1} × ${d.d} = ${d.an}`, durationMs: 2800 },
    { id: 'ss-3', caption: `首尾配对：(${d.a1} + ${d.an}) × ${d.n} ÷ 2。`, formula: `(${d.a1} + ${d.an}) × ${d.n} ÷ 2`, durationMs: 2400 },
    { id: 'ss-4', caption: `前 ${d.n} 项的和 = ${d.sum}。`, formula: `S = ${d.sum}`, durationMs: 2200 },
  ],
  Body: ({ d, step, p }) => {
    const k = Math.max(1, Math.min(6, d.n));
    const terms = Array.from({ length: k }, (_, i) => d.a1 + i * d.d);
    return (
      <g>
        {terms.map((t, i) => (
          <g key={i}>
            <rect x={58 + i * 68} y={66} width={56} height={40} rx={8} fill={P.primarySoft} stroke={P.primary} strokeWidth={1.5} />
            <Txt x={86 + i * 68} y={93} size={18} fill={P.primary} weight={700}>{F(t)}</Txt>
          </g>
        ))}
        <Txt x={478} y={93} size={18} fill={P.muted}>…</Txt>
        <Chip x={260} y={150} w={400} step={step} at={1} p={p}>第 {d.n} 项 = {d.a1} + {d.n - 1} × {d.d} = {d.an}</Chip>
        <Chip x={260} y={214} w={400} step={step} at={2} p={p} fill={P.amberSoft} stroke={P.amber} color={P.amber}>首尾配对：({d.a1} + {d.an}) × {d.n} ÷ 2</Chip>
        <g {...gv(step, 3, p)}>
          <rect x={130} y={254} width={260} height={48} rx={12} fill={P.greenSoft} stroke={P.green} strokeWidth={1.5} />
          <Txt x={260} y={286} size={24} fill={P.green} weight={700}>前 {d.n} 项和 = {d.sum}</Txt>
        </g>
      </g>
    );
  },
});

/* ───────────── 20. 周期问题（÷ 余数） ───────────── */
const periodProblem = S('period-problem', {
  title: '周期问题（÷ 余数）', icon: '🔁', subtitle: '总数 ÷ 周期 = 商 …… 余数',
  scenes: (d) => [
    { id: 'pp-1', caption: `每 ${d.period} 个为一组，不断重复排列。`, durationMs: 2200 },
    { id: 'pp-2', caption: `${d.n} ÷ ${d.period} = ${d.q} …… ${d.r}。`, formula: `${d.n} ÷ ${d.period} = ${d.q} …… ${d.r}`, durationMs: 2600 },
    { id: 'pp-3', caption: d.r === 0 ? `余数是 0，说明正好分完，是这一组的最后一个：第 ${d.pos} 个。` : `余数是 ${d.r}，就是这一组的第 ${d.r} 个。`, durationMs: 2500 },
    { id: 'pp-4', caption: `所以第 ${d.n} 个是这一组的第 ${d.pos} 个。`, formula: `第 ${d.pos} 个`, durationMs: 2200 },
  ],
  Body: ({ d, step, p }) => {
    const n = Math.max(1, Math.round(d.period));
    const cellW = Math.min(70, 380 / n);
    const startX = 260 - (n * cellW) / 2;
    return (
      <g>
        {Array.from({ length: n }, (_, i) => (
          <g key={i}>
            <circle cx={startX + i * cellW + cellW / 2} cy={130} r={22} fill={i + 1 === d.pos ? P.amber : P.primarySoft} stroke={i + 1 === d.pos ? P.amber : P.primary} strokeWidth={2} />
            <Txt x={startX + i * cellW + cellW / 2} y={136} size={18} fill={i + 1 === d.pos ? P.white : P.primary} weight={700}>{i + 1}</Txt>
          </g>
        ))}
        <Chip x={260} y={210} w={380} step={step} at={1} p={p}>{d.n} ÷ {d.period} = {d.q} …… {d.r}</Chip>
        <g {...gv(step, 2, p)}>
          <Chip x={260} y={270} w={360} fill={P.amberSoft} stroke={P.amber} color={P.amber}>余数 {d.r} → 一组的第 {d.pos} 个</Chip>
        </g>
        <Line y={330} step={step} at={3} p={p} size={19} color={P.green}>第 {d.n} 个 = 第 {d.pos} 个</Line>
      </g>
    );
  },
});

/* ───────────── 21. 搭配与乘法原理 ───────────── */
const permutationCombination = S('permutation-combination', {
  title: '搭配与乘法原理', icon: '👕', subtitle: '分步完成用乘法：a × b',
  scenes: (d) => [
    { id: 'pc-1', caption: `有 ${d.a} 件上衣、${d.b} 条裤子。`, durationMs: 2000 },
    { id: 'pc-2', caption: `每件上衣都能配 ${d.b} 条裤子，有 ${d.b} 种搭配。`, durationMs: 2400 },
    { id: 'pc-3', caption: `${d.a} 件上衣一共 ${d.a} × ${d.b} = ${d.ways} 种搭配。`, formula: `${d.a} × ${d.b} = ${d.ways}`, durationMs: 2600 },
    { id: 'pc-4', caption: `分步完成用乘法：总数 = 上衣件数 × 裤子条数。`, durationMs: 2200 },
  ],
  Body: ({ d, step, p }) => {
    const a = Math.max(1, Math.min(5, Math.round(d.a)));
    const b = Math.max(1, Math.min(5, Math.round(d.b)));
    return (
      <g>
        {Array.from({ length: a }, (_, i) =>
          Array.from({ length: b }, (_, j) => (
            <circle key={`${i}-${j}`} cx={200 + j * 50} cy={70 + i * 42} r={12} fill={step >= 2 ? P.amber : P.primary} opacity={step >= 1 ? 0.85 : 0.3} />
          ))
        )}
        {Array.from({ length: a }, (_, i) => (
          <Txt key={i} x={150} y={76 + i * 42} size={15} fill={P.muted}>上衣{i + 1}</Txt>
        ))}
        <Line y={292} step={step} at={2} p={p} size={22} color={P.green}>{d.a} × {d.b} = {d.ways} 种搭配</Line>
        <Line y={334} step={step} at={3} p={p} size={16} color={P.muted}>分步完成 → 用乘法</Line>
      </g>
    );
  },
});

/* ───────────── 22. 浓度问题 ───────────── */
const concentration = S('concentration', {
  title: '浓度问题', icon: '🧪', subtitle: '浓度 = 盐 ÷ 盐水 × 100%',
  scenes: (d) => [
    { id: 'cc-1', caption: `盐 ${d.salt} 克，水 ${d.water} 克。`, durationMs: 2000 },
    { id: 'cc-2', caption: `盐水 = 盐 + 水 = ${d.salt} + ${d.water} = ${d.solution} 克。`, formula: `${d.salt} + ${d.water} = ${d.solution}`, durationMs: 2400 },
    { id: 'cc-3', caption: `浓度 = 盐 ÷ 盐水 × 100% = ${d.salt} ÷ ${d.solution} × 100% ≈ ${d.conc}%。`, formula: `${d.salt} ÷ ${d.solution} × 100% = ${d.conc}%`, durationMs: 2800 },
    { id: 'cc-4', caption: `加水后盐不变、盐水变多，浓度会变小。`, durationMs: 2200 },
  ],
  Body: ({ d, step, p }) => {
    const total = Math.max(1, d.solution);
    const frac = Math.min(1, d.salt / total);
    return (
      <g>
        <rect x={120} y={70} width={90} height={190} rx={10} fill={P.white} stroke={P.ink} strokeWidth={2.5} />
        <rect x={123} y={70 + 190 * (1 - frac) + 3} width={84} height={190 * frac - 6} rx={6} fill={P.amber} opacity={0.85} />
        <Txt x={165} y={285} size={15} fill={P.muted}>盐水 {d.solution} 克</Txt>
        <Txt x={165} y={165} size={15} fill={P.white} weight={700}>盐 {d.salt} 克</Txt>
        <Chip x={370} y={130} w={210} step={step} at={3} p={p} fill={P.greenSoft} stroke={P.green} color={P.green}>浓度 {d.conc}%</Chip>
        <Line y={210} step={step} at={2} p={p} size={19} color={P.primary}>{d.salt} ÷ {d.solution} × 100% = {d.conc}%</Line>
        <Line y={256} step={step} at={3} p={p} size={16} color={P.muted}>盐不变、水变多 → 浓度变小</Line>
      </g>
    );
  },
});

/* ───────────── 23. 平行与垂直 ───────────── */
const parallelPerpendicular = S('parallel-perpendicular', {
  title: '平行与垂直', icon: '⏸', subtitle: '平行线间的距离处处相等',
  scenes: (d) => [
    { id: 'pq-1', caption: `在同一平面内，不相交的两条直线互相平行。`, durationMs: 2200 },
    { id: 'pq-2', caption: `在平行线之间画一条垂线段，它的长度就是两条平行线之间的距离。`, durationMs: 2400 },
    { id: 'pq-3', caption: `平行线之间的距离处处相等：都是 ${d.dist} 厘米。`, formula: `d = ${d.dist} 厘米`, durationMs: 2400 },
    { id: 'pq-4', caption: `两条直线相交成直角（90°）时，就说它们互相垂直。`, formula: `90° → 互相垂直`, durationMs: 2400 },
  ],
  Body: ({ d, step, p }) => (
    <g>
      <line x1={60} y1={110} x2={460} y2={110} stroke={P.primary} strokeWidth={3.5} />
      <line x1={60} y1={230} x2={460} y2={230} stroke={P.primary} strokeWidth={3.5} />
      <Txt x={70} y={98} size={15} fill={P.primary} anchor="start">l₁</Txt>
      <Txt x={70} y={218} size={15} fill={P.primary} anchor="start">l₂</Txt>
      <g {...gv(step, 1, p)}>
        <line x1={180} y1={110} x2={180} y2={230} stroke={P.amber} strokeWidth={2.5} />
        <line x1={180} y1={230} x2={180} y2={218} stroke={P.amber} strokeWidth={5} />
        <Txt x={192} y={176} size={16} fill={P.amber} anchor="start">{d.dist} 厘米</Txt>
      </g>
      <g {...gv(step, 2, p)}>
        <line x1={340} y1={110} x2={340} y2={230} stroke={P.amber} strokeWidth={2.5} strokeDasharray="5 4" />
        <Txt x={352} y={176} size={16} fill={P.amber} anchor="start">{d.dist} 厘米</Txt>
      </g>
      <g {...gv(step, 3, p)}>
        <line x1={60} y1={290} x2={250} y2={290} stroke={P.ink} strokeWidth={3} />
        <line x1={150} y1={270} x2={150} y2={340} stroke={P.ink} strokeWidth={3} />
        <path d="M150 290 L164 290 L164 276" fill="none" stroke={P.green} strokeWidth={2.5} />
        <Txt x={270} y={298} size={17} fill={P.green} anchor="start">互相垂直（90°）</Txt>
      </g>
    </g>
  ),
});

/* ───────────── 24. 平移·旋转·轴对称 ───────────── */
const shapeMotion = S('shape-motion', {
  title: '平移·旋转·轴对称', icon: '🔄', subtitle: '形状、大小不变，只改变位置',
  scenes: (d) => [
    { id: 'sm-1', caption: `点 A 向右平移 ${d.dx} 格：列数增加 ${d.dx}。`, formula: `列 +${d.dx}`, durationMs: 2400 },
    { id: 'sm-2', caption: `再向上平移 ${d.dy} 格：行数增加 ${d.dy}。`, formula: `行 +${d.dy}`, durationMs: 2400 },
    { id: 'sm-3', caption: `平移只改变位置，图形的形状和大小都不变。`, durationMs: 2400 },
    { id: 'sm-4', caption: `旋转是绕一个点转一定角度；轴对称是沿对称轴对折，两边完全重合。`, durationMs: 2400 },
  ],
  Body: ({ d, step, p }) => {
    const cell = 30, x0 = 110, y0 = 70, cols = 10, rows = 6;
    const gx = x0 + Math.min(6, d.dx) * cell, gy = y0 + (rows - Math.min(4, d.dy)) * cell - cell;
    const tri = (bx: number, by: number, color: string, op: number) => (
      <polygon points={`${bx},${by + cell} ${bx + cell},${by + cell} ${bx + cell / 2},${by}`} fill={P.amberSoft} stroke={color} strokeWidth={2.5} opacity={op} />
    );
    return (
      <g>
        {Array.from({ length: cols + 1 }, (_, i) => (
          <line key={`v${i}`} x1={x0 + i * cell} y1={y0} x2={x0 + i * cell} y2={y0 + rows * cell} stroke={P.grid} strokeWidth={1} />
        ))}
        {Array.from({ length: rows + 1 }, (_, i) => (
          <line key={`h${i}`} x1={x0} y1={y0 + i * cell} x2={x0 + cols * cell} y2={y0 + i * cell} stroke={P.grid} strokeWidth={1} />
        ))}
        {tri(x0, y0 + (rows - 1) * cell, P.muted, 0.5)}
        <g {...gv(step, 0, p)}>
          {tri(gx, gy, P.green, 1)}
          <Arrow x1={x0 + cell / 2} y1={y0 + (rows - 1) * cell + cell / 2} x2={gx + cell / 2} y2={gy + cell / 2} color={P.amber} />
        </g>
        <Line y={302} step={step} at={0} p={p} size={17} color={P.primary}>向右平移 {d.dx} 格，列 +{d.dx}</Line>
        <Line y={338} step={step} at={1} p={p} size={17} color={P.amber}>向上平移 {d.dy} 格，行 +{d.dy}</Line>
      </g>
    );
  },
});

/* ───────────── 25. 扇形与圆心角 ───────────── */
const sector = S('sector', {
  title: '扇形与圆心角', icon: '🍕', subtitle: '扇形面积 = n/360 × πr²',
  scenes: (d) => [
    { id: 'se2-1', caption: `扇形是圆的一部分：圆心角 ${d.n}° 占周角 360° 的 ${d.n}/360。`, durationMs: 2400 },
    { id: 'se2-2', caption: `扇形面积 = ${d.n}/360 × 3.14 × ${d.r}² = ${d.area} 平方厘米。`, formula: `${d.n}/360 × 3.14 × ${d.r}² = ${d.area}`, durationMs: 2800 },
    { id: 'se2-3', caption: `弧长 = ${d.n}/180 × 3.14 × ${d.r} = ${d.arc} 厘米。`, formula: `${d.n}/180 × 3.14 × ${d.r} = ${d.arc}`, durationMs: 2600 },
    { id: 'se2-4', caption: `圆心角越大，扇形就越大。`, durationMs: 2200 },
  ],
  Body: ({ d, step, p }) => {
    const cx = 260, cy = 170, R = Math.min(120, 40 + d.r * 8);
    const n = Math.max(0, Math.min(360, d.n));
    const rad = (n * Math.PI) / 180;
    const ex = cx + R * Math.cos(rad), ey = cy - R * Math.sin(rad);
    const large = n > 180 ? 1 : 0;
    return (
      <g>
        <circle cx={cx} cy={cy} r={R} fill={P.primarySoft} stroke={P.primary} strokeWidth={2} />
        <path d={`M${cx} ${cy} L${cx + R} ${cy} A${R} ${R} 0 ${large} 0 ${ex} ${ey} Z`} fill={P.amber} opacity={0.8} stroke={P.amber} strokeWidth={2} />
        <path d={`M${cx + R} ${cy} A${R} ${R} 0 ${large} 0 ${ex} ${ey}`} fill="none" stroke={P.red} strokeWidth={4} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={4} fill={P.ink} />
        <Txt x={cx} y={cy + 24} size={15} fill={P.ink}>{d.n}°</Txt>
        <Line y={330} step={step} at={1} p={p} size={17} color={P.green}>面积 = {d.n}/360 × 3.14 × {d.r}² = {d.area}</Line>
        <Line y={352} step={step} at={2} p={p} size={15} color={P.red}>弧长 = {d.n}/180 × 3.14 × {d.r} = {d.arc}</Line>
      </g>
    );
  },
});

/* ───────────── 26. 圆锥体积 ───────────── */
const coneVolume = S('cone-volume', {
  title: '圆锥体积', icon: '🍦', subtitle: 'V = 1/3 × 底面积 × 高',
  scenes: (d) => [
    { id: 'cv-1', caption: `圆锥的底面半径 ${d.r} 厘米，高 ${d.h} 厘米。`, durationMs: 2200 },
    { id: 'cv-2', caption: `等底等高的圆柱体积 = 3.14 × ${d.r}² × ${d.h} = ${d.cylinder} 立方厘米。`, formula: `3.14 × ${d.r}² × ${d.h} = ${d.cylinder}`, durationMs: 2800 },
    { id: 'cv-3', caption: `圆锥体积是圆柱的 1/3：${d.cylinder} ÷ 3 = ${d.volume} 立方厘米。`, formula: `${d.cylinder} ÷ 3 = ${d.volume}`, durationMs: 2600 },
    { id: 'cv-4', caption: `圆锥体积 = 1/3 × 底面积 × 高。`, formula: `V = 1/3 πr²h`, durationMs: 2200 },
  ],
  Body: ({ d, step, p }) => (
    <g>
      {/* 圆柱 */}
      <ellipse cx={150} cy={100} rx={62} ry={16} fill={P.primarySoft} stroke={P.primary} strokeWidth={2} />
      <line x1={88} y1={100} x2={88} y2={250} stroke={P.primary} strokeWidth={2} />
      <line x1={212} y1={100} x2={212} y2={250} stroke={P.primary} strokeWidth={2} />
      <path d="M88 250 A62 16 0 0 0 212 250" fill="none" stroke={P.primary} strokeWidth={2} />
      <Txt x={150} y={290} size={16} fill={P.primary}>等底等高圆柱</Txt>
      {/* 圆锥 */}
      <polygon points="360,100 296,250 424,250" fill={P.amberSoft} stroke={P.amber} strokeWidth={2.5} />
      <ellipse cx={360} cy={250} rx={64} ry={16} fill="none" stroke={P.amber} strokeWidth={2} />
      <line x1={360} y1={100} x2={360} y2={250} stroke={P.green} strokeWidth={2} strokeDasharray="5 4" />
      <Txt x={372} y={180} size={15} fill={P.green} anchor="start">h={F(d.h)}</Txt>
      <Txt x={360} y={290} size={16} fill={P.amber}>圆锥（r={F(d.r)}）</Txt>
      <g {...gv(step, 2, p)}>
        <rect x={130} y={308} width={260} height={42} rx={10} fill={P.greenSoft} stroke={P.green} strokeWidth={1.5} />
        <Txt x={260} y={335} size={19} fill={P.green} weight={700}>V = 1/3 × {d.cylinder} = {d.volume}</Txt>
      </g>
    </g>
  ),
});

/* ───────────── 27. 比例尺 ───────────── */
const scale = S('scale', {
  title: '比例尺', icon: '🗺️', subtitle: '实际距离 = 图上距离 × 比例尺的分母',
  scenes: (d) => [
    { id: 'sc2-1', caption: `比例尺 1:${d.denom} 表示图上 1 厘米相当于实际 ${d.denom} 厘米。`, formula: `1 : ${d.denom}`, durationMs: 2600 },
    { id: 'sc2-2', caption: `图上 ${d.map} 厘米 → 实际 ${d.map} × ${d.denom} = ${d.map * d.denom} 厘米。`, formula: `${d.map} × ${d.denom} = ${d.map * d.denom}`, durationMs: 2600 },
    { id: 'sc2-3', caption: `${d.map * d.denom} 厘米 ÷ 100 = ${d.realM} 米。`, formula: `${d.map * d.denom} ÷ 100 = ${d.realM}`, durationMs: 2400 },
    { id: 'sc2-4', caption: `所以两地的实际距离是 ${d.realM} 米。`, formula: `实际 = ${d.realM} 米`, durationMs: 2200 },
  ],
  Body: ({ d, step, p }) => (
    <g>
      <line x1={80} y1={110} x2={200} y2={110} stroke={P.primary} strokeWidth={4} strokeLinecap="round" />
      <circle cx={80} cy={110} r={5} fill={P.primary} />
      <circle cx={200} cy={110} r={5} fill={P.primary} />
      <Txt x={140} y={94} size={16} fill={P.primary}>图上 {d.map} cm</Txt>
      <Txt x={260} y={116} size={22} fill={P.muted}>×{d.denom}</Txt>
      <g {...gv(step, 1, p)}>
        <line x1={330} y1={110} x2={470} y2={110} stroke={P.green} strokeWidth={5} strokeLinecap="round" />
        <Txt x={400} y={94} size={16} fill={P.green}>实际 {d.map * d.denom} cm</Txt>
      </g>
      <Chip x={260} y={180} w={300} step={step} at={0} p={p}>比例尺 1 : {d.denom}</Chip>
      <Chip x={260} y={240} w={360} step={step} at={2} p={p} fill={P.amberSoft} stroke={P.amber} color={P.amber}>{d.map * d.denom} cm ÷ 100 = {d.realM} m</Chip>
      <g {...gv(step, 3, p)}>
        <Chip x={260} y={302} w={300} fill={P.greenSoft} stroke={P.green} color={P.green}>实际距离 = {d.realM} 米</Chip>
      </g>
    </g>
  ),
});

/* ───────────── 28. 扇形统计图 ───────────── */
const pieChart = S('pie-chart', {
  title: '扇形统计图', icon: '🥧', subtitle: '圆心角 = 百分比 × 360°',
  scenes: (d) => [
    { id: 'pc2-1', caption: `总数 = ${d.v1} + ${d.v2} + ${d.v3} = ${d.total}。`, formula: `${d.total}`, durationMs: 2200 },
    { id: 'pc2-2', caption: `A 占 ${d.v1}/${d.total} ≈ ${d.pct1}%。`, formula: `${d.v1} ÷ ${d.total} × 100% = ${d.pct1}%`, durationMs: 2600 },
    { id: 'pc2-3', caption: `A 的圆心角 = ${d.pct1}% × 360° ≈ ${d.angle1}°。`, formula: `${d.pct1}% × 360° = ${d.angle1}°`, durationMs: 2600 },
    { id: 'pc2-4', caption: `扇形统计图表示各部分数量与总数之间的关系。`, durationMs: 2200 },
  ],
  Body: ({ d, step, p }) => {
    const cx = 160, cy = 170, R = 105;
    const tot = Math.max(1, d.total);
    const parts = [d.v1, d.v2, d.v3].map((v) => (v / tot) * Math.PI * 2);
    const colors = [P.amber, P.primary, P.green];
    let a0 = -Math.PI / 2;
    const arcs = parts.map((a, i) => {
      const a1 = a0 + a;
      const x0 = cx + R * Math.cos(a0), y0 = cy + R * Math.sin(a0);
      const x1 = cx + R * Math.cos(a1), y1 = cy + R * Math.sin(a1);
      const large = a > Math.PI ? 1 : 0;
      const path = `M${cx} ${cy} L${x0} ${y0} A${R} ${R} 0 ${large} 1 ${x1} ${y1} Z`;
      a0 = a1;
      return <path key={i} d={path} fill={colors[i]} opacity={i === 0 ? 0.9 : 0.55} stroke={P.white} strokeWidth={2} />;
    });
    const labels = ['A', 'B', 'C'];
    return (
      <g>
        {arcs}
        {[d.v1, d.v2, d.v3].map((v, i) => (
          <Txt key={i} x={410} y={100 + i * 44} size={17} fill={colors[i]} anchor="start">{labels[i]}：{F(v)}（{Math.round((v / tot) * 100)}%）</Txt>
        ))}
        <Line y={258} step={step} at={2} p={p} size={18} color={P.ink}>A 的圆心角 = {d.pct1}% × 360° = {d.angle1}°</Line>
        <Line y={300} step={step} at={0} p={p} size={16} color={P.muted}>总数 = {d.total}</Line>
        <Line y={334} step={step} at={3} p={p} size={15} color={P.muted}>扇形统计图：部分与整体的关系</Line>
      </g>
    );
  },
});

/* ───────────── 29. 可能性与简单概率 ───────────── */
const probabilityBasic = S('probability-basic-primary', {
  title: '可能性与简单概率', icon: '🎲', subtitle: '可能性 = 符合条件的结果数 ÷ 所有结果数',
  scenes: (d) => [
    { id: 'pb-1', caption: `袋子里有 ${d.red} 个红球、${d.blue} 个蓝球，一共 ${d.total} 个。`, durationMs: 2200 },
    { id: 'pb-2', caption: `摸到红球的可能结果有 ${d.red} 种，所有可能的结果有 ${d.total} 种。`, durationMs: 2400 },
    { id: 'pb-3', caption: `可能性 = ${d.red} ÷ ${d.total} ≈ ${d.pRed}%。`, formula: `${d.red} ÷ ${d.total} = ${d.pRed}%`, durationMs: 2600 },
    { id: 'pb-4', caption: `哪种球的数量多，摸到哪种球的可能性就大。`, durationMs: 2200 },
  ],
  Body: ({ d, step, p }) => {
    const red = Math.max(0, Math.round(d.red)), blue = Math.max(0, Math.round(d.blue));
    const balls: { c: string; i: number }[] = [];
    for (let i = 0; i < red; i++) balls.push({ c: P.red, i });
    for (let i = 0; i < blue; i++) balls.push({ c: P.primary, i: red + i });
    return (
      <g>
        {balls.map((b) => (
          <circle key={b.i} cx={80 + (b.i % 8) * 46} cy={b.i < 8 ? 96 : 146} r={17} fill={b.c} opacity={0.85} />
        ))}
        <Chip x={260} y={224} w={380} step={step} at={2} p={p} fill={P.amberSoft} stroke={P.amber} color={P.amber}>P(红) = {d.red} ÷ {d.total} ≈ {d.pRed}%</Chip>
        <Line y={290} step={step} at={0} p={p} size={16} color={P.muted}>红球 {d.red} 个 · 蓝球 {d.blue} 个 · 一共 {d.total} 个</Line>
        <Line y={330} step={step} at={3} p={p} size={16} color={P.green}>数量越多 → 摸到的可能性越大</Line>
      </g>
    );
  },
});

/* ───────────── 30. 找次品（天平称重） ───────────── */
const weighing = S('weighing', {
  title: '找次品（天平称重）', icon: '⚖️', subtitle: '尽量平均分成 3 份，每次缩小到 1/3',
  scenes: (d) => [
    { id: 'wg-1', caption: `把 ${d.n} 个零件尽量平均分成 3 份，每份约 ${d.firstPart} 个。`, durationMs: 2400 },
    { id: 'wg-2', caption: `天平两边各放 1 份：平衡 → 次品在剩下的 1 份；不平衡 → 次品在轻的那 1 份。`, durationMs: 2600 },
    { id: 'wg-3', caption: `每称一次，范围缩小到原来的 1/3。`, durationMs: 2200 },
    { id: 'wg-4', caption: `${d.n} 个零件至少称 ${d.times} 次能保证找出次品。`, formula: `${d.n} 个 → 至少 ${d.times} 次`, durationMs: 2400 },
  ],
  Body: ({ d, step, p }) => {
    const n = Math.max(1, Math.round(d.n));
    const base = Math.floor(n / 3), rem = n % 3;
    const p1 = base + (rem > 0 ? 1 : 0), p2 = base + (rem > 1 ? 1 : 0), p3 = base;
    return (
      <g>
        <rect x={70} y={80} width={110} height={70} rx={12} fill={P.primarySoft} stroke={P.primary} strokeWidth={2} />
        <rect x={205} y={80} width={110} height={70} rx={12} fill={P.primarySoft} stroke={P.primary} strokeWidth={2} />
        <rect x={340} y={80} width={110} height={70} rx={12} fill={P.amberSoft} stroke={P.amber} strokeWidth={2} />
        <Txt x={125} y={122} size={20} fill={P.primary} weight={700}>① {p1} 个</Txt>
        <Txt x={260} y={122} size={20} fill={P.primary} weight={700}>② {p2} 个</Txt>
        <Txt x={395} y={122} size={20} fill={P.amber} weight={700}>③ {p3} 个</Txt>
        <Line y={190} step={step} at={1} p={p} size={17} color={P.primary}>称 ① 和 ②：平衡看 ③，不平衡看向上翘的那份</Line>
        <Chip x={260} y={250} w={330} step={step} at={2} p={p} fill={P.amberSoft} stroke={P.amber} color={P.amber}>{n} 个 → 每次缩小到 1/3</Chip>
        <g {...gv(step, 3, p)}>
          <rect x={140} y={290} width={240} height={46} rx={12} fill={P.greenSoft} stroke={P.green} strokeWidth={1.5} />
          <Txt x={260} y={320} size={21} fill={P.green} weight={700}>至少称 {d.times} 次</Txt>
        </g>
      </g>
    );
  },
});

/* ───────────── 31. 优化问题（烙饼·沏茶·田忌赛马） ───────────── */
const optimization = S('optimization', {
  title: '优化问题（烙饼·沏茶·田忌赛马）', icon: '🥞', subtitle: '能同时做的事同时做',
  scenes: (d) => [
    { id: 'op-1', caption: `一口锅一次最多烙 2 张饼，每面要烙 ${d.t} 分钟。`, durationMs: 2200 },
    { id: 'op-2', caption: `${d.n} 张饼一共 ${d.faces} 个面，锅里每次能烙 2 个面。`, formula: `${d.n} × 2 = ${d.faces} 个面`, durationMs: 2400 },
    { id: 'op-3', caption: d.n === 1 ? `只有 1 张饼：两面各 ${d.t} 分钟，最少 ${d.time} 分钟。` : `最少需要 ${d.n} 次 × ${d.t} 分钟 = ${d.time} 分钟。`, formula: `${d.n} × ${d.t} = ${d.time} 分钟`, durationMs: 2600 },
    { id: 'op-4', caption: `秘诀：锅里尽量不空着——能同时做的事同时做。`, durationMs: 2200 },
  ],
  Body: ({ d, step, p }) => {
    const n = Math.max(1, Math.round(d.n));
    return (
      <g>
        <ellipse cx={260} cy={140} rx={150} ry={62} fill={P.primarySoft} stroke={P.ink} strokeWidth={3} />
        <ellipse cx={200} cy={140} rx={48} ry={40} fill={P.amberSoft} stroke={P.amber} strokeWidth={2} />
        {n >= 2 ? <ellipse cx={320} cy={140} rx={48} ry={40} fill={P.amberSoft} stroke={P.amber} strokeWidth={2} /> : null}
        <Txt x={200} y={146} size={15} fill={P.amber}>饼 1</Txt>
        {n >= 2 ? <Txt x={320} y={146} size={15} fill={P.amber}>饼 2</Txt> : null}
        <Txt x={260} y={232} size={17} fill={P.muted}>一口锅 · 一次最多 2 张 · 每面 {F(d.t)} 分钟</Txt>
        <Chip x={260} y={276} w={360} step={step} at={2} p={p} fill={P.greenSoft} stroke={P.green} color={P.green}>最少 {d.time} 分钟（共 {d.faces} 个面）</Chip>
        <Line y={334} step={step} at={3} p={p} size={16} color={P.muted}>能同时做的事同时做 → 省时间</Line>
      </g>
    );
  },
});

export const pr1Specs: Record<string, StoryboardSpec> = Object.fromEntries([
  decimalAddSub, negativeNumber, sequenceSum, periodProblem, permutationCombination, concentration,
  parallelPerpendicular, shapeMotion, sector, coneVolume, scale, pieChart, probabilityBasic, weighing, optimization,
]);
