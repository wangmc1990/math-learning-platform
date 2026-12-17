'use client';

import React from 'react';
import type { Scene, StoryboardSpec } from '../types';
import { pSpec, gv, Chip, Line, Arrow, Frac, P, Txt, F, type D } from './kit';

const S = (id: string, cfg: Omit<Parameters<typeof pSpec>[0], 'id'>): [string, StoryboardSpec] => pSpec({ ...cfg, id });

/* ───────────── 1. 四则混合运算与运算顺序 ───────────── */
const mixedOperations = S('mixed-operations', {
  title: '四则混合运算与运算顺序', icon: '🧮', subtitle: '先乘除，后加减；从左到右',
  scenes: (d) => [
    { id: 'mx-1', caption: `先看式子：${d.a} + ${d.b} × ${d.c} − ${d.d}。有加、减、乘，先算乘法。`, formula: `${d.a} + ${d.b} × ${d.c} − ${d.d}`, durationMs: 2200 },
    { id: 'mx-2', caption: `先算乘法：${d.b} × ${d.c} = ${d.mul}。`, formula: `${d.b} × ${d.c} = ${d.mul}`, durationMs: 2200 },
    { id: 'mx-3', caption: `再从左到右算加减：${d.a} + ${d.mul} = ${d.add}，${d.add} − ${d.d} = ${d.result}。`, formula: `${d.a} + ${d.mul} − ${d.d} = ${d.result}`, durationMs: 2800 },
    { id: 'mx-4', caption: `所以 ${d.a} + ${d.b} × ${d.c} − ${d.d} = ${d.result}；有括号时要先算括号里面的。`, formula: `= ${d.result}`, durationMs: 2400 },
  ],
  Body: ({ d, step, p }) => (
    <g>
      <Txt x={260} y={72} size={30} weight={700} fill={P.ink}>{d.a} + {d.b} × {d.c} − {d.d}</Txt>
      <Chip x={260} y={136} w={330} step={step} at={1} p={p}>先算乘法：{d.b} × {d.c} = {d.mul}</Chip>
      <Chip x={260} y={198} w={360} step={step} at={2} p={p} fill={P.amberSoft} stroke={P.amber} color={P.amber}>再算加法：{d.a} + {d.mul} = {d.add}</Chip>
      <Chip x={260} y={260} w={360} step={step} at={2} p={p} fill={P.amberSoft} stroke={P.amber} color={P.amber}>最后减法：{d.add} − {d.d} = {d.result}</Chip>
      <g {...gv(step, 3, p)}>
        <rect x={130} y={292} width={260} height={48} rx={12} fill={P.greenSoft} stroke={P.green} strokeWidth={1.5} />
        <Txt x={260} y={324} size={24} fill={P.green} weight={700}>结果 = {d.result}</Txt>
      </g>
    </g>
  ),
});

/* ───────────── 2. 运算定律与简便计算 ───────────── */
const operationLaws = S('operation-laws', {
  title: '运算定律与简便计算', icon: '⚡', subtitle: '99 = 100 − 1，乘法分配律凑整',
  scenes: (d) => [
    { id: 'ol-1', caption: `计算 99 × ${d.n} 直接乘比较麻烦，把 99 看成 100 − 1。`, formula: `99 × ${d.n} = (100 − 1) × ${d.n}`, durationMs: 2400 },
    { id: 'ol-2', caption: `根据乘法分配律：＝ 100 × ${d.n} − 1 × ${d.n}。`, formula: `= 100 × ${d.n} − ${d.n}`, durationMs: 2400 },
    { id: 'ol-3', caption: `100 × ${d.n} = ${d.hundred}，再减去 ${d.n}。`, formula: `= ${d.hundred} − ${d.n}`, durationMs: 2200 },
    { id: 'ol-4', caption: `所以 99 × ${d.n} = ${d.result}。`, formula: `= ${d.result}`, durationMs: 2200 },
  ],
  Body: ({ d, step, p }) => (
    <g>
      <Txt x={260} y={70} size={30} weight={700} fill={P.ink}>99 × {d.n}</Txt>
      <Chip x={260} y={134} w={380} step={step} at={1} p={p}>(100 − 1) × {d.n}</Chip>
      <Chip x={260} y={196} w={400} step={step} at={1} p={p} fill={P.amberSoft} stroke={P.amber} color={P.amber}>100 × {d.n} = {d.hundred}</Chip>
      <Chip x={260} y={258} w={360} step={step} at={2} p={p} fill={P.amberSoft} stroke={P.amber} color={P.amber}>{d.hundred} − {d.n} = {d.result}</Chip>
      <g {...gv(step, 3, p)}>
        <rect x={130} y={292} width={260} height={48} rx={12} fill={P.greenSoft} stroke={P.green} strokeWidth={1.5} />
        <Txt x={260} y={324} size={24} fill={P.green} weight={700}>答案 = {d.result}</Txt>
      </g>
    </g>
  ),
});

