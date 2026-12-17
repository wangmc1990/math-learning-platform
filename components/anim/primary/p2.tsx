'use client';

import React from 'react';
import type { StoryboardSpec } from '../types';
import { pSpec, gv, Chip, Line, Frac, P, Txt, F } from './kit';

const S = (id: string, cfg: Omit<Parameters<typeof pSpec>[0], 'id'>): [string, StoryboardSpec] => pSpec({ ...cfg, id });

/* ───────────── 32. 数字谜 / 竖式谜 ───────────── */
const numberPuzzle = S('number-puzzle', {
  title: '数字谜 / 竖式谜', icon: '🧩', subtitle: 'ab + ba = 11(a + b)',
  scenes: (d) => [
    { id: 'np-1', caption: `两位数 ab 表示 10a + b；把它倒过来 ba 表示 10b + a。`, formula: `ab = 10a + b`, durationMs: 2600 },
    { id: 'np-2', caption: `ab + ba = (10a + b) + (10b + a) = 11(a + b) = ${d.sum}。`, formula: `ab + ba = 11(a + b)`, durationMs: 2800 },
    { id: 'np-3', caption: `所以 a + b = ${d.sum} ÷ 11 = ${d.sumDigits}。`, formula: `${d.sum} ÷ 11 = ${d.sumDigits}`, durationMs: 2600 },
    { id: 'np-4', caption: `竖式谜：先看个位和十位的规律，再倒推。`, durationMs: 2200 },
  ],
  Body: ({ d, step, p }) => (
    <g>
      <Txt x={200} y={86} size={34} weight={700} fill={P.ink} anchor="end">{d.a}{d.b}</Txt>
      <Txt x={200} y={138} size={34} weight={700} fill={P.ink} anchor="end">+ {d.b}{d.a}</Txt>
      <line x1={130} y1={156} x2={214} y2={156} stroke={P.ink} strokeWidth={2.5} />
      <g {...gv(step, 1, p)}>
        <Txt x={200} y={206} size={34} weight={700} fill={P.green} anchor="end">{d.sum}</Txt>
      </g>
      <g {...gv(step, 1, p)}>
        <Txt x={290} y={100} size={17} fill={P.muted} anchor="start">(10a + b)</Txt>
        <Txt x={290} y={140} size={17} fill={P.muted} anchor="start">(10b + a)</Txt>
        <Txt x={290} y={190} size={17} fill={P.primary} anchor="start">= 11(a + b)</Txt>
      </g>
      <Chip x={260} y={262} w={330} step={step} at={2} p={p} fill={P.amberSoft} stroke={P.amber} color={P.amber}>a + b = {d.sum} ÷ 11 = {d.sumDigits}</Chip>
      <Line y={322} step={step} at={3} p={p} size={16} color={P.muted}>个位：b + a = {d.sumDigits} → 十位进位</Line>
    </g>
  ),
});

/* ───────────── 33. 奇偶性与整除特征 ───────────── */
const parityDivisibility = S('parity-divisibility', {
  title: '奇偶性与整除特征', icon: '🔍', subtitle: '个位判 2、5；数字和判 3',
  scenes: (d) => [
    { id: 'pd2-1', caption: `${d.n} 的个位是 ${d.n % 10}：${d.n % 2 === 0 ? '是偶数（2 的倍数）' : '是奇数'}${d.n % 5 === 0 ? '，也是 5 的倍数。' : '，不是 5 的倍数。'}`, durationMs: 2600 },
    { id: 'pd2-2', caption: `各位数字之和 = ${d.digitSum}：${d.rem3 === 0 ? '是 3 的倍数。' : `不是 3 的倍数，余 ${d.rem3}。`}`, formula: `数字和 = ${d.digitSum}`, durationMs: 2600 },
    { id: 'pd2-3', caption: `各位数字之和是 3 的倍数 → 这个数就是 3 的倍数。`, durationMs: 2400 },
    { id: 'pd2-4', caption: `个位判 2、5，数字和判 3——这就是整除特征。`, durationMs: 2200 },
  ],
  Body: ({ d, step, p }) => {
    const n = Math.round(d.n);
    const tens = Math.floor(n / 10), ones = n % 10;
    return (
      <g>
        <rect x={170} y={70} width={80} height={80} rx={12} fill={P.primarySoft} stroke={P.primary} strokeWidth={2} />
        <rect x={270} y={70} width={80} height={80} rx={12} fill={P.amberSoft} stroke={P.amber} strokeWidth={2} />
        <Txt x={210} y={124} size={40} weight={800} fill={P.primary}>{tens}</Txt>
        <Txt x={310} y={124} size={40} weight={800} fill={P.amber}>{ones}</Txt>
        <Txt x={210} y={168} size={14} fill={P.muted}>十位</Txt>
        <Txt x={310} y={168} size={14} fill={P.muted}>个位</Txt>
        <Line y={210} step={step} at={0} p={p} size={18} color={P.ink}>个位 {ones}：{n % 2 === 0 ? '偶数（2 的倍数）' : '奇数'}{n % 5 === 0 ? ' · 5 的倍数' : ''}</Line>
        <Chip x={260} y={262} w={360} step={step} at={1} p={p}>数字和：{tens} + {ones} = {d.digitSum}</Chip>
        <Line y={322} step={step} at={2} p={p} size={18} color={P.green}>{d.digitSum} {d.rem3 === 0 ? '是 3 的倍数 → ' + n + ' 是 3 的倍数' : '不是 3 的倍数（余 ' + d.rem3 + '）'}</Line>
      </g>
    );
  },
});

