/**
 * 小学数学母题（三~六年级，P0 16 + P1 15 + P2 8，共 39 个）元数据与计算。
 * 纯数据/纯函数（不依赖 React），供 topics.ts、mathEngine、generator、题页与动画 spec 共用。
 * 与初中 junior-defs 同构：可调参数 → 派生量 → 题干 → 随机出题。
 */
import type { JVar } from './junior-defs';

export type PrimaryCategory = '数与代数' | '典型应用题' | '行程问题' | '图形与几何' | '统计与概率' | '综合与实践' | '计数与趣味';

export const PRIMARY_CATEGORIES: PrimaryCategory[] = ['数与代数', '典型应用题', '行程问题', '图形与几何', '统计与概率', '综合与实践', '计数与趣味'];

/** 小学三~六年级母题：年级 3~6，主年级单值 */
export type PrimaryDef = {
  id: string;
  name: string;
  icon: string;
  desc: string;
  grade: 3 | 4 | 5 | 6;
  category: PrimaryCategory;
  /** 优先级：P0 课本核心 / P1 常见考点 / P2 拓展奥数 */
  tier: 'P0' | 'P1' | 'P2';
  vars: JVar[];
  equations: string[];
  answerKeys: string[];
  answerLabels: Record<string, string>;
  derive: (s: Record<string, number>) => Record<string, number>;
  problem: (s: Record<string, number>) => string;
  gen: () => { variables: Record<string, number>; answer: Record<string, number>; question: string };
};

export const PI = 3.14;

const V = (key: string, label: string, min: number, max: number, def: number): JVar => ({ key, label, min, max, def });
const N = (s: Record<string, number>, k: string, d: number) => (typeof s[k] === 'number' && Number.isFinite(s[k]) ? s[k] : d);
export const R2 = (x: number) => Math.round(x * 100) / 100;
const ri = (lo: number, hi: number) => Math.floor(Math.random() * (hi - lo + 1)) + lo;
const gcd = (a: number, b: number): number => { a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { [a, b] = [b, a % b]; } return a || 1; };
const lcm = (a: number, b: number): number => Math.abs(Math.round(a) * Math.round(b)) / gcd(a, b) || 1;
const fx1 = (v: number) => (Math.round(v * 10) / 10).toFixed(1);
const mkAnswer = (def: PrimaryDef, vars: Record<string, number>) => {
  const d = def.derive(vars) as Record<string, number>;
  const ans: Record<string, number> = {};
  def.answerKeys.forEach((k) => { if (typeof d[k] === 'number' && Number.isFinite(d[k])) ans[k] = d[k]; });
  return ans;
};
const mk = (partial: Omit<PrimaryDef, 'gen'> & { genVars?: () => Record<string, number> }): PrimaryDef => {
  const def: PrimaryDef = {
    ...partial,
    gen: () => {
      const vars = partial.genVars ? partial.genVars() : Object.fromEntries(partial.vars.map((v) => [v.key, Math.round(ri(v.min, v.max))]));
      return { variables: vars, answer: mkAnswer(def, vars), question: def.problem(vars) };
    },
  };
  return def;
};