/* ───────────── 3. 小数的意义与性质 ───────────── */
const decimalMeaning = S('decimal-meaning', {
  title: '小数的意义与性质', icon: '🔢', subtitle: '小数点移动 → 扩大或缩小 10 倍',
  scenes: (d) => [
    { id: 'dm-1', caption: `小数 ${d.a}.${d.b}：个位是 ${d.a}，十分位是 ${d.b}，表示 ${d.a} 个 1 和 ${d.b} 个 0.1。`, formula: `${d.a}.${d.b} = ${d.a} + ${d.b} × 0.1`, durationMs: 2600 },
    { id: 'dm-2', caption: `小数点向右移动 ${d.mv} 位，扩大到原来的 ${Math.pow(10, d.mv)} 倍：${d.value} → ${d.right}。`, formula: `${d.value} × ${Math.pow(10, d.mv)} = ${d.right}`, durationMs: 2600 },
    { id: 'dm-3', caption: `小数点向左移动 ${d.mv} 位，缩小到原来的 1/${Math.pow(10, d.mv)}：${d.value} → ${d.left}。`, formula: `${d.value} ÷ ${Math.pow(10, d.mv)} = ${d.left}`, durationMs: 2600 },
    { id: 'dm-4', caption: `小数末尾添上 0 或去掉 0，小数的大小不变，比如 ${d.a}.${d.b} = ${d.a}.${d.b}0。`, durationMs: 2200 },
  ],
  Body: ({ d, step, p }) => (
    <g>
      <rect x={190} y={60} width={140} height={70} rx={14} fill={P.primarySoft} stroke={P.primary} strokeWidth={2} />
      <Txt x={260} y={110} size={40} weight={800} fill={P.primary}>{d.a}.{d.b}</Txt>
      <Line y={168} step={step} at={0} p={p} size={16} color={P.muted}>个位 {d.a} · 十分位 {d.b}</Line>
      <g {...gv(step, 1, p)}>
        <Arrow x1={340} y1={95} x2={430} y2={95} color={P.green} />
        <Txt x={445} y={82} size={15} fill={P.green} anchor="start">右移 {d.mv} 位</Txt>
        <Chip x={260} y={200} w={340} fill={P.greenSoft} stroke={P.green} color={P.green}>→ {d.right}</Chip>
      </g>
      <g {...gv(step, 2, p)}>
        <Arrow x1={180} y1={95} x2={90} y2={95} color={P.amber} />
        <Txt x={75} y={82} size={15} fill={P.amber} anchor="end">左移 {d.mv} 位</Txt>
        <Chip x={260} y={256} w={340} fill={P.amberSoft} stroke={P.amber} color={P.amber}>→ {d.left}</Chip>
      </g>
      <Line y={320} step={step} at={3} p={p} size={17} color={P.muted}>末尾添 0 或去 0，大小不变</Line>
    </g>
  ),
});

/* ───────────── 4. 小数乘法与除法 ───────────── */
const decimalMulDiv = S('decimal-mul-div', {
  title: '小数乘法与除法', icon: '✖️', subtitle: '先按整数算，再点小数点',
  scenes: (d) => [
    { id: 'dd-1', caption: `计算 ${F(d.x)} × ${F(d.y)}：先不管小数点，按整数 ${d.A} × ${d.B} 来算。`, formula: `${d.A} × ${d.B}`, durationMs: 2400 },
    { id: 'dd-2', caption: `整数相乘：${d.A} × ${d.B} = ${d.intMul}。`, formula: `${d.A} × ${d.B} = ${d.intMul}`, durationMs: 2200 },
    { id: 'dd-3', caption: `两个因数一共有 2 位小数，积也要有 2 位小数：${d.intMul} → ${d.result}。`, formula: `${d.intMul} ÷ 100 = ${d.result}`, durationMs: 2600 },
    { id: 'dd-4', caption: `小数除法：除数是小数，先把除数转化成整数，如 1.2 ÷ 0.4 = 12 ÷ 4 = 3。`, durationMs: 2400 },
  ],
  Body: ({ d, step, p }) => (
    <g>
      <Txt x={260} y={70} size={30} weight={700} fill={P.ink}>{F(d.x)} × {F(d.y)}</Txt>
      <Line y={112} step={step} at={0} p={p} size={18} color={P.muted}>先看成 {d.A} × {d.B}</Line>
      <Chip x={260} y={160} w={320} step={step} at={1} p={p}>{d.A} × {d.B} = {d.intMul}</Chip>
      <Line y={210} step={step} at={2} p={p} size={17} color={P.muted}>两个因数共有 2 位小数 → 积点 2 位</Line>
      <g {...gv(step, 2, p)}>
        <rect x={130} y={226} width={260} height={48} rx={12} fill={P.greenSoft} stroke={P.green} strokeWidth={1.5} />
        <Txt x={260} y={258} size={24} fill={P.green} weight={700}>{F(d.x)} × {F(d.y)} = {d.result}</Txt>
      </g>
      <Line y={314} step={step} at={3} p={p} size={16} color={P.amber}>小数除法：1.2 ÷ 0.4 = 12 ÷ 4 = 3</Line>
    </g>
  ),
});

