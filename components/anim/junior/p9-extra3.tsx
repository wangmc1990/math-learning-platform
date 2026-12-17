'use client';

import React from 'react';
import { P, Txt, HBracket, fmt } from '../primitives';
import type { Scene, StoryboardSpec } from '../types';
import { jSpec, gv, F, EqBoard, Badge, Pt, Seg, Poly, AngleMark, Tri, type P2 } from './kit';

const o = (step: number, at: number, p: number) => gv(step, at, p);

// ── 截一个几何体 ────────────────────────────────────────────
const solidSection = jSpec({
  id: 'solid-section', title: '截一个几何体', icon: '🔪',
  subtitle: '截面每条边来自一个面：正方体有 6 个面，截面最多 6 条边',
  scenes: (d) => [
    { id: 'ss-1', caption: `用平面去截正方体，截面的边数可能是 3、4、5 或 6。`, durationMs: 2600 },
    { id: 'ss-2', caption: `这个截面是 ${fmt(d.n)} 边形：每一条边都是平面与一个面的交线。`, formula: `截面 = ${fmt(d.n)} 边形`, durationMs: 2800 },
    { id: 'ss-3', caption: `截面内角和 = (${fmt(d.n)} − 2) × 180° = ${fmt(d.sum)}°。`, formula: `(${fmt(d.n)} − 2)×180° = ${fmt(d.sum)}°`, durationMs: 2800 },
    { id: 'ss-4', caption: `正方体只有 6 个面，所以截面最多 6 条边——不可能是七边形。`, formula: '最多 6 条边', durationMs: 2600 },
  ],
  Body: ({ d, step, p }) => {
    const cx0 = 260, cy0 = 185, R = 100;
    const n = d.n;
    const pts: P2[] = [];
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
      pts.push([cx0 + R * Math.cos(a), cy0 + R * Math.sin(a)]);
    }
    return (
      <g>
        <rect x={cx0 - 130} y={cy0 - 120} width={260} height={240} fill={P.primarySoft} stroke={P.ink} strokeWidth={2} strokeDasharray="7 5" rx={6} />
        <g {...o(step, 1, p)}>
          <Poly pts={pts} fill={P.amberSoft} stroke={P.amber} w={3} />
          {pts.map((q, i) => <Pt key={i} x={q[0]} y={q[1]} r={3.5} color={P.amber} />)}
          <Txt x={cx0} y={cy0 + 5} size={18} fill={P.amber}>{F(n)} 边形</Txt>
        </g>
        <g {...o(step, 2, p)}>
          <Txt x={260} y={62} size={16} fill={P.primary}>内角和 = {F(d.sum)}°</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={260} y={340} size={15} fill={P.green}>6 个面 → 最多 6 条边</Txt>
        </g>
      </g>
    );
  },
});

