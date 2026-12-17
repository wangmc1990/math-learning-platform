/**
 * 初中数学母题（北师大版 · 六三学制，七~九年级，共 97 个）元数据与计算。
 * 纯数据/纯函数（不依赖 React），供 topics.ts、mathEngine、generator、题页与动画 spec 共用。
 */

export type JVar = { key: string; label: string; min: number; max: number; def: number };

export type JuniorDef = {
  id: string;
  name: string;
  icon: string;
  desc: string;
  grade: 7 | 8 | 9;
  book: '7a' | '7b' | '8a' | '8b' | '9a' | '9b';
  chapter: string;
  category: string;
  vars: JVar[];
  equations: string[];
  answerKeys: string[];
  answerLabels: Record<string, string>;
  derive: (s: Record<string, number>) => Record<string, number>;
  problem: (s: Record<string, number>) => string;
  gen: () => { variables: Record<string, number>; answer: Record<string, number>; question: string };
};

export const BOOKS: { code: string; label: string }[] = [
  { code: '7a', label: '七年级上册' },
  { code: '7b', label: '七年级下册' },
  { code: '8a', label: '八年级上册' },
  { code: '8b', label: '八年级下册' },
  { code: '9a', label: '九年级上册' },
  { code: '9b', label: '九年级下册' },
];

export const JUNIOR_CATEGORIES = ['数与代数', '方程与不等式', '图形与几何', '函数', '统计与概率'] as const;

const V = (key: string, label: string, min: number, max: number, def: number): JVar => ({ key, label, min, max, def });
const N = (s: Record<string, number>, k: string, d: number) => (typeof s[k] === 'number' && Number.isFinite(s[k]) ? s[k] : d);
export const R2 = (x: number) => Math.round(x * 100) / 100;
const ri = (lo: number, hi: number) => Math.floor(Math.random() * (hi - lo + 1)) + lo;
const D2R = Math.PI / 180;

const defs: JuniorDef[] = [];

// ───────────────────────── 七年级上册 ─────────────────────────
defs.push({
  id: 'rational-ops', name: '有理数混合运算', icon: '➗', grade: 7, book: '7a', chapter: '第二章 有理数及其运算', category: '数与代数',
  desc: '乘方 → 括号 → 乘除 → 加减：按运算顺序一步步算，注意符号',
  vars: [V('a', '平方的底数 a', 2, 9, 3), V('b', '乘数 b', 2, 9, 5), V('c', '括号里的 c', 1, 9, 2)],
  equations: ['运算顺序：乘方 → 括号 → 乘除 → 加减', '−a² 表示 a² 的相反数（不是 (−a)²）', '−a² + b(c − a)'],
  answerKeys: ['result'], answerLabels: { result: '结果' },
  derive: (s) => {
    const a = N(s, 'a', 3), b = N(s, 'b', 5), c = N(s, 'c', 2);
    const sq = a * a, par = c - a, mul = b * par;
    return { sq, par, mul, result: -sq + mul };
  },
  problem: (s) => `计算：−${s.a}² + ${s.b} × (${s.c} − ${s.a})`,
  gen: () => { const a = ri(2, 8), b = ri(2, 6), c = ri(1, 5); return { variables: { a, b, c }, answer: { result: -a * a + b * (c - a) }, question: `计算：−${a}² + ${b} × (${c} − ${a})` }; },
});

defs.push({
  id: 'absolute-distance', name: '数轴·绝对值与距离', icon: '📏', grade: 7, book: '7a', chapter: '第二章 有理数及其运算', category: '数与代数',
  desc: '两点距离 |a−b|、中点 (a+b)/2，|x−a|+|x−b| 在 a、b 之间取最小值',
  vars: [V('a', '点 A 表示的数', 1, 10, 2), V('b', '点 B 表示的数', 1, 12, 8)],
  equations: ['A、B 两点间的距离 = |a − b|', '中点表示的数 = (a + b) ÷ 2', '|x − a| + |x − b| 的最小值 = |a − b|（x 在 a、b 之间）'],
  answerKeys: ['dist', 'mid'], answerLabels: { dist: '两点距离', mid: '中点' },
  derive: (s) => {
    const lo = Math.min(N(s, 'a', 2), N(s, 'b', 8)), hi = Math.max(N(s, 'a', 2), N(s, 'b', 8));
    return { lo, hi, dist: hi - lo, mid: (lo + hi) / 2 };
  },
  problem: (s) => { const lo = Math.min(s.a, s.b), hi = Math.max(s.a, s.b); return `数轴上点 A 表示 ${lo}，点 B 表示 ${hi}。A、B 两点间的距离是多少？AB 的中点表示什么数？`; },
  gen: () => { const a = ri(1, 8), b = ri(a + 2, 12); return { variables: { a, b }, answer: { dist: b - a, mid: (a + b) / 2 }, question: `数轴上点 A 表示 ${a}，点 B 表示 ${b}。A、B 两点间的距离是多少？AB 的中点表示什么数？` }; },
});

defs.push({
  id: 'polynomial-add', name: '整式加减·合并同类项', icon: '🧮', grade: 7, book: '7a', chapter: '第三章 整式及其加减', category: '数与代数',
  desc: '去括号（括号前是负号，括到括号里各项都变号）→ 找同类项 → 合并系数',
  vars: [V('a', 'x² 系数 a', 2, 6, 4), V('b', 'x 系数 b', 1, 9, 5), V('c', '常数 c', 1, 9, 3), V('d', '减去 x² 系数 d', 1, 5, 2)],
  equations: ['去括号：括号前是「−」，去掉括号各项都要变号', '同类项：字母相同且相同字母的指数也相同', '合并同类项：系数相加，字母和指数不变'],
  answerKeys: ['p2', 'p1', 'p0'], answerLabels: { p2: 'x² 的系数', p1: 'x 的系数', p0: '常数项' },
  derive: (s) => { const a = N(s, 'a', 4), b = N(s, 'b', 5), c = N(s, 'c', 3), d = N(s, 'd', 2); return { a, b, c, d, p2: a - d, p1: 2 * b, p0: c }; },
  problem: (s) => `化简：(${s.a}x² + ${s.b}x + ${s.c}) − (${s.d}x² − ${s.b}x)`,
  gen: () => { const a = ri(3, 6), d = ri(1, a - 1), b = ri(1, 6), c = ri(1, 9); return { variables: { a, b, c, d }, answer: { p2: a - d, p1: 2 * b, p0: c }, question: `化简：(${a}x² + ${b}x + ${c}) − (${d}x² − ${b}x)` }; },
});

defs.push({
  id: 'pattern-rule', name: '图形/数字规律探究', icon: '🔷', grade: 7, book: '7a', chapter: '第三章 整式及其加减', category: '数与代数',
  desc: '用小棒摆正方形：第 1 个 4 根，以后每多一个正方形多 3 根，第 n 个 = 3n + 1',
  vars: [V('n', '第 n 个图形', 1, 10, 4)],
  equations: ['第 1 个 4 根；每增加一个正方形多 3 根', '第 n 个 = 4 + 3(n − 1) = 3n + 1'],
  answerKeys: ['sticks'], answerLabels: { sticks: '小棒根数' },
  derive: (s) => { const n = N(s, 'n', 4); return { n, sticks: 3 * n + 1 }; },
  problem: (s) => `按规律摆正方形：第 1 个用 4 根小棒，以后每多摆一个正方形多用 3 根。第 ${s.n} 个图形需要多少根小棒？`,
  gen: () => { const n = ri(3, 10); return { variables: { n }, answer: { sticks: 3 * n + 1 }, question: `按规律摆正方形：第 1 个用 4 根小棒，以后每多摆一个正方形多用 3 根。第 ${n} 个图形需要多少根小棒？` }; },
});

defs.push({
  id: 'segment-midpoint', name: '线段中点与线段和差', icon: '➖', grade: 7, book: '7a', chapter: '第四章 基本平面图形', category: '图形与几何',
  desc: '中点把线段分成相等的两段：M、N 分别是 AC、CB 的中点，MN 恒等于 AB 的一半',
  vars: [V('L', 'AB 的长', 4, 24, 12), V('c', 'AC 的长', 1, 20, 4)],
  equations: ['中点：AM = MC = AC ÷ 2', 'MN = MC + CN = AC/2 + CB/2 = AB/2'],
  answerKeys: ['MN'], answerLabels: { MN: 'MN 的长' },
  derive: (s) => { const L = N(s, 'L', 12), c = Math.min(N(s, 'c', 4), Math.max(1, L - 1)); return { L, c, bc: L - c, mn: L / 2, MN: L / 2, mc: c / 2, cn: (L - c) / 2 }; },
  problem: (s) => `线段 AB = ${s.L}，点 C 在 AB 上且 AC = ${Math.min(s.c, s.L - 1)}，M、N 分别是 AC、CB 的中点，求 MN 的长。`,
  gen: () => { let L = ri(8, 20); if (L % 2) L += 1; const c = ri(2, L - 2); return { variables: { L, c }, answer: { MN: L / 2 }, question: `线段 AB = ${L}，点 C 在 AB 上且 AC = ${c}，M、N 分别是 AC、CB 的中点，求 MN 的长。` }; },
});

defs.push({
  id: 'angle-bisector', name: '角平分线与角的计算', icon: '📐', grade: 7, book: '7a', chapter: '第四章 基本平面图形', category: '图形与几何',
  desc: '角平分线把角分成两个相等的角；补角 180°−∠AOB，余角 90°−∠AOB',
  vars: [V('A', '∠AOB 的度数', 20, 160, 80)],
  equations: ['角平分线：∠AOC = ∠COB = ∠AOB ÷ 2', '补角 = 180° − ∠AOB', '余角 = 90° − ∠AOB（∠AOB < 90° 时）'],
  answerKeys: ['half'], answerLabels: { half: '∠AOC 的度数' },
  derive: (s) => { const A = N(s, 'A', 80); return { A, half: A / 2, supp: 180 - A, comp: Math.max(0, 90 - A) }; },
  problem: (s) => `已知 ∠AOB = ${s.A}°，OC 平分 ∠AOB，求 ∠AOC 的度数。`,
  gen: () => { const A = ri(2, 16) * 10; return { variables: { A }, answer: { half: A / 2 }, question: `已知 ∠AOB = ${A}°，OC 平分 ∠AOB，求 ∠AOC 的度数。` }; },
});