/* ───────────── 34. 定义新运算 ───────────── */
const newOperation = S('new-operation', {
  title: '定义新运算', icon: '❓', subtitle: 'a ※ b = a × b + a − b',
  scenes: (d) => [
    { id: 'no-1', caption: `规定一种新运算：a ※ b = a × b + a − b。`, formula: `a ※ b = a × b + a − b`, durationMs: 2400 },
    { id: 'no-2', caption: `代入 a = ${d.a}，b = ${d.b}：${d.a} ※ ${d.b} = ${d.a} × ${d.b} + ${d.a} − ${d.b}。`, formula: `${d.a} × ${d.b} + ${d.a} − ${d.b}`, durationMs: 2600 },
    { id: 'no-3', caption: `先算乘法：${d.a} × ${d.b} = ${d.ab}；再算 ${d.ab} + ${d.a} − ${d.b}。`, formula: `${d.ab} + ${d.a} − ${d.b}`, durationMs: 2600 },
    { id: 'no-4', caption: `所以 ${d.a} ※ ${d.b} = ${d.result}。`, formula: `= ${d.result}`, durationMs: 2200 },
  ],
  Body: ({ d, step, p }) => (
    <g>
      <Chip x={260} y={78} w={360} step={step} at={0} p={p}>a ※ b = a × b + a − b</Chip>
      <Chip x={260} y={146} w={400} step={step} at={1} p={p} fill={P.amberSoft} stroke={P.amber} color={P.amber}>{d.a} ※ {d.b} = {d.a} × {d.b} + {d.a} − {d.b}</Chip>
      <Chip x={260} y={214} w={380} step={step} at={2} p={p}>先乘：{d.a} × {d.b} = {d.ab}</Chip>
      <g {...gv(step, 3, p)}>
        <rect x={130} y={258} width={260} height={48} rx={12} fill={P.greenSoft} stroke={P.green} strokeWidth={1.5} />
        <Txt x={260} y={290} size={24} fill={P.green} weight={700}>= {d.result}</Txt>
      </g>
    </g>
  ),
});