/* ───────────── 5. 因数与倍数 ───────────── */
const factorsMultiples = S('factors-multiples', {
  title: '因数与倍数', icon: '🔗', subtitle: '短除法：最大公因数与最小公倍数',
  scenes: (d) => [
    { id: 'fm-1', caption: `求 ${d.n} 和 ${d.m} 的最大公因数和最小公倍数。先找它们公有的因数。`, durationMs: 2400 },
    { id: 'fm-2', caption: `最大公因数（公有因数的乘积）是 ${d.g}。`, formula: `(${d.n}, ${d.m}) = ${d.g}`, durationMs: 2400 },
    { id: 'fm-3', caption: `最小公倍数 = 最大公因数 × 剩下的商 = ${d.l}。`, formula: `[${d.n}, ${d.m}] = ${d.l}`, durationMs: 2400 },
    { id: 'fm-4', caption: `2、3、5 的倍数特征：看个位判 2 和 5，看各位数字之和判 3。`, durationMs: 2400 },
  ],
  Body: ({ d, step, p }) => (
    <g>
      <Txt x={260} y={76} size={32} weight={700} fill={P.ink}>{d.n}　和　{d.m}</Txt>
      <Chip x={160} y={160} w={200} step={step} at={1} p={p} fill={P.greenSoft} stroke={P.green} color={P.green}>最大公因数 = {d.g}</Chip>
      <Chip x={370} y={160} w={200} step={step} at={2} p={p} fill={P.amberSoft} stroke={P.amber} color={P.amber}>最小公倍数 = {d.l}</Chip>
      <Line y={236} step={step} at={2} p={p} size={17} color={P.muted}>{d.n} = {d.g} × {d.n / d.g}　　{d.m} = {d.g} × {d.m / d.g}</Line>
      <Line y={286} step={step} at={3} p={p} size={17} color={P.primary}>个位 0/2/4/6/8 → 2 的倍数 · 数字和 → 3 的倍数 · 个位 0/5 → 5 的倍数</Line>
    </g>
  ),
});

/* ───────────── 6. 分数意义与加减法 ───────────── */
const fractionAddSub = S('fraction-add-sub', {
  title: '分数意义与加减法', icon: '½', subtitle: '异分母：先通分，再加减，最后约分',
  scenes: (d) => [
    { id: 'fa-1', caption: `${d.n1}/${d.d1} + ${d.n2}/${d.d2}：分母不同，先通分。公分母 = ${d.lcmD}。`, formula: `[${d.d1}, ${d.d2}] = ${d.lcmD}`, durationMs: 2600 },
    { id: 'fa-2', caption: `通分：${d.n1}/${d.d1} = ${d.a1}/${d.lcmD}，${d.n2}/${d.d2} = ${d.a2}/${d.lcmD}。`, formula: `${d.a1}/${d.lcmD} + ${d.a2}/${d.lcmD}`, durationMs: 2600 },
    { id: 'fa-3', caption: `分母不变，分子相加：${d.a1} + ${d.a2} = ${d.num0}，得 ${d.num0}/${d.lcmD}。`, formula: `${d.a1} + ${d.a2} = ${d.num0}`, durationMs: 2400 },
    { id: 'fa-4', caption: `约分后：${d.n1}/${d.d1} + ${d.n2}/${d.d2} = ${d.num}/${d.den}。`, formula: `= ${d.num}/${d.den}`, durationMs: 2400 },
  ],
  Body: ({ d, step, p }) => (
    <g>
      <g {...gv(step, 0, p)}>
        <Frac x={130} y={120} n={d.n1} d={d.d1} />
        <Txt x={180} y={120} size={28} fill={P.ink}>+</Txt>
        <Frac x={230} y={120} n={d.n2} d={d.d2} />
        <Txt x={282} y={120} size={28} fill={P.muted}>=</Txt>
        <Frac x={330} y={120} n="?" d="?" color={P.muted} />
      </g>
      <g {...gv(step, 1, p)}>
        <Frac x={130} y={230} n={d.a1} d={d.lcmD} color={P.primary} />
        <Txt x={180} y={230} size={26} fill={P.ink}>+</Txt>
        <Frac x={230} y={230} n={d.a2} d={d.lcmD} color={P.primary} />
        <Txt x={285} y={230} size={22} fill={P.muted}>= 公分母 {d.lcmD}</Txt>
      </g>
      <g {...gv(step, 3, p)}>
        <Frac x={420} y={230} n={d.num} d={d.den} color={P.green} />
        <rect x={385} y={165} width={70} height={110} rx={10} fill="none" stroke={P.green} strokeWidth={2} />
      </g>
      <Line y={322} step={step} at={2} p={p} size={18} color={P.amber}>分子相加：{d.a1} + {d.a2} = {d.num0}</Line>
    </g>
  ),
});

