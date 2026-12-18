/**
 * 教材归类（册次 · 章节）——唯一数据源
 * · 小学（人教社六三制）：三~六年级，上下册共 8 册；章节 = 人教版单元，
 *   课本外的思维/奥数题型归入该册末尾「思维拓展」。
 * · 初中（北师大版六三制）：七~九年级，上下册共 6 册；章节 = 章名。
 */

export type Stage = 'primary' | 'junior';
export type BookInfo = { code: string; label: string; short: string; grade: number; term: 1 | 2; stage: Stage; edition: string };

export const BOOKS_ALL: BookInfo[] = [
  { code: '3a', label: '三年级上册', short: '三上', grade: 3, term: 1, stage: 'primary', edition: '人教版' },
  { code: '3b', label: '三年级下册', short: '三下', grade: 3, term: 2, stage: 'primary', edition: '人教版' },
  { code: '4a', label: '四年级上册', short: '四上', grade: 4, term: 1, stage: 'primary', edition: '人教版' },
  { code: '4b', label: '四年级下册', short: '四下', grade: 4, term: 2, stage: 'primary', edition: '人教版' },
  { code: '5a', label: '五年级上册', short: '五上', grade: 5, term: 1, stage: 'primary', edition: '人教版' },
  { code: '5b', label: '五年级下册', short: '五下', grade: 5, term: 2, stage: 'primary', edition: '人教版' },
  { code: '6a', label: '六年级上册', short: '六上', grade: 6, term: 1, stage: 'primary', edition: '人教版' },
  { code: '6b', label: '六年级下册', short: '六下', grade: 6, term: 2, stage: 'primary', edition: '人教版' },
  { code: '7a', label: '七年级上册', short: '七上', grade: 7, term: 1, stage: 'junior', edition: '北师大版' },
  { code: '7b', label: '七年级下册', short: '七下', grade: 7, term: 2, stage: 'junior', edition: '北师大版' },
  { code: '8a', label: '八年级上册', short: '八上', grade: 8, term: 1, stage: 'junior', edition: '北师大版' },
  { code: '8b', label: '八年级下册', short: '八下', grade: 8, term: 2, stage: 'junior', edition: '北师大版' },
  { code: '9a', label: '九年级上册', short: '九上', grade: 9, term: 1, stage: 'junior', edition: '北师大版' },
  { code: '9b', label: '九年级下册', short: '九下', grade: 9, term: 2, stage: 'junior', edition: '北师大版' },
];

const BOOK_MAP: Record<string, BookInfo> = Object.fromEntries(BOOKS_ALL.map((b) => [b.code, b]));
export const bookByCode = (code?: string | null): BookInfo | undefined => (code ? BOOK_MAP[code] : undefined);
export const bookOrdinal = (code?: string | null): number => { const i = code ? BOOKS_ALL.findIndex((b) => b.code === code) : -1; return i < 0 ? 999 : i; };

/** 小学每一册的单元名（人教版；索引 0 留给「思维拓展」） */
export const PRIMARY_UNITS: Record<string, string[]> = {
  '3a': ['时、分、秒', '万以内的加法和减法（一）', '测量', '万以内的加法和减法（二）', '倍的认识', '多位数乘一位数', '长方形和正方形', '分数的初步认识', '数学广角——集合'],
  '3b': ['位置与方向（一）', '除数是一位数的除法', '复式统计表', '两位数乘两位数', '面积', '年、月、日', '小数的初步认识', '数学广角——搭配（二）'],
  '4a': ['大数的认识', '公顷和平方千米', '角的度量', '三位数乘两位数', '平行四边形和梯形', '除数是两位数的除法', '条形统计图', '数学广角——优化'],
  '4b': ['四则运算', '观察物体（二）', '运算定律', '小数的意义和性质', '三角形', '小数的加法和减法', '图形的运动（二）', '平均数与条形统计图', '数学广角——鸡兔同笼'],
  '5a': ['小数乘法', '位置', '小数除法', '可能性', '简易方程', '多边形的面积', '数学广角——植树问题'],
  '5b': ['观察物体（三）', '因数与倍数', '长方体和正方体', '分数的意义和性质', '图形的运动（三）', '分数的加法和减法', '折线统计图', '数学广角——找次品'],
  '6a': ['分数乘法', '位置与方向（二）', '分数除法', '比', '圆', '百分数（一）', '扇形统计图', '数学广角——数与形'],
  '6b': ['负数', '百分数（二）', '圆柱与圆锥', '比例', '数学广角——鸽巢问题', '整理和复习'],
};