// ── 从三个方向看（三视图初步）────────────────────────────────
const threeViewBasic = jSpec({
  id: 'three-view-basic', title: '从三个方向看（三视图初步）', icon: '👁️',
  subtitle: '主视图 a×c、左视图 b×c、俯视图 a×b；小正方体总数 = a·b·c',
  scenes: (d) => [
    { id: 'tv-1', caption: `用棱长 1 的小正方体搭成长 ${fmt(d.a)}、宽 ${fmt(d.b)}、高 ${fmt(d.c)} 的长方体。`, durationMs: 2800 },
    { id: 'tv-2', caption: `从正面看：长 ${fmt(d.a)} 列、高 ${fmt(d.c)} 层，主视图有 ${fmt(d.front)} 个小正方形。`, formula: `主视图 = ${fmt(d.a)}×${fmt(d.c)} = ${fmt(d.front)}`, durationMs: 3000 },
    { id: 'tv-3', caption: `从左面看是 ${fmt(d.b)}×${fmt(d.c)}，从上面看是 ${fmt(d.a)}×${fmt(d.b)}。`, durationMs: 2800 },
    { id: 'tv-4', caption: `一共用了 ${fmt(d.a)}×${fmt(d.b)}×${fmt(d.c)} = ${fmt(d.count)} 个小正方体。`, formula: `总数 = ${fmt(d.count)}`, durationMs: 2800 },
  ],
  Body: ({ d, step, p }) => {
    const S = 20;
    const grid = (gx: number, gy: number, cols: number, rows: number, color: string) => (
      <g>
        {Array.from({ length: rows }).map((_, r) => Array.from({ length: cols }).map((_, c) => (
          <rect key={`${r}-${c}`} x={gx + c * S} y={gy + r * S} width={S - 1.5} height={S - 1.5} fill={P.primarySoft} stroke={color} strokeWidth={1.5} rx={2} />
        )))}
      </g>
    );
    return (
      <g>
        <g {...o(step, 1, p)}>
          {grid(60, 80, d.a, d.c, P.primary)}
          <Txt x={60 + (d.a * S) / 2} y={70} size={14} fill={P.primary}>主视图</Txt>
        </g>
        <g {...o(step, 2, p)}>
          {grid(190, 80, d.b, d.c, P.amber)}
          <Txt x={190 + (d.b * S) / 2} y={70} size={14} fill={P.amber}>左视图</Txt>
        </g>
        <g {...o(step, 2, p)}>
          {grid(320, 80, d.a, d.b, P.green)}
          <Txt x={320 + (d.a * S) / 2} y={70} size={14} fill={P.green}>俯视图</Txt>
        </g>
        <g {...o(step, 0, p)}>
          <Txt x={260} y={250} size={15} fill={P.muted}>长 {F(d.a)} · 宽 {F(d.b)} · 高 {F(d.c)}</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={260} y={300} size={17} fill={P.green}>总数 = {F(d.a)}×{F(d.b)}×{F(d.c)} = {F(d.count)}</Txt>
        </g>
      </g>
    );
  },
});

// ── 棱柱的顶点·棱·面 ────────────────────────────────────────
const eulerPolyhedron = jSpec({
  id: 'euler-polyhedron', title: '棱柱的顶点·棱·面', icon: '🧱',
  subtitle: 'n 棱柱：顶点 2n、棱 3n、面 n+2；欧拉公式 V − E + F = 2',
  scenes: (d) => [
    { id: 'ep-1', caption: `${fmt(d.n)} 棱柱有上下两个底面，每个底面是 ${fmt(d.n)} 边形。`, durationMs: 2600 },
    { id: 'ep-2', caption: `顶点 = 2×${fmt(d.n)} = ${fmt(d.V)}，棱 = 3×${fmt(d.n)} = ${fmt(d.E)}。`, formula: `V = 2n = ${fmt(d.V)}，E = 3n = ${fmt(d.E)}`, durationMs: 3000 },
    { id: 'ep-3', caption: `面 = ${fmt(d.n)} 个侧面 + 2 个底面 = ${fmt(d.F)}。`, formula: `F = n + 2 = ${fmt(d.F)}`, durationMs: 2800 },
    { id: 'ep-4', caption: `欧拉公式：V − E + F = ${fmt(d.V)} − ${fmt(d.E)} + ${fmt(d.F)} = 2。`, formula: 'V − E + F = 2', durationMs: 2800 },
  ],
  Body: ({ d, step, p }) => {
    const n = d.n;
    const cx0 = 230, cy0 = 190, R = 78, dy = 58;
    const top: P2[] = [], bot: P2[] = [];
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
      top.push([cx0 + R * Math.cos(a), cy0 - dy + R * 0.5 * Math.sin(a)]);
      bot.push([cx0 + R * Math.cos(a), cy0 + dy + R * 0.5 * Math.sin(a)]);
    }
    return (
      <g>
        <Poly pts={top} fill={P.primarySoft} stroke={P.ink} w={2} />
        <Poly pts={bot} fill="none" stroke={P.ink} w={2} />
        {top.map((q, i) => <Seg key={i} a={q} b={bot[i]} color={P.ink} w={2} />)}
        {top.map((q, i) => <Pt key={'t' + i} x={q[0]} y={q[1]} r={3.5} color={P.primary} />)}
        {bot.map((q, i) => <Pt key={'b' + i} x={q[0]} y={q[1]} r={3.5} color={P.amber} />)}
        <g {...o(step, 1, p)}>
          <Txt x={400} y={110} size={15} fill={P.primary}>V = {F(d.V)}</Txt>
          <Txt x={400} y={136} size={15} fill={P.primary}>E = {F(d.E)}</Txt>
        </g>
        <g {...o(step, 2, p)}>
          <Txt x={400} y={172} size={15} fill={P.amber}>F = {F(d.F)}</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={260} y={334} size={16} fill={P.green}>V − E + F = {F(d.V)} − {F(d.E)} + {F(d.F)} = 2</Txt>
        </g>
      </g>
    );
  },
});