/* ───────────── 7. 分数乘法与除法 ───────────── */
const fractionMulDiv = S('fraction-mul-div', {
  title: '分数乘法与除法', icon: '➗', subtitle: '分子乘分子、分母乘分母；除以一个数 = 乘倒数',
  scenes: (d) => [
    { id: 'fd-1', caption: `分数乘分数：分子乘分子，分母乘分母：${d.n1}/${d.d1} × ${d.n2}/${d.d2} = ${d.pn}/${d.pd}。`, formula: `${d.n1}×${d.n2} / ${d.d1}×${d.d2}`, durationMs: 2600 },
    { id: 'fd-2', caption: `约分后，积是 ${d.mulNum}/${d.mulDen}。`, formula: `= ${d.mulNum}/${d.mulDen}`, durationMs: 2400 },
    { id: 'fd-3', caption: `除以一个数等于乘它的倒数：${d.n1}/${d.d1} ÷ ${d.n2}/${d.d2} = ${d.n1}/${d.d1} × ${d.d2}/${d.n2} = ${d.dn}/${d.dd}。`, formula: `${d.n1}×${d.d2} / ${d.d1}×${d.n2}`, durationMs: 2800 },
    { id: 'fd-4', caption: `约分后，商是 ${d.divNum}/${d.divDen}。`, formula: `= ${d.divNum}/${d.divDen}`, durationMs: 2400 },
  ],
  Body: ({ d, step, p }) => (
    <g>
      <g {...gv(step, 0, p)}>
        <Frac x={110} y={110} n={d.n1} d={d.d1} />
        <Txt x={150} y={110} size={26}>×</Txt>
        <Frac x={190} y={110} n={d.n2} d={d.d2} />
        <Txt x={235} y={110} size={26}>=</Txt>
        <g {...gv(step, 1, p)}>
          <Frac x={290} y={110} n={d.mulNum} d={d.mulDen} color={P.green} />
        </g>
      </g>
      <g {...gv(step, 2, p)}>
        <Frac x={130} y={265} n={d.n1} d={d.d1} />
        <Txt x={172} y={265} size={26}>÷</Txt>
        <Frac x={214} y={265} n={d.n2} d={d.d2} />
        <Txt x={258} y={265} size={26}>=</Txt>
        <Frac x={302} y={265} n={d.n1} d={d.d1} />
        <Txt x={342} y={265} size={26}>×</Txt>
        <Frac x={386} y={265} n={d.d2} d={d.n2} />
        <Txt x={425} y={265} size={26}>=</Txt>
        <g {...gv(step, 3, p)}>
          <Frac x={468} y={265} n={d.divNum} d={d.divDen} color={P.green} size={20} />
        </g>
      </g>
    </g>
  ),
});

/* ───────────── 8. 比与按比例分配 ───────────── */
const ratioAllocation = S('ratio-allocation', {
  title: '比与按比例分配', icon: '⚖️', subtitle: '总份数 → 每份 → 各部分',
  scenes: (d) => [
    { id: 'ra-1', caption: `把 ${d.total} 按 ${d.a} : ${d.b} 分给甲、乙，一共 ${d.a} + ${d.b} = ${d.parts} 份。`, formula: `${d.a} + ${d.b} = ${d.parts}`, durationMs: 2400 },
    { id: 'ra-2', caption: `每份 = 总量 ÷ 总份数 = ${d.total} ÷ ${d.parts} = ${d.unit}。`, formula: `${d.total} ÷ ${d.parts} = ${d.unit}`, durationMs: 2400 },
    { id: 'ra-3', caption: `甲得 ${d.unit} × ${d.a} = ${d.partA}，乙得 ${d.unit} × ${d.b} = ${d.partB}。`, formula: `甲 ${d.partA} · 乙 ${d.partB}`, durationMs: 2600 },
    { id: 'ra-4', caption: `验算：${d.partA} + ${d.partB} = ${d.total}，正好分完。`, formula: `${d.partA} + ${d.partB} = ${d.total}`, durationMs: 2200 },
  ],
  Body: ({ d, step, p }) => {
    const W = 400, x0 = 60, y = 150, h = 46;
    const a = Math.max(1, d.a), b = Math.max(1, d.b);
    const wa = (W * a) / (a + b), wb = W - wa;
    return (
      <g>
        <Txt x={260} y={80} size={28} weight={700} fill={P.ink}>{d.total} 按 {a} : {b} 分</Txt>
        <rect x={x0} y={y} width={wa} height={h} rx={6} fill={P.primarySoft} stroke={P.primary} strokeWidth={2} />
        <rect x={x0 + wa} y={y} width={wb} height={h} rx={6} fill={P.amberSoft} stroke={P.amber} strokeWidth={2} />
        <Txt x={x0 + wa / 2} y={y + 30} size={20} fill={P.primary} weight={700}>甲 {d.partA}</Txt>
        <Txt x={x0 + wa + wb / 2} y={y + 30} size={20} fill={P.amber} weight={700}>乙 {d.partB}</Txt>
        <Line y={232} step={step} at={1} p={p} size={19} color={P.muted}>总份数 {d.parts} 份 · 每份 {d.unit}</Line>
        <Line y={282} step={step} at={2} p={p} size={18} color={P.green}>甲 {d.partA} · 乙 {d.partB}（合起来 {d.total}）</Line>
      </g>
    );
  },
});