defs.push({
  id: 'linear-equation', name: '一元一次方程解法', icon: '⚖️', grade: 7, book: '7a', chapter: '第五章 一元一次方程', category: '方程与不等式',
  desc: '去括号 → 移项 → 合并同类项 → 系数化为 1 → 验根',
  vars: [V('a', '括号里的 a', 1, 8, 2), V('b', '等号右边的 b', 2, 20, 14)],
  equations: ['去括号（括号前是负号要变号）→ 移项（过等号变号）→ 合并同类项 → 系数化为 1', '3(x + a) − 2(x − 1) = b  ⇒  x = b − 3a − 2'],
  answerKeys: ['x'], answerLabels: { x: '方程的解 x' },
  derive: (s) => {
    const a = N(s, 'a', 2), b = N(s, 'b', 14);
    const x = b - 3 * a - 2;
    return { a, b, l3a: 3 * a, x, check: 3 * (x + a) - 2 * (x - 1) };
  },
  problem: (s) => `解方程：3(x + ${s.a}) − 2(x − 1) = ${s.b}`,
  gen: () => { const a = ri(1, 5), x = ri(1, 9); const b = 3 * (x + a) - 2 * (x - 1); return { variables: { a, b }, answer: { x }, question: `解方程：3(x + ${a}) − 2(x − 1) = ${b}` }; },
});

defs.push({
  id: 'linear-word-problem', name: '一元一次方程应用题', icon: '🚗', grade: 7, book: '7a', chapter: '第五章 一元一次方程', category: '方程与不等式',
  desc: '相遇问题：设 x 小时相遇，则 vA·x + vB·x = 路程，列方程解应用题',
  vars: [V('vA', '甲车速度（km/h）', 20, 90, 60), V('vB', '乙车速度（km/h）', 20, 90, 40), V('dist', '两地路程（km）', 20, 600, 200)],
  equations: ['设 x 小时后相遇：vA·x + vB·x = 路程', 'x = 路程 ÷ (vA + vB)'],
  answerKeys: ['t', 'sa', 'sb'], answerLabels: { t: '相遇时间（小时）', sa: '甲车路程', sb: '乙车路程' },
  derive: (s) => { const vA = N(s, 'vA', 60), vB = N(s, 'vB', 40), dist = N(s, 'dist', 200); const t = dist / (vA + vB); return { vA, vB, dist, t, sa: vA * t, sb: vB * t }; },
  problem: (s) => `甲、乙两地相距 ${s.dist} 千米。A 车从甲地出发，速度 ${s.vA} 千米/时；B 车从乙地出发，速度 ${s.vB} 千米/时，两车同时相向而行，几小时后相遇？`,
  gen: () => { const vA = ri(4, 8) * 10, vB = ri(2, 5) * 10, t = ri(1, 4); const dist = (vA + vB) * t; return { variables: { vA, vB, dist }, answer: { t, sa: vA * t, sb: vB * t }, question: `甲、乙两地相距 ${dist} 千米。A 车从甲地出发，速度 ${vA} 千米/时；B 车从乙地出发，速度 ${vB} 千米/时，两车同时相向而行，几小时后相遇？` }; },
});

// ───────────────────────── 七年级下册 ─────────────────────────
defs.push({
  id: 'power-rules', name: '幂的运算', icon: '🧠', grade: 7, book: '7b', chapter: '第一章 整式的乘除', category: '数与代数',
  desc: '同底数幂相乘指数相加；幂的乘方指数相乘；积的乘方每个因式分别乘方',
  vars: [V('a', '底数 a', 2, 6, 2), V('m', '指数 m', 1, 4, 3), V('n', '指数 n', 1, 3, 2)],
  equations: ['aᵐ · aⁿ = aᵐ⁺ⁿ（底数不变，指数相加）', '(aᵐ)ⁿ = aᵐⁿ（底数不变，指数相乘）', '(ab)ⁿ = aⁿbⁿ'],
  answerKeys: ['add', 'mul', 'v1', 'v2'], answerLabels: { add: 'm + n', mul: 'm × n', v1: 'aᵐ · aⁿ', v2: '(aᵐ)ⁿ' },
  derive: (s) => { const a = N(s, 'a', 2), m = N(s, 'm', 3), n = N(s, 'n', 2); return { a, m, n, add: m + n, mul: m * n, v1: Math.pow(a, m + n), v2: Math.pow(a, m * n) }; },
  problem: (s) => `计算：${s.a}^${s.m} · ${s.a}^${s.n} = ?　(${s.a}^${s.m})^${s.n} = ?`,
  gen: () => { const a = ri(2, 5), m = ri(2, 4), n = ri(1, 3); return { variables: { a, m, n }, answer: { add: m + n, mul: m * n, v1: Math.pow(a, m + n), v2: Math.pow(a, m * n) }, question: `计算：${a}^${m} · ${a}^${n} = ?　(${a}^${m})^${n} = ?` }; },
});

defs.push({
  id: 'multiplication-identity', name: '乘法公式（平方差·完全平方）', icon: '🟦', grade: 7, book: '7b', chapter: '第一章 整式的乘除', category: '数与代数',
  desc: '(a+b)² = a² + 2ab + b² 的几何面积拼法；平方差 (a+b)(a−b) = a² − b²',
  vars: [V('a', '长 a', 2, 9, 4), V('b', '短 b（b < a）', 1, 8, 3)],
  equations: ['(a + b)² = a² + 2ab + b²', '(a + b)(a − b) = a² − b²'],
  answerKeys: ['sum', 'diff'], answerLabels: { sum: '(a+b)²', diff: '(a+b)(a−b)' },
  derive: (s) => { const a = N(s, 'a', 4), b = Math.min(N(s, 'b', 3), N(s, 'a', 4)); return { a, b, sq: a * a, b2: b * b, twoab: 2 * a * b, sum: (a + b) * (a + b), diff: a * a - b * b }; },
  problem: (s) => `用完全平方公式计算 (${s.a} + ${Math.min(s.b, s.a)})²；并用平方差公式计算 (${s.a} + ${Math.min(s.b, s.a)})(${s.a} − ${Math.min(s.b, s.a)})。`,
  gen: () => { const a = ri(3, 8), b = ri(1, a - 1); return { variables: { a, b }, answer: { sum: (a + b) * (a + b), diff: a * a - b * b }, question: `用完全平方公式计算 (${a} + ${b})²；并用平方差公式计算 (${a} + ${b})(${a} − ${b})。` }; },
});

defs.push({
  id: 'parallel-lines', name: '三线八角·平行线判定与性质', icon: '∥', grade: 7, book: '7b', chapter: '第二章 相交线与平行线', category: '图形与几何',
  desc: '两直线平行：同位角相等、内错角相等、同旁内角互补',
  vars: [V('angle', '已知同位角（°）', 30, 80, 60)],
  equations: ['同位角相等 ⇔ 两直线平行', '两直线平行 ⇒ 内错角相等', '两直线平行 ⇒ 同旁内角互补（和 = 180°）'],
  answerKeys: ['alt', 'same'], answerLabels: { alt: '内错角', same: '同旁内角' },
  derive: (s) => { const angle = N(s, 'angle', 60); return { angle, alt: angle, same: 180 - angle }; },
  problem: (s) => `两条平行线被第三条直线所截，一个同位角为 ${s.angle}°，求它的内错角和同旁内角。`,
  gen: () => { const angle = ri(3, 8) * 10; return { variables: { angle }, answer: { alt: angle, same: 180 - angle }, question: `两条平行线被第三条直线所截，一个同位角为 ${angle}°，求它的内错角和同旁内角。` }; },
});

defs.push({
  id: 'parallel-bend', name: '平行线拐点模型', icon: '🦵', grade: 7, book: '7b', chapter: '第二章 相交线与平行线', category: '图形与几何',
  desc: '猪蹄型（M 型）：过拐点作平行线，∠E = ∠A + ∠C；铅笔头型：三个角相加 = 360°',
  vars: [V('A', '上面的角 ∠A（°）', 20, 80, 35), V('C', '下面的角 ∠C（°）', 20, 80, 45)],
  equations: ['过拐点 E 作 EF ∥ AB，则 EF ∥ CD', '猪蹄型：∠E = ∠A + ∠C', '铅笔头型：∠E + ∠A + ∠C = 360°'],
  answerKeys: ['E'], answerLabels: { E: '∠AEC 的度数' },
  derive: (s) => { const A = N(s, 'A', 35), C = N(s, 'C', 45); return { A, C, E: A + C, pencil: 360 - A - C }; },
  problem: (s) => `AB ∥ CD，点 E 在两条平行线之间（猪蹄型），∠A = ${s.A}°，∠C = ${s.C}°，求 ∠AEC 的度数。`,
  gen: () => { const A = ri(2, 7) * 10, C = ri(2, 7) * 10; return { variables: { A, C }, answer: { E: A + C }, question: `AB ∥ CD，点 E 在两条平行线之间（猪蹄型），∠A = ${A}°，∠C = ${C}°，求 ∠AEC 的度数。` }; },
});

defs.push({
  id: 'triangle-angles', name: '三角形边角关系', icon: '🔺', grade: 7, book: '7b', chapter: '第四章 三角形', category: '图形与几何',
  desc: '内角和 180°；外角 = 不相邻两内角之和；两边之和大于第三边',
  vars: [V('A', '∠A（°）', 30, 90, 50), V('B', '∠B（°）', 30, 90, 60)],
  equations: ['∠A + ∠B + ∠C = 180°', '三角形的一个外角 = 与它不相邻的两个内角之和', '两边之和 > 第三边'],
  answerKeys: ['C', 'outer'], answerLabels: { C: '∠C 的度数', outer: '∠A 的外角' },
  derive: (s) => { const A = N(s, 'A', 50), B = Math.min(N(s, 'B', 60), 175 - N(s, 'A', 50)); return { A, B, C: 180 - A - B, outer: A + B }; },
  problem: (s) => `在 △ABC 中，∠A = ${s.A}°，∠B = ${s.B}°，求 ∠C 的度数以及 △ABC 中 ∠A 处外角的度数。`,
  gen: () => { const A = ri(3, 7) * 10, B = ri(3, Math.min(7, 15 - A / 10)) * 10; return { variables: { A, B }, answer: { C: 180 - A - B, outer: A + B }, question: `在 △ABC 中，∠A = ${A}°，∠B = ${B}°，求 ∠C 的度数以及 ∠A 处外角的度数。` }; },
});

defs.push({
  id: 'congruent-triangles', name: '全等三角形判定', icon: '🔁', grade: 7, book: '7b', chapter: '第四章 三角形', category: '图形与几何',
  desc: 'SSS / SAS / ASA / AAS / HL：对应边、对应角分别相等，判断两个三角形全等',
  vars: [V('a', 'AB（cm）', 3, 8, 6), V('b', 'AC（cm）', 3, 8, 4), V('angle', '夹角 ∠A（°）', 30, 80, 50)],
  equations: ['两边及其夹角分别相等 → SAS', '三边分别相等 → SSS；两角及其夹边 → ASA', '直角三角形：斜边和一条直角边相等 → HL'],
  answerKeys: ['bc'], answerLabels: { bc: 'BC（cm）' },
  derive: (s) => { const a = N(s, 'a', 6), b = N(s, 'b', 4), ang = N(s, 'angle', 50); const bc = Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(ang * D2R)); return { a, b, angle: ang, bc: R2(bc), area: R2(0.5 * a * b * Math.sin(ang * D2R)) }; },
  problem: (s) => `在 △ABC 和 △DEF 中，AB = DE = ${s.a} cm，AC = DF = ${s.b} cm，∠A = ∠D = ${s.angle}°，能用 SAS 判定它们全等吗？此时 BC 的长约是多少？`,
  gen: () => { const a = ri(4, 8), b = ri(3, 7), angle = ri(4, 7) * 10; const bc = Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(angle * D2R)); return { variables: { a, b, angle }, answer: { bc: R2(bc) }, question: `在 △ABC 和 △DEF 中，AB = DE = ${a} cm，AC = DF = ${b} cm，∠A = ∠D = ${angle}°，能用 SAS 判定它们全等吗？此时 BC 的长约是多少？` }; },
});