// ── 科学记数法与近似数 ──────────────────────────────────────
const scientificNotation = jSpec({
  id: 'scientific-notation', title: '科学记数法与近似数', icon: '🔢',
  subtitle: 'a × 10ⁿ（1 ≤ |a| < 10，n 为整数）；n = 整数位数 − 1',
  scenes: (d) => [
    { id: 'sci-1', caption: `把 ${fmt(d.a)} × 10^${fmt(d.n)} 写成普通数：小数点向右移 ${fmt(d.n)} 位。`, durationMs: 2800 },
    { id: 'sci-2', caption: `结果是 ${fmt(d.val)}，它共有 ${fmt(d.n + 1)} 位整数。`, formula: `${fmt(d.a)} × 10^${fmt(d.n)} = ${fmt(d.val)}`, durationMs: 2800 },
    { id: 'sci-3', caption: `指数 n = 整数位数 − 1 = ${fmt(d.n + 1)} − 1 = ${fmt(d.n)}。`, formula: `n = 整数位数 − 1 = ${fmt(d.n)}`, durationMs: 2800 },
    { id: 'sci-4', caption: `科学记数法要求 1 ≤ |a| < 10，这里的 a = ${fmt(d.a)} 符合要求。`, durationMs: 2400 },
  ],
  Body: ({ d, step, p }) => (
    <g>
      <g {...o(step, 0, p)}>
        <Txt x={260} y={110} size={30} fill={P.primary}>{F(d.a)} × 10^{F(d.n)}</Txt>
      </g>
      <g {...o(step, 1, p)}>
        <Txt x={260} y={180} size={22} fill={P.ink}>= {F(d.val)}</Txt>
      </g>
      <g {...o(step, 2, p)}>
        <Txt x={260} y={236} size={16} fill={P.amber}>整数位数 {F(d.n + 1)} → n = {F(d.n)}</Txt>
      </g>
      <g {...o(step, 3, p)}>
        <Txt x={260} y={300} size={15} fill={P.green}>1 ≤ a &lt; 10：a = {F(d.a)} ✓</Txt>
      </g>
    </g>
  ),
});

// ── 数据的收集（抽样调查）────────────────────────────────────
const dataCollect = jSpec({
  id: 'data-collect', title: '数据的收集（抽样调查）', icon: '🗂️',
  subtitle: '样本占比 = 达标数 ÷ 样本容量；估计总体 = 总体数量 × 占比',
  scenes: (d) => [
    { id: 'dc-1', caption: `总体 ${fmt(d.N)} 名学生中，随机抽取 ${fmt(d.s)} 名作为样本。`, durationMs: 2600 },
    { id: 'dc-2', caption: `样本中有 ${fmt(d.k)} 名达标，达标率 = ${fmt(d.k)} ÷ ${fmt(d.s)} = ${fmt(d.pct)}%。`, formula: `达标率 = ${fmt(d.k)} ÷ ${fmt(d.s)} = ${fmt(d.pct)}%`, durationMs: 3000 },
    { id: 'dc-3', caption: `用样本估计总体：${fmt(d.N)} × ${fmt(d.pct)}% ≈ ${fmt(d.est)} 名。`, formula: `估计总体 = ${fmt(d.N)} × ${fmt(d.pct)}% ≈ ${fmt(d.est)}`, durationMs: 3000 },
    { id: 'dc-4', caption: `样本容量就是样本中个体的数目，不带单位。`, durationMs: 2400 },
  ],
  Body: ({ d, step, p }) => {
    const cells = 60;
    const filled = Math.round((d.k / d.s) * 24);
    return (
      <g>
        <rect x={70} y={100} width={360} height={150} fill={P.primarySoft} stroke={P.primary} strokeWidth={2} rx={10} />
        <Txt x={250} y={84} size={15} fill={P.primary}>总体 N = {F(d.N)}</Txt>
        <rect x={110} y={130} width={280} height={90} fill={P.amberSoft} stroke={P.amber} strokeWidth={2.5} rx={8} strokeDasharray="6 4" />
        <Txt x={250} y={244} size={13} fill={P.amber}>样本（容量 {F(d.s)}）</Txt>
        {Array.from({ length: 24 }).map((_, i) => (
          <circle key={i} cx={128 + (i % 12) * 22} cy={154 + Math.floor(i / 12) * 28} r={6} fill={i < filled ? P.green : P.muted} opacity={0.85} />
        ))}
        <g {...o(step, 1, p)}>
          <Txt x={260} y={284} size={16} fill={P.green}>达标率 = {F(d.pct)}%</Txt>
        </g>
        <g {...o(step, 2, p)}>
          <Txt x={260} y={326} size={16} fill={P.primary}>估计全校达标 ≈ {F(d.est)} 人</Txt>
        </g>
        {cells ? null : null}
      </g>
    );
  },
});