/* ───────────── 9. 百分数应用（折扣·利率·税率） ───────────── */
const percentageApp = S('percentage-app', {
  title: '百分数应用（折扣·利率·税率）', icon: '％', subtitle: '几折 = 百分之几十',
  scenes: (d) => [
    { id: 'pa-1', caption: `打 ${d.disc} 折，就是按原价的 ${d.rate}% 卖。`, formula: `${d.disc} 折 = ${d.rate}%`, durationMs: 2200 },
    { id: 'pa-2', caption: `现价 = 原价 × ${d.rate}% = ${d.price} × ${d.rate}% = ${d.current} 元。`, formula: `${d.price} × ${d.rate}% = ${d.current}`, durationMs: 2600 },
    { id: 'pa-3', caption: `便宜了：${d.price} − ${d.current} = ${d.saved} 元。`, formula: `${d.price} − ${d.current} = ${d.saved}`, durationMs: 2400 },
    { id: 'pa-4', caption: `利息 = 本金 × 利率 × 存期，应纳税额 = 收入 × 税率，都是求一个数的百分之几。`, durationMs: 2400 },
  ],
  Body: ({ d, step, p }) => (
    <g>
      <Chip x={140} y={100} w={170} step={step} at={0} p={p} fill={P.primarySoft} stroke={P.primary}>原价 {d.price} 元</Chip>
      <g {...gv(step, 1, p)}>
        <Arrow x1={228} y1={100} x2={292} y2={100} color={P.muted} />
        <Txt x={260} y={86} size={15} fill={P.amber}>{d.disc} 折</Txt>
        <Chip x={380} y={100} w={170} fill={P.greenSoft} stroke={P.green} color={P.green}>现价 {d.current} 元</Chip>
      </g>
      <Line y={180} step={step} at={1} p={p} size={19} color={P.ink}>{d.price} × {d.rate}% = {d.current}</Line>
      <Chip x={260} y={244} w={300} step={step} at={2} p={p} fill={P.amberSoft} stroke={P.amber} color={P.amber}>便宜了 {d.saved} 元</Chip>
      <Line y={316} step={step} at={3} p={p} size={16} color={P.muted}>利息 = 本金 × 利率 × 存期</Line>
    </g>
  ),
});

/* ───────────── 10. 简易方程与列方程解应用题 ───────────── */
const simpleEquation = S('simple-equation', {
  title: '简易方程与列方程解应用题', icon: '⚖️', subtitle: '等式两边同时减、同时除',
  scenes: (d) => [
    { id: 'se-1', caption: `解方程 ${d.a}x + ${d.b} = ${d.c}：先让 ${d.a}x 单独留在左边。`, formula: `${d.a}x + ${d.b} = ${d.c}`, durationMs: 2400 },
    { id: 'se-2', caption: `两边同时减 ${d.b}：${d.a}x = ${d.c} − ${d.b} = ${d.ax}。`, formula: `${d.a}x = ${d.ax}`, durationMs: 2600 },
    { id: 'se-3', caption: `两边同时除以 ${d.a}：x = ${d.ax} ÷ ${d.a} = ${d.x}。`, formula: `x = ${d.x}`, durationMs: 2400 },
    { id: 'se-4', caption: `检验：${d.a} × ${d.x} + ${d.b} = ${d.c}，等式成立。`, formula: `${d.a} × ${d.x} + ${d.b} = ${d.c}`, durationMs: 2400 },
  ],
  Body: ({ d, step, p }) => (
    <g>
      <Txt x={260} y={84} size={32} weight={700} fill={P.ink}>{d.a}x + {d.b} = {d.c}</Txt>
      <g {...gv(step, 1, p)}>
        <Txt x={260} y={150} size={28} fill={P.ink}>两边同时减 {d.b}</Txt>
        <Txt x={260} y={200} size={30} weight={700} fill={P.primary}>{d.a}x = {d.ax}</Txt>
      </g>
      <g {...gv(step, 2, p)}>
        <Txt x={260} y={256} size={26} fill={P.ink}>两边同时除以 {d.a}</Txt>
        <rect x={170} y={276} width={180} height={50} rx={12} fill={P.greenSoft} stroke={P.green} strokeWidth={1.5} />
        <Txt x={260} y={310} size={28} fill={P.green} weight={700}>x = {d.x}</Txt>
      </g>
      <Line y={348} step={step} at={3} p={p} size={15} color={P.muted}>检验：{d.a} × {d.x} + {d.b} = {d.c} ✓</Line>
    </g>
  ),
});