defs.push({
  id: 'hand-in-hand', name: '手拉手模型', icon: '🤝', grade: 7, book: '7b', chapter: '第四章 三角形', category: '图形与几何',
  desc: '共顶点的两个等腰三角形（顶角相等）→ 旋转全等：BD = CE，夹角 = 顶角',
  vars: [V('theta', '顶角 θ（°）', 30, 120, 60), V('side', '腰长（cm）', 3, 8, 5)],
  equations: ['AB = AC，AD = AE，∠BAC = ∠DAE = θ', '△ABD ≌ △ACE（SAS）⇒ BD = CE', 'BD 与 CE 的夹角 = θ'],
  answerKeys: ['theta', 'bd'], answerLabels: { theta: '两线夹角（°）', bd: 'BD = CE（cm）' },
  derive: (s) => { const theta = N(s, 'theta', 60), side = N(s, 'side', 5); return { theta, side, bd: side, angleBetween: theta }; },
  problem: (s) => `△ABC 与 △ADE 都是等腰三角形，AB = AC，AD = AE，∠BAC = ∠DAE = ${s.theta}°，AB = ${s.side} cm。连接 BD、CE，BD 与 CE 有什么关系？它们的夹角是多少度？`,
  gen: () => { const theta = ri(3, 12) * 10, side = ri(3, 7); return { variables: { theta, side }, answer: { theta, bd: side }, question: `△ABC 与 △ADE 都是等腰三角形，AB = AC，AD = AE，∠BAC = ∠DAE = ${theta}°，AB = ${side} cm。连接 BD、CE，BD 与 CE 有什么关系？它们的夹角是多少度？` }; },
});

defs.push({
  id: 'k-line-angle', name: '一线三等角（K 字型）', icon: '📏', grade: 7, book: '7b', chapter: '第四章 三角形', category: '图形与几何',
  desc: '一条直线上三个角相等 → 两个三角形相似；一线三垂直是它的特例：△ABP ∽ △PCE',
  vars: [V('a', 'AB（cm）', 2, 8, 6), V('b', 'BP（cm）', 2, 8, 4), V('c', 'CE（cm）', 2, 8, 3)],
  equations: ['∠B = ∠APE = ∠C（一线三等角）', '△ABP ∽ △PCE ⇒ AB/PC = BP/CE', 'PC = AB · CE ÷ BP'],
  answerKeys: ['pc'], answerLabels: { pc: 'PC（cm）' },
  derive: (s) => { const a = N(s, 'a', 6), b = N(s, 'b', 4), c = N(s, 'c', 3); return { a, b, c, pc: R2(a * c / b) }; },
  problem: (s) => `点 B、P、C 在同一条直线上，AB ⊥ BC，CE ⊥ BC，AP ⊥ PE。已知 AB = ${s.a} cm，BP = ${s.b} cm，CE = ${s.c} cm，求 PC 的长。`,
  gen: () => { const a = ri(3, 8), b = ri(2, 7), c = ri(2, 7); return { variables: { a, b, c }, answer: { pc: R2(a * c / b) }, question: `点 B、P、C 在同一条直线上，AB ⊥ BC，CE ⊥ BC，AP ⊥ PE。已知 AB = ${a} cm，BP = ${b} cm，CE = ${c} cm，求 PC 的长。` }; },
});

defs.push({
  id: 'double-median', name: '倍长中线', icon: '↔️', grade: 7, book: '7b', chapter: '第四章 三角形', category: '图形与几何',
  desc: '遇中线延长一倍构造全等：CE = AB，△ACE 中 AC + CE > AE，所以 AB + AC > 2AD',
  vars: [V('ab', 'AB（cm）', 4, 10, 8), V('ac', 'AC（cm）', 4, 10, 6), V('ad', '中线 AD（cm）', 1, 9, 5)],
  equations: ['延长 AD 到 E，使 DE = AD，连接 CE', '△ABD ≌ △ECD（SAS）⇒ CE = AB', 'AC + CE > AE ⇒ AB + AC > 2AD'],
  answerKeys: ['ae'], answerLabels: { ae: 'AE（=2AD）' },
  derive: (s) => { const ab = N(s, 'ab', 8), ac = N(s, 'ac', 6), ad = N(s, 'ad', 5); return { ab, ac, ad, ae: 2 * ad, ce: ab, ok: Math.abs(ab - ac) < 2 * ad && 2 * ad < ab + ac ? 1 : 0 }; },
  problem: (s) => `在 △ABC 中，AD 是 BC 边上的中线，AB = ${s.ab} cm，AC = ${s.ac} cm，AD = ${s.ad} cm。延长 AD 到 E 使 DE = AD，求 AE 的长，并说明 AB + AC 与 2AD 的大小关系。`,
  gen: () => { let ab = ri(5, 10), ac = ri(4, 9), ad = ri(3, 6); if (!(Math.abs(ab - ac) < 2 * ad && 2 * ad < ab + ac)) ad = Math.ceil((Math.abs(ab - ac) + 1) / 2); return { variables: { ab, ac, ad }, answer: { ae: 2 * ad }, question: `在 △ABC 中，AD 是 BC 边上的中线，AB = ${ab} cm，AC = ${ac} cm，AD = ${ad} cm。延长 AD 到 E 使 DE = AD，求 AE 的长，并说明 AB + AC 与 2AD 的大小关系。` }; },
});

defs.push({
  id: 'axial-symmetry', name: '轴对称与垂直平分线', icon: '🪞', grade: 7, book: '7b', chapter: '第五章 生活中的轴对称', category: '图形与几何',
  desc: '对称轴垂直平分对应点的连线；垂直平分线上的点到线段两端的距离相等',
  vars: [V('d', '点 A 到对称轴的距离', 1, 5, 3), V('h', '点 A 的高度', 1, 4, 2)],
  equations: ['对称轴 ⊥ 对应点连线，且平分这条连线', 'AA′ = 2d', '垂直平分线上的点到线段两端距离相等'],
  answerKeys: ['aa'], answerLabels: { aa: 'AA′ 的长' },
  derive: (s) => { const d = N(s, 'd', 3), h = N(s, 'h', 2); return { d, h, aa: 2 * d, mdist: R2(Math.sqrt(d * d + h * h)) }; },
  problem: (s) => `点 A 到对称轴 l 的距离是 ${s.d} cm，点 A′ 是点 A 关于直线 l 的对称点。求 AA′ 的长。`,
  gen: () => { const d = ri(1, 5), h = ri(1, 4); return { variables: { d, h }, answer: { aa: 2 * d }, question: `点 A 到对称轴 l 的距离是 ${d} cm，点 A′ 是点 A 关于直线 l 的对称点。求 AA′ 的长。` }; },
});

defs.push({
  id: 'isosceles-triangle', name: '等腰三角形·三线合一', icon: '📐', grade: 7, book: '7b', chapter: '第五章 生活中的轴对称', category: '图形与几何',
  desc: '等边对等角；顶角平分线、底边中线、底边高互相重合（三线合一）',
  vars: [V('apex', '顶角 ∠A（°）', 20, 140, 40)],
  equations: ['等边对等角：∠B = ∠C = (180° − ∠A) ÷ 2', '顶角平分线 = 底边中线 = 底边高（三线合一）', '有一个角是 60° 的等腰三角形是等边三角形'],
  answerKeys: ['base'], answerLabels: { base: '底角 ∠B' },
  derive: (s) => { const apex = N(s, 'apex', 40); return { apex, base: (180 - apex) / 2 }; },
  problem: (s) => `在等腰 △ABC 中，AB = AC，顶角 ∠A = ${s.apex}°，求底角 ∠B 的度数。`,
  gen: () => { const apex = ri(2, 13) * 10; return { variables: { apex }, answer: { base: (180 - apex) / 2 }, question: `在等腰 △ABC 中，AB = AC，顶角 ∠A = ${apex}°，求底角 ∠B 的度数。` }; },
});

defs.push({
  id: 'general-drinking-horse', name: '将军饮马（最短路径）', icon: '🐎', grade: 7, book: '7b', chapter: '第五章 生活中的轴对称', category: '图形与几何',
  desc: '作 A 关于河岸的对称点 A′，连 A′B 交河岸于 P：PA + PB = A′B 最短',
  vars: [V('ha', 'A 到河岸的距离', 1, 4, 2), V('hb', 'B 到河岸的距离', 1, 4, 3), V('xb', 'B 离 A 的水平距离', 2, 8, 5)],
  equations: ['作 A 关于河岸 l 的对称点 A′', '连接 A′B，与 l 的交点就是使 PA + PB 最小的点 P', 'PA + PB = PA′ + PB = A′B（两点之间线段最短）'],
  answerKeys: ['minlen'], answerLabels: { minlen: '最短路程（PA+PB）' },
  derive: (s) => { const ha = N(s, 'ha', 2), hb = N(s, 'hb', 3), xb = N(s, 'xb', 5); const minlen = Math.sqrt(xb * xb + (ha + hb) * (ha + hb)); return { ha, hb, xb, minlen: R2(minlen), px: R2(xb * ha / (ha + hb)) }; },
  problem: (s) => `河岸是一条直线 l，A 到 l 的距离为 ${s.ha} km，B 到 l 的距离为 ${s.hb} km，A、B 在 l 同侧且 B 沿河岸方向离 A 的水平距离为 ${s.xb} km。在 l 上找点 P 使 PA + PB 最小，最短路程是多少？`,
  gen: () => { const ha = ri(1, 4), hb = ri(1, 4), xb = ri(3, 7); const minlen = Math.sqrt(xb * xb + (ha + hb) * (ha + hb)); return { variables: { ha, hb, xb }, answer: { minlen: R2(minlen) }, question: `河岸是一条直线 l，A 到 l 的距离为 ${ha} km，B 到 l 的距离为 ${hb} km，A、B 在 l 同侧且 B 沿河岸方向离 A 的水平距离为 ${xb} km。在 l 上找点 P 使 PA + PB 最小，最短路程是多少？` }; },
});