/* ───────────── 35. 牛吃草问题 ───────────── */
const cowEatingGrass = S('cow-eating-grass', {
  title: '牛吃草问题', icon: '🐄', subtitle: '设每头牛每天吃 1 份草',
  scenes: (d) => [
    { id: 'cg-1', caption: `设每头牛每天吃 1 份草。第一种：${d.n1} × ${d.t1} = ${d.total1} 份；第二种：${d.n2} × ${d.t2} = ${d.total2} 份。`, formula: `${d.n1}×${d.t1}=${d.total1} · ${d.n2}×${d.t2}=${d.total2}`, durationMs: 3000 },
    { id: 'cg-2', caption: `多出来的 ${F(d.total2 - d.total1)} 份是 ${d.t2 - d.t1} 天新长的草 → 每天新长 ${d.growth} 份。`, formula: `${F(d.total2 - d.total1)} ÷ ${d.t2 - d.t1} = ${d.growth}`, durationMs: 2800 },
    { id: 'cg-3', caption: `原有草量 = （${d.n1} − ${d.growth}）× ${d.t1} = ${d.initial} 份。`, formula: `(${d.n1} − ${d.growth}) × ${d.t1} = ${d.initial}`, durationMs: 2800 },
    { id: 'cg-4', caption: `原有草量 =（牛数 − 每天新长草量）× 天数。`, durationMs: 2200 },
  ],
  Body: ({ d, step, p }) => (
    <g>
      <Chip x={150} y={86} w={230} step={step} at={0} p={p}>{d.n1} 头牛 × {d.t1} 天 = {F(d.total1)} 份</Chip>
      <Chip x={380} y={86} w={230} step={step} at={0} p={p} fill={P.amberSoft} stroke={P.amber} color={P.amber}>{d.n2} 头牛 × {d.t2} 天 = {F(d.total2)} 份</Chip>
      <Chip x={260} y={164} w={400} step={step} at={1} p={p} fill={P.amberSoft} stroke={P.amber} color={P.amber}>每天新长草：{F(d.total2 - d.total1)} ÷ {d.t2 - d.t1} = {F(d.growth)} 份</Chip>
      <g {...gv(step, 2, p)}>
        <rect x={130} y={210} width={260} height={48} rx={12} fill={P.greenSoft} stroke={P.green} strokeWidth={1.5} />
        <Txt x={260} y={242} size={22} fill={P.green} weight={700}>原有草量 = {F(d.initial)} 份</Txt>
      </g>
      <Line y={306} step={step} at={3} p={p} size={16} color={P.muted}>原有草量 =（牛数 − 每天新长） × 天数</Line>
    </g>
  ),
  issue: (d) => {
    if (d.t1 === d.t2) return '两种情况的天数不能相同：请调整天数。';
    if (d.growth <= 0) return '数据不合理：牛多的那组要天数少，且总草量更大。';
    if (d.initial <= 0) return '数据不合理：原有草量必须大于 0。';
    return null;
  },
});

/* ───────────── 36. 位置与方向 / 数对 ───────────── */
const positionDirection = S('position-direction', {
  title: '位置与方向 / 数对', icon: '📍', subtitle: '数对（列，行）：先列后行',
  scenes: (d) => [
    { id: 'pt-1', caption: `数对（${d.col}，${d.row}）：先写列，再写行。`, formula: `(${d.col}, ${d.row})`, durationMs: 2400 },
    { id: 'pt-2', caption: `列从左往右数：第 ${d.col} 列。`, durationMs: 2200 },
    { id: 'pt-3', caption: `行从前往后（从下往上）数：第 ${d.row} 行。`, durationMs: 2200 },
    { id: 'pt-4', caption: `所以小红坐在第 ${d.col} 列第 ${d.row} 行。`, formula: `第 ${d.col} 列 · 第 ${d.row} 行`, durationMs: 2200 },
  ],
  Body: ({ d, step, p }) => {
    const cols = 8, rows = 6, cw = 38, ch = 32, x0 = 108, y0 = 70;
    const col = Math.max(1, Math.min(cols, Math.round(d.col)));
    const row = Math.max(1, Math.min(rows, Math.round(d.row)));
    const cx = x0 + (col - 1) * cw + cw / 2;
    const cy = y0 + (rows - row) * ch + ch / 2;
    return (
      <g>
        {Array.from({ length: cols + 1 }, (_, i) => (
          <line key={`v${i}`} x1={x0 + i * cw} y1={y0} x2={x0 + i * cw} y2={y0 + rows * ch} stroke={P.grid} strokeWidth={1} />
        ))}
        {Array.from({ length: rows + 1 }, (_, i) => (
          <line key={`h${i}`} x1={x0} y1={y0 + i * ch} x2={x0 + cols * cw} y2={y0 + i * ch} stroke={P.grid} strokeWidth={1} />
        ))}
        {Array.from({ length: cols }, (_, i) => (
          <Txt key={`c${i}`} x={x0 + i * cw + cw / 2} y={y0 - 8} size={13} fill={i + 1 === col ? P.primary : P.muted}>{i + 1}</Txt>
        ))}
        {Array.from({ length: rows }, (_, i) => (
          <Txt key={`r${i}`} x={x0 - 14} y={y0 + (rows - i - 1) * ch + ch / 2 + 5} size={13} fill={i + 1 === row ? P.primary : P.muted}>{i + 1}</Txt>
        ))}
        <g {...gv(step, 1, p)}>
          <rect x={cx - cw / 2} y={y0} width={cw - 1} height={rows * ch - 1} fill={P.primarySoft} opacity={0.6} />
        </g>
        <g {...gv(step, 2, p)}>
          <rect x={x0} y={cy - ch / 2} width={cols * cw - 1} height={ch - 1} fill={P.amberSoft} opacity={0.6} />
        </g>
        <g {...gv(step, 0, p)}>
          <circle cx={cx} cy={cy} r={11} fill={P.green} />
          <Txt x={cx} y={cy + 5} size={13} fill={P.white} weight={700}>红</Txt>
        </g>
        <Line y={314} step={step} at={3} p={p} size={20} color={P.green}>数对（{col}，{row}）→ 第 {col} 列 第 {row} 行</Line>
      </g>
    );
  },
});