/* ───────────── 11. 周长与面积（长方形·正方形） ───────────── */
const perimeterArea = S('perimeter-area', {
  title: '周长与面积（长方形·正方形）', icon: '▭', subtitle: '周长 =（长 + 宽）× 2；面积 = 长 × 宽',
  scenes: (d) => [
    { id: 'pa2-1', caption: `长方形长 ${d.L} 米、宽 ${d.W} 米。周长是绕图形一周的长度。`, durationMs: 2200 },
    { id: 'pa2-2', caption: `周长 =（长 + 宽）× 2 =（${d.L} + ${d.W}）× 2 = ${d.perimeter} 米。`, formula: `(${d.L} + ${d.W}) × 2 = ${d.perimeter}`, durationMs: 2600 },
    { id: 'pa2-3', caption: `面积 = 长 × 宽 = ${d.L} × ${d.W} = ${d.area} 平方米。`, formula: `${d.L} × ${d.W} = ${d.area}`, durationMs: 2400 },
    { id: 'pa2-4', caption: `正方形周长 = 边长 × 4；面积 = 边长 × 边长。`, durationMs: 2200 },
  ],
  Body: ({ d, step, p }) => {
    const maxL = 20;
    const w = 80 + (Math.min(d.L, maxL) / maxL) * 260;
    const h = 50 + (Math.min(d.W, 15) / 15) * 120;
    const x = 260 - w / 2, y = 170 - h / 2;
    return (
      <g>
        <g {...gv(step, 1, p)}>
          <rect x={x} y={y} width={w} height={h} fill="none" stroke={P.primary} strokeWidth={6} rx={4} />
        </g>
        <g {...gv(step, 2, p)}>
          <rect x={x} y={y} width={w} height={h} rx={4} fill={P.amberSoft} stroke={P.amber} strokeWidth={2} />
          <Txt x={260} y={170} size={22} fill={P.amber} weight={700}>面积 {d.area}</Txt>
        </g>
        <Txt x={260} y={y + h + 30} size={18} fill={P.primary}>长 {d.L} 米</Txt>
        <Txt x={x - 16} y={170} size={18} fill={P.primary} anchor="end">宽 {d.W}</Txt>
        <Line y={y + h + 66} step={step} at={1} p={p} size={20} color={P.primary}>周长 = ({d.L} + {d.W}) × 2 = {d.perimeter} 米</Line>
        <Line y={y + h + 102} step={step} at={2} p={p} size={20} color={P.amber}>面积 = {d.L} × {d.W} = {d.area} 平方米</Line>
        <Line y={344} step={step} at={3} p={p} size={15} color={P.muted}>正方形：周长 = 边长 × 4；面积 = 边长 × 边长</Line>
      </g>
    );
  },
});

/* ───────────── 12. 角的度量与角的分类 ───────────── */
const angleMeasure = S('angle-measure', {
  title: '角的度量与角的分类', icon: '📐', subtitle: '量角器：中心对顶点、0 刻度线对一边',
  scenes: (d) => {
    const deg = d.deg;
    const kind = deg < 90 ? '锐角' : deg === 90 ? '直角' : deg < 180 ? '钝角' : '平角';
    return [
      { id: 'am-1', caption: `一个角有 1 个顶点和 2 条边。量角时中心对顶点、0 刻度线对一边。`, durationMs: 2400 },
      { id: 'am-2', caption: `读出度数：这个角是 ${deg}°。`, formula: `∠ = ${deg}°`, durationMs: 2200 },
      { id: 'am-3', caption: `按度数分类：${deg}° 是${kind}。`, formula: `${deg}° → ${kind}`, durationMs: 2400 },
      { id: 'am-4', caption: `它的补角 = 180° − ${deg}° = ${d.supp}°。`, formula: `180° − ${deg}° = ${d.supp}°`, durationMs: 2400 },
    ];
  },
  Body: ({ d, step, p }) => {
    const vx = 280, vy = 265, L = 150;
    const rad = (Math.min(180, Math.max(0, d.deg)) * Math.PI) / 180;
    const ex = vx + L * Math.cos(rad), ey = vy - L * Math.sin(rad);
    const ar = 46;
    const sx = vx + ar, sy = vy, ax = vx + ar * Math.cos(rad), ay = vy - ar * Math.sin(rad);
    return (
      <g>
        <line x1={vx} y1={vy} x2={vx + L} y2={vy} stroke={P.ink} strokeWidth={3} strokeLinecap="round" />
        <line x1={vx} y1={vy} x2={ex} y2={ey} stroke={P.primary} strokeWidth={3} strokeLinecap="round" />
        <circle cx={vx} cy={vy} r={5} fill={P.ink} />
        <Txt x={vx - 12} y={vy + 22} size={16} fill={P.muted}>顶点</Txt>
        <g {...gv(step, 1, p)}>
          <path d={`M${sx} ${sy} A${ar} ${ar} 0 0 0 ${ax} ${ay}`} fill="none" stroke={P.amber} strokeWidth={3} />
          <Txt x={vx + ar + 36} y={vy - 26} size={22} fill={P.amber} weight={700}>{d.deg}°</Txt>
        </g>
        <Line y={312} step={step} at={2} p={p} size={19} color={P.primary}>{d.deg}° 是{Math.min(180, d.deg) < 90 ? '锐角' : d.deg === 90 ? '直角' : d.deg < 180 ? '钝角' : '平角'}</Line>
        <Line y={344} step={step} at={3} p={p} size={17} color={P.muted}>补角 = 180° − {d.deg}° = {d.supp}°</Line>
      </g>
    );
  },
});