defs.push({
  id: 'folding-model', name: '折叠模型', icon: '📄', grade: 7, book: '7b', chapter: '第五章 生活中的轴对称', category: '图形与几何',
  desc: '折叠 = 轴对称 → 对应边相等、对应角相等；设 x 用勾股定理列方程',
  vars: [V('w', 'AB（长）', 4, 10, 6), V('h', 'BC（宽）', 2, 8, 4)],
  equations: ['折叠沿折痕翻折：对应边相等、对应角相等', '设 EC = x，则 AE = x，DE = AB − x', 'Rt△ADE 中：AD² + DE² = AE²'],
  answerKeys: ['x', 'area'], answerLabels: { x: 'EC = AE', area: '重叠部分面积' },
  derive: (s) => { const w = N(s, 'w', 6), h = Math.min(N(s, 'h', 4), N(s, 'w', 6)); const x = (w * w + h * h) / (2 * w); return { w, h, x: R2(x), de: R2(w - x), area: R2(x * h / 2) }; },
  problem: (s) => { const h = Math.min(s.h, s.w); return `矩形 ABCD 中，AB = ${s.w}，BC = ${h}。把 △ABC 沿对角线 AC 折叠，点 B 落在 B′ 处，AB′ 与 CD 交于 E。设 EC = x，求 x 和重叠部分 △AEC 的面积。`; },
  gen: () => { const w = ri(5, 9), h = ri(3, w); const x = (w * w + h * h) / (2 * w); return { variables: { w, h }, answer: { x: R2(x), area: R2(x * h / 2) }, question: `矩形 ABCD 中，AB = ${w}，BC = ${h}。把 △ABC 沿对角线 AC 折叠，点 B 落在 B′ 处，AB′ 与 CD 交于 E。设 EC = x，求 x 和重叠部分 △AEC 的面积。` }; },
});

defs.push({
  id: 'probability-basic', name: '等可能事件的概率', icon: '🎲', grade: 7, book: '7b', chapter: '第六章 概率初步', category: '统计与概率',
  desc: 'P(事件) = 有利结果数 ÷ 所有等可能结果数；摸到红球的概率',
  vars: [V('red', '红球数', 1, 9, 3), V('white', '白球数', 1, 9, 5)],
  equations: ['P = 事件包含的结果数 ÷ 所有等可能结果数', 'P(摸到红球) = 红球数 ÷ (红球数 + 白球数)'],
  answerKeys: ['total', 'p'], answerLabels: { total: '球的总数', p: 'P(红球)' },
  derive: (s) => { const red = N(s, 'red', 3), white = N(s, 'white', 5); return { red, white, total: red + white, p: R2(red / (red + white)), pct: R2(red / (red + white) * 100) }; },
  problem: (s) => `不透明袋子里有 ${s.red} 个红球和 ${s.white} 个白球，这些球除颜色外都相同。随机摸出一个球，摸到红球的概率是多少？`,
  gen: () => { const red = ri(1, 8), white = ri(1, 8); return { variables: { red, white }, answer: { total: red + white, p: R2(red / (red + white)) }, question: `不透明袋子里有 ${red} 个红球和 ${white} 个白球，这些球除颜色外都相同。随机摸出一个球，摸到红球的概率是多少？` }; },
});

// ───────────────────────── 八年级上册 ─────────────────────────
defs.push({
  id: 'pythagorean', name: '勾股定理与弦图', icon: '📐', grade: 8, book: '8a', chapter: '第一章 勾股定理', category: '图形与几何',
  desc: '直角三角形两直角边 a、b 与斜边 c 满足 a² + b² = c²；赵爽弦图面积割补',
  vars: [V('a', '直角边 a', 3, 9, 3), V('b', '直角边 b', 3, 9, 4)],
  equations: ['a² + b² = c²', '赵爽弦图：大正方形面积 = 4 个直角三角形 + 中间小正方形', 'c = √(a² + b²)'],
  answerKeys: ['c2', 'c'], answerLabels: { c2: 'c²', c: '斜边 c' },
  derive: (s) => { const a = N(s, 'a', 3), b = N(s, 'b', 4); return { a, b, a2: a * a, b2: b * b, c2: a * a + b * b, c: R2(Math.sqrt(a * a + b * b)) }; },
  problem: (s) => `直角三角形的两条直角边分别是 ${s.a} 和 ${s.b}，斜边 c 的平方是多少？斜边 c 约等于多少（保留两位小数）？`,
  gen: () => { const a = ri(3, 8), b = ri(3, 8); return { variables: { a, b }, answer: { c2: a * a + b * b, c: R2(Math.sqrt(a * a + b * b)) }, question: `直角三角形的两条直角边分别是 ${a} 和 ${b}，斜边 c 的平方是多少？斜边 c 约等于多少（保留两位小数）？` }; },
});

defs.push({
  id: 'real-radical', name: '实数·二次根式', icon: '√', grade: 8, book: '8a', chapter: '第二章 实数', category: '数与代数',
  desc: '√(a²b) = a√b：把被开方数里的完全平方因数开出来，化成最简二次根式',
  vars: [V('a', '被开方数', 2, 72, 12)],
  equations: ['√(ab) = √a · √b（a ≥ 0，b ≥ 0）', '√(a²b) = a√b（a ≥ 0）', '最简二次根式：被开方数不含完全平方因数'],
  answerKeys: ['outside', 'inside', 'decimal'], answerLabels: { outside: '根号外的因数', inside: '根号内', decimal: '近似值' },
  derive: (s) => {
    const a = Math.max(2, Math.round(N(s, 'a', 12)));
    let kk = 1; let rem = a;
    for (let i = 2; i * i <= rem; i++) { while (rem % (i * i) === 0) { kk *= i; rem /= i * i; } }
    return { a, outside: kk, inside: rem, decimal: R2(Math.sqrt(a)) };
  },
  problem: (s) => `化简 √${s.a} 为最简二次根式，并求它的近似值（保留两位小数）。`,
  gen: () => { const a = ri(8, 72); let kk = 1, rem = a; for (let i = 2; i * i <= rem; i++) { while (rem % (i * i) === 0) { kk *= i; rem /= i * i; } } return { variables: { a }, answer: { outside: kk, inside: rem, decimal: R2(Math.sqrt(a)) }, question: `化简 √${a} 为最简二次根式，并求它的近似值（保留两位小数）。` }; },
});

defs.push({
  id: 'coord-plane', name: '平面直角坐标系', icon: '🗺️', grade: 8, book: '8a', chapter: '第三章 位置与坐标', category: '函数',
  desc: '象限符号；关于 x 轴、y 轴、原点对称的坐标；点的平移（横加右、纵加上）',
  vars: [V('x', '点 P 的横坐标', 1, 6, 3), V('y', '点 P 的纵坐标', 1, 6, 4), V('dx', '向右平移', 1, 4, 2)],
  equations: ['第一象限 (+, +)，第二象限 (−, +)，第三象限 (−, −)，第四象限 (+, −)', '关于 x 轴：(x, y) → (x, −y)；关于 y 轴：(x, y) → (−x, y)；关于原点：(x, y) → (−x, −y)', '向右平移 a：(x, y) → (x + a, y)'],
  answerKeys: ['ry', 'tx'], answerLabels: { ry: '关于 x 轴对称的纵坐标', tx: '右移后的横坐标' },
  derive: (s) => { const x = N(s, 'x', 3), y = N(s, 'y', 4), dx = N(s, 'dx', 2); return { x, y, dx, rx: x, ry: -y, ox: -x, oy: -y, tx: x + dx }; },
  problem: (s) => `点 P(${s.x}, ${s.y}) 关于 x 轴对称的点的坐标是什么？把点 P 向右平移 ${s.dx} 个单位后，横坐标是多少？`,
  gen: () => { const x = ri(1, 6), y = ri(1, 6), dx = ri(1, 4); return { variables: { x, y, dx }, answer: { ry: -y, tx: x + dx }, question: `点 P(${x}, ${y}) 关于 x 轴对称的点的坐标是什么？把点 P 向右平移 ${dx} 个单位后，横坐标是多少？` }; },
});

defs.push({
  id: 'linear-function', name: '一次函数 y = kx + b', icon: '📈', grade: 8, book: '8a', chapter: '第四章 一次函数', category: '函数',
  desc: 'k 决定增减（k>0 上升）；b 是与 y 轴交点的纵坐标；两点确定一条直线',
  vars: [V('k', '斜率 k', 1, 5, 2), V('b', '截距 b', -4, 4, 1)],
  equations: ['y = kx + b', 'k > 0 时 y 随 x 增大而增大；k < 0 时 y 随 x 增大而减小', '与 y 轴交点 (0, b)；与 x 轴交点 (−b/k, 0)'],
  answerKeys: ['at1', 'atNeg1'], answerLabels: { at1: 'x = 1 时 y', atNeg1: 'x = −1 时 y' },
  derive: (s) => { const k = N(s, 'k', 2), b = N(s, 'b', 1); return { k, b, at1: k + b, atNeg1: -k + b, zero: R2(-b / k) }; },
  problem: (s) => `一次函数 y = ${s.k}x ${s.b >= 0 ? '+ ' + s.b : '− ' + Math.abs(s.b)}，当 x = 1 和 x = −1 时，y 的值分别是多少？`,
  gen: () => { const k = ri(1, 4), b = ri(-3, 3); return { variables: { k, b }, answer: { at1: k + b, atNeg1: -k + b }, question: `一次函数 y = ${k}x ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)}，当 x = 1 和 x = −1 时，y 的值分别是多少？` }; },
});

defs.push({
  id: 'linear-function-eq', name: '一次函数与方程/不等式', icon: '📉', grade: 8, book: '8a', chapter: '第四章 一次函数', category: '函数',
  desc: '直线与 x 轴交点的横坐标 = 方程 kx + b = 0 的解；图像在 x 轴上方 = 不等式 kx + b > 0 的解集',
  vars: [V('k', '斜率 k', 1, 5, 2), V('b', '截距 b', -4, 4, -2)],
  equations: ['kx + b = 0 的解 ⇔ 直线 y = kx + b 与 x 轴交点的横坐标 x = −b/k', 'kx + b > 0 的解集 ⇔ 图像在 x 轴上方部分的 x 范围', 'k < 0 时不等号方向要反过来'],
  answerKeys: ['root'], answerLabels: { root: '方程的解 x' },
  derive: (s) => { const k = N(s, 'k', 2), b = N(s, 'b', -2); return { k, b, root: R2(-b / k), y0: b }; },
  problem: (s) => `一次函数 y = ${s.k}x ${s.b >= 0 ? '+ ' + s.b : '− ' + Math.abs(s.b)} 的图像与 x 轴交点的横坐标是多少？方程 ${s.k}x ${s.b >= 0 ? '+ ' + s.b : '− ' + Math.abs(s.b)} = 0 的解是什么？`,
  gen: () => { let k = ri(1, 4), b = ri(-4, 4); if (b === 0) b = -2; return { variables: { k, b }, answer: { root: R2(-b / k) }, question: `一次函数 y = ${k}x ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)} 的图像与 x 轴交点的横坐标是多少？方程 ${k}x ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)} = 0 的解是什么？` }; },
});