export const primaryDefs: PrimaryDef[] = [
  // ═════════════════════════════ P0（16 个 · 课本核心） ═════════════════════════════
  mk({
    id: 'mixed-operations', name: '四则混合运算与运算顺序', icon: '🧮', grade: 4, category: '数与代数', tier: 'P0',
    desc: '先乘除、后加减，同级从左到右，有括号先算括号里面的',
    vars: [V('a', '第一个数 a', 5, 20, 12), V('b', '乘数 b', 2, 9, 5), V('c', '被乘数 c', 2, 9, 6), V('d', '减数 d', 1, 8, 8)],
    equations: ['先算乘除，后算加减', '同级运算从左到右依次计算', '有括号先算括号里面的'],
    answerKeys: ['mul', 'add', 'result'], answerLabels: { mul: '乘法部分', add: '加法之后', result: '最终结果' },
    derive: (s) => { const a = N(s, 'a', 12), b = N(s, 'b', 5), c = N(s, 'c', 6), d = N(s, 'd', 8); const mul = b * c, add = a + mul; return { mul, add, result: add - d }; },
    problem: (s) => `计算：${N(s, 'a', 12)} + ${N(s, 'b', 5)} × ${N(s, 'c', 6)} − ${N(s, 'd', 8)}。`,
  }),
  mk({
    id: 'operation-laws', name: '运算定律与简便计算', icon: '⚡', grade: 4, category: '数与代数', tier: 'P0',
    desc: '把 99 看成 100 − 1，用乘法分配律：99 × n = 100n − n',
    vars: [V('n', '另一个因数 n', 11, 49, 38)],
    equations: ['乘法分配律：a × (b + c) = a × b + a × c', '99 = 100 − 1，凑整再减最简便', '交换律、结合律：先凑整十、整百再算'],
    answerKeys: ['hundred', 'result'], answerLabels: { hundred: '100 × n', result: '最终结果' },
    derive: (s) => { const n = Math.round(N(s, 'n', 38)); return { hundred: 100 * n, result: 99 * n }; },
    problem: (s) => `用简便方法计算：99 × ${Math.round(N(s, 'n', 38))}。`,
  }),
  mk({
    id: 'decimal-meaning', name: '小数的意义与性质', icon: '🔢', grade: 4, category: '数与代数', tier: 'P0',
    desc: '小数点右移一位扩大到 10 倍，左移一位缩小到原来的 1/10',
    vars: [V('a', '整数部分 a', 1, 9, 3), V('b', '十分位 b', 0, 9, 6), V('mv', '移动位数', 1, 2, 1)],
    equations: ['小数点向右移动一位，小数就扩大到原来的 10 倍', '小数点向左移动一位，小数就缩小到原来的 1/10', '小数末尾添上或去掉 0，小数的大小不变'],
    answerKeys: ['value', 'right', 'left'], answerLabels: { value: '原来的小数', right: '右移后', left: '左移后' },
    derive: (s) => { const a = Math.round(N(s, 'a', 3)), b = Math.round(N(s, 'b', 6)), mv = Math.round(N(s, 'mv', 1)); const value = R2(a + b / 10); return { value, right: R2(value * Math.pow(10, mv)), left: R2(value / Math.pow(10, mv)) }; },
    problem: (s) => { const a = Math.round(N(s, 'a', 3)), b = Math.round(N(s, 'b', 6)), mv = Math.round(N(s, 'mv', 1)); return `一个一位小数是 ${a}.${b}。把它的小数点向右移动 ${mv} 位、向左移动 ${mv} 位，各得到多少？`; },
  }),
  mk({
    id: 'decimal-mul-div', name: '小数乘法与除法', icon: '✖️', grade: 5, category: '数与代数', tier: 'P0',
    desc: '先按整数相乘，再数两个因数一共有几位小数；除数是小数先转化成整数',
    vars: [V('A', '第一个数 ×10（如 24 表示 2.4）', 11, 49, 24), V('B', '第二个数 ×10（如 36 表示 3.6）', 11, 39, 36)],
    equations: ['先按整数相乘，再看两个因数一共有几位小数', '两个因数一共有 2 位小数，积就点 2 位小数', '除数是小数：把除数转化成整数，被除数同时扩大相同的倍数'],
    answerKeys: ['intMul', 'result'], answerLabels: { intMul: '整数相乘的积', result: '小数乘法的积' },
    derive: (s) => { const A = Math.round(N(s, 'A', 24)), B = Math.round(N(s, 'B', 36)); const intMul = A * B; return { x: A / 10, y: B / 10, intMul, result: R2(intMul / 100) }; },
    problem: (s) => { const A = Math.round(N(s, 'A', 24)), B = Math.round(N(s, 'B', 36)); return `计算：${fx1(A / 10)} × ${fx1(B / 10)}。`; },
  }),
  mk({
    id: 'factors-multiples', name: '因数与倍数', icon: '🔗', grade: 5, category: '数与代数', tier: 'P0',
    desc: '短除法求最大公因数和最小公倍数；2、3、5 的倍数特征',
    vars: [V('n', '第一个数 n', 6, 48, 12), V('m', '第二个数 m', 6, 54, 18)],
    equations: ['最大公因数 = 短除法左边所有公因数的积', '最小公倍数 = 最大公因数 × 最后两个商的积', '个位是 0/2/4/6/8 → 2 的倍数；各位数字和是 3 的倍数 → 3 的倍数；个位是 0/5 → 5 的倍数'],
    answerKeys: ['g', 'l'], answerLabels: { g: '最大公因数', l: '最小公倍数' },
    derive: (s) => { const n = Math.max(2, Math.round(N(s, 'n', 12))), m = Math.max(2, Math.round(N(s, 'm', 18))); return { g: gcd(n, m), l: lcm(n, m) }; },
    problem: (s) => `求 ${Math.round(N(s, 'n', 12))} 和 ${Math.round(N(s, 'm', 18))} 的最大公因数和最小公倍数。`,
  }),
  mk({
    id: 'fraction-add-sub', name: '分数意义与加减法', icon: '½', grade: 5, category: '数与代数', tier: 'P0',
    desc: '异分母分数先通分（找最小公倍数），分子相加减，结果要约分',
    vars: [V('n1', '第一个分子', 1, 5, 1), V('d1', '第一个分母', 2, 8, 2), V('n2', '第二个分子', 1, 5, 1), V('d2', '第二个分母', 2, 8, 3)],
    equations: ['同分母分数相加减：分母不变，分子相加减', '异分母分数：先通分（找分母的最小公倍数）再加减', '结果能约分的要约成最简分数'],
    answerKeys: ['lcmD', 'num', 'den'], answerLabels: { lcmD: '公分母', num: '和的分子', den: '和的分母' },
    derive: (s) => {
      const n1 = Math.max(0, Math.round(N(s, 'n1', 1))), d1 = Math.max(1, Math.round(N(s, 'd1', 2)));
      const n2 = Math.max(0, Math.round(N(s, 'n2', 1))), d2 = Math.max(1, Math.round(N(s, 'd2', 3)));
      const L = lcm(d1, d2);
      const a1 = n1 * (L / d1), a2 = n2 * (L / d2);
      const num0 = a1 + a2, g = gcd(num0, L);
      return { lcmD: L, a1, a2, num0, num: num0 / g, den: L / g };
    },
    problem: (s) => `计算：${Math.round(N(s, 'n1', 1))}/${Math.round(N(s, 'd1', 2))} + ${Math.round(N(s, 'n2', 1))}/${Math.round(N(s, 'd2', 3))}。`,
  }),
  mk({
    id: 'fraction-mul-div', name: '分数乘法与除法', icon: '➗', grade: 6, category: '数与代数', tier: 'P0',
    desc: '分数乘分数：分子乘分子、分母乘分母；除以一个数等于乘它的倒数',
    vars: [V('n1', '第一个分子', 1, 5, 2), V('d1', '第一个分母', 2, 6, 3), V('n2', '第二个分子', 1, 5, 3), V('d2', '第二个分母', 2, 6, 4)],
    equations: ['分数乘分数：分子乘分子作分子，分母乘分母作分母', '能约分的先约分，计算更简单', '除以一个不等于 0 的数，等于乘这个数的倒数'],
    answerKeys: ['mulNum', 'mulDen', 'divNum', 'divDen'], answerLabels: { mulNum: '积的分子', mulDen: '积的分母', divNum: '商的分子', divDen: '商的分母' },
    derive: (s) => {
      const n1 = Math.max(1, Math.round(N(s, 'n1', 2))), d1 = Math.max(1, Math.round(N(s, 'd1', 3)));
      const n2 = Math.max(1, Math.round(N(s, 'n2', 3))), d2 = Math.max(1, Math.round(N(s, 'd2', 4)));
      const pn = n1 * n2, pd = d1 * d2, g1 = gcd(pn, pd);
      const dn = n1 * d2, dd = d1 * n2, g2 = gcd(dn, dd);
      return { pn, pd, mulNum: pn / g1, mulDen: pd / g1, dn, dd, divNum: dn / g2, divDen: dd / g2 };
    },
    problem: (s) => `计算：${Math.round(N(s, 'n1', 2))}/${Math.round(N(s, 'd1', 3))} × ${Math.round(N(s, 'n2', 3))}/${Math.round(N(s, 'd2', 4))}，以及 ${Math.round(N(s, 'n1', 2))}/${Math.round(N(s, 'd1', 3))} ÷ ${Math.round(N(s, 'n2', 3))}/${Math.round(N(s, 'd2', 4))}。`,
  }),
  mk({
    id: 'ratio-allocation', name: '比与按比例分配', icon: '⚖️', grade: 6, category: '数与代数', tier: 'P0',
    desc: '总份数 = a + b，每份 = 总量 ÷ 总份数，再分别乘各部分的份数',
    vars: [V('total', '总量', 20, 240, 60), V('a', '甲的份数', 1, 5, 2), V('b', '乙的份数', 1, 5, 3)],
    equations: ['按比例分配：把总量按份数来分', '总份数 = a + b', '每份 = 总量 ÷ 总份数；甲 = 每份 × a，乙 = 每份 × b'],
    answerKeys: ['parts', 'unit', 'partA', 'partB'], answerLabels: { parts: '总份数', unit: '每份', partA: '甲', partB: '乙' },
    derive: (s) => { const total = Math.max(0, N(s, 'total', 60)), a = Math.max(1, Math.round(N(s, 'a', 2))), b = Math.max(1, Math.round(N(s, 'b', 3))); const parts = a + b, unit = total / parts; return { parts, unit: R2(unit), partA: R2(unit * a), partB: R2(unit * b) }; },
    problem: (s) => `把 ${Math.round(N(s, 'total', 60))} 按 ${Math.round(N(s, 'a', 2))} : ${Math.round(N(s, 'b', 3))} 分配给甲、乙，甲、乙各得多少？`,
    genVars: () => { const a = ri(1, 4), b = ri(2, 5), unit = ri(5, 30); return { total: unit * (a + b), a, b }; },
  }),
  mk({
    id: 'percentage-app', name: '百分数应用（折扣·利率·税率）', icon: '％', grade: 6, category: '数与代数', tier: 'P0',
    desc: '几折就是百分之几十：现价 = 原价 × 折扣；利息 = 本金 × 利率 × 存期',
    vars: [V('price', '原价（元）', 50, 500, 200), V('disc', '折扣（几折）', 5, 9, 8)],
    equations: ['几折就是十分之几，也就是百分之几十：八折 = 80%', '现价 = 原价 × 折扣；便宜的钱 = 原价 − 现价', '利息 = 本金 × 利率 × 存期；应纳税额 = 收入 × 税率'],
    answerKeys: ['current', 'saved'], answerLabels: { current: '现价（元）', saved: '便宜了（元）' },
    derive: (s) => { const price = Math.max(0, N(s, 'price', 200)), disc = Math.max(1, Math.min(9, Math.round(N(s, 'disc', 8)))); const current = R2(price * disc / 10); return { rate: disc * 10, current, saved: R2(price - current) }; },
    problem: (s) => `一件商品原价 ${Math.round(N(s, 'price', 200))} 元，打 ${Math.round(N(s, 'disc', 8))} 折出售。现价是多少元？便宜了多少元？`,
    genVars: () => ({ price: ri(5, 50) * 10, disc: ri(5, 9) }),
  }),
  mk({
    id: 'simple-equation', name: '简易方程与列方程解应用题', icon: '⚖️', grade: 5, category: '数与代数', tier: 'P0',
    desc: '用等式的性质解 ax + b = c：两边先减 b，再同时除以 a',
    vars: [V('a', 'x 的系数 a', 2, 9, 3), V('x', '方程的解 x', 1, 20, 5), V('b', '常数 b', 1, 30, 6)],
    equations: ['等式两边同时加上或减去同一个数，等式仍然成立', '等式两边同时乘或除以同一个不为 0 的数，等式仍然成立', '解 ax + b = c：先两边减 b，再两边除以 a'],
    answerKeys: ['c', 'x'], answerLabels: { c: '方程右边的 c', x: '方程的解 x' },
    derive: (s) => { const a = Math.max(1, Math.round(N(s, 'a', 3))), x = N(s, 'x', 5), b = Math.max(0, N(s, 'b', 6)); return { c: a * x + b, ax: a * x }; },
    problem: (s) => `解方程：${Math.round(N(s, 'a', 3))}x + ${Math.round(N(s, 'b', 6))} = ${Math.round(N(s, 'a', 3)) * Math.round(N(s, 'x', 5)) + Math.round(N(s, 'b', 6))}。`,
  }),
  mk({
    id: 'perimeter-area', name: '周长与面积（长方形·正方形）', icon: '▭', grade: 3, category: '图形与几何', tier: 'P0',
    desc: '长方形周长 =（长 + 宽）× 2，面积 = 长 × 宽；正方形周长 = 边长 × 4',
    vars: [V('L', '长（米）', 2, 20, 8), V('W', '宽（米）', 1, 15, 5)],
    equations: ['长方形周长 =（长 + 宽）× 2', '长方形面积 = 长 × 宽', '正方形周长 = 边长 × 4；正方形面积 = 边长 × 边长'],
    answerKeys: ['perimeter', 'area'], answerLabels: { perimeter: '周长（米）', area: '面积（平方米）' },
    derive: (s) => { const L = Math.max(0, N(s, 'L', 8)), W = Math.max(0, N(s, 'W', 5)); return { perimeter: 2 * (L + W), area: L * W }; },
    problem: (s) => `一个长方形的长是 ${Math.round(N(s, 'L', 8))} 米，宽是 ${Math.round(N(s, 'W', 5))} 米。它的周长和面积各是多少？`,
  }),
  mk({
    id: 'angle-measure', name: '角的度量与角的分类', icon: '📐', grade: 4, category: '图形与几何', tier: 'P0',
    desc: '量角器量角：中心对顶点、0 刻度线对一边；锐角 < 90° < 钝角 < 180°',
    vars: [V('deg', '角的度数（°）', 10, 180, 120)],
    equations: ['量角器：中心与顶点重合，0 刻度线与角的一条边重合', '锐角 < 90°；直角 = 90°；钝角 > 90° 且 < 180°；平角 = 180°；周角 = 360°', '补角 = 180° − 这个角；余角 = 90° − 这个角（小于 90° 时）'],
    answerKeys: ['deg', 'supp'], answerLabels: { deg: '角的度数（°）', supp: '它的补角（°）' },
    derive: (s) => { const deg = Math.max(0, Math.min(180, Math.round(N(s, 'deg', 120)))); return { deg, supp: 180 - deg }; },
    problem: (s) => { const deg = Math.round(N(s, 'deg', 120)); const kind = deg < 90 ? '锐角' : deg === 90 ? '直角' : deg < 180 ? '钝角' : '平角'; return `一个角是 ${deg}°，它是${kind}。它的补角是多少度？`; },
  }),
  mk({
    id: 'triangle-properties', name: '三角形内角和与三边关系', icon: '🔺', grade: 4, category: '图形与几何', tier: 'P0',
    desc: '三角形内角和是 180°；任意两边之和大于第三边',
    vars: [V('A', '∠A（°）', 30, 100, 60), V('B', '∠B（°）', 20, 70, 50)],
    equations: ['三角形内角和 = 180°', '三角形任意两边之和大于第三边', '三角形任意两边之差小于第三边'],
    answerKeys: ['C'], answerLabels: { C: '∠C（°）' },
    derive: (s) => { const A = Math.max(0, Math.round(N(s, 'A', 60))), B = Math.max(0, Math.round(N(s, 'B', 50))); return { C: 180 - A - B }; },
    problem: (s) => `在三角形 ABC 中，∠A = ${Math.round(N(s, 'A', 60))}°，∠B = ${Math.round(N(s, 'B', 50))}°，求 ∠C 的度数。`,
    genVars: () => { const A = ri(30, 90), B = ri(20, Math.min(70, 150 - A)); return { A, B }; },
  }),
  mk({
    id: 'circle-perimeter', name: '圆的周长', icon: '⭕', grade: 6, category: '图形与几何', tier: 'P0',
    desc: 'C = πd = 2πr（π 取 3.14）；半圆周长 = πr + 2r，别忘加直径',
    vars: [V('r', '半径 r（厘米）', 1, 10, 4)],
    equations: ['圆的周长 C = πd = 2πr', '直径 d = 2r', '半圆的周长 = πr + 2r（一定要加直径）'],
    answerKeys: ['C', 'half'], answerLabels: { C: '圆的周长（厘米）', half: '半圆周长（厘米）' },
    derive: (s) => { const r = Math.max(0, N(s, 'r', 4)); return { d: 2 * r, C: R2(2 * PI * r), half: R2(PI * r + 2 * r) }; },
    problem: (s) => `一个圆的半径是 ${Math.round(N(s, 'r', 4))} 厘米，它的周长是多少厘米？这个圆的一半（半圆）的周长是多少厘米？（π 取 3.14）`,
  }),
  mk({
    id: 'stat-charts', name: '条形统计图与折线统计图', icon: '📊', grade: 4, category: '统计与概率', tier: 'P0',
    desc: '条形图看数量多少，折线图看增减变化；平均数 = 总数 ÷ 份数',
    vars: [V('v1', '甲（个）', 1, 10, 4), V('v2', '乙（个）', 1, 10, 7), V('v3', '丙（个）', 1, 10, 5), V('v4', '丁（个）', 1, 10, 9)],
    equations: ['条形统计图：直条的长短表示数量的多少', '折线统计图：折线的起伏表示数量的增减变化', '平均数 = 总数 ÷ 份数'],
    answerKeys: ['total', 'max', 'avg'], answerLabels: { total: '总数', max: '最多', avg: '平均数' },
    derive: (s) => {
      const v1 = N(s, 'v1', 4), v2 = N(s, 'v2', 7), v3 = N(s, 'v3', 5), v4 = N(s, 'v4', 9);
      const total = v1 + v2 + v3 + v4;
      return { total, max: Math.max(v1, v2, v3, v4), min: Math.min(v1, v2, v3, v4), avg: R2(total / 4) };
    },
    problem: (s) => `四名同学 1 分钟跳绳成绩：甲 ${Math.round(N(s, 'v1', 4))} 个、乙 ${Math.round(N(s, 'v2', 7))} 个、丙 ${Math.round(N(s, 'v3', 5))} 个、丁 ${Math.round(N(s, 'v4', 9))} 个。最多的跳了多少个？平均每人跳多少个？`,
  }),
  mk({
    id: 'volume-units', name: '体积与容积单位换算', icon: '🧊', grade: 5, category: '图形与几何', tier: 'P0',
    desc: '1 立方米 = 1000 立方分米，1 立方分米 = 1 升，1 升 = 1000 毫升',
    vars: [V('a', '长（分米）', 2, 10, 4), V('b', '宽（分米）', 2, 10, 3), V('c', '高（分米）', 1, 10, 2)],
    equations: ['长方体体积 = 长 × 宽 × 高', '1 立方分米 = 1 升；1 升 = 1000 毫升', '1 立方米 = 1000 立方分米；1 立方分米 = 1000 立方厘米'],
    answerKeys: ['volume', 'liter'], answerLabels: { volume: '体积（立方分米）', liter: '容积（升）' },
    derive: (s) => { const a = Math.max(0, N(s, 'a', 4)), b = Math.max(0, N(s, 'b', 3)), c = Math.max(0, N(s, 'c', 2)); const volume = a * b * c; return { volume, liter: volume, ml: volume * 1000, m3: R2(volume / 1000) }; },
    problem: (s) => `一个长方体水箱，从里面量长 ${Math.round(N(s, 'a', 4))} 分米、宽 ${Math.round(N(s, 'b', 3))} 分米、高 ${Math.round(N(s, 'c', 2))} 分米。它的容积是多少立方分米？合多少升？`,
  }),

  // ═════════════════════════════ P1（15 个 · 常见考点） ═════════════════════════════
  mk({
    id: 'decimal-meaning-ops', name: '小数加减法', icon: '➕', grade: 4, category: '数与代数', tier: 'P1',
    desc: '小数点对齐（相同数位对齐），再按整数加减法计算',
    vars: [V('A', '第一个数 ×10', 11, 89, 36), V('B', '第二个数 ×10', 11, 89, 28)],
    equations: ['小数加减法：先把小数点对齐（相同数位对齐）', '再按整数加减法的法则计算', '得数的小数点要与横线上的小数点对齐'],
    answerKeys: ['result', 'diff'], answerLabels: { result: '和', diff: '差' },
    derive: (s) => { const A = Math.round(N(s, 'A', 36)), B = Math.round(N(s, 'B', 28)); const x = A / 10, y = B / 10; return { x, y, result: R2(x + y), diff: R2(x - y) }; },
    problem: (s) => { const A = Math.round(N(s, 'A', 36)), B = Math.round(N(s, 'B', 28)); return `计算：${fx1(A / 10)} + ${fx1(B / 10)}，${fx1(A / 10)} − ${fx1(B / 10)}。`; },
  }),
  mk({
    id: 'negative-number', name: '负数与数轴初步', icon: '🌡️', grade: 6, category: '数与代数', tier: 'P1',
    desc: '0 左边是负数、右边是正数；温差 = 最高气温 − 最低气温',
    vars: [V('cold', '最低气温（℃）', -20, -1, -5), V('hot', '最高气温（℃）', 2, 20, 8)],
    equations: ['0 既不是正数，也不是负数', '在数轴上，0 的左边是负数，右边是正数', '温差 = 最高气温 − 最低气温'],
    answerKeys: ['diff'], answerLabels: { diff: '温差（℃）' },
    derive: (s) => { const cold = Math.min(-1, Math.round(N(s, 'cold', -5))), hot = Math.max(0, Math.round(N(s, 'hot', 8))); return { diff: hot - cold }; },
    problem: (s) => `某天最低气温是 ${Math.round(N(s, 'cold', -5))}℃，最高气温是 ${Math.round(N(s, 'hot', 8))}℃。这天的温差是多少摄氏度？`,
  }),
  mk({
    id: 'sequence-sum', name: '找规律与等差数列求和', icon: '📈', grade: 4, category: '数与代数', tier: 'P1',
    desc: '第 n 项 = 首项 + (n − 1) × 公差；和 =（首项 + 末项）× 项数 ÷ 2',
    vars: [V('a1', '首项', 1, 10, 1), V('d', '公差', 1, 5, 2), V('n', '项数 n', 3, 12, 8)],
    equations: ['第 n 项 = 首项 + (n − 1) × 公差', '和 =（首项 + 末项）× 项数 ÷ 2', '首尾配对：首项 + 末项 = 第二项 + 倒数第二项 = …'],
    answerKeys: ['an', 'sum'], answerLabels: { an: '第 n 项', sum: '前 n 项和' },
    derive: (s) => { const a1 = Math.max(0, N(s, 'a1', 1)), d = Math.max(0, N(s, 'd', 2)), n = Math.max(1, Math.round(N(s, 'n', 8))); const an = a1 + (n - 1) * d; return { an, sum: (n * (a1 + an)) / 2 }; },
    problem: (s) => { const a1 = Math.round(N(s, 'a1', 1)), d = Math.round(N(s, 'd', 2)), n = Math.round(N(s, 'n', 8)); return `按规律排列的一列数：${a1}, ${a1 + d}, ${a1 + 2 * d}, ${a1 + 3 * d}, … 第 ${n} 项是多少？前 ${n} 项的和是多少？`; },
  }),
  mk({
    id: 'period-problem', name: '周期问题（÷ 余数）', icon: '🔁', grade: 3, category: '数与代数', tier: 'P1',
    desc: '总数 ÷ 周期 = 商……余数；余数是几就是周期里的第几个，余 0 是最后一个',
    vars: [V('period', '周期（个一组）', 2, 6, 4), V('n', '第 n 个', 8, 60, 25)],
    equations: ['周期问题：总数 ÷ 周期 = 商 …… 余数', '余数是几，就是一组里的第几个', '余数是 0 时，是一组里的最后一个'],
    answerKeys: ['q', 'r', 'pos'], answerLabels: { q: '商', r: '余数', pos: '第几个' },
    derive: (s) => { const period = Math.max(1, Math.round(N(s, 'period', 4))), n = Math.max(1, Math.round(N(s, 'n', 25))); const q = Math.floor(n / period), r = n % period; return { q, r, pos: r === 0 ? period : r }; },
    problem: (s) => `彩灯按 ${Math.round(N(s, 'period', 4))} 个一组的规律重复排列。第 ${Math.round(N(s, 'n', 25))} 盏灯是这一组里的第几盏？`,
  }),
  mk({
    id: 'permutation-combination', name: '搭配与乘法原理', icon: '👕', grade: 3, category: '数与代数', tier: 'P1',
    desc: '每件上衣配 b 条裤子 → 一共 a × b 种搭配（分步完成用乘法）',
    vars: [V('a', '上衣件数', 2, 5, 3), V('b', '裤子条数', 2, 5, 4)],
    equations: ['搭配问题：每件上衣都能配 b 条裤子', '总数 = a × b（分步完成用乘法原理）', '分类完成用加法原理，分步完成用乘法原理'],
    answerKeys: ['ways'], answerLabels: { ways: '搭配种数' },
    derive: (s) => { const a = Math.max(1, Math.round(N(s, 'a', 3))), b = Math.max(1, Math.round(N(s, 'b', 4))); return { ways: a * b }; },
    problem: (s) => `有 ${Math.round(N(s, 'a', 3))} 件上衣和 ${Math.round(N(s, 'b', 4))} 条裤子。一件上衣配一条裤子，一共有多少种不同的搭配？`,
  }),
  mk({
    id: 'concentration', name: '浓度问题', icon: '🧪', grade: 6, category: '数与代数', tier: 'P1',
    desc: '溶液 = 盐 + 水；浓度 = 盐 ÷ 溶液 × 100%',
    vars: [V('salt', '盐（克）', 5, 50, 20), V('water', '水（克）', 20, 200, 80)],
    equations: ['溶液质量 = 盐 + 水', '浓度 = 盐 ÷ 溶液 × 100%', '加水后浓度变小：盐不变，溶液变多'],
    answerKeys: ['solution', 'conc'], answerLabels: { solution: '溶液质量（克）', conc: '浓度（%）' },
    derive: (s) => { const salt = Math.max(0, N(s, 'salt', 20)), water = Math.max(0, N(s, 'water', 80)); const solution = salt + water; return { solution, conc: R2((salt / Math.max(1, solution)) * 100) }; },
    problem: (s) => `把 ${Math.round(N(s, 'salt', 20))} 克盐溶解在 ${Math.round(N(s, 'water', 80))} 克水中。盐水的质量是多少克？浓度是多少？`,
  }),
  mk({
    id: 'parallel-perpendicular', name: '平行与垂直', icon: '⏸', grade: 4, category: '图形与几何', tier: 'P1',
    desc: '同一平面内不相交的两条直线互相平行，平行线间的距离处处相等；相交成直角互相垂直',
    vars: [V('d', '两条平行线间的距离（厘米）', 1, 5, 2)],
    equations: ['在同一平面内，不相交的两条直线互相平行', '两条平行线之间的距离处处相等', '两条直线相交成直角，就说这两条直线互相垂直'],
    answerKeys: ['dist'], answerLabels: { dist: '平行线间的距离（厘米）' },
    derive: (s) => { const d = Math.max(0, N(s, 'd', 2)); return { dist: d, angle: 90 }; },
    problem: (s) => `两条平行线之间的距离是 ${Math.round(N(s, 'd', 2))} 厘米。在两条平行线之间画一条垂线段，它的长度是多少厘米？`,
  }),
  mk({
    id: 'shape-motion', name: '平移·旋转·轴对称', icon: '🔄', grade: 4, category: '图形与几何', tier: 'P1',
    desc: '平移看方向和距离；旋转看中心点和角度；轴对称看对称轴；形状大小都不变',
    vars: [V('dx', '向右平移（格）', 1, 6, 4), V('dy', '向上平移（格）', 1, 4, 3)],
    equations: ['平移：方向和距离；形状、大小都不变', '旋转：绕一个点转一定角度；形状、大小都不变', '轴对称：沿对称轴对折，两边完全重合'],
    answerKeys: ['dx', 'dy'], answerLabels: { dx: '列增加（格）', dy: '行增加（格）' },
    derive: (s) => { const dx = Math.max(0, Math.round(N(s, 'dx', 4))), dy = Math.max(0, Math.round(N(s, 'dy', 3))); return { dx, dy }; },
    problem: (s) => `点 A 先向右平移 ${Math.round(N(s, 'dx', 4))} 格，再向上平移 ${Math.round(N(s, 'dy', 3))} 格到达点 A′。A′ 与 A 相比，列、行各增加多少格？`,
  }),
  mk({
    id: 'sector', name: '扇形与圆心角', icon: '🍕', grade: 6, category: '图形与几何', tier: 'P1',
    desc: '圆心角 n° 占周角 360° 的 n/360；扇形面积 = n/360 × πr²，弧长 = n/180 × πr',
    vars: [V('r', '半径 r（厘米）', 2, 10, 5), V('n', '圆心角 n（°）', 30, 330, 120)],
    equations: ['扇形是圆的一部分，圆心角 n° 占周角 360° 的 n/360', '扇形面积 = n/360 × πr²', '弧长 = n/180 × πr'],
    answerKeys: ['area', 'arc'], answerLabels: { area: '扇形面积（平方厘米）', arc: '弧长（厘米）' },
    derive: (s) => { const r = Math.max(0, N(s, 'r', 5)), n = Math.max(0, N(s, 'n', 120)); return { area: R2((n / 360) * PI * r * r), arc: R2((n / 180) * PI * r) }; },
    problem: (s) => `一个扇形的半径是 ${Math.round(N(s, 'r', 5))} 厘米，圆心角是 ${Math.round(N(s, 'n', 120))}°。它的面积和弧长各是多少？（π 取 3.14）`,
    genVars: () => ({ r: ri(2, 10), n: ri(2, 10) * 30 }),
  }),
  mk({
    id: 'cone-volume', name: '圆锥体积', icon: '🍦', grade: 6, category: '图形与几何', tier: 'P1',
    desc: 'V = 1/3 × 底面积 × 高；等底等高的圆锥体积是圆柱的 1/3',
    vars: [V('r', '底面半径 r（厘米）', 2, 8, 3), V('h', '高 h（厘米）', 3, 12, 6)],
    equations: ['圆锥体积 = 1/3 × 底面积 × 高', '等底等高的圆锥体积是圆柱的 1/3', 'V = 1/3 πr²h'],
    answerKeys: ['volume', 'cylinder'], answerLabels: { volume: '圆锥体积（立方厘米）', cylinder: '等底等高圆柱体积' },
    derive: (s) => { const r = Math.max(0, N(s, 'r', 3)), h = Math.max(0, N(s, 'h', 6)); const cyl = PI * r * r * h; return { cylinder: R2(cyl), volume: R2(cyl / 3) }; },
    problem: (s) => `一个圆锥的底面半径是 ${Math.round(N(s, 'r', 3))} 厘米，高是 ${Math.round(N(s, 'h', 6))} 厘米。它的体积是多少？（π 取 3.14）`,
  }),
  mk({
    id: 'scale', name: '比例尺', icon: '🗺️', grade: 6, category: '图形与几何', tier: 'P1',
    desc: '比例尺 = 图上距离 : 实际距离；实际距离 = 图上距离 × 比例尺的分母',
    vars: [V('map', '图上距离（厘米）', 1, 10, 4), V('ratio', '比例尺 1:（ratio × 100）', 1, 5, 2)],
    equations: ['比例尺 = 图上距离 : 实际距离', '实际距离 = 图上距离 × 比例尺的分母', '1 米 = 100 厘米'],
    answerKeys: ['denom', 'realM'], answerLabels: { denom: '比例尺分母', realM: '实际距离（米）' },
    derive: (s) => { const map = Math.max(0, N(s, 'map', 4)), ratio = Math.max(1, Math.round(N(s, 'ratio', 2))); const denom = ratio * 100; return { denom, realCm: map * denom, realM: R2((map * denom) / 100) }; },
    problem: (s) => { const map = Math.round(N(s, 'map', 4)), ratio = Math.round(N(s, 'ratio', 2)); return `在比例尺 1:${ratio * 100} 的地图上，量得两地距离是 ${map} 厘米。两地的实际距离是多少米？`; },
  }),
  mk({
    id: 'pie-chart', name: '扇形统计图', icon: '🥧', grade: 6, category: '统计与概率', tier: 'P1',
    desc: '部分 ÷ 总数 × 100% = 百分比；圆心角 = 百分比 × 360°',
    vars: [V('v1', 'A 部分', 1, 8, 4), V('v2', 'B 部分', 1, 8, 3), V('v3', 'C 部分', 1, 8, 1)],
    equations: ['扇形统计图表示各部分数量与总数之间的关系', '百分比 = 部分 ÷ 总数 × 100%', '圆心角 = 百分比 × 360°'],
    answerKeys: ['total', 'pct1', 'angle1'], answerLabels: { total: '总数', pct1: 'A 占百分比（%）', angle1: 'A 的圆心角（°）' },
    derive: (s) => { const v1 = Math.max(0, N(s, 'v1', 4)), v2 = Math.max(0, N(s, 'v2', 3)), v3 = Math.max(0, N(s, 'v3', 1)); const total = v1 + v2 + v3; return { total, pct1: R2((v1 / Math.max(1, total)) * 100), angle1: R2((v1 / Math.max(1, total)) * 360) }; },
    problem: (s) => `扇形统计图中 A、B、C 三部分的数量分别是 ${Math.round(N(s, 'v1', 4))}、${Math.round(N(s, 'v2', 3))}、${Math.round(N(s, 'v3', 1))}。A 占全部的百分之几？A 对应的圆心角是多少度？`,
  }),
  mk({
    id: 'probability-basic-primary', name: '可能性与简单概率', icon: '🎲', grade: 5, category: '统计与概率', tier: 'P1',
    desc: '可能性 = 符合条件的结果数 ÷ 所有可能的结果数；数量越多，摸到的可能性越大',
    vars: [V('red', '红球个数', 1, 8, 3), V('blue', '蓝球个数', 1, 8, 2)],
    equations: ['可能性 = 符合条件的结果数 ÷ 所有可能的结果数', '哪种球数量多，摸到哪种球的可能性就大', '可能性相等时，每种结果出现的可能性一样大'],
    answerKeys: ['total', 'pRed'], answerLabels: { total: '球的总数', pRed: '摸到红球的可能性（%）' },
    derive: (s) => { const red = Math.max(0, Math.round(N(s, 'red', 3))), blue = Math.max(0, Math.round(N(s, 'blue', 2))); const total = red + blue; return { total, pRed: R2((red / Math.max(1, total)) * 100), pBlue: R2((blue / Math.max(1, total)) * 100) }; },
    problem: (s) => `袋子里有 ${Math.round(N(s, 'red', 3))} 个红球和 ${Math.round(N(s, 'blue', 2))} 个蓝球（除颜色外都一样）。任意摸出一个球，摸到红球的可能性是多少？（用百分数表示）`,
  }),
  mk({
    id: 'weighing', name: '找次品（天平称重）', icon: '⚖️', grade: 5, category: '综合与实践', tier: 'P1',
    desc: '把物品尽量平均分成 3 份，天平称其中两份，每次把范围缩小到 1/3',
    vars: [V('n', '物品总数', 3, 27, 9)],
    equations: ['把物品尽量平均分成 3 份', '天平称两份：平衡 → 次品在第三份；不平衡 → 次品在轻的那份', '3 份称 1 次，9 份称 2 次，27 份称 3 次'],
    answerKeys: ['times', 'firstPart'], answerLabels: { times: '至少称的次数', firstPart: '第一次每份大约几个' },
    derive: (s) => { const n = Math.max(1, Math.round(N(s, 'n', 9))); return { times: Math.ceil(Math.log(n) / Math.log(3) - 1e-9), firstPart: Math.ceil(n / 3) }; },
    problem: (s) => `有 ${Math.round(N(s, 'n', 9))} 个零件，其中 1 个是次品（次品轻一些），用天平至少称几次能保证找出次品？`,
  }),
  mk({
    id: 'optimization', name: '优化问题（烙饼·沏茶·田忌赛马）', icon: '🥞', grade: 4, category: '综合与实践', tier: 'P1',
    desc: '能同时做的事情同时做：一口锅每次最多烙 2 张饼，n ≥ 2 时最少 n × t 分钟',
    vars: [V('n', '饼的张数', 1, 5, 3), V('t', '每面时间（分钟）', 1, 3, 1)],
    equations: ['烙饼问题：每面 t 分钟，一次最多烙 2 张', 'n ≥ 2 时，总时间 = n × t 分钟；n = 1 时是 2t 分钟', '沏茶问题：能同时做的事同时做，可以省时间'],
    answerKeys: ['time', 'faces'], answerLabels: { time: '最少时间（分钟）', faces: '一共要烙的面数' },
    derive: (s) => { const n = Math.max(1, Math.round(N(s, 'n', 3))), t = Math.max(1, N(s, 't', 1)); return { time: n === 1 ? 2 * t : n * t, faces: 2 * n }; },
    problem: (s) => `一口锅一次最多烙 2 张饼，每张饼两面各要烙 ${Math.round(N(s, 't', 1))} 分钟。烙 ${Math.round(N(s, 'n', 3))} 张饼最少需要多少分钟？`,
  }),

  // ═════════════════════════════ P2（8 个 · 拓展 / 奥数衔接） ═════════════════════════════
  mk({
    id: 'number-puzzle', name: '数字谜 / 竖式谜', icon: '🧩', grade: 4, category: '数与代数', tier: 'P2',
    desc: '两位数 ab = 10a + b；ab + ba = 11(a + b)，所以和 ÷ 11 = a + b',
    vars: [V('a', '十位数字 a', 1, 9, 4), V('b', '个位数字 b', 1, 9, 7)],
    equations: ['ab 表示 10a + b，ba 表示 10b + a', 'ab + ba = 11(a + b)', '和 ÷ 11 = a + b'],
    answerKeys: ['sumDigits', 'sum'], answerLabels: { sumDigits: 'a + b', sum: 'ab + ba' },
    derive: (s) => { const a = Math.round(N(s, 'a', 4)), b = Math.round(N(s, 'b', 7)); return { ab: 10 * a + b, ba: 10 * b + a, sum: 11 * (a + b), sumDigits: a + b }; },
    problem: (s) => { const a = Math.round(N(s, 'a', 4)), b = Math.round(N(s, 'b', 7)); return `竖式谜：两位数 ab 与两位数 ba 相加，和是 ${11 * (a + b)}。求 a + b。`; },
    genVars: () => { let a = ri(1, 9); let b = ri(1, 9); while (b === a) b = ri(1, 9); return { a, b }; },
  }),
  mk({
    id: 'parity-divisibility', name: '奇偶性与整除特征', icon: '🔍', grade: 5, category: '数与代数', tier: 'P2',
    desc: '个位判 2、5 的倍数，各位数字和判 3 的倍数，个位奇偶判奇偶',
    vars: [V('n', '两位数 n', 10, 99, 48)],
    equations: ['个位是 0、2、4、6、8 → 2 的倍数', '各位数字之和是 3 的倍数 → 这个数是 3 的倍数', '个位是 0 或 5 → 5 的倍数；是 2 的倍数叫偶数，否则叫奇数'],
    answerKeys: ['digitSum', 'rem3'], answerLabels: { digitSum: '各位数字之和', rem3: '除以 3 的余数' },
    derive: (s) => { const n = Math.max(0, Math.round(N(s, 'n', 48))); const digitSum = Math.floor(n / 10) + (n % 10); return { digitSum, rem3: n % 3, rem2: n % 2, rem5: n % 5 }; },
    problem: (s) => `${Math.round(N(s, 'n', 48))} 的各位数字之和是多少？它除以 3 的余数是多少？`,
  }),
  mk({
    id: 'new-operation', name: '定义新运算', icon: '❓', grade: 4, category: '数与代数', tier: 'P2',
    desc: '看清规定：a ※ b = a × b + a − b，按运算顺序代入计算',
    vars: [V('a', '第一个数 a', 2, 9, 3), V('b', '第二个数 b', 2, 9, 5)],
    equations: ['定义新运算：先看清运算符号的规定', '按规定的顺序代入：先乘除后加减', '有括号先算括号里面的'],
    answerKeys: ['ab', 'result'], answerLabels: { ab: 'a × b', result: '结果' },
    derive: (s) => { const a = Math.round(N(s, 'a', 3)), b = Math.round(N(s, 'b', 5)); return { ab: a * b, result: a * b + a - b }; },
    problem: (s) => `规定一种新运算：a ※ b = a × b + a − b。计算 ${Math.round(N(s, 'a', 3))} ※ ${Math.round(N(s, 'b', 5))}。`,
  }),
  mk({
    id: 'cow-eating-grass', name: '牛吃草问题', icon: '🐄', grade: 6, category: '典型应用题', tier: 'P2',
    desc: '设每头牛每天吃 1 份：两次总草量差 ÷ 天数差 = 每天新长草量；原有草量 =（牛数 − 每天新长草量）× 天数',
    vars: [V('n1', '第一种情况牛数', 5, 12, 8), V('t1', '第一种情况天数', 5, 12, 10), V('n2', '第二种情况牛数', 3, 8, 5), V('t2', '第二种情况天数', 12, 25, 20)],
    equations: ['设每头牛每天吃草 1 份', '两次吃掉的草量差 = 多吃的天数 × 每天新长草量', '原有草量 =（牛数 − 每天新长草量）× 天数'],
    answerKeys: ['growth', 'initial'], answerLabels: { growth: '每天新长草量（份）', initial: '原有草量（份）' },
    derive: (s) => {
      const n1 = Math.max(1, N(s, 'n1', 8)), t1 = Math.max(1, N(s, 't1', 10)), n2 = Math.max(1, N(s, 'n2', 5)), t2 = Math.max(1, N(s, 't2', 20));
      if (t1 === t2) return { growth: 0, initial: 0, total1: n1 * t1, total2: n2 * t2 };
      const growth = (n1 * t1 - n2 * t2) / (t1 - t2);
      const initial = (n1 - growth) * t1;
      return { growth: R2(growth), initial: R2(initial), total1: R2(n1 * t1), total2: R2(n2 * t2) };
    },
    problem: (s) => `一片草地，${Math.round(N(s, 'n1', 8))} 头牛 ${Math.round(N(s, 't1', 10))} 天吃完，${Math.round(N(s, 'n2', 5))} 头牛 ${Math.round(N(s, 't2', 20))} 天吃完。原有草量是多少份？每天新长草多少份？（每头牛每天吃草 1 份）`,
    genVars: () => {
      for (let i = 0; i < 60; i++) {
        const n1 = ri(6, 12), t1 = ri(6, 10), n2 = ri(3, n1 - 2), t2 = ri(t1 + 4, t1 + 12);
        const g = (n1 * t1 - n2 * t2) / (t1 - t2);
        const init = (n1 - g) * t1;
        if (g > 0 && init > 0 && Number.isInteger(g * 10) && Number.isInteger(init * 10)) return { n1, t1, n2, t2 };
      }
      return { n1: 8, t1: 10, n2: 5, t2: 20 };
    },
  }),
  mk({
    id: 'position-direction', name: '位置与方向 / 数对', icon: '📍', grade: 5, category: '图形与几何', tier: 'P2',
    desc: '数对（列，行）：先写列，再写行；列从左往右数，行从前（下）往后（上）数',
    vars: [V('col', '列', 1, 8, 4), V('row', '行', 1, 6, 3)],
    equations: ['数对（列，行）：先写列，再写行', '列从左往右数，行从前往后（或从下往上）数', '方向与距离：先定方向，再量距离'],
    answerKeys: ['col', 'row'], answerLabels: { col: '第几列', row: '第几行' },
    derive: (s) => { const col = Math.max(1, Math.round(N(s, 'col', 4))), row = Math.max(1, Math.round(N(s, 'row', 3))); return { col, row, colIdx: col, rowIdx: row }; },
    problem: (s) => `小红的位置用数对表示是 (${Math.round(N(s, 'col', 4))}, ${Math.round(N(s, 'row', 3))})，她坐在第几列第几行？`,
  }),
  mk({
    id: 'irregular-area', name: '不规则图形面积（估测 / 格点）', icon: '🍃', grade: 5, category: '图形与几何', tier: 'P2',
    desc: '先数整格，不满一格按半格算：面积 ≈ 整格数 + 不满整格数 ÷ 2',
    vars: [V('full', '整格数', 2, 30, 12), V('half', '不满整格数', 2, 20, 8)],
    equations: ['不规则图形面积：先数整格，再把不满一格按半格算', '面积 ≈ 整格数 + 不满整格数 ÷ 2', '数方格要有序地数，不重复、不遗漏'],
    answerKeys: ['area'], answerLabels: { area: '估计面积（格）' },
    derive: (s) => { const full = Math.max(0, N(s, 'full', 12)), half = Math.max(0, N(s, 'half', 8)); return { area: R2(full + half / 2) }; },
    problem: (s) => `数方格估计一片树叶的面积：整格有 ${Math.round(N(s, 'full', 12))} 格，不满一整格的有 ${Math.round(N(s, 'half', 8))} 格。树叶的面积大约是多少格？`,
  }),
  mk({
    id: 'phone-call', name: '打电话（最优通知方案）', icon: '📞', grade: 5, category: '综合与实践', tier: 'P2',
    desc: '接到通知的人马上帮忙通知：每分钟人数翻倍，m 分钟最多通知 2^m − 1 人',
    vars: [V('n', '需要通知的人数', 3, 64, 15)],
    equations: ['第 1 分钟通知 1 人，第 2 分钟再通知 2 人……', '每分钟知道消息的人数翻倍：1 → 2 → 4 → 8 → …', 'm 分钟最多通知 2^m − 1 人'],
    answerKeys: ['times', 'covered'], answerLabels: { times: '最少分钟数', covered: '这些分钟最多通知人数' },
    derive: (s) => { const n = Math.max(1, Math.round(N(s, 'n', 15))); const times = Math.ceil(Math.log(n + 1) / Math.log(2) - 1e-9); return { times, covered: Math.pow(2, times) - 1 }; },
    problem: (s) => `老师要通知 ${Math.round(N(s, 'n', 15))} 名同学，每打一个电话需要 1 分钟，接到通知的同学也可以帮忙通知。最少需要多少分钟？`,
  }),
  mk({
    id: 'magic-square', name: '数阵图 / 幻方', icon: '🔮', grade: 3, category: '数与代数', tier: 'P2',
    desc: '三阶幻方每行、每列、每条对角线的三个数之和相等，幻和 = 中心数 × 3',
    vars: [V('center', '中心数', 1, 9, 5)],
    equations: ['三阶幻方：每行、每列、每条对角线上的三个数之和相等', '幻和 = 中心数 × 3', '1~9 的三阶幻方：中心是 5，幻和是 15'],
    answerKeys: ['sum'], answerLabels: { sum: '幻和' },
    derive: (s) => { const center = Math.max(1, Math.round(N(s, 'center', 5))); return { sum: center * 3 }; },
    problem: (s) => `三阶幻方（九宫格）每一行、每一列、每条对角线上的三个数之和都相等。如果中心数是 ${Math.round(N(s, 'center', 5))}，幻和是多少？`,
  }),
];

export const primaryDefMap: Record<string, PrimaryDef> = Object.fromEntries(primaryDefs.map((d) => [d.id, d]));
export const primaryVars = (id: string): JVar[] => primaryDefMap[id]?.vars ?? [];
export const primaryDefaults = (id: string): Record<string, number> => Object.fromEntries(primaryVars(id).map((v) => [v.key, v.def]));

/** 计算派生量（state + derive） */
export function primaryDerive(id: string, s: Record<string, number>): Record<string, number> {
  const def = primaryDefMap[id];
  if (!def) return { ...s };
  const out: Record<string, number> = { ...s };
  const d = def.derive(s);
  Object.keys(d).forEach((k) => { if (typeof d[k] === 'number' && Number.isFinite(d[k])) out[k] = d[k]; });
  return out;
}