// ── 整式的除法 ──────────────────────────────────────────────
const polyDivide = jSpec({
  id: 'poly-divide', title: '整式的除法', icon: '➗',
  subtitle: '系数相除，同底数幂相除（指数相减）：(a x³) ÷ (b x) = (a÷b) x²',
  scenes: (d) => [
    { id: 'pd-1', caption: `计算：(${fmt(d.a)}x³) ÷ (${fmt(d.b)}x)。`, durationMs: 2400 },
    { id: 'pd-2', caption: `系数相除：${fmt(d.a)} ÷ ${fmt(d.b)} = ${fmt(d.q)}。`, formula: `系数：${fmt(d.a)} ÷ ${fmt(d.b)} = ${fmt(d.q)}`, durationMs: 2600 },
    { id: 'pd-3', caption: `同底数幂相除：x³ ÷ x = x³⁻¹ = x²。`, formula: `x³ ÷ x = x²`, durationMs: 2600 },
    { id: 'pd-4', caption: `所以结果 = ${fmt(d.q)}x²。`, formula: `${fmt(d.a)}x³ ÷ ${fmt(d.b)}x = ${fmt(d.q)}x²`, durationMs: 2600 },
  ],
  Body: ({ d, step, p }) => (
    <g>
      <EqBoard step={step} p={p} y0={84} gap={56} size={21} lines={[
        { text: `(${F(d.a)}x³) ÷ (${F(d.b)}x)`, at: 0, note: '原式' },
        { text: `系数：${F(d.a)} ÷ ${F(d.b)} = ${F(d.q)}`, at: 1, note: '系数相除', color: P.primary },
        { text: `字母：x³ ÷ x = x³⁻¹ = x²`, at: 2, note: '同底数幂相除，指数相减', color: P.amber },
        { text: `= ${F(d.q)}x²`, at: 3, note: '结果', color: P.green },
      ]} />
      <g {...o(step, 3, p)}>
        <Badge at={3} step={step} p={p} y={332} text={`${F(d.a)}x³ ÷ ${F(d.b)}x = ${F(d.q)}x²`} />
      </g>
    </g>
  ),
});