defs.push({
  id: 'linear-system', name: '二元一次方程组·消元', icon: '⚖️', grade: 8, book: '8a', chapter: '第五章 二元一次方程组', category: '方程与不等式',
  desc: '加减消元：两个方程相加或相减消去一个未知数，解出一个再回代',
  vars: [V('s', 'x 与 y 的和', 2, 20, 10), V('d', 'x 与 y 的差', 1, 12, 4)],
  equations: ['x + y = s；x − y = d', '两式相加：2x = s + d ⇒ x = (s + d) ÷ 2', '回代：y = s − x'],
  answerKeys: ['x', 'y'], answerLabels: { x: 'x', y: 'y' },
  derive: (s) => { const S = N(s, 's', 10), D = Math.min(N(s, 'd', 4), N(s, 's', 10)); return { s: S, d: D, x: (S + D) / 2, y: (S - D) / 2 }; },
  problem: (s) => `解方程组：x + y = ${s.s}，x − y = ${Math.min(s.d, s.s)}。`,
  gen: () => { const x = ri(4, 12), y = ri(1, x - 1); return { variables: { s: x + y, d: x - y }, answer: { x, y }, question: `解方程组：x + y = ${x + y}，x − y = ${x - y}。` }; },
});

defs.push({
  id: 'data-analysis', name: '平均数·中位数·众数', icon: '📊', grade: 8, book: '8a', chapter: '第六章 数据的分析', category: '统计与概率',
  desc: '平均数 = 总和 ÷ 个数；中位数 = 排序后中间的数；众数 = 出现次数最多的数',
  vars: [V('a', '数据 1', 1, 9, 3), V('b', '数据 2', 1, 9, 7), V('c', '数据 3（出现两次）', 1, 9, 5), V('d', '数据 4', 1, 9, 9)],
  equations: ['平均数 x̄ = (x₁ + x₂ + … + xₙ) ÷ n', '中位数：先把数据从小到大排序，取中间位置的数', '众数：出现次数最多的数据'],
  answerKeys: ['mean', 'median', 'mode'], answerLabels: { mean: '平均数', median: '中位数', mode: '众数' },
  derive: (s) => { const a = N(s, 'a', 3), b = N(s, 'b', 7), c = N(s, 'c', 5), d = N(s, 'd', 9); const arr = [a, b, c, d, c].sort((x, y) => x - y); const sum = a + b + c + d + c; return { a, b, c, d, sum, mean: R2(sum / 5), median: arr[2], mode: c }; },
  problem: (s) => `一组数据：${s.a}、${s.b}、${s.c}、${s.d}、${s.c}。求这组数据的平均数、中位数和众数。`,
  gen: () => { const a = ri(1, 9), b = ri(1, 9), c = ri(1, 9), d = ri(1, 9); const arr = [a, b, c, d, c].sort((x, y) => x - y); return { variables: { a, b, c, d }, answer: { mean: R2((a + b + c + d + c) / 5), median: arr[2], mode: c }, question: `一组数据：${a}、${b}、${c}、${d}、${c}。求这组数据的平均数、中位数和众数。` }; },
});

// ───────────────────────── 八年级下册 ─────────────────────────
defs.push({
  id: 'right-triangle-hl', name: '直角三角形全等与斜边中线', icon: '🔺', grade: 8, book: '8b', chapter: '第一章 三角形的证明', category: '图形与几何',
  desc: 'HL 判定；直角三角形斜边上的中线 = 斜边的一半；30° 所对直角边 = 斜边的一半',
  vars: [V('a', '30° 所对的直角边 a', 3, 8, 3)],
  equations: ['HL：斜边和一条直角边分别相等的两个直角三角形全等', '直角三角形斜边上的中线 = 斜边 ÷ 2', '30° 所对直角边 = 斜边 ÷ 2；三边比 1 : √3 : 2'],
  answerKeys: ['hyp', 'other', 'median'], answerLabels: { hyp: '斜边', other: '另一直角边', median: '斜边中线' },
  derive: (s) => { const a = N(s, 'a', 3); return { a, hyp: 2 * a, other: R2(a * Math.sqrt(3)), median: a }; },
  problem: (s) => `在 Rt△ABC 中，∠C = 90°，∠A = 30°，它所对的直角边 BC = ${s.a}。求斜边 AB、另一直角边 AC 和斜边上的中线。`,
  gen: () => { const a = ri(3, 8); return { variables: { a }, answer: { hyp: 2 * a, other: R2(a * Math.sqrt(3)), median: a }, question: `在 Rt△ABC 中，∠C = 90°，∠A = 30°，它所对的直角边 BC = ${a}。求斜边 AB、另一直角边 AC 和斜边上的中线。` }; },
});

defs.push({
  id: 'inequality-solve', name: '一元一次不等式（组）', icon: '🚦', grade: 8, book: '8b', chapter: '第二章 一元一次不等式与一元一次不等式组', category: '方程与不等式',
  desc: '移项、合并；系数化为 1 时除以负数要变号；解集在数轴上表示',
  vars: [V('a', '常数 a', 1, 20, 7), V('b', '右边的 b', 1, 12, 3)],
  equations: ['−2x + a > b ⇒ −2x > b − a', '两边同除以 −2，不等号方向改变：x < (a − b) ÷ 2', '数轴上：小于用空心点，向左画'],
  answerKeys: ['bound'], answerLabels: { bound: '解集的边界值' },
  derive: (s) => { const a = N(s, 'a', 7), b = N(s, 'b', 3); return { a, b, bound: R2((a - b) / 2) }; },
  problem: (s) => `解不等式：−2x + ${s.a} > ${s.b}。`,
  gen: () => { const a = ri(4, 20), b = ri(1, 12); return { variables: { a, b }, answer: { bound: R2((a - b) / 2) }, question: `解不等式：−2x + ${a} > ${b}。` }; },
});

defs.push({
  id: 'translation-rotation', name: '平移与旋转', icon: '🔄', grade: 8, book: '8b', chapter: '第三章 图形的平移与旋转', category: '图形与几何',
  desc: '平移：形状大小方向都不变，坐标「右加左减、上加下减」；旋转：对应点到旋转中心等距、对应角相等',
  vars: [V('dx', '向右平移', 1, 5, 3), V('dy', '向上平移', 1, 4, 2), V('angle', '旋转角（°）', 30, 180, 90)],
  equations: ['平移 (x, y) → (x + dx, y + dy)，图形形状、大小、方向都不变', '旋转：对应点到旋转中心的距离相等，对应角相等', '绕原点旋转 180°：(x, y) → (−x, −y)'],
  answerKeys: ['tx', 'ty'], answerLabels: { tx: '平移后的横坐标', ty: '平移后的纵坐标' },
  derive: (s) => { const dx = N(s, 'dx', 3), dy = N(s, 'dy', 2), angle = N(s, 'angle', 90); return { dx, dy, angle, tx: 1 + dx, ty: 2 + dy, rx: -1, ry: -2 }; },
  problem: (s) => `点 P(1, 2) 向右平移 ${s.dx} 个单位、向上平移 ${s.dy} 个单位后的坐标是什么？`,
  gen: () => { const dx = ri(1, 5), dy = ri(1, 4), angle = ri(3, 18) * 10; return { variables: { dx, dy, angle }, answer: { tx: 1 + dx, ty: 2 + dy }, question: `点 P(1, 2) 向右平移 ${dx} 个单位、向上平移 ${dy} 个单位后的坐标是什么？` }; },
});

defs.push({
  id: 'factorization', name: '因式分解', icon: '🧩', grade: 8, book: '8b', chapter: '第四章 因式分解', category: '数与代数',
  desc: '一提（公因式）二套（公式）三检查：a x² + 2ac x + a c² = a(x + c)²',
  vars: [V('a', '公因式 a', 1, 9, 2), V('c', '括号里的 c', 1, 6, 3)],
  equations: ['因式分解：把多项式化成几个整式的积', '一提公因式，二套（平方差 / 完全平方）公式，三检查是否分解彻底', 'a x² + 2ac x + a c² = a(x + c)²'],
  answerKeys: ['mid', 'val'], answerLabels: { mid: '中间项系数（2ac）', val: '当 x = 1 时代数式的值' },
  derive: (s) => { const a = N(s, 'a', 2), c = N(s, 'c', 3); return { a, c, mid: 2 * a * c, last: a * c * c, val: a * (1 + c) * (1 + c) }; },
  problem: (s) => `把多项式 ${s.a}x² + ${2 * s.a * s.c}x + ${s.a * s.c * s.c} 分解因式，并求当 x = 1 时这个代数式的值。`,
  gen: () => { const a = ri(2, 6), c = ri(1, 5); return { variables: { a, c }, answer: { mid: 2 * a * c, val: a * (1 + c) * (1 + c) }, question: `把多项式 ${a}x² + ${2 * a * c}x + ${a * c * c} 分解因式，并求当 x = 1 时这个代数式的值。` }; },
});

defs.push({
  id: 'fractional-equation', name: '分式方程与增根', icon: '➗', grade: 8, book: '8b', chapter: '第五章 分式与分式方程', category: '方程与不等式',
  desc: '去分母（乘最简公分母）→ 解整式方程 → 必须验根，使分母为 0 的根是增根',
  vars: [V('a', '分子里的 a', 1, 9, 3), V('b', '右边的 b', 2, 12, 5)],
  equations: ['最简公分母是 (x − 1)，两边同乘 (x − 1)', '解得 x 后必须代入最简公分母：若 x − 1 = 0，则是增根，要舍去', '(x + a)/(x − 1) = b/(x − 1) + 2 ⇒ x = a − b + 2'],
  answerKeys: ['sol'], answerLabels: { sol: '整式方程的解 x' },
  derive: (s) => { const a = N(s, 'a', 3), b = N(s, 'b', 5); const sol = a - b + 2; return { a, b, sol, extraneous: sol === 1 ? 1 : 0 }; },
  problem: (s) => `解分式方程：(x + ${s.a})/(x − 1) = ${s.b}/(x − 1) + 2。`,
  gen: () => { const a = ri(1, 8), b = ri(2, 11); return { variables: { a, b }, answer: { sol: a - b + 2 }, question: `解分式方程：(x + ${a})/(x − 1) = ${b}/(x − 1) + 2。` }; },
});