/* ───────────── 37. 不规则图形面积（估测 / 格点） ───────────── */
const irregularArea = S('irregular-area', {
  title: '不规则图形面积（估测 / 格点）', icon: '🍃', subtitle: '整格 + 不满整格 ÷ 2',
  scenes: (d) => [
    { id: 'ia-1', caption: `数方格估计树叶面积：整格的有 ${d.full} 格。`, durationMs: 2200 },
    { id: 'ia-2', caption: `不满一整格的有 ${d.half} 格，按半格算：${d.half} ÷ 2 = ${F(d.half / 2)} 格。`, formula: `${d.half} ÷ 2 = ${F(d.half / 2)}`, durationMs: 2600 },
    { id: 'ia-3', caption: `估计面积 ≈ ${d.full} + ${F(d.half / 2)} = ${d.area} 格。`, formula: `${d.full} + ${d.half} ÷ 2 = ${d.area}`, durationMs: 2600 },
    { id: 'ia-4', caption: `数方格要有序地数，不重复、不遗漏。`, durationMs: 2200 },
  ],
  Body: ({ d, step, p }) => {
    const cols = 10, rows = 8, cell = 26, x0 = 130, y0 = 66;
    const full = Math.max(0, Math.min(cols * rows, Math.round(d.full)));
    const half = Math.max(0, Math.min(cols * rows - full, Math.round(d.half)));
    return (
      <g>
        {Array.from({ length: cols * rows }, (_, i) => {
          const r = Math.floor(i / cols), c = i % cols;
          const isFull = i < full;
          const isHalf = i >= full && i < full + half;
          return (
            <rect key={i} x={x0 + c * cell} y={y0 + r * cell} width={cell} height={cell}
              fill={isFull ? P.amber : isHalf ? P.primarySoft : 'none'}
              stroke={P.grid} strokeWidth={1}
              opacity={isHalf ? (step >= 1 ? 1 : 0.35) : 1} />
          );
        })}
        <rect x={x0} y={y0} width={cols * cell} height={rows * cell} fill="none" stroke={P.muted} strokeWidth={1.5} />
        <Line y={306} step={step} at={0} p={p} size={17} color={P.amber}>整格 {d.full} 格</Line>
        <Line y={332} step={step} at={1} p={p} size={17} color={P.primary}>不满整格 {d.half} 格 → 按半格算</Line>
        <g {...gv(step, 2, p)}>
          <Chip x={260} y={346} w={340} h={34} fill={P.greenSoft} stroke={P.green} color={P.green} size={17}>面积 ≈ {d.full} + {F(d.half / 2)} = {d.area} 格</Chip>
        </g>
      </g>
    );
  },
});