// ── 截长补短 ────────────────────────────────────────────────
const cutPaste = jSpec({
  id: 'cut-paste', title: '截长补短', icon: '✂️',
  subtitle: '要证 a = b + c：在长线段上截出 b，剩下的一段证它等于 c',
  scenes: (d) => [
    { id: 'cp-1', caption: `要证线段 a = b + c，其中 b = ${fmt(d.b)}，c = ${fmt(d.c)}，所以 a = ${fmt(d.a)}。`, durationMs: 2800 },
    { id: 'cp-2', caption: `在长线段 a 上截取一段 AD = b = ${fmt(d.b)}。`, formula: `AD = b = ${fmt(d.b)}`, durationMs: 2800 },
    { id: 'cp-3', caption: `剩下的一段 DB = ${fmt(d.a)} − ${fmt(d.b)} = ${fmt(d.rest)}，正好等于 c。`, formula: `DB = a − b = ${fmt(d.rest)} = c`, durationMs: 3000 },
    { id: 'cp-4', caption: `所以只要证两段小三角形全等，就能得 a = b + c。`, durationMs: 2600 },
  ],
  Body: ({ d, step, p }) => {
    const x0 = 60, x1 = 460;
    const X = (v: number) => x0 + (v / d.a) * (x1 - x0);
    const y = 190;
    return (
      <g>
        <Seg a={[x0, y]} b={[x1, y]} color={P.ink} w={3} />
        <Pt x={x0} y={y} label="A" labelDy={-12} />
        <Pt x={x1} y={y} label="B" labelDy={-12} />
        <g {...o(step, 1, p)}>
          <Pt x={X(d.b)} y={y} label="D" color={P.amber} labelDy={-12} />
          <HBracket x1={x0} x2={X(d.b)} y={y - 50} label={`AD = b = ${F(d.b)}`} color={P.amber} />
        </g>
        <g {...o(step, 2, p)}>
          <rect x={X(d.b)} y={y - 14} width={X(d.a) - X(d.b)} height={28} fill={P.greenSoft} stroke={P.green} strokeWidth={2} rx={5} />
          <Txt x={(X(d.b) + x1) / 2} y={y + 44} size={15} fill={P.green}>DB = {F(d.rest)} = c</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Txt x={260} y={300} size={16} fill={P.green}>a = b + c = {F(d.a)}</Txt>
        </g>
      </g>
    );
  },
});

// ── 角平分线模型 ────────────────────────────────────────────
const angleBisectorModel = jSpec({
  id: 'angle-bisector-model', title: '角平分线模型', icon: '📏',
  subtitle: '角平分线 + 平行线 → 等腰三角形：∠EAD = ∠EDA = ½∠A',
  scenes: (d) => [
    { id: 'am-1', caption: `∠BAC = ${fmt(d.A)}°，AD 平分 ∠BAC。`, durationMs: 2600 },
    { id: 'am-2', caption: `所以 ∠EAD = ∠DAB = ${fmt(d.A)}° ÷ 2 = ${fmt(d.half)}°。`, formula: `∠EAD = ∠DAB = ${fmt(d.half)}°`, durationMs: 2800 },
    { id: 'am-3', caption: `过 D 作 DE ∥ AB 交 AC 于 E：内错角 ∠EDA = ∠DAB = ${fmt(d.half)}°。`, formula: `∠EDA = ∠DAB = ${fmt(d.half)}°`, durationMs: 3000 },
    { id: 'am-4', caption: `两个底角相等，所以 EA = ED，△ADE 是等腰三角形，顶角 = ${fmt(d.apex)}°。`, formula: `顶角 = 180° − ${fmt(d.A)}° = ${fmt(d.apex)}°`, durationMs: 3000 },
  ],
  Body: ({ d, step, p }) => {
    const A: P2 = [80, 270];
    const rad = (deg: number) => deg * Math.PI / 180;
    const len = 320;
    const B: P2 = [A[0] + len, A[1]];
    const half = d.A / 2;
    const C: P2 = [A[0] + len * Math.cos(rad(d.A)), A[1] - len * Math.sin(rad(d.A))];
    const D: P2 = [A[0] + 120 * Math.cos(rad(half)), A[1] - 120 * Math.sin(rad(half))];
    // E on AC with ED parallel AB (horizontal): E same y as D, on ray AC
    const yD = D[1];
    const tE = (A[1] - yD) / (len * Math.sin(rad(d.A)));
    const E: P2 = [A[0] + len * tE * Math.cos(rad(d.A)), yD];
    return (
      <g>
        <Seg a={A} b={B} color={P.ink} w={2.5} />
        <Seg a={A} b={C} color={P.ink} w={2.5} />
        <AngleMark v={A} p1={B} p2={C} r={64} label={`${F(d.A)}°`} color={P.muted} size={14} />
        <g {...o(step, 1, p)}>
          <Seg a={A} b={D} color={P.amber} w={2.5} />
          <Txt x={A[0] + 74} y={A[1] - 26} size={13} fill={P.amber}>∠EAD = {F(d.half)}°</Txt>
          <Txt x={A[0] + 70} y={A[1] - 48} size={13} fill={P.amber}>∠DAB = {F(d.half)}°</Txt>
        </g>
        <g {...o(step, 2, p)}>
          <Seg a={D} b={E} color={P.primary} w={2.5} dash="6 4" />
          <Txt x={(D[0] + E[0]) / 2} y={D[1] + 22} size={13} fill={P.primary}>DE ∥ AB</Txt>
        </g>
        <g {...o(step, 3, p)}>
          <Poly pts={[A, D, E]} fill={P.greenSoft} stroke={P.green} w={2.5} />
          <Txt x={(A[0] + E[0]) / 2 + 10} y={(A[1] + E[1]) / 2 + 24} size={14} fill={P.green}>EA = ED</Txt>
          <Txt x={260} y={332} size={15} fill={P.green}>顶角 ∠AED = {F(d.apex)}°</Txt>
        </g>
      </g>
    );
  },
});