defs.push({
  id: 'parallelogram-props', name: '平行四边形性质与判定', icon: '▱', grade: 8, book: '8b', chapter: '第六章 平行四边形', category: '图形与几何',
  desc: '对边平行且相等、对角相等、对角线互相平分；五种判定方法',
  vars: [V('base', '底边 AB', 4, 10, 8), V('side', '邻边 AD', 3, 10, 5), V('angle', '∠A（°）', 40, 80, 60)],
  equations: ['AB ∥ CD，AD ∥ BC；AB = CD，AD = BC', '∠A = ∠C，∠B = ∠D；对角线互相平分', '判定：一组对边平行且相等 / 两组对边分别相等 / 对角线互相平分'],
  answerKeys: ['perimeter', 'area'], answerLabels: { perimeter: '周长', area: '面积' },
  derive: (s) => { const base = N(s, 'base', 8), side = N(s, 'side', 5), angle = N(s, 'angle', 60); return { base, side, angle, perimeter: 2 * (base + side), area: R2(base * side * Math.sin(angle * D2R)) }; },
  problem: (s) => `平行四边形 ABCD 中，AB = ${s.base}，AD = ${s.side}，∠A = ${s.angle}°。它的周长和面积各是多少？`,
  gen: () => { const base = ri(5, 10), side = ri(3, 9), angle = ri(4, 8) * 10; return { variables: { base, side, angle }, answer: { perimeter: 2 * (base + side), area: R2(base * side * Math.sin(angle * D2R)) }, question: `平行四边形 ABCD 中，AB = ${base}，AD = ${side}，∠A = ${angle}°。它的周长和面积各是多少？` }; },
});

defs.push({
  id: 'midline', name: '三角形中位线', icon: '📏', grade: 8, book: '8b', chapter: '第六章 平行四边形', category: '图形与几何',
  desc: '连接三角形两边中点的线段平行于第三边，且等于第三边的一半',
  vars: [V('b', '第三边 BC', 4, 16, 10), V('h', '高', 3, 10, 6)],
  equations: ['D、E 分别是 AB、AC 的中点 ⇒ DE 是 △ABC 的中位线', 'DE ∥ BC 且 DE = BC ÷ 2', '中点四边形是平行四边形'],
  answerKeys: ['de'], answerLabels: { de: '中位线 DE' },
  derive: (s) => { const b = N(s, 'b', 10), h = N(s, 'h', 6); return { b, h, de: b / 2, area: b * h / 2 }; },
  problem: (s) => `在 △ABC 中，D、E 分别是 AB、AC 的中点，BC = ${s.b}，求 DE 的长。`,
  gen: () => { const b = ri(6, 16), h = ri(3, 9); return { variables: { b, h }, answer: { de: b / 2 }, question: `在 △ABC 中，D、E 分别是 AB、AC 的中点，BC = ${b}，求 DE 的长。` }; },
});

// ───────────────────────── 九年级上册 ─────────────────────────
defs.push({
  id: 'rectangle', name: '矩形', icon: '▭', grade: 9, book: '9a', chapter: '第一章 特殊平行四边形', category: '图形与几何',
  desc: '四个角都是直角；对角线相等且互相平分；直角三角形斜边中线 = 斜边一半',
  vars: [V('w', '长 AB', 2, 10, 6), V('h', '宽 AD', 2, 8, 4)],
  equations: ['矩形的四个角都是 90°；对角线相等且互相平分', '对角线 AC = BD = √(AB² + AD²)', '直角三角形斜边上的中线 = 斜边的一半'],
  answerKeys: ['diag', 'area'], answerLabels: { diag: '对角线长', area: '面积' },
  derive: (s) => { const w = N(s, 'w', 6), h = N(s, 'h', 4); return { w, h, diag: R2(Math.sqrt(w * w + h * h)), area: w * h, half: R2(Math.sqrt(w * w + h * h) / 2) }; },
  problem: (s) => `矩形 ABCD 中，AB = ${s.w}，AD = ${s.h}。求它的对角线和面积。`,
  gen: () => { const w = ri(4, 10), h = ri(3, 8); return { variables: { w, h }, answer: { diag: R2(Math.sqrt(w * w + h * h)), area: w * h }, question: `矩形 ABCD 中，AB = ${w}，AD = ${h}。求它的对角线和面积。` }; },
});

defs.push({
  id: 'rhombus', name: '菱形', icon: '◆', grade: 9, book: '9a', chapter: '第一章 特殊平行四边形', category: '图形与几何',
  desc: '四边相等；对角线互相垂直且平分；面积 = 两条对角线乘积 ÷ 2',
  vars: [V('d1', '对角线 AC', 2, 12, 6), V('d2', '对角线 BD', 2, 12, 8)],
  equations: ['菱形的四条边都相等', '对角线互相垂直且平分；每条对角线平分一组对角', '面积 = 对角线乘积 ÷ 2 = d₁·d₂ ÷ 2'],
  answerKeys: ['side', 'area'], answerLabels: { side: '边长', area: '面积' },
  derive: (s) => { const d1 = N(s, 'd1', 6), d2 = N(s, 'd2', 8); return { d1, d2, side: R2(Math.sqrt(d1 * d1 + d2 * d2) / 2), area: d1 * d2 / 2 }; },
  problem: (s) => `菱形 ABCD 的两条对角线 AC = ${s.d1}，BD = ${s.d2}。求菱形的边长和面积。`,
  gen: () => { const d1 = ri(3, 12) * 2, d2 = ri(3, 12) * 2; return { variables: { d1, d2 }, answer: { side: R2(Math.sqrt(d1 * d1 + d2 * d2) / 2), area: d1 * d2 / 2 }, question: `菱形 ABCD 的两条对角线 AC = ${d1}，BD = ${d2}。求菱形的边长和面积。` }; },
});

defs.push({
  id: 'quadratic-equation', name: '一元二次方程解法', icon: '🧮', grade: 9, book: '9a', chapter: '第二章 一元二次方程', category: '方程与不等式',
  desc: '因式分解、直接开平方、配方法、求根公式 x = (−b ± √Δ)/(2a)',
  vars: [V('r1', '根 x₁', 1, 8, 2), V('r2', '根 x₂', 1, 8, 5)],
  equations: ['(x − r₁)(x − r₂) = 0 是因式分解法', '求根公式：x = (−b ± √(b² − 4ac)) ÷ (2a)', 'x² − (r₁ + r₂)x + r₁r₂ = 0'],
  answerKeys: ['sum', 'prod'], answerLabels: { sum: '两根之和', prod: '两根之积' },
  derive: (s) => { const r1 = N(s, 'r1', 2), r2 = N(s, 'r2', 5); const sum = r1 + r2, prod = r1 * r2; return { r1, r2, sum, prod, b: -sum, c: prod, disc: sum * sum - 4 * prod }; },
  problem: (s) => `解方程：x² − ${s.r1 + s.r2}x + ${s.r1 * s.r2} = 0。`,
  gen: () => { const r1 = ri(1, 7), r2 = ri(1, 8); return { variables: { r1, r2 }, answer: { sum: r1 + r2, prod: r1 * r2 }, question: `解方程：x² − ${r1 + r2}x + ${r1 * r2} = 0。` }; },
});

defs.push({
  id: 'quadratic-discriminant', name: '判别式与根的情况', icon: '🔍', grade: 9, book: '9a', chapter: '第二章 一元二次方程', category: '方程与不等式',
  desc: 'Δ = b² − 4ac：Δ>0 有两个不等实根；Δ=0 有两个相等实根；Δ<0 无实数根',
  vars: [V('a', '二次项系数 a', 1, 3, 1), V('b', '一次项系数 b', -5, 5, -2), V('c', '常数项 c', -5, 5, -3)],
  equations: ['Δ = b² − 4ac', 'Δ > 0：两个不相等的实数根；Δ = 0：两个相等的实数根；Δ < 0：没有实数根', '抛物线与 x 轴交点个数与 Δ 一致'],
  answerKeys: ['disc', 'count'], answerLabels: { disc: '判别式 Δ', count: '实根的个数' },
  derive: (s) => { const a = N(s, 'a', 1), b = N(s, 'b', -2), c = N(s, 'c', -3); const disc = b * b - 4 * a * c; return { a, b, c, disc, count: disc > 0 ? 2 : disc === 0 ? 1 : 0 }; },
  problem: (s) => `判断一元二次方程 ${s.a}x² ${s.b >= 0 ? '+ ' + s.b : '− ' + Math.abs(s.b)}x ${s.c >= 0 ? '+ ' + s.c : '− ' + Math.abs(s.c)} = 0 的根的情况。`,
  gen: () => { const a = ri(1, 3), b = ri(-5, 5), c = ri(-5, 5); const disc = b * b - 4 * a * c; return { variables: { a, b, c }, answer: { disc, count: disc > 0 ? 2 : disc === 0 ? 1 : 0 }, question: `判断一元二次方程 ${a}x² ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)}x ${c >= 0 ? '+ ' + c : '− ' + Math.abs(c)} = 0 的根的情况。` }; },
});

defs.push({
  id: 'vieta', name: '根与系数的关系（韦达）', icon: '🔗', grade: 9, book: '9a', chapter: '第二章 一元二次方程', category: '方程与不等式',
  desc: 'x₁ + x₂ = −b/a，x₁x₂ = c/a；x₁² + x₂² = (x₁+x₂)² − 2x₁x₂',
  vars: [V('r1', '根 x₁', 1, 8, 2), V('r2', '根 x₂', 1, 8, 5)],
  equations: ['x₁ + x₂ = −b/a', 'x₁·x₂ = c/a', 'x₁² + x₂² = (x₁ + x₂)² − 2x₁x₂'],
  answerKeys: ['sum', 'prod', 'sqsum'], answerLabels: { sum: '两根之和', prod: '两根之积', sqsum: 'x₁² + x₂²' },
  derive: (s) => { const r1 = N(s, 'r1', 2), r2 = N(s, 'r2', 5); const sum = r1 + r2, prod = r1 * r2; return { r1, r2, sum, prod, sqsum: sum * sum - 2 * prod }; },
  problem: (s) => `已知方程 x² − ${s.r1 + s.r2}x + ${s.r1 * s.r2} = 0 的两根为 x₁、x₂，求 x₁ + x₂、x₁·x₂ 和 x₁² + x₂²。`,
  gen: () => { const r1 = ri(1, 7), r2 = ri(1, 8); const sum = r1 + r2, prod = r1 * r2; return { variables: { r1, r2 }, answer: { sum, prod, sqsum: sum * sum - 2 * prod }, question: `已知方程 x² − ${sum}x + ${prod} = 0 的两根为 x₁、x₂，求 x₁ + x₂、x₁·x₂ 和 x₁² + x₂²。` }; },
});

