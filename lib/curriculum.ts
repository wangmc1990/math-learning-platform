/**
 * 教材归类（册次 · 章节）——唯一数据源
 * · 小学（北师大版六三制，深圳用）：三~六年级，上下册共 8 册；章节 = 北师大版单元，
 *   课本外的思维/奥数题型归入该册末尾「思维拓展」。
 * · 初中（北师大版六三制）：七~九年级，上下册共 6 册；章节 = 章名。
 */

export type Stage = 'primary' | 'junior';
export type BookInfo = { code: string; label: string; short: string; grade: number; term: 1 | 2; stage: Stage; edition: string };

export const BOOKS_ALL: BookInfo[] = [
  { code: '3a', label: '三年级上册', short: '三上', grade: 3, term: 1, stage: 'primary', edition: '北师大版' },
  { code: '3b', label: '三年级下册', short: '三下', grade: 3, term: 2, stage: 'primary', edition: '北师大版' },
  { code: '4a', label: '四年级上册', short: '四上', grade: 4, term: 1, stage: 'primary', edition: '北师大版' },
  { code: '4b', label: '四年级下册', short: '四下', grade: 4, term: 2, stage: 'primary', edition: '北师大版' },
  { code: '5a', label: '五年级上册', short: '五上', grade: 5, term: 1, stage: 'primary', edition: '北师大版' },
  { code: '5b', label: '五年级下册', short: '五下', grade: 5, term: 2, stage: 'primary', edition: '北师大版' },
  { code: '6a', label: '六年级上册', short: '六上', grade: 6, term: 1, stage: 'primary', edition: '北师大版' },
  { code: '6b', label: '六年级下册', short: '六下', grade: 6, term: 2, stage: 'primary', edition: '北师大版' },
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

/** 小学每一册的单元名（北师大版六三制；索引 0 留给「思维拓展」） */
export const PRIMARY_UNITS: Record<string, string[]> = {
  '3a': ['混合运算', '观察物体', '加与减', '乘与除', '周长', '乘法', '年、月、日', '认识小数', '数学好玩'],
  '3b': ['除法', '图形的运动', '乘法', '千克、克、吨', '面积', '认识分数', '数据的整理和表示', '数学好玩'],
  '4a': ['认识更大的数', '线与角', '乘法', '运算律', '方向与位置', '除法', '生活中的负数', '可能性', '数学好玩'],
  '4b': ['小数的意义和加减法', '认识三角形和四边形', '小数乘法', '观察物体', '认识方程', '数据的表示和分析', '数学好玩'],
  '5a': ['小数除法', '轴对称和平移', '倍数与因数', '多边形的面积', '分数的意义', '组合图形的面积', '可能性', '数学好玩'],
  '5b': ['分数加减法', '长方体（一）', '分数乘法', '长方体（二）', '分数除法', '确定位置', '用方程解决问题', '数据的表示和分析', '数学好玩'],
  '6a': ['圆', '分数混合运算', '观察物体', '百分数', '数据处理', '比的认识', '百分数的应用', '数学好玩'],
  '6b': ['圆柱与圆锥', '比例', '图形的运动', '正比例与反比例', '数学好玩'],
};

/** 小学母题 → [册次, 单元序号]（北师大版六三制；0 = 思维拓展） */
export const PRIMARY_CURRICULUM: Record<string, [string, number]> = {
  'mixed-operations': ['3a', 1],
  'multiplication': ['3a', 6],
  'perimeter-area': ['3a', 5],
  'permutation-combination': ['3a', 9],
  'remainder': ['3b', 1],
  'shape-motion': ['3b', 2],
  'area': ['3b', 5],
  'square': ['3b', 5],
  'angle-measure': ['4a', 2],
  'parallel-perpendicular': ['4a', 2],
  'clock': ['4a', 2],
  'distance': ['4a', 3],
  'normalization': ['4a', 3],
  'operation-laws': ['4a', 4],
  'position-direction': ['4a', 5],
  'negative-number': ['4a', 7],
  'probability-basic-primary': ['4a', 8],
  'decimal-meaning': ['4b', 1],
  'decimal-meaning-ops': ['4b', 1],
  'triangle-properties': ['4b', 2],
  'simple-equation': ['4b', 5],
  'stat-charts': ['4b', 6],
  'average': ['4b', 6],
  'optimization': ['4b', 7],
  'decimal-mul-div': ['5a', 1],
  'factors-multiples': ['5a', 3],
  'parity-divisibility': ['5a', 3],
  'triangle-area': ['5a', 4],
  'trapezoid-area': ['5a', 4],
  'parallelogram': ['5a', 4],
  'irregular-area': ['5a', 4],
  'fraction': ['5a', 5],
  'combined-shape': ['5a', 6],
  'chicken-rabbit': ['5a', 8],
  'fraction-add-sub': ['5b', 1],
  'volume': ['5b', 4],
  'cube': ['5b', 4],
  'volume-units': ['5b', 4],
  'fraction-mul-div': ['5b', 5],
  'circle': ['6a', 1],
  'circle-perimeter': ['6a', 1],
  'sector': ['6a', 1],
  'percentage': ['6a', 4],
  'concentration': ['6a', 4],
  'pie-chart': ['6a', 5],
  'ratio-allocation': ['6a', 6],
  'percentage-app': ['6a', 7],
  'project': ['6a', 2],
  'cylinder': ['6b', 1],
  'cone-volume': ['6b', 1],
  'ratio': ['6b', 2],
  'scale': ['6b', 2],
  'sum-difference': ['3a', 0],
  'sum-multiple': ['3a', 0],
  'difference-multiple': ['3a', 0],
  'share': ['3a', 0],
  'magic-square': ['3a', 0],
  'inclusion-exclusion': ['3a', 0],
  'period-problem': ['3b', 0],
  'meeting': ['4a', 0],
  'chase': ['4a', 0],
  'summary': ['4a', 0],
  'age': ['4a', 0],
  'profit-loss': ['4a', 0],
  'reduction': ['4a', 0],
  'matrix': ['4a', 0],
  'sequence-sum': ['4a', 0],
  'number-puzzle': ['4a', 0],
  'new-operation': ['4a', 0],
  'boat-stream': ['5a', 0],
  'train-bridge': ['5a', 0],
  'tree-planting': ['5a', 0],
  'weighing': ['5b', 0],
  'phone-call': ['5b', 0],
  'drawer': ['6b', 0],
  'cow-eating-grass': ['6b', 0],
};

const CN_NUM = '一二三四五六七八九十';
export function primaryChapterName(book: string, unit: number): string {
  if (!unit) return '思维拓展';
  const name = PRIMARY_UNITS[book]?.[unit - 1];
  if (!name) return '思维拓展';
  if (name === '数学好玩') return '数学好玩';
  return `第${CN_NUM[unit - 1]}单元 ${name}`;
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