/* ───────────── 13. 三角形内角和与三边关系 ───────────── */
const triangleProperties = S('triangle-properties', {
  title: '三角形内角和与三边关系', icon: '🔺', subtitle: '内角和 180°；两边之和 > 第三边',
  scenes: (d) => [
    { id: 'tp-1', caption: `三角形三个内角拼在一起正好是一个平角：内角和 = 180°。`, formula: `∠A + ∠B + ∠C = 180°`, durationMs: 2400 },
    { id: 'tp-2', caption: `∠C = 180° − ∠A − ∠B = 180° − ${d.A}° − ${d.B}° = ${d.C}°。`, formula: `180 − ${d.A} − ${d.B} = ${d.C}`, durationMs: 2600 },
    { id: 'tp-3', caption: `三边关系：任意两边之和大于第三边，如 3 + 4 > 5。`, formula: `a + b > c`, durationMs: 2400 },
    { id: 'tp-4', caption: `所以 ∠C = ${d.C}°。`, formula: `∠C = ${d.C}°`, durationMs: 2200 },
  ],
  Body: ({ d, step, p }) => (
    <g>
      <polygon points="110,255 410,255 215,105" fill={P.primarySoft} stroke={P.primary} strokeWidth={3} strokeLinejoin="round" />
      <Txt x={100} y={282} size={18} fill={P.ink}>A</Txt>
      <Txt x={422} y={282} size={18} fill={P.ink}>B</Txt>
      <Txt x={215} y={92} size={18} fill={P.ink}>C</Txt>
      <Txt x={132} y={244} size={17} fill={P.amber} anchor="start">{d.A}°</Txt>
      <Txt x={388} y={244} size={17} fill={P.amber} anchor="end">{d.B}°</Txt>
      <g {...gv(step, 1, p)}>
        <Txt x={215} y={150} size={18} fill={P.green} weight={700}>{d.C}°</Txt>
      </g>
      <Line y={308} step={step} at={0} p={p} size={17} color={P.muted}>内角和：{d.A}° + {d.B}° + {d.C}° = 180°</Line>
      <Line y={340} step={step} at={2} p={p} size={16} color={P.amber}>三边关系：任意两边之和大于第三边</Line>
    </g>
  ),
  issue: (d) => (d.C <= 0 ? '∠A 和 ∠B 太大了：两个角加起来必须小于 180°。' : null),
});

/* ───────────── 14. 圆的周长 ───────────── */
const circlePerimeter = S('circle-perimeter', {
  title: '圆的周长', icon: '⭕', subtitle: 'C = πd = 2πr（π 取 3.14）',
  scenes: (d) => [
    { id: 'cp-1', caption: `圆的直径 d = 2r = 2 × ${d.r} = ${d.d} 厘米。`, formula: `d = 2r = ${d.d}`, durationMs: 2200 },
    { id: 'cp-2', caption: `圆的周长 C = πd = 3.14 × ${d.d} = ${d.C} 厘米。`, formula: `3.14 × ${d.d} = ${d.C}`, durationMs: 2600 },
    { id: 'cp-3', caption: `也可以 C = 2πr = 2 × 3.14 × ${d.r} = ${d.C} 厘米。`, formula: `2 × 3.14 × ${d.r} = ${d.C}`, durationMs: 2400 },
    { id: 'cp-4', caption: `半圆的周长 = πr + 2r = ${F(3.14 * d.r)} + ${d.d} = ${d.half} 厘米，别忘加直径。`, formula: `3.14 × ${d.r} + ${d.d} = ${d.half}`, durationMs: 2800 },
  ],
  Body: ({ d, step, p }) => {
    const cx = 260, cy = 170, R = Math.min(125, 35 + d.r * 9);
    return (
      <g>
        <circle cx={cx} cy={cy} r={R} fill="none" stroke={P.primary} strokeWidth={step >= 2 ? 6 : 3} />
        <line x1={cx} y1={cy} x2={cx + R} y2={cy} stroke={P.amber} strokeWidth={2.5} />
        <Txt x={cx + R / 2} y={cy - 8} size={16} fill={P.amber}>r = {d.r}</Txt>
        <g {...gv(step, 1, p)}>
          <line x1={cx - R} y1={cy} x2={cx + R} y2={cy} stroke={P.green} strokeWidth={2.5} strokeDasharray="6 5" />
          <Txt x={cx} y={cy + 20} size={15} fill={P.green}>d = {d.d}</Txt>
        </g>
        <g {...gv(step, 3, p)}>
          <path d={`M${cx - R} ${cy} A${R} ${R} 0 0 1 ${cx + R} ${cy}`} fill="none" stroke={P.green} strokeWidth={7} strokeLinecap="round" />
        </g>
        <Line y={318} step={step} at={2} p={p} size={19} color={P.green}>C = 2 × 3.14 × {d.r} = {d.C} 厘米</Line>
        <Line y={346} step={step} at={3} p={p} size={16} color={P.muted}>半圆周长 = 3.14 × {d.r} + {d.d} = {d.half} 厘米</Line>
      </g>
    );
  },
});