defs.push({
  id: 'similar-triangles', name: '相似三角形判定与性质', icon: '🔻', grade: 9, book: '9a', chapter: '第四章 图形的相似', category: '图形与几何',
  desc: 'AA / SAS / SSS；相似比 k：周长比 = k，面积比 = k²，对应高之比 = k',
  vars: [V('k', '相似比 k', 1, 3, 2), V('angle', '对应角（°）', 40, 80, 60)],
  equations: ['两角分别相等 → 两三角形相似（AA）', '相似三角形周长的比 = 相似比 k', '相似三角形面积的比 = k²'],
  answerKeys: ['perimRatio', 'areaRatio'], answerLabels: { perimRatio: '周长比', areaRatio: '面积比' },
  derive: (s) => { const k = N(s, 'k', 2), angle = N(s, 'angle', 60); return { k, angle, perimRatio: k, areaRatio: k * k }; },
  problem: (s) => `△ABC ∽ △DEF，相似比为 ${s.k}。它们的周长比和面积比分别是多少？`,
  gen: () => { const k = ri(1, 3), angle = ri(4, 8) * 10; return { variables: { k, angle }, answer: { perimRatio: k, areaRatio: k * k }, question: `△ABC ∽ △DEF，相似比为 ${k}。它们的周长比和面积比分别是多少？` }; },
});

defs.push({
  id: 'similar-figures', name: '相似基本构图', icon: '🅰️', grade: 9, book: '9a', chapter: '第四章 图形的相似', category: '图形与几何',
  desc: 'A 字型、8 字型（沙漏）、母子型（射影定理 CD² = AD·BD）',
  vars: [V('r', 'AD : DB 的比值', 1, 3, 1)],
  equations: ['A 字型：DE ∥ BC ⇒ △ADE ∽ △ABC，AD/AB = AE/AC = DE/BC', '8 字型：AB ∥ CD ⇒ △ABO ∽ △DCO', '母子型（射影定理）：CD² = AD·BD，AC² = AD·AB'],
  answerKeys: ['de'], answerLabels: { de: 'DE 的长（BC = 6）' },
  derive: (s) => { const r = N(s, 'r', 1); return { r, frac: R2(r / (r + 1)), de: R2(6 * r / (r + 1)) }; },
  problem: (s) => `在 △ABC 中，DE ∥ BC，AD : DB = ${s.r} : 1，BC = 6，求 DE 的长。`,
  gen: () => { const r = ri(1, 3); return { variables: { r }, answer: { de: R2(6 * r / (r + 1)) }, question: `在 △ABC 中，DE ∥ BC，AD : DB = ${r} : 1，BC = 6，求 DE 的长。` }; },
});

defs.push({
  id: 'inverse-proportion', name: '反比例函数 y = k/x', icon: '📉', grade: 9, book: '9a', chapter: '第六章 反比例函数', category: '函数',
  desc: 'k = xy；k > 0 时图像在第一、三象限，在每个象限内 y 随 x 增大而减小',
  vars: [V('k', '比例系数 k', 1, 12, 6)],
  equations: ['y = k/x（k ≠ 0），k = xy', 'k > 0：图像在第一、三象限；在每个象限内，y 随 x 增大而减小', 'k < 0：图像在第二、四象限；在每个象限内，y 随 x 增大而增大'],
  answerKeys: ['y2', 'y3'], answerLabels: { y2: 'x = 2 时 y', y3: 'x = 3 时 y' },
  derive: (s) => { const k = N(s, 'k', 6); return { k, y1: k, y2: R2(k / 2), y3: R2(k / 3) }; },
  problem: (s) => `反比例函数 y = ${s.k}/x 的图像经过点 (1, ${s.k})。当 x = 2 和 x = 3 时，y 分别是多少？`,
  gen: () => { const k = ri(2, 12); return { variables: { k }, answer: { y2: R2(k / 2), y3: R2(k / 3) }, question: `反比例函数 y = ${k}/x 的图像经过点 (1, ${k})。当 x = 2 和 x = 3 时，y 分别是多少？` }; },
});

defs.push({
  id: 'curtain-model', name: '拉窗帘模型（等积变形）', icon: '🪟', grade: 9, book: '9a', chapter: '第四章 图形的相似', category: '图形与几何',
  desc: '两条平行线间，底边 AB 固定，顶点 P 在另一条平行线上滑动：底不变、高不变，面积始终 = ½·AB·h',
  vars: [V('b', '底边 AB', 2, 8, 6), V('h', '平行线间距离（高）', 2, 8, 4), V('pos', 'P 的位置', 0, 10, 5)],
  equations: ['l₁ ∥ l₂，AB 在 l₁ 上，P 在 l₂ 上', 'S△PAB = ½ · AB · h（底不变、高不变）', '同底等高的三角形面积相等（拉窗帘）'],
  answerKeys: ['area'], answerLabels: { area: '△PAB 的面积' },
  derive: (s) => { const b = N(s, 'b', 6), h = N(s, 'h', 4), pos = N(s, 'pos', 5); return { b, h, pos, area: b * h / 2 }; },
  problem: (s) => `两条平行线间的距离为 ${s.h}，点 A、B 在一条平行线上且 AB = ${s.b}，点 P 在另一条平行线上滑动。当 P 移动时，△PAB 的面积是多少？`,
  gen: () => { const b = ri(3, 8), h = ri(2, 8), pos = ri(0, 10); return { variables: { b, h, pos }, answer: { area: b * h / 2 }, question: `两条平行线间的距离为 ${h}，点 A、B 在一条平行线上且 AB = ${b}，点 P 在另一条平行线上滑动。当 P 移动时，△PAB 的面积是多少？` }; },
});

// ───────────────────────── 九年级下册 ─────────────────────────
defs.push({
  id: 'right-trigonometry', name: '锐角三角函数定义', icon: '📐', grade: 9, book: '9b', chapter: '第一章 直角三角形的边角关系', category: '图形与几何',
  desc: 'sin A = 对边/斜边，cos A = 邻边/斜边，tan A = 对边/邻边；角度越大，正弦值越大',
  vars: [V('deg', '∠A（°）', 20, 70, 35), V('hyp', '斜边 c（cm）', 4, 12, 10)],
  equations: ['sin A = ∠A 的对边 ÷ 斜边', 'cos A = ∠A 的邻边 ÷ 斜边', 'tan A = ∠A 的对边 ÷ 邻边'],
  answerKeys: ['opp', 'adj'], answerLabels: { opp: '对边', adj: '邻边' },
  derive: (s) => { const deg = N(s, 'deg', 35), hyp = N(s, 'hyp', 10); return { deg, hyp, sin: R2(Math.sin(deg * D2R)), cos: R2(Math.cos(deg * D2R)), tan: R2(Math.tan(deg * D2R)), opp: R2(hyp * Math.sin(deg * D2R)), adj: R2(hyp * Math.cos(deg * D2R)) }; },
  problem: (s) => `在 Rt△ABC 中，∠C = 90°，∠A = ${s.deg}°，斜边 c = ${s.hyp}。求 ∠A 的对边、邻边（保留两位小数）。`,
  gen: () => { const deg = ri(3, 7) * 10, hyp = ri(4, 12); return { variables: { deg, hyp }, answer: { opp: R2(hyp * Math.sin(deg * D2R)), adj: R2(hyp * Math.cos(deg * D2R)) }, question: `在 Rt△ABC 中，∠C = 90°，∠A = ${deg}°，斜边 c = ${hyp}。求 ∠A 的对边、邻边（保留两位小数）。` }; },
});

defs.push({
  id: 'solve-right-triangle', name: '解直角三角形及应用', icon: '🏗️', grade: 9, book: '9b', chapter: '第一章 直角三角形的边角关系', category: '图形与几何',
  desc: '仰角/俯角：tan θ = 高度 ÷ 水平距离；坡度 i = h : l；已知一边一角解三角形',
  vars: [V('deg', '仰角 θ（°）', 20, 60, 30), V('d', '水平距离（m）', 10, 60, 24)],
  equations: ['tan θ = 对边 ÷ 邻边 = 高度 ÷ 水平距离', '高度 = 水平距离 × tan θ', '坡度 i = 铅直高度 h ÷ 水平宽度 l（常写成 1 : m）'],
  answerKeys: ['h'], answerLabels: { h: '高度（m）' },
  derive: (s) => { const deg = N(s, 'deg', 30), d = N(s, 'd', 24); return { deg, d, h: R2(d * Math.tan(deg * D2R)), tan: R2(Math.tan(deg * D2R)) }; },
  problem: (s) => `从地面上的点 A 看塔顶的仰角为 ${s.deg}°，A 到塔底的水平距离为 ${s.d} m。塔高约是多少米（保留两位小数）？`,
  gen: () => { const deg = ri(2, 6) * 10, d = ri(12, 6) * 10; return { variables: { deg, d }, answer: { h: R2(d * Math.tan(deg * D2R)) }, question: `从地面上的点 A 看塔顶的仰角为 ${deg}°，A 到塔底的水平距离为 ${d} m。塔高约是多少米（保留两位小数）？` }; },
});

defs.push({
  id: 'quadratic-function', name: '二次函数图像与性质', icon: '📈', grade: 9, book: '9b', chapter: '第二章 二次函数', category: '函数',
  desc: 'y = a(x − h)² + k：a 定开口方向，对称轴 x = h，顶点 (h, k)，顶点纵坐标是最值',
  vars: [V('a', '二次项系数 a', 1, 2, 1), V('h', '顶点横坐标 h', -2, 2, 1), V('k', '顶点纵坐标 k', -3, 3, -2)],
  equations: ['y = a(x − h)² + k（顶点式）', '对称轴 x = h，顶点坐标 (h, k)', 'a > 0 开口向上，顶点处取最小值 k；a < 0 开口向下，顶点处取最大值 k'],
  answerKeys: ['vertexY', 'y0'], answerLabels: { vertexY: '顶点纵坐标', y0: 'x = 0 时 y' },
  derive: (s) => { const a = N(s, 'a', 1), h = N(s, 'h', 1), k = N(s, 'k', -2); return { a, h, k, vertexY: k, y0: a * h * h + k, up: a > 0 ? 1 : 0 }; },
  problem: (s) => `二次函数 y = ${s.a}(x ${s.h >= 0 ? '− ' + s.h : '+ ' + Math.abs(s.h)})² ${s.k >= 0 ? '+ ' + s.k : '− ' + Math.abs(s.k)} 的对称轴、顶点坐标和最小值分别是多少？`,
  gen: () => { const a = ri(1, 3), h = ri(-3, 3), k = ri(-4, 3); return { variables: { a, h, k }, answer: { vertexY: k, y0: a * h * h + k }, question: `二次函数 y = ${a}(x ${h >= 0 ? '− ' + h : '+ ' + Math.abs(h)})² ${k >= 0 ? '+ ' + k : '− ' + Math.abs(k)} 的对称轴、顶点坐标和最小值分别是多少？` }; },
});

