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

type Stage = 'all' | 'primary' | 'junior';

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

export default function PracticePage() {
  const [selectedTopic, setSelectedTopic] = useState<string>(sortedTopics[0].id);
  const [stage, setStage] = useState<Stage>('all');
  const [selectedGrade, setSelectedGrade] = useState<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedBook, setSelectedBook] = useState<string>('all');
  const [problem, setProblem] = useState<Problem | null>(null);
  const [userAnswer, setUserAnswer] = useState<MathState>({});
  const [analysis, setAnalysis] = useState<MistakeAnalysis | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [score, setScore] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const lastRecordedRef = useRef('');

  const topic = topics.find((t) => t.id === selectedTopic);

  // 学段 + 年级 → 可选分类 / 册次
  const pool = useMemo(() => {
    return sortedByStage[stage].filter((t) => selectedGrade === null || t.grade.includes(selectedGrade));
  }, [stage, selectedGrade]);

  const categoryOptions = useMemo(() => {
    const set = new Set<string>();
    pool.forEach((t) => { if (t.category) set.add(t.category); });
    return categoryOrder.filter((c) => set.has(c)).concat(Array.from(set).filter((c) => !categoryOrder.includes(c)));
  }, [pool]);

  const bookOptions = useMemo(() => {
    const set = new Set<string>();
    pool.forEach((t) => { if (t.book) set.add(t.book); });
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
    return pool.filter((t) => {
      const matchesCategory = selectedCategory === 'all' || t.category === selectedCategory;
      const matchesBook = selectedBook === 'all' || t.book === selectedBook;
      return matchesCategory && matchesBook;
    });
  }, [pool, selectedCategory, selectedBook]);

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
          explanation: `发现 ${wrongKeys.length} 个错误：\n` + wrongKeys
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
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 py-3 sm:py-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="w-9 h-9 sm:w-10 sm:h-10 bg-primary-600 rounded-lg flex items-center justify-center text-white text-lg sm:text-xl font-bold">
                M
              </div>
              <div>
                <h1 className="text-lg sm:text-xl font-bold text-gray-900">AI 练习</h1>
                <p className="text-xs text-gray-500">选母题自动出题 · 答完自动下一题</p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-4 flex-wrap">
              <div className="flex items-center gap-1 sm:gap-2 bg-yellow-50 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full border border-yellow-200">
                <span className="text-yellow-600">★</span>
                <span className="text-xs sm:text-sm font-bold text-yellow-700">{score}</span>
                <span className="text-[11px] sm:text-xs text-yellow-600">正确</span>
              </div>
              <div className="flex items-center gap-1 sm:gap-2 bg-gray-50 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full border border-gray-200">
                <span className="text-gray-500">✎</span>
                <span className="text-xs sm:text-sm font-bold text-gray-700">{totalQuestions}</span>
                <span className="text-[11px] sm:text-xs text-gray-600">总题数</span>
              </div>
              {totalQuestions > 0 && (
                <div className="flex items-center gap-1 sm:gap-2 bg-green-50 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full border border-green-200">
                  <span className="text-green-600">◎</span>
                  <span className="text-xs sm:text-sm font-bold text-green-700">{Math.round((score / totalQuestions) * 100)}%</span>
                  <span className="text-[11px] sm:text-xs text-green-600">正确率</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6">
        <div className="flex gap-6">
          <aside className="hidden lg:block w-[30%] flex-shrink-0">
            <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-5 sticky top-24">
              <div className="mb-5">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">学段</h3>
                <div className="flex flex-wrap gap-2">
                  {([['all', '全部'], ['primary', '小学'], ['junior', '初中']] as [Stage, string][]).map(([s, label]) => (
                    <button
                      key={s}
                      onClick={() => { setStage(s); setSelectedGrade(null); setSelectedCategory('all'); setSelectedBook('all'); }}
                      className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                        stage === s ? 'bg-primary-600 text-white' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-5">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">选择年级</h3>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setSelectedGrade(null)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                      selectedGrade === null ? 'bg-primary-600 text-white' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    全部
                  </button>
                  {[3, 4, 5, 6, 7, 8, 9].map((grade) => (
                    <button
                      key={grade}
                      onClick={() => setSelectedGrade(grade)}
                      className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                        selectedGrade === grade ? 'bg-primary-600 text-white' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      {gradeLabels[grade]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-5">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">题目分类</h3>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setSelectedCategory('all')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      selectedCategory === 'all' ? 'bg-primary-600 text-white' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    全部（{pool.length}）
                  </button>
                  {categoryOptions.map((c) => (
                    <button
                      key={c}
                      onClick={() => setSelectedCategory(c)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        selectedCategory === c ? 'bg-primary-600 text-white' : categoryColors[c] || 'bg-gray-50 text-gray-600'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              {bookOptions.length > 0 && (
                <div className="mb-5">
                  <h3 className="text-sm font-semibold text-gray-700 mb-3">北师大版册次（初中）</h3>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => setSelectedBook('all')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        selectedBook === 'all' ? 'bg-primary-600 text-white' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      全部
                    </button>
                    {bookOptions.map((b) => (
                      <button
                        key={b}
                        onClick={() => setSelectedBook(b)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                          selectedBook === b ? 'bg-primary-600 text-white' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                        }`}
                      >
                        {bookLabels[b]}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-3">
                  选择母题 <span className="text-xs font-normal text-gray-400">（{filteredTopics.length} 个）</span>
                </h3>
                <div className="space-y-2 max-h-80 overflow-y-auto pr-2 custom-scrollbar">
                  {filteredTopics.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => selectTopic(t.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all ${
                        selectedTopic === t.id
                          ? 'bg-primary-600 text-white'
                          : 'bg-gray-50 text-gray-600 hover:bg-primary-50 hover:text-primary-600'
                      }`}
                    >
                      <span className="text-lg">{t.icon || t.name.charAt(0)}</span>
                      <div className="flex-1 text-left min-w-0">
                        <div className="font-medium truncate">{t.name}</div>
                        <div className="text-[11px] opacity-70 flex items-center gap-1 flex-wrap">
                          <span>{t.grade.map((g) => gradeLabels[g]).join(' ')}</span>
                          {t.book && <span>· {bookLabels[t.book]}</span>}
                          {t.category && <span>· {t.category}</span>}
                        </div>
                      </div>
                    </button>
                  ))}
                  {filteredTopics.length === 0 && (
                    <div className="text-center py-6 text-gray-400">
                      <div className="text-sm">没有找到符合条件的题目</div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </aside>

          <section className="flex-1 min-w-0">
            <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-xl p-3.5 sm:p-5 text-white mb-4 sm:mb-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 flex-shrink-0 bg-white/10 rounded-lg flex items-center justify-center text-lg sm:text-xl font-bold">
                    {topic?.icon || topic?.name.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-base sm:text-lg font-bold">{topic?.name}</h2>
                    <p className="text-white/80 text-xs sm:text-sm break-anywhere">{topic?.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  {topic?.category && (
                    <span className="px-2.5 py-1 bg-white/10 rounded-full text-xs font-medium">{topic.category}</span>
                  )}
                  {topic?.book && (
                    <span className="px-2.5 py-1 bg-white/10 rounded-full text-xs font-medium">北师大版 {bookLabels[topic.book]}</span>
                  )}
                  {topic?.grade.map((g) => (
                    <span key={g} className="px-2.5 py-1 bg-white/10 rounded-full text-xs font-medium">
                      {gradeLabels[g]}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-3.5 sm:p-5 mb-4 sm:mb-5">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <button
                  onClick={handleGenerateProblem}
                  disabled={isGenerating}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg className={`w-5 h-5 ${isGenerating ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  <span className="font-semibold">{isGenerating ? '正在生成题目...' : '换一题'}</span>
                </button>
                <div className="text-xs text-gray-500 sm:max-w-[46%] leading-relaxed">
                  已开启<b className="text-primary-600">自动出题</b>：选母题即自动生成一道题，提交答案后 3 秒自动出下一题。
                </div>
              </div>

              <div className="lg:hidden mt-4 pt-4 border-t border-gray-100">
                <div className="flex gap-2 flex-wrap mb-2">
                  {([['all', '全部'], ['primary', '小学'], ['junior', '初中']] as [Stage, string][]).map(([s, label]) => (
                    <button
                      key={s}
                      onClick={() => { setStage(s); setSelectedGrade(null); setSelectedCategory('all'); setSelectedBook('all'); }}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                        stage === s ? 'bg-primary-600 text-white' : 'bg-gray-50 text-gray-600'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2 flex-wrap mb-2">
                  <span className="text-xs text-gray-500 self-center">年级:</span>
                  <button
                    onClick={() => setSelectedGrade(null)}
                    className={`px-2 py-1 rounded-md text-xs font-medium transition-all ${
                      selectedGrade === null ? 'bg-primary-600 text-white' : 'bg-gray-50 text-gray-600'
                    }`}
                  >
                    全部
                  </button>
                  {[3, 4, 5, 6, 7, 8, 9].map((grade) => (
                    <button
                      key={grade}
                      onClick={() => setSelectedGrade(grade)}
                      className={`px-2 py-1 rounded-md text-xs font-medium transition-all ${
                        selectedGrade === grade ? 'bg-primary-600 text-white' : 'bg-gray-50 text-gray-600'
                      }`}
                    >
                      {grade}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2 flex-wrap mb-3">
                  <button
                    onClick={() => setSelectedCategory('all')}
                    className={`px-2 py-1 rounded-md text-xs font-medium ${
                      selectedCategory === 'all' ? 'bg-primary-600 text-white' : 'bg-gray-50 text-gray-600'
                    }`}
                  >
                    全部分类
                  </button>
                  {categoryOptions.map((c) => (
                    <button
                      key={c}
                      onClick={() => setSelectedCategory(c)}
                      className={`px-2 py-1 rounded-md text-xs font-medium ${
                        selectedCategory === c ? 'bg-primary-600 text-white' : categoryColors[c] || 'bg-gray-50 text-gray-600'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
                <select
                  value={selectedTopic}
                  onChange={(e) => selectTopic(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  {filteredTopics.map((t) => (
                    <option key={t.id} value={t.id}>
                      {gradeLabels[Math.min(...t.grade)]} · {t.name}
                      {t.book ? ` · ${bookLabels[t.book]}` : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {problem && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-3.5 sm:p-5 mb-4 sm:mb-5">
                <div className="flex items-center gap-3 mb-4 flex-wrap">
                  <span className="px-3 py-1.5 bg-primary-50 text-primary-700 text-sm font-semibold rounded-lg">
                    {topic?.name}
                  </span>
                  <span className="px-3 py-1.5 text-sm font-semibold rounded-lg bg-green-50 text-green-700">
                    自动出题
                  </span>
                </div>

                <div className="bg-primary-50 rounded-lg p-4 mb-5">
                  <p className="text-base font-medium text-gray-800 leading-relaxed whitespace-pre-line">{problem.question}</p>
                </div>

                <div className="space-y-3">
                  {answerKeys.map((key) => (
                    <div key={key} className="flex items-center gap-3">
                      <label className="w-40 flex-shrink-0 text-sm font-semibold text-gray-700">{labelFor(problem.topicId, key)} =</label>
                      <input
                        type="number"
                        step="any"
                        value={userAnswer[key] ?? ''}
                        onChange={(e) => handleInputChange(key, e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') handleSubmitAnswer(); }}
                        disabled={!!analysis}
                        className="flex-1 px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-base transition-all disabled:bg-gray-50"
                        placeholder="输入答案"
                      />
                    </div>
                  ))}
                </div>

                <button
                  onClick={handleSubmitAnswer}
                  disabled={!!analysis}
                  className="mt-5 w-full flex items-center justify-center gap-3 px-8 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="font-semibold">{analysis ? '已提交' : '提交答案'}</span>
                </button>
              </div>
            )}

            {analysis && (
              <div className={`rounded-lg p-3.5 sm:p-5 mb-4 sm:mb-5 ${analysis.errorType === 'correct' ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
                <div className="flex items-center gap-3 mb-4">
                  {analysis.errorType === 'correct' ? (
                    <>
                      <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                        <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 24 24">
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
                      <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                        <svg className="w-6 h-6 text-red-600" fill="currentColor" viewBox="0 0 24 24">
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
                  <div className="bg-white rounded-lg p-4">
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">解析说明</h4>
                    <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">{analysis.explanation}</p>
                  </div>
                  {analysis.correction && (
                    <div className="bg-white rounded-lg p-4">
                      <h4 className="text-sm font-semibold text-gray-700 mb-2">提示</h4>
                      <p className="text-gray-600 text-sm leading-relaxed">{analysis.correction}</p>
                    </div>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between gap-3 flex-wrap">
                  <span className="text-xs text-gray-500">{nextAt ? '3 秒后自动出下一题…' : ''}</span>
                  <button
                    onClick={() => generateFor(selectedTopic)}
                    className="px-5 py-2 bg-primary-600 text-white rounded-lg text-sm font-semibold hover:bg-primary-700 transition-all"
                  >
                    立即出下一题
                  </button>
                </div>
              </div>
            )}

            {!problem && !analysis && (
              <div className="bg-gray-50 rounded-lg p-10 text-center border border-gray-100">
                <h3 className="text-base font-semibold text-gray-700 mb-2">准备好开始练习了吗？</h3>
                <p className="text-sm text-gray-500">在左侧选择母题，系统会自动生成一道题。</p>
              </div>
            )}
          </section>
        </div>
      </main>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateX(-10px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f5f9;
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
      `}</style>
    </div>
  );
}