/** 小学母题 → [册次, 单元序号]（0 = 思维拓展） */
export const PRIMARY_CURRICULUM: Record<string, [string, number]> = {
  'sum-difference': ['3a', 0],
  'sum-multiple': ['3a', 0],
  'difference-multiple': ['3a', 0],
  'multiplication': ['3a', 5],
  'distance': ['4a', 4],
  'meeting': ['4a', 0],
  'chase': ['4a', 0],
  'area': ['3b', 5],
  'triangle-area': ['5a', 6],
  'trapezoid-area': ['5a', 6],
  'volume': ['5b', 3],
  'average': ['4b', 8],
  'normalization': ['4a', 6],
  'summary': ['4a', 0],
  'chicken-rabbit': ['4b', 9],
  'age': ['4a', 0],
  'tree-planting': ['5a', 7],
  'fraction': ['5b', 4],
  'percentage': ['6a', 6],
  'ratio': ['6b', 4],
  'remainder': ['3b', 2],
  'square': ['3b', 5],
  'parallelogram': ['5a', 6],
  'circle': ['6a', 5],
  'cube': ['5b', 3],
  'combined-shape': ['5a', 6],
  'cylinder': ['6b', 3],
  'profit-loss': ['4a', 0],
  'reduction': ['4a', 0],
  'share': ['3a', 0],
  'inclusion-exclusion': ['3a', 9],
  'drawer': ['6b', 5],
  'boat-stream': ['5a', 0],
  'train-bridge': ['5a', 0],
  'clock': ['4a', 3],
  'matrix': ['4a', 0],
  'project': ['6b', 0],
  'mixed-operations': ['4b', 1],
  'operation-laws': ['4b', 3],
  'decimal-meaning': ['4b', 4],
  'decimal-mul-div': ['5a', 1],
  'factors-multiples': ['5b', 2],
  'fraction-add-sub': ['5b', 6],
  'fraction-mul-div': ['6a', 1],
  'ratio-allocation': ['6a', 4],
  'percentage-app': ['6b', 2],
  'simple-equation': ['5a', 5],
  'perimeter-area': ['3a', 7],
  'angle-measure': ['4a', 3],
  'triangle-properties': ['4b', 5],
  'circle-perimeter': ['6a', 5],
  'stat-charts': ['4a', 7],
  'volume-units': ['5b', 3],
  'decimal-meaning-ops': ['4b', 6],
  'negative-number': ['6b', 1],
  'sequence-sum': ['4a', 0],
  'period-problem': ['3b', 0],
  'permutation-combination': ['3b', 8],
  'concentration': ['6a', 6],
  'parallel-perpendicular': ['4a', 5],
  'shape-motion': ['4b', 7],
  'sector': ['6a', 5],
  'cone-volume': ['6b', 3],
  'scale': ['6b', 4],
  'pie-chart': ['6a', 7],
  'probability-basic-primary': ['5a', 4],
  'weighing': ['5b', 8],
  'optimization': ['4a', 8],
  'number-puzzle': ['4a', 0],
  'parity-divisibility': ['5b', 2],
  'new-operation': ['4a', 0],
  'cow-eating-grass': ['6b', 0],
  'position-direction': ['5a', 2],
  'irregular-area': ['5a', 6],
  'phone-call': ['5b', 0],
  'magic-square': ['3a', 0],
};

const CN_NUM = '一二三四五六七八九十';
export function primaryChapterName(book: string, unit: number): string {
  if (!unit) return '思维拓展';
  const name = PRIMARY_UNITS[book]?.[unit - 1];
  return name ? `第${CN_NUM[unit - 1]}单元 ${name}` : '思维拓展';
}

/** 章的排序序号：第一章/第一单元 → 1…；思维拓展 → 99；无法识别 → 98 */
export function chapterOrdinal(chapter?: string | null): number {
  if (!chapter) return 998;
  if (chapter === '思维拓展') return 99;
  const m = chapter.match(/^第([一二三四五六七八九十]+)[章单元]/);
  if (!m) return 98;
  const s = m[1];
  const d: Record<string, number> = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
  if (s === '十') return 10;
  if (s.length === 2 && s[0] === '十') return 10 + (d[s[1]] || 0);
  if (s.length === 2 && s[1] === '十') return (d[s[0]] || 0) * 10;
  return d[s] || 98;
}

/** 小学/初中：按年级判断（三年级~六年级 = 小学，七~九年级 = 初中） */
export const stageOfGrades = (grades: number[]): Stage => (grades.some((g) => g >= 7) ? 'junior' : 'primary');

/** 初中 5 个类型 + 小学 7 个领域（顺序即展示顺序） */
export const JUNIOR_CATEGORY_ORDER = ['数与代数', '方程与不等式', '图形与几何', '函数', '统计与概率'];
export const PRIMARY_CATEGORY_ORDER = ['数与代数', '典型应用题', '行程问题', '图形与几何', '统计与概率', '综合与实践', '计数与趣味'];