defs.push({
  id: 'quadratic-function-eq', name: '二次函数与一元二次方程', icon: '✖️', grade: 9, book: '9b', chapter: '第二章 二次函数', category: '函数',
  desc: 'y = 0 的根 = 抛物线与 x 轴交点的横坐标；Δ 决定交点个数；图像在 x 轴上方 → ax²+bx+c > 0',
  vars: [V('a', '二次项系数 a', 1, 3, 1), V('r1', '左交点 r₁', 1, 4, 1), V('r2', '右交点 r₂', 2, 5, 3)],
  equations: ['y = 0 的根 ⇔ 抛物线与 x 轴交点的横坐标', 'Δ > 0 有两个交点；Δ = 0 有一个交点；Δ < 0 没有交点', 'a > 0 时，ax² + bx + c > 0 ⇒ x < r₁ 或 x > r₂'],
  answerKeys: ['sum', 'prod'], answerLabels: { sum: 'r₁ + r₂', prod: 'r₁ · r₂' },
  derive: (s) => { const a = N(s, 'a', 1), r1 = N(s, 'r1', 1), r2 = Math.max(N(s, 'r2', 3), r1); return { a, r1, r2, b: -a * (r1 + r2), c: a * r1 * r2, sum: r1 + r2, prod: r1 * r2 }; },
  problem: (s) => `二次函数 y = ${s.a}(x − ${s.r1})(x − ${Math.max(s.r2, s.r1)}) 的图像与 x 轴的交点坐标是什么？方程 y = 0 的根是什么？`,
  gen: () => { const a = ri(1, 3), r1 = ri(1, 4), r2 = ri(r1 + 1, 5); return { variables: { a, r1, r2 }, answer: { sum: r1 + r2, prod: r1 * r2 }, question: `二次函数 y = ${a}(x − ${r1})(x − ${r2}) 的图像与 x 轴的交点坐标是什么？方程 y = 0 的根是什么？` }; },
});

defs.push({
  id: 'quadratic-geometry', name: '二次函数与几何综合', icon: '🎯', grade: 9, book: '9b', chapter: '第二章 二次函数', category: '函数',
  desc: '动点设坐标 → 面积 S = ½·AB·|y|；P 在顶点时高最大，面积取最值',
  vars: [V('r', '与 x 轴交点 ±r', 1, 5, 3)],
  equations: ['设 P(x, −x² + r²)，S△PAB = ½ · AB · |y_P| = r · |−x² + r²|', '当 P 在顶点 (0, r²) 时，高最大，面积最大 = r³'],
  answerKeys: ['areaMax'], answerLabels: { areaMax: '△PAB 面积的最大值' },
  derive: (s) => { const r = N(s, 'r', 3); return { r, base: 2 * r, heightMax: r * r, areaMax: r * r * r }; },
  problem: (s) => `抛物线 y = −x² + ${s.r * s.r} 与 x 轴交于 A、B 两点，点 P 是抛物线上一点。△PAB 面积的最大值是多少？`,
  gen: () => { const r = ri(1, 5); return { variables: { r }, answer: { areaMax: r * r * r }, question: `抛物线 y = −x² + ${r * r} 与 x 轴交于 A、B 两点，点 P 是抛物线上一点。△PAB 面积的最大值是多少？` }; },
});

defs.push({
  id: 'circle-chord', name: '垂径定理', icon: '⭕', grade: 9, book: '9b', chapter: '第三章 圆', category: '图形与几何',
  desc: '垂直于弦的直径平分弦，并且平分弦所对的两条弧；半径² = 弦心距² + 半弦²',
  vars: [V('r', '半径 r', 4, 10, 5), V('d', '弦心距 d', 1, 4, 3)],
  equations: ['垂直于弦的直径平分这条弦，并且平分弦所对的两条弧', '连半径得 Rt△：r² = d² + (AB/2)²', 'AB = 2√(r² − d²)'],
  answerKeys: ['half', 'ab'], answerLabels: { half: '半弦长', ab: '弦 AB' },
  derive: (s) => { const r = N(s, 'r', 5), d = Math.min(N(s, 'd', 3), N(s, 'r', 5) - 1); const half = Math.sqrt(Math.max(0, r * r - d * d)); return { r, d, half: R2(half), ab: R2(2 * half) }; },
  problem: (s) => `⊙O 的半径 r = ${s.r}，弦 AB 到圆心 O 的距离（弦心距）为 ${Math.min(s.d, s.r - 1)}，求弦 AB 的长。`,
  gen: () => { const r = ri(5, 10), d = ri(2, r - 1); const half = Math.sqrt(r * r - d * d); return { variables: { r, d }, answer: { half: R2(half), ab: R2(2 * half) }, question: `⊙O 的半径 r = ${r}，弦 AB 到圆心 O 的距离（弦心距）为 ${d}，求弦 AB 的长。` }; },
});

defs.push({
  id: 'circle-angle', name: '圆周角定理', icon: '🔵', grade: 9, book: '9b', chapter: '第三章 圆', category: '图形与几何',
  desc: '同弧所对的圆周角等于它所对圆心角的一半；直径所对的圆周角是 90°',
  vars: [V('theta', '圆心角 ∠AOB（°）', 30, 180, 80)],
  equations: ['同弧所对的圆周角 = 圆心角 ÷ 2', '同弧（或等弧）所对的圆周角相等', '直径所对的圆周角是直角（90°）'],
  answerKeys: ['inscribed'], answerLabels: { inscribed: '圆周角 ∠ACB' },
  derive: (s) => { const theta = N(s, 'theta', 80); return { theta, inscribed: theta / 2 }; },
  problem: (s) => `在 ⊙O 中，弧 AB 所对的圆心角 ∠AOB = ${s.theta}°，C 是圆上一点（不与 A、B 重合），求 ∠ACB 的度数。`,
  gen: () => { const theta = ri(2, 18) * 10; return { variables: { theta }, answer: { inscribed: theta / 2 }, question: `在 ⊙O 中，弧 AB 所对的圆心角 ∠AOB = ${theta}°，C 是圆上一点（不与 A、B 重合），求 ∠ACB 的度数。` }; },
});

defs.push({
  id: 'circle-tangent', name: '切线的判定与性质·切线长', icon: '📌', grade: 9, book: '9b', chapter: '第三章 圆', category: '图形与几何',
  desc: '切线垂直于过切点的半径；过半径外端且垂直于半径的直线是切线；切线长相等',
  vars: [V('r', '半径 r', 3, 8, 4), V('d', '点 P 到圆心 O 的距离', 4, 12, 6)],
  equations: ['切线 ⊥ 过切点的半径', '过半径外端且垂直于这条半径的直线是圆的切线', '从圆外一点引两条切线，切线长相等；切线长 = √(OP² − r²)'],
  answerKeys: ['tangent'], answerLabels: { tangent: '切线长' },
  derive: (s) => { const r = Math.min(N(s, 'r', 4), N(s, 'd', 6) - 1); const d = Math.max(N(s, 'd', 6), r + 1); return { r, d, tangent: R2(Math.sqrt(d * d - r * r)), op: d }; },
  problem: (s) => `⊙O 的半径 r = ${Math.min(s.r, s.d - 1)}，点 P 到圆心 O 的距离 OP = ${Math.max(s.d, Math.min(s.r, s.d - 1) + 1)}。从 P 引圆的切线，切线长是多少？`,
  gen: () => { const r = ri(3, 8), d = ri(r + 1, 12); return { variables: { r, d }, answer: { tangent: R2(Math.sqrt(d * d - r * r)) }, question: `⊙O 的半径 r = ${r}，点 P 到圆心 O 的距离 OP = ${d}，从 P 引圆的切线，切线长是多少？` }; },
});

defs.push({
  id: 'circle-arc-area', name: '弧长、扇形面积与圆锥', icon: '🍕', grade: 9, book: '9b', chapter: '第三章 圆', category: '图形与几何',
  desc: '弧长 l = nπr/180；扇形面积 = nπr²/360 = ½lr；圆锥侧面展开图是扇形',
  vars: [V('r', '半径 r', 2, 10, 5), V('n', '圆心角 n（°）', 30, 300, 120)],
  equations: ['弧长 l = nπr ÷ 180', '扇形面积 S = nπr² ÷ 360 = ½ l r', '圆锥侧面展开图是扇形：扇形弧长 = 底面周长 2πr'],
  answerKeys: ['arc', 'sector'], answerLabels: { arc: '弧长', sector: '扇形面积' },
  derive: (s) => { const r = N(s, 'r', 5), n = N(s, 'n', 120); return { r, n, arc: R2(n * Math.PI * r / 180), sector: R2(n * Math.PI * r * r / 360) }; },
  problem: (s) => `一个扇形的半径 r = ${s.r}，圆心角 n = ${s.n}°，求它的弧长和面积（保留两位小数）。`,
  gen: () => { const r = ri(3, 10), n = ri(3, 10) * 30; return { variables: { r, n }, answer: { arc: R2(n * Math.PI * r / 180), sector: R2(n * Math.PI * r * r / 360) }, question: `一个扇形的半径 r = ${r}，圆心角 n = ${n}°，求它的弧长和面积（保留两位小数）。` }; },
});

defs.push({
  id: 'circle-model', name: '圆中模型（辅助线）', icon: '🧭', grade: 9, book: '9b', chapter: '第三章 圆', category: '图形与几何',
  desc: '见直径想直角；连半径得等腰；弦→作弦心距；切线→连切点半径',
  vars: [V('r', '半径 r', 3, 8, 5), V('d', '弦心距 d', 1, 4, 3)],
  equations: ['见直径 → 连圆周角得 90°', '连半径 → 得等腰三角形；切点处 半径 ⊥ 切线', '弦 → 作弦心距：r² = d² + (弦/2)²'],
  answerKeys: ['half', 'right'], answerLabels: { half: '半弦长', right: '直径所对圆周角（°）' },
  derive: (s) => { const r = N(s, 'r', 5), d = Math.min(N(s, 'd', 3), N(s, 'r', 5) - 1); return { r, d, half: R2(Math.sqrt(Math.max(0, r * r - d * d))), right: 90 }; },
  problem: (s) => `⊙O 的半径 r = ${s.r}，弦 AB 的弦心距 d = ${Math.min(s.d, s.r - 1)}。作弦心距后，半弦长是多少？直径所对的圆周角是多少度？`,
  gen: () => { const r = ri(4, 8), d = ri(2, r - 1); const half = Math.sqrt(r * r - d * d); return { variables: { r, d }, answer: { half: R2(half), right: 90 }, question: `⊙O 的半径 r = ${r}，弦 AB 的弦心距 d = ${d}。作弦心距后，半弦长是多少？直径所对的圆周角是多少度？` }; },
});

import { extraDefs } from './junior-defs-extra';
defs.push(...extraDefs);

export const juniorDefs: JuniorDef[] = defs;
export const juniorDefMap: Record<string, JuniorDef> = Object.fromEntries(defs.map((d) => [d.id, d]));
export const juniorVars = (id: string): JVar[] => juniorDefMap[id]?.vars ?? [];
export const juniorDefaults = (id: string): Record<string, number> => Object.fromEntries(juniorVars(id).map((v) => [v.key, v.def]));

/** 计算派生量（state + derive） */
export function juniorDerive(id: string, s: Record<string, number>): Record<string, number> {
  const def = juniorDefMap[id];
  if (!def) return { ...s };
  return { ...s, ...def.derive(s) };
}