// ── 用频率估计概率 ──────────────────────────────────────────
const frequencyProbability = jSpec({
  id: 'frequency-probability', title: '用频率估计概率', icon: '🎲',
  subtitle: '大量重复试验后，频率稳定在概率附近；估计次数 ≈ 试验次数 × 概率',
  scenes: (d) => [
    { id: 'fp-1', caption: `某事件的概率约为 ${fmt(d.p)}%，做 ${fmt(d.n)} 次试验。`, durationMs: 2400 },
    { id: 'fp-2', caption: `试验次数越多，频率的折线越接近 ${fmt(d.p)}% 这条虚线。`, formula: `频率 → 概率 ${fmt(d.p)}%`, durationMs: 2800 },
    { id: 'fp-3', caption: `估计发生次数 ≈ ${fmt(d.n)} × ${fmt(d.p)}% ≈ ${fmt(d.expect)} 次。`, formula: `次数 ≈ ${fmt(d.n)} × ${fmt(d.p)}% = ${fmt(d.expect)}`, durationMs: 3000 },
    { id: 'fp-4', caption: `所以试验次数很大时，可以用频率估计概率。`, durationMs: 2400 },
  ],
  Body: ({ d, step, p }) => {
    const ox = 70, oy = 280, W = 390, H = 200;
    const N = 60;
    const pts: string[] = [];
    for (let i = 1; i <= N; i++) {
      const x = i / N;
      const noise = Math.sin(i * 1.7) * 18 / Math.sqrt(i);
      const f = Math.max(0, Math.min(100, d.p + noise));
      const px = ox + ((i * d.n / N) / d.n) * W;
      pts.push(`${i === 1 ? 'M' : 'L'}${px} ${oy - (f / 100) * H}`);
    }
    const yP = oy - (d.p / 100) * H;
    return (
      <g>
        <line x1={ox} y1={oy} x2={ox + W + 12} y2={oy} stroke={P.ink} strokeWidth={2} />
        <line x1={ox} y1={oy + 8} x2={ox} y2={oy - H - 14} stroke={P.ink} strokeWidth={2} />
        <line x1={ox} y1={yP} x2={ox + W} y2={yP} stroke={P.amber} strokeWidth={2} strokeDasharray="6 4" />
        <Txt x={ox + W - 20} y={yP - 8} size={13} fill={P.amber}>概率 {F(d.p)}%</Txt>
        <path d={pts.join(' ')} fill="none" stroke={P.primary} strokeWidth={2.5} />
        <Txt x={ox + 40} y={oy - H - 22} size={13} fill={P.muted}>频率</Txt>
        <g {...o(step, 2, p)}>
          <Txt x={260} y={332} size={16} fill={P.green}>{F(d.n)} 次 × {F(d.p)}% ≈ {F(d.expect)} 次</Txt>
        </g>
      </g>
    );
  },
});

export const p9Specs: Record<string, StoryboardSpec> = Object.fromEntries([
  solidSection, threeViewBasic, eulerPolyhedron, scientificNotation, dataCollect, polyDivide, cutPaste, angleBisectorModel, frequencyProbability,
]);