/* ───────────── 38. 打电话（最优通知方案） ───────────── */
const phoneCall = S('phone-call', {
  title: '打电话（最优通知方案）', icon: '📞', subtitle: '每分钟人数翻倍：2^m − 1',
  scenes: (d) => [
    { id: 'ph-1', caption: `第 1 分钟老师通知 1 人；第 2 分钟，知道消息的 2 个人各通知 1 人……`, durationMs: 2600 },
    { id: 'ph-2', caption: `知道消息的人数每分钟翻倍：1 → 2 → 4 → 8 → …`, durationMs: 2400 },
    { id: 'ph-3', caption: `m 分钟最多通知 2^m − 1 人。`, formula: `最多 = 2^m − 1`, durationMs: 2400 },
    { id: 'ph-4', caption: `2^${d.times} − 1 = ${d.covered} ≥ ${d.n}，所以最少需要 ${d.times} 分钟。`, formula: `2^${d.times} − 1 = ${d.covered}`, durationMs: 2600 },
  ],
  Body: ({ d, step, p }) => {
    const t = Math.max(1, Math.min(6, Math.round(d.times)));
    const counts = Array.from({ length: t }, (_, i) => Math.pow(2, i));
    return (
      <g>
        {counts.map((c, i) => (
          <g key={i}>
            <rect x={40 + i * 74} y={96} width={62} height={46} rx={10} fill={P.primarySoft} stroke={P.primary} strokeWidth={1.5} />
            <Txt x={71 + i * 74} y={126} size={18} fill={P.primary} weight={700}>{c}</Txt>
            <Txt x={71 + i * 74} y={162} size={12} fill={P.muted}>第 {i + 1} 分</Txt>
          </g>
        ))}
        <Line y={214} step={step} at={1} p={p} size={18} color={P.ink}>每分钟知道消息的人数翻倍</Line>
        <Chip x={260} y={262} w={360} step={step} at={2} p={p}>m 分钟最多通知 2^m − 1 人</Chip>
        <g {...gv(step, 3, p)}>
          <rect x={110} y={300} width={300} height={44} rx={12} fill={P.greenSoft} stroke={P.green} strokeWidth={1.5} />
          <Txt x={260} y={329} size={20} fill={P.green} weight={700}>最少 {d.times} 分钟（可通知 {d.covered} 人）</Txt>
        </g>
      </g>
    );
  },
});

/* ───────────── 39. 数阵图 / 幻方 ───────────── */
const magicSquare = S('magic-square', {
  title: '数阵图 / 幻方', icon: '🔮', subtitle: '幻和 = 中心数 × 3',
  scenes: (d) => [
    { id: 'ms-1', caption: `三阶幻方：每行、每列、每条对角线上的三个数之和都相等。`, durationMs: 2400 },
    { id: 'ms-2', caption: `中心数是 ${d.center}，过中心的 4 对相对的数之和都等于 2 × ${d.center}。`, durationMs: 2400 },
    { id: 'ms-3', caption: `幻和 = 中心数 × 3 = ${d.center} × 3 = ${d.sum}。`, formula: `${d.center} × 3 = ${d.sum}`, durationMs: 2600 },
    { id: 'ms-4', caption: `1~9 的三阶幻方：中心是 5，幻和是 15。`, durationMs: 2200 },
  ],
  Body: ({ d, step, p }) => {
    const cell = 66, x0 = 260 - cell * 1.5, y0 = 60;
    const lo = [[8, 1, 6], [3, 5, 7], [4, 9, 2]];
    const isLo = Math.round(d.center) === 5;
    const c = Math.round(d.center);
    return (
      <g>
        <rect x={x0} y={y0} width={cell * 3} height={cell * 3} rx={10} fill={P.primarySoft} stroke={P.primary} strokeWidth={2.5} />
        {[1, 2].map((i) => (
          <React.Fragment key={i}>
            <line x1={x0 + i * cell} y1={y0} x2={x0 + i * cell} y2={y0 + cell * 3} stroke={P.primary} strokeWidth={1.5} />
            <line x1={x0} y1={y0 + i * cell} x2={x0 + cell * 3} y2={y0 + i * cell} stroke={P.primary} strokeWidth={1.5} />
          </React.Fragment>
        ))}
        {[0, 1, 2].map((r) =>
          [0, 1, 2].map((c2) => {
            const isCenter = r === 1 && c2 === 1;
            const txt = isCenter ? String(c) : isLo ? String(lo[r][c2]) : '';
            return (
              <Txt key={`${r}-${c2}`} x={x0 + c2 * cell + cell / 2} y={y0 + r * cell + cell / 2 + 9} size={isCenter ? 26 : 24}
                fill={isCenter ? P.green : P.ink} weight={isCenter ? 800 : 600}>{txt}</Txt>
            );
          })
        )}
        <Line y={300} step={step} at={2} p={p} size={21} color={P.green}>幻和 = {c} × 3 = {d.sum}</Line>
        <Line y={336} step={step} at={3} p={p} size={15} color={P.muted}>1~9 幻方：中心 5，幻和 15</Line>
      </g>
    );
  },
});

export const pr2Specs: Record<string, StoryboardSpec> = Object.fromEntries([
  numberPuzzle, parityDivisibility, newOperation, cowEatingGrass, positionDirection, irregularArea, phoneCall, magicSquare,
]);