/* ───────────── 15. 条形统计图与折线统计图 ───────────── */
const statCharts = S('stat-charts', {
  title: '条形统计图与折线统计图', icon: '📊', subtitle: '条形看多少，折线看变化',
  scenes: (d) => [
    { id: 'sc-1', caption: `条形统计图：直条越长，数量越多。`, durationMs: 2200 },
    { id: 'sc-2', caption: `最多的是 ${d.max} 个；四人的总数 = ${d.total} 个。`, formula: `${d.total}`, durationMs: 2400 },
    { id: 'sc-3', caption: `平均数 = 总数 ÷ 4 = ${d.total} ÷ 4 = ${d.avg} 个。`, formula: `${d.total} ÷ 4 = ${d.avg}`, durationMs: 2400 },
    { id: 'sc-4', caption: `折线统计图能清楚地看出数量的增减变化。`, durationMs: 2200 },
  ],
  Body: ({ d, step, p }) => {
    const vals = [d.v1, d.v2, d.v3, d.v4];
    const names = ['甲', '乙', '丙', '丁'];
    const base = 268, top = 88;
    const xs = [110, 200, 290, 380];
    return (
      <g>
        <line x1={60} y1={base} x2={470} y2={base} stroke={P.ink} strokeWidth={2} />
        {vals.map((v, i) => {
          const h = (Math.max(0, v) / 10) * (base - top);
          return (
            <g key={i}>
              <rect x={xs[i] - 26} y={base - h} width={52} height={h} rx={5} fill={v === d.max ? P.amber : P.primary} opacity={step >= 1 ? 0.9 : 0.55} />
              <Txt x={xs[i]} y={base - h - 8} size={16} fill={P.ink}>{F(v)}</Txt>
              <Txt x={xs[i]} y={base + 22} size={16} fill={P.muted}>{names[i]}</Txt>
            </g>
          );
        })}
        <g {...gv(step, 3, p)}>
          <polyline points={vals.map((v, i) => `${xs[i]},${base - (Math.max(0, v) / 10) * (base - top)}`).join(' ')} fill="none" stroke={P.green} strokeWidth={3} strokeLinejoin="round" />
          {vals.map((v, i) => <circle key={i} cx={xs[i]} cy={base - (Math.max(0, v) / 10) * (base - top)} r={4.5} fill={P.green} />)}
        </g>
        <Line y={318} step={step} at={2} p={p} size={18} color={P.green}>总数 {d.total} · 平均数 {d.avg}</Line>
      </g>
    );
  },
});

/* ───────────── 16. 体积与容积单位换算 ───────────── */
const volumeUnits = S('volume-units', {
  title: '体积与容积单位换算', icon: '🧊', subtitle: '1 dm³ = 1 L；1 m³ = 1000 dm³',
  scenes: (d) => [
    { id: 'vu-1', caption: `长方体体积 = 长 × 宽 × 高 = ${d.a} × ${d.b} × ${d.c} = ${d.volume} 立方分米。`, formula: `${d.a} × ${d.b} × ${d.c} = ${d.volume}`, durationMs: 2600 },
    { id: 'vu-2', caption: `1 立方分米 = 1 升，所以容积 = ${d.liter} 升（= ${d.ml} 毫升）。`, formula: `1 dm³ = 1 L`, durationMs: 2400 },
    { id: 'vu-3', caption: `1 立方米 = 1000 立方分米，${d.volume} 立方分米 = ${d.m3} 立方米。`, formula: `${d.volume} ÷ 1000 = ${d.m3}`, durationMs: 2600 },
    { id: 'vu-4', caption: `排水法：物体体积 = 水面上升那部分水的体积。`, durationMs: 2400 },
  ],
  Body: ({ d, step, p }) => {
    const x = 150, y = 150, w = 180, h = 100, dx = 44, dy = -34;
    return (
      <g>
        <polygon points={`${x},${y} ${x + dx},${y + dy} ${x + w + dx},${y + dy} ${x + w},${y}`} fill={P.primarySoft} stroke={P.primary} strokeWidth={2} />
        <polygon points={`${x + w},${y} ${x + w + dx},${y + dy} ${x + w + dx},${y + h + dy} ${x + w},${y + h}`} fill={P.amberSoft} stroke={P.primary} strokeWidth={2} />
        <rect x={x} y={y} width={w} height={h} fill={step >= 1 ? P.greenSoft : P.white} stroke={P.primary} strokeWidth={2} />
        <Txt x={x + w / 2} y={y + h + 26} size={16} fill={P.ink}>长 {d.a}</Txt>
        <Txt x={x + w + dx + 10} y={y + h + dy + 20} size={15} fill={P.muted} anchor="start">宽 {d.b}</Txt>
        <Txt x={x - 12} y={y + h / 2} size={16} fill={P.ink} anchor="end">高 {d.c}</Txt>
        <Line y={300} step={step} at={1} p={p} size={19} color={P.green}>体积 {d.volume} dm³ = 容积 {d.liter} L</Line>
        <Line y={338} step={step} at={2} p={p} size={17} color={P.amber}>1 m³ = 1000 dm³ → {d.volume} dm³ = {d.m3} m³</Line>
      </g>
    );
  },
});

export const pr0Specs: Record<string, StoryboardSpec> = Object.fromEntries([
  mixedOperations, operationLaws, decimalMeaning, decimalMulDiv, factorsMultiples, fractionAddSub,
  fractionMulDiv, ratioAllocation, percentageApp, simpleEquation, perimeterArea, angleMeasure,
  triangleProperties, circlePerimeter, statCharts, volumeUnits,
]);
