"use client";

import { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { recordAttempt } from '@/lib/client';
import { topics, Topic } from '@/lib/topics';
import { generateProblem, Problem, MistakeAnalysis } from '@/core/generator';
import { juniorDefMap } from '@/lib/junior-defs';
import { primaryDefMap } from '@/lib/primary-defs';
import { MathState } from '@/core/mathEngine';
import { smartFormatNumber } from '@/core/formatter';

/** 题目短哈希：同一道生成题（题干 + 答案相同）得到同一个 id，用来避免同一题重复计打卡 */
function shortHash(str: string): string {
  let h = 5381;
  for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

const gradeLabels: Record<number, string> = {
  3: '三年级',
  4: '四年级',
  5: '五年级',
  6: '六年级',
  7: '七年级',
  8: '八年级',
  9: '九年级',
};

const bookLabels: Record<string, string> = {
  '7a': '七上',
  '7b': '七下',
  '8a': '八上',
  '8b': '八下',
  '9a': '九上',
  '9b': '九下',
};
const bookOrder = ['7a', '7b', '8a', '8b', '9a', '9b'];
const allGrades = [3, 4, 5, 6, 7, 8, 9];

type Stage = 'all' | 'primary' | 'junior';
const stageOptions: [Stage, string][] = [
  ['all', '全部'],
  ['primary', '小学'],
  ['junior', '初中'],
];

const isJunior = (t: Topic) => t.grade.some((g) => g >= 7);

/** 分类的展示顺序：小学 7 个领域 + 初中 5 个类型 */
const categoryOrder = [
  '数与代数',
  '方程与不等式',
  '函数',
  '图形与几何',
  '统计与概率',
  '典型应用题',
  '行程问题',
  '综合与实践',
  '计数与趣味',
];
const categoryColors: Record<string, string> = {
  数与代数: 'bg-blue-50 text-blue-700',
  方程与不等式: 'bg-indigo-50 text-indigo-700',
  函数: 'bg-cyan-50 text-cyan-700',
  图形与几何: 'bg-purple-50 text-purple-700',
  统计与概率: 'bg-teal-50 text-teal-700',
  典型应用题: 'bg-orange-50 text-orange-700',
  行程问题: 'bg-green-50 text-green-700',
  综合与实践: 'bg-amber-50 text-amber-700',
  计数与趣味: 'bg-pink-50 text-pink-700',
};

/** 原有 37 个母题答案字段的中文名（新增 136 个母题自带 answerLabels） */
const legacyAnswerLabels: Record<string, string> = {
  A: '数 A',
  B: '数 B',
  small: '小数',
  large: '大数',
  time: '时间（小时）',
  gapCount: '间隔数',
  treesBoth: '两端都栽（棵）',
  treesOne: '只栽一端（棵）',
  area: '面积（平方米）',
  perimeter: '周长（米）',
  rabbit: '兔（只）',
  chicken: '鸡（只）',
  distance: '路程',
  speed: '速度',
  product: '积',
  quotient: '商',
  average: '平均数',
  unit: '每份数',
  newCount: '新数量',
  newTotal: '新总量',
  volume: '体积',
  surface: '表面积',
  diff: '年龄差',
  futureFatherAge: '爸爸未来年龄',
  futureChildAge: '孩子未来年龄',
  sumNumerator: '和的分子',
  sumDenominator: '和的分母',
  productNumerator: '积的分子',
  productDenominator: '积的分母',
  percent: '百分数',
  d: '外项 d',
  remainder: '余数',
};

function defOf(topicId: string) {
  return juniorDefMap[topicId] || primaryDefMap[topicId];
}

function labelFor(topicId: string, key: string): string {
  const d = defOf(topicId);
  const l = d?.answerLabels?.[key] || legacyAnswerLabels[key];
  return l || key;
}

/** 需要作答的答案字段：新增母题取 answerKeys；原有 37 个沿用「answer 里不在输入参数中的字段」 */
function answerKeysOf(topicId: string, problem: Problem): string[] {
  const d = defOf(topicId);
  if (d) return d.answerKeys.filter((k) => typeof problem.answer[k] === 'number');
  return Object.keys(problem.answer).filter((k) => !problem.variables[k]);
}

function topicSortKey(t: Topic): [number, number] {
  const grade = Math.min(...t.grade);
  const b = t.book ? bookOrder.indexOf(t.book) + 7 : grade;
  return [grade, b];
}

const sortedTopics = [...topics].sort((a, b) => {
  const ka = topicSortKey(a);
  const kb = topicSortKey(b);
  if (ka[0] !== kb[0]) return ka[0] - kb[0];
  return ka[1] - kb[1];
});
const sortedByStage: Record<Stage, Topic[]> = {
  all: sortedTopics,
  primary: sortedTopics.filter((t) => !isJunior(t)),
  junior: sortedTopics.filter((t) => isJunior(t)),
};

const AUTO_NEXT_MS = 3000;
const LAST_TOPIC_KEY = 'learn_practice_topic_v1';

/* ---------- 小组件 ---------- */

function StatPills({
  score,
  total,
  dark = false,
}: {
  score: number;
  total: number;
  dark?: boolean;
}) {
  const base = dark
    ? 'bg-white/15 border-white/25 text-white'
    : 'bg-yellow-50/90 border-yellow-200 text-yellow-700';
  const neutral = dark
    ? 'bg-white/15 border-white/25 text-white'
    : 'bg-white/70 border-white/90 text-gray-600';
  const ok = dark
    ? 'bg-white/15 border-white/25 text-white'
    : 'bg-green-50/90 border-green-200 text-green-700';
  return (
    <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs font-semibold ${base}`}>
        <span aria-hidden="true">★</span>
        <span className="tabular-nums">{score}</span>
        <span className="font-normal opacity-80">正确</span>
      </span>
      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs font-semibold ${neutral}`}>
        <span className="tabular-nums">{total}</span>
        <span className="font-normal opacity-80">总题数</span>
      </span>
      {total > 0 && (
        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs font-semibold ${ok}`}>
          <span className="tabular-nums">{Math.round((score / total) * 100)}%</span>
          <span className="font-normal opacity-80">正确率</span>
        </span>
      )}
    </div>
  );
}

function SearchBox({
  value,
  onChange,
  inputRef,
  placeholder = '搜索母题名称、分类或年级',
}: {
  value: string;
  onChange: (v: string) => void;
  inputRef?: React.RefObject<HTMLInputElement>;
  placeholder?: string;
}) {
  return (
    <div className="relative">
      <svg
        className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 10.5a6.5 6.5 0 11-13 0 6.5 6.5 0 0113 0z" />
      </svg>
      <input
        ref={inputRef}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label="搜索母题"
        className="w-full h-11 pl-10 pr-9 glass-input rounded-xl text-[15px] text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500/40"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="清除搜索"
          className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:text-gray-600 hover:bg-white/70"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  );
}

function TopicRow({
  t,
  active,
  onSelect,
}: {
  t: Topic;
  active: boolean;
  onSelect: (id: string) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(t.id)}
      aria-current={active ? 'true' : undefined}
      data-topic-id={t.id}
      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all min-h-[56px] active:scale-[0.99] ${
        active
          ? 'bg-primary-600 text-white shadow-[0_14px_26px_-16px_rgba(14,165,233,0.85)]'
          : 'bg-white/55 text-gray-700 border border-white/70 hover:bg-white/85'
      }`}
    >
      <span
        className={`w-9 h-9 flex-shrink-0 rounded-xl flex items-center justify-center text-lg ${
          active ? 'bg-white/20' : 'bg-primary-50'
        }`}
        aria-hidden="true"
      >
        {t.icon || t.name.charAt(0)}
      </span>
      <span className="flex-1 min-w-0">
        <span className="block font-semibold text-[15px] leading-snug truncate">{t.name}</span>
        <span className={`block text-[11px] mt-0.5 truncate ${active ? 'text-white/75' : 'text-gray-500'}`}>
          {t.grade.map((g) => gradeLabels[g]).join(' ')}
          {t.book ? ` · ${bookLabels[t.book]}` : ''}
          {t.category ? ` · ${t.category}` : ''}
        </span>
      </span>
      {active && (
        <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
        </svg>
      )}
    </button>
  );
}

type FilterProps = {
  stage: Stage;
  setStage: (s: Stage) => void;
  selectedGrade: number | null;
  setSelectedGrade: (g: number | null) => void;
  selectedCategory: string;
  setSelectedCategory: (c: string) => void;
  selectedBook: string;
  setSelectedBook: (b: string) => void;
  categoryOptions: string[];
  bookOptions: string[];
  wrap: boolean;
};

function FilterControls(p: FilterProps) {
  const chipRow = `flex gap-1.5 ${p.wrap ? 'flex-wrap' : 'overflow-x-auto no-scrollbar pb-0.5 -mx-0.5 px-0.5'}`;
  const chip = 'shrink-0 px-3 h-9 rounded-full text-[13px] font-medium inline-flex items-center transition-all';
  const activeChip = 'bg-primary-600 text-white shadow-[0_10px_20px_-12px_rgba(14,165,233,0.9)]';
  const idleChip = 'bg-white/60 text-gray-600 border border-white/80 hover:bg-white/90';

  return (
    <div className="space-y-3">
      <div>
        <div className="text-[11px] font-semibold text-gray-400 tracking-wide mb-1.5">学段</div>
        <div className="grid grid-cols-3 gap-1 rounded-full bg-white/55 border border-white/80 p-1">
          {stageOptions.map(([s, label]) => (
            <button
              key={s}
              type="button"
              onClick={() => p.setStage(s)}
              aria-pressed={p.stage === s}
              className={`h-9 rounded-full text-[13px] font-semibold transition-all ${
                p.stage === s ? 'bg-primary-600 text-white shadow-[0_10px_20px_-12px_rgba(14,165,233,0.9)]' : 'text-gray-600 hover:bg-white/70'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="text-[11px] font-semibold text-gray-400 tracking-wide mb-1.5">年级</div>
        <div className={chipRow}>
          <button
            type="button"
            onClick={() => p.setSelectedGrade(null)}
            aria-pressed={p.selectedGrade === null}
            className={`${chip} ${p.selectedGrade === null ? activeChip : idleChip}`}
          >
            全部
          </button>
          {allGrades.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => p.setSelectedGrade(g)}
              aria-pressed={p.selectedGrade === g}
              className={`${chip} ${p.selectedGrade === g ? activeChip : idleChip}`}
            >
              {gradeLabels[g]}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="text-[11px] font-semibold text-gray-400 tracking-wide mb-1.5">分类</div>
        <div className={chipRow}>
          <button
            type="button"
            onClick={() => p.setSelectedCategory('all')}
            aria-pressed={p.selectedCategory === 'all'}
            className={`${chip} ${p.selectedCategory === 'all' ? activeChip : idleChip}`}
          >
            全部
          </button>
          {p.categoryOptions.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => p.setSelectedCategory(c)}
              aria-pressed={p.selectedCategory === c}
              className={`${chip} ${
                p.selectedCategory === c ? activeChip : categoryColors[c] || idleChip
              } ${p.selectedCategory === c ? '' : 'border border-white/80'}`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {p.bookOptions.length > 0 && (
        <div>
          <div className="text-[11px] font-semibold text-gray-400 tracking-wide mb-1.5">北师大版册次（初中）</div>
          <div className={chipRow}>
            <button
              type="button"
              onClick={() => p.setSelectedBook('all')}
              aria-pressed={p.selectedBook === 'all'}
              className={`${chip} ${p.selectedBook === 'all' ? activeChip : idleChip}`}
            >
              全部
            </button>
            {p.bookOptions.map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => p.setSelectedBook(b)}
                aria-pressed={p.selectedBook === b}
                className={`${chip} ${p.selectedBook === b ? activeChip : idleChip}`}
              >
                {bookLabels[b]}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- 页面 ---------- */

export default function PracticePage() {
  const [selectedTopic, setSelectedTopic] = useState<string>(sortedTopics[0].id);
  const [stage, setStage] = useState<Stage>('all');
  const [selectedGrade, setSelectedGrade] = useState<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedBook, setSelectedBook] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [userAnswer, setUserAnswer] = useState<MathState>({});
  const [analysis, setAnalysis] = useState<MistakeAnalysis | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [score, setScore] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const lastRecordedRef = useRef('');
  const sheetSearchRef = useRef<HTMLInputElement>(null);
  const sheetListRef = useRef<HTMLDivElement>(null);

  const topic = topics.find((t) => t.id === selectedTopic);

  // 记住上次练到的母题（仅当该母题仍存在）
  useEffect(() => {
    try {
      const saved = localStorage.getItem(LAST_TOPIC_KEY);
      if (saved && topics.some((t) => t.id === saved)) setSelectedTopic(saved);
    } catch {
      /* 忽略隐私模式等场景 */
    }
  }, []);

  // 学段 + 年级 → 可选分类 / 册次
  const pool = useMemo(() => {
    return sortedByStage[stage].filter((t) => selectedGrade === null || t.grade.includes(selectedGrade));
  }, [stage, selectedGrade]);

  const categoryOptions = useMemo(() => {
    const set = new Set<string>();
    pool.forEach((t) => {
      if (t.category) set.add(t.category);
    });
    return categoryOrder
      .filter((c) => set.has(c))
      .concat(Array.from(set).filter((c) => !categoryOrder.includes(c)));
  }, [pool]);

  const bookOptions = useMemo(() => {
    const set = new Set<string>();
    pool.forEach((t) => {
      if (t.book) set.add(t.book);
    });
    return bookOrder.filter((b) => set.has(b));
  }, [pool]);

  // 分类 / 册次 在切换学段或年级后若不再可选，自动回退到「全部」
  useEffect(() => {
    if (selectedCategory !== 'all' && !categoryOptions.includes(selectedCategory)) setSelectedCategory('all');
  }, [categoryOptions, selectedCategory]);
  useEffect(() => {
    if (selectedBook !== 'all' && !bookOptions.includes(selectedBook)) setSelectedBook('all');
  }, [bookOptions, selectedBook]);

  const filteredTopics = useMemo(() => {
    const q = query.trim().toLowerCase();
    return pool.filter((t) => {
      const matchesCategory = selectedCategory === 'all' || t.category === selectedCategory;
      const matchesBook = selectedBook === 'all' || t.book === selectedBook;
      if (!matchesCategory || !matchesBook) return false;
      if (!q) return true;
      const hay = [
        t.name,
        t.category || '',
        t.description || '',
        t.grade.map((g) => gradeLabels[g]).join(' '),
        t.book ? bookLabels[t.book] : '',
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [pool, selectedCategory, selectedBook, query]);

  // 自动出题：选定母题（或首次进入页面）立即生成一道题
  const generateFor = useCallback((topicId: string) => {
    try {
      const p = generateProblem(topicId);
      setProblem(p);
      setUserAnswer({});
      setAnalysis(null);
    } catch {
      setProblem(null);
    }
  }, []);

  useEffect(() => {
    generateFor(selectedTopic);
  }, [selectedTopic, generateFor]);

  // 当前选中的母题被筛掉时，自动切到列表第一颗
  useEffect(() => {
    if (filteredTopics.length > 0 && !filteredTopics.some((t) => t.id === selectedTopic)) {
      setSelectedTopic(filteredTopics[0].id);
    }
  }, [filteredTopics, selectedTopic]);

  // 答完题后自动出下一题
  const [nextAt, setNextAt] = useState(0);
  useEffect(() => {
    if (!analysis) return;
    setNextAt(Date.now() + AUTO_NEXT_MS);
    const timer = setTimeout(() => {
      setNextAt(0);
      generateFor(selectedTopic);
    }, AUTO_NEXT_MS);
    return () => clearTimeout(timer);
  }, [analysis, selectedTopic, generateFor]);

  // 移动端「选择母题」抽屉：锁滚动、Esc 关闭、聚焦搜索框并把当前母题滚到中间
  useEffect(() => {
    if (!sheetOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSheetOpen(false);
    };
    window.addEventListener('keydown', onKey);
    const timer = setTimeout(() => {
      const el = sheetListRef.current?.querySelector('[aria-current="true"]') as HTMLElement | null;
      if (el) el.scrollIntoView({ block: 'center' });
    }, 60);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
      clearTimeout(timer);
    };
  }, [sheetOpen]);

  const handleGenerateProblem = () => {
    setIsGenerating(true);
    setTimeout(() => {
      generateFor(selectedTopic);
      setIsGenerating(false);
    }, 350);
  };

  const answerKeys = useMemo(() => (problem ? answerKeysOf(problem.topicId, problem) : []), [problem]);

  const handleSubmitAnswer = () => {
    if (!problem) return;
    const expected = problem.answer;
    const keys = answerKeys.length ? answerKeys : Object.keys(expected);

    const wrongKeys: string[] = [];
    keys.forEach((k) => {
      const want = expected[k];
      const got = userAnswer[k];
      const ok =
        typeof got === 'number' &&
        Number.isFinite(got) &&
        Math.abs(got - want) <= Math.max(1e-6, Math.abs(want) * 1e-6);
      if (!ok) wrongKeys.push(k);
    });

    const correct = wrongKeys.length === 0;
    const result: MistakeAnalysis = correct
      ? {
          errorType: 'correct',
          explanation: '你的答案完全正确！',
          correction: '',
          similarProblems: [],
        }
      : {
          errorType: wrongKeys.length === 1 ? 'single-error' : 'multiple-errors',
          explanation:
            `发现 ${wrongKeys.length} 个错误：\n` +
            wrongKeys
              .map((k) => {
                const got = userAnswer[k];
                const gotText = typeof got === 'number' && Number.isFinite(got) ? smartFormatNumber(got) : '未填写';
                return `${labelFor(problem.topicId, k)}：你的答案是 ${gotText}，正确答案是 ${smartFormatNumber(expected[k])}`;
              })
              .join('\n'),
          correction: topic?.description ? `思路：${topic.description}` : '',
          similarProblems: [],
        };

    setAnalysis(result);
    setTotalQuestions((prev) => prev + 1);
    if (correct) setScore((prev) => prev + 1);

    const key = `${problem.topicId}:${problem.question}`;
    if (lastRecordedRef.current !== key) {
      lastRecordedRef.current = key;
      recordAttempt({
        qid: `math:${problem.topicId}:${shortHash(`${problem.question}|${JSON.stringify(problem.answer)}`)}`,
        module: 'math',
        correct,
        subject: 'math',
        unit: topics.find((t) => t.id === problem.topicId)?.name || problem.topicId,
      });
    }
  };

  const handleInputChange = (key: string, value: string) => {
    const numValue = parseFloat(value);
    setUserAnswer((prev) => ({
      ...prev,
      [key]: isNaN(numValue) ? 0 : numValue,
    }));
  };

  const selectTopic = (id: string) => {
    setSelectedTopic(id);
    try {
      localStorage.setItem(LAST_TOPIC_KEY, id);
    } catch {
      /* ignore */
    }
    if (sheetOpen) {
      setSheetOpen(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const resetFilters = () => {
    setStage('all');
    setSelectedGrade(null);
    setSelectedCategory('all');
    setSelectedBook('all');
    setQuery('');
  };

  const filterState: FilterProps = {
    stage,
    setStage: (s) => {
      setStage(s);
      setSelectedGrade(null);
      setSelectedCategory('all');
      setSelectedBook('all');
    },
    selectedGrade,
    setSelectedGrade,
    selectedCategory,
    setSelectedCategory,
    selectedBook,
    setSelectedBook,
    categoryOptions,
    bookOptions,
    wrap: true,
  };

  const emptyList = (
    <div className="text-center py-8 px-4">
      <div className="text-sm text-gray-500">没有找到符合条件的母题</div>
      <button
        type="button"
        onClick={resetFilters}
        className="mt-3 px-4 py-2 rounded-full btn-glass text-sm font-semibold text-primary-700"
      >
        清空筛选条件
      </button>
    </div>
  );

  return (
    <div className="min-h-screen practice-page">
      <main className="max-w-7xl mx-auto px-3 sm:px-5 lg:px-8 pt-3 sm:pt-5 lg:pt-6 pb-10">
        <div className="flex gap-5 lg:gap-6 items-start">
          {/* 桌面端：左侧筛选 + 搜索 + 母题列表 */}
          <aside className="hidden lg:block w-[330px] xl:w-[350px] flex-shrink-0 sticky top-20 self-start">
            <div
              className="glass-card p-4 flex flex-col"
              style={{ maxHeight: 'calc(100dvh - 6rem)' }}
            >
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-bold text-gray-900">选择母题</h2>
                <span className="text-xs text-gray-500 tabular-nums">
                  {filteredTopics.length} / {sortedTopics.length}
                </span>
              </div>
              <SearchBox value={query} onChange={setQuery} />
              <div className="mt-3.5">
                <FilterControls {...filterState} />
              </div>
              <div className="mt-3.5 pt-3 border-t border-white/70 flex-1 min-h-0 flex flex-col">
                <div className="flex-1 min-h-0 overflow-y-auto pr-1 -mr-1 space-y-1.5 custom-scrollbar">
                  {filteredTopics.map((t) => (
                    <TopicRow key={t.id} t={t} active={selectedTopic === t.id} onSelect={selectTopic} />
                  ))}
                  {filteredTopics.length === 0 && emptyList}
                </div>
              </div>
            </div>
          </aside>

          {/* 右侧：练习工作台 */}
          <section className="flex-1 min-w-0 w-full">
            {/* 移动端吸顶条：当前母题 + 换母题 */}
            <div className="lg:hidden sticky top-14 sm:top-16 z-40 -mx-3 sm:-mx-5 px-3 sm:px-5 py-2 mb-3 bg-[rgba(246,250,255,0.86)] backdrop-blur-xl border-b border-white/70">
              <button
                type="button"
                onClick={() => setSheetOpen(true)}
                className="w-full flex items-center gap-3 text-left bg-white/70 border border-white/90 rounded-2xl pl-2.5 pr-3 py-2 shadow-[0_10px_24px_-20px_rgba(11,18,32,0.5)] active:scale-[0.995] transition-transform"
                aria-haspopup="dialog"
                aria-expanded={sheetOpen}
              >
                <span
                  className="w-9 h-9 flex-shrink-0 rounded-xl bg-gradient-to-br from-primary-500 to-cyan-500 text-white flex items-center justify-center text-lg font-bold"
                  aria-hidden="true"
                >
                  {topic?.icon || topic?.name.charAt(0)}
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block text-[15px] font-bold text-gray-900 truncate">{topic?.name}</span>
                  <span className="block text-[11px] text-gray-500 truncate">
                    {topic?.grade.map((g) => gradeLabels[g]).join(' ')}
                    {topic?.book ? ` · ${bookLabels[topic.book]}` : ''}
                    {topic?.category ? ` · ${topic.category}` : ''}
                  </span>
                </span>
                <span className="flex-shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-primary-50 text-primary-700 text-xs font-semibold">
                  换母题
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 9l6 6 6-6" />
                  </svg>
                </span>
              </button>
            </div>

            {/* 桌面端母题横幅 */}
            <div className="hidden lg:flex relative overflow-hidden rounded-3xl p-5 text-white mb-5 bg-gradient-to-r from-primary-500 via-primary-600 to-cyan-600 shadow-[0_20px_44px_-24px_rgba(14,165,233,0.75)] items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-12 h-12 flex-shrink-0 bg-white/15 rounded-2xl flex items-center justify-center text-xl font-bold" aria-hidden="true">
                  {topic?.icon || topic?.name.charAt(0)}
                </div>
                <div className="min-w-0">
                  <h1 className="text-lg xl:text-xl font-bold">{topic?.name}</h1>
                  <p className="text-white/80 text-sm mt-0.5 break-anywhere">{topic?.description}</p>
                </div>
              </div>
              <div className="flex flex-col items-end gap-2 flex-shrink-0">
                <StatPills score={score} total={totalQuestions} dark />
                <div className="flex items-center gap-1.5 flex-wrap justify-end">
                  {topic?.category && (
                    <span className="px-2.5 py-1 bg-white/15 rounded-full text-xs font-medium">{topic.category}</span>
                  )}
                  {topic?.book && (
                    <span className="px-2.5 py-1 bg-white/15 rounded-full text-xs font-medium">北师大版 {bookLabels[topic.book]}</span>
                  )}
                  {topic?.grade.map((g) => (
                    <span key={g} className="px-2.5 py-1 bg-white/15 rounded-full text-xs font-medium">
                      {gradeLabels[g]}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {problem && (
              <div className="glass-card p-3.5 sm:p-5 mb-4 sm:mb-5">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="px-2.5 py-1 bg-primary-50 text-primary-700 text-xs sm:text-sm font-semibold rounded-lg truncate max-w-[11rem] sm:max-w-none">
                      {topic?.name}
                    </span>
                    <span className="flex-shrink-0 px-2.5 py-1 text-xs sm:text-sm font-semibold rounded-lg bg-green-50 text-green-700">
                      自动出题
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleGenerateProblem}
                    disabled={isGenerating}
                    className="flex-shrink-0 btn-glass inline-flex items-center gap-1.5 pl-3 pr-3.5 h-10 rounded-full text-[13px] font-semibold text-primary-700 disabled:opacity-60"
                  >
                    <svg className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    <span>{isGenerating ? '生成中…' : '换一题'}</span>
                  </button>
                </div>

                <div className="lg:hidden mb-3">
                  <StatPills score={score} total={totalQuestions} />
                </div>

                <div className="bg-white/65 border border-white/80 rounded-2xl p-4 sm:p-5 mb-4 sm:mb-5">
                  <p className="text-[15px] sm:text-lg font-medium text-gray-800 leading-relaxed whitespace-pre-line break-anywhere">
                    {problem.question}
                  </p>
                </div>

                <div className="space-y-3">
                  {answerKeys.map((key) => (
                    <div key={key} className="grid gap-1.5 sm:grid-cols-[11rem_minmax(0,1fr)] sm:items-center sm:gap-3">
                      <label
                        htmlFor={`ans-${key}`}
                        className="text-sm font-semibold text-gray-700"
                      >
                        {labelFor(problem.topicId, key)} =
                      </label>
                      <input
                        id={`ans-${key}`}
                        type="number"
                        step="any"
                        inputMode="decimal"
                        value={userAnswer[key] ?? ''}
                        onChange={(e) => handleInputChange(key, e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSubmitAnswer();
                        }}
                        disabled={!!analysis}
                        className="w-full h-12 px-4 glass-input rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 text-base transition-all disabled:bg-gray-50/70 disabled:text-gray-500 tabular-nums"
                        placeholder="输入答案"
                      />
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleSubmitAnswer}
                  disabled={!!analysis}
                  className="mt-5 w-full flex items-center justify-center gap-2.5 h-12 px-8 bg-green-600 text-white rounded-xl hover:bg-green-700 active:scale-[0.99] transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_16px_30px_-16px_rgba(22,163,74,0.7)]"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="font-semibold">{analysis ? '已提交' : '提交答案'}</span>
                </button>
                <p className="mt-2 text-center text-[11px] text-gray-400">提交后 3 秒自动出下一题 · 也可以点右上角「换一题」跳过</p>
              </div>
            )}

            {analysis && (
              <div
                className={`rounded-2xl p-3.5 sm:p-5 mb-4 sm:mb-5 border ${
                  analysis.errorType === 'correct'
                    ? 'bg-green-50/80 border-green-200/80'
                    : 'bg-red-50/80 border-red-200/80'
                }`}
              >
                <div className="flex items-center gap-3 mb-4">
                  {analysis.errorType === 'correct' ? (
                    <>
                      <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
                        <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-green-800">回答正确！</h3>
                        <p className="text-sm text-green-600">继续保持！</p>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0">
                        <svg className="w-6 h-6 text-red-600" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-red-800">答案有误</h3>
                        <p className="text-sm text-red-600">看看解析，下一题继续加油！</p>
                      </div>
                    </>
                  )}
                </div>

                <div className="space-y-3">
                  <div className="bg-white/70 rounded-xl p-4">
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">解析说明</h4>
                    <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">{analysis.explanation}</p>
                  </div>
                  {analysis.correction && (
                    <div className="bg-white/70 rounded-xl p-4">
                      <h4 className="text-sm font-semibold text-gray-700 mb-2">提示</h4>
                      <p className="text-gray-600 text-sm leading-relaxed">{analysis.correction}</p>
                    </div>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between gap-3 flex-wrap">
                  <span className="text-xs text-gray-500">{nextAt ? '3 秒后自动出下一题…' : ''}</span>
                  <button
                    type="button"
                    onClick={() => generateFor(selectedTopic)}
                    className="btn-primary inline-flex items-center justify-center h-11 px-5 rounded-full text-sm font-semibold"
                  >
                    立即出下一题
                  </button>
                </div>
              </div>
            )}

            {!problem && !analysis && (
              <div className="glass-card p-10 text-center">
                <h3 className="text-base font-semibold text-gray-700 mb-2">准备好开始练习了吗？</h3>
                <p className="text-sm text-gray-500">选择一个母题，系统会自动生成一道题。</p>
              </div>
            )}
          </section>
        </div>
      </main>

      {/* 移动端：选择母题底部抽屉 */}
      {sheetOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden" role="dialog" aria-modal="true" aria-label="选择母题">
          <div
            className="absolute inset-0 bg-slate-900/45 backdrop-blur-[2px] sheet-backdrop"
            onClick={() => setSheetOpen(false)}
          />
          <div className="absolute inset-x-0 bottom-0 top-[7vh] rounded-t-[26px] glass-panel sheet-panel flex flex-col overflow-hidden shadow-[0_-20px_50px_-20px_rgba(11,18,32,0.45)]">
            <div className="pt-2.5 flex justify-center flex-shrink-0" aria-hidden="true">
              <span className="w-10 h-1.5 rounded-full bg-gray-300/80" />
            </div>
            <div className="flex items-center justify-between px-4 pt-2 pb-2 flex-shrink-0">
              <div>
                <h2 className="text-base font-bold text-gray-900">选择母题</h2>
                <p className="text-[11px] text-gray-500">
                  共 {filteredTopics.length} 个 · 点一下就开始出题
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                aria-label="关闭"
                className="w-10 h-10 -mr-1 flex items-center justify-center rounded-full text-gray-500 hover:text-gray-700 hover:bg-white/70"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="px-4 flex-shrink-0">
              <SearchBox value={query} onChange={setQuery} inputRef={sheetSearchRef} placeholder="搜索母题名称、分类或年级" />
            </div>

            <div className="px-4 pt-3 pb-2 flex-shrink-0 border-b border-white/70">
              <FilterControls {...filterState} wrap={false} />
            </div>

            <div
              ref={sheetListRef}
              className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-3 pt-3 space-y-1.5"
              style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}
            >
              {filteredTopics.map((t) => (
                <TopicRow key={t.id} t={t} active={selectedTopic === t.id} onSelect={selectTopic} />
              ))}
              {filteredTopics.length === 0 && emptyList}
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes sheetUp {
          from { transform: translateY(24px); opacity: 0.6; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes sheetFade {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .sheet-panel { animation: sheetUp 260ms cubic-bezier(0.22, 1, 0.36, 1); }
        .sheet-backdrop { animation: sheetFade 200ms ease-out; }
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(241, 245, 249, 0.7);
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
        @media (prefers-reduced-motion: reduce) {
          .sheet-panel, .sheet-backdrop { animation: none; }
        }
      `}</style>
    </div>
  );
}
