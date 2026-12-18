"use client";

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { topics, Topic } from '@/lib/topics';
import {
  BOOKS_ALL,
  BookInfo,
  bookByCode,
  bookOrdinal,
  chapterOrdinal,
  stageOfGrades,
  PRIMARY_CATEGORY_ORDER,
  JUNIOR_CATEGORY_ORDER,
} from '@/lib/curriculum';
import ContinueCard from '@/components/ContinueCard';
import KaiqiaoStrip from '@/components/KaiqiaoProgress';
import HomeIntro from '@/components/HomeIntro';
import { CheckinStrip } from '@/components/DailyCheckin';
import { useUser } from '@/lib/user';

const GRADES = [3, 4, 5, 6, 7, 8, 9] as const;
const gradeLabel = (g: number) => `${['', '', '', '三', '四', '五', '六', '七', '八', '九'][g] || g}年级`;
type StageFilter = '' | 'primary' | 'junior';
const stageOf = (t: Topic) => stageOfGrades(t.grade);
const catKey = (stage: 'primary' | 'junior', category: string) =>
  `${stage === 'primary' ? 'p' : 'j'}:${category}`;
const matchesCat = (t: Topic, value: string) => {
  if (!value) return true;
  const i = value.indexOf(':');
  const s = value.slice(0, i) === 'p' ? 'primary' : 'junior';
  return stageOf(t) === s && t.category === value.slice(i + 1);
};

const chipBase =
  'inline-flex min-h-[36px] shrink-0 items-center rounded-full border px-3 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-1';
const chipOn =
  'border-transparent bg-gradient-to-r from-primary-500 to-cyan-500 text-white shadow-[0_10px_20px_-12px_rgba(14,165,233,0.8)]';
const chipOff = 'border-white/80 bg-white/55 text-gray-600 hover:bg-white/85';

const TopicRow = ({ topic, learned }: { topic: Topic; learned?: boolean }) => (
  <Link
    href={`/topic/${topic.id}`}
    title={topic.description}
    aria-label={`查看${topic.name}`}
    className="topic-row group flex min-h-[52px] items-center gap-2.5 rounded-xl px-3 py-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
  >
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/70 bg-gradient-to-br from-primary-500/15 to-cyan-500/10 text-sm font-bold text-primary-600 transition-colors group-hover:from-primary-500 group-hover:to-cyan-500 group-hover:text-white">
      {topic.icon || topic.name.charAt(0)}
    </span>
    <span className="min-w-0 flex-1">
      <span className="block truncate text-sm font-semibold text-gray-900 transition-colors group-hover:text-primary-600">
        {topic.name}
      </span>
      <span className="mt-0.5 block truncate text-[11px] text-gray-400">{topic.category}</span>
    </span>
    {learned ? (
      <span className="flex-shrink-0 rounded-md border border-amber-300/70 bg-amber-100/80 px-1.5 py-0.5 text-[10px] font-bold leading-none text-amber-700">
        已开窍
      </span>
    ) : null}
  </Link>
);

export default function HomePage() {
  const { kaiqiao } = useUser();
  const [stage, setStage] = useState<StageFilter>('');
  const [grade, setGrade] = useState<number | null>(null);
  const [book, setBook] = useState('');
  const [chapter, setChapter] = useState(''); // `${book}|${chapter}`
  const [cat, setCat] = useState('');
  const [query, setQuery] = useState('');
  const [ready, setReady] = useState(false);

  // 初始化：从 URL 读取筛选条件（可分享、返回可恢复）
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const st = sp.get('stage');
    let stVal: StageFilter = st === 'primary' || st === 'junior' ? st : '';
    const g = Number(sp.get('grade'));
    if (GRADES.includes(g as (typeof GRADES)[number])) {
      setGrade(g);
      if (!stVal) stVal = g >= 7 ? 'junior' : 'primary';
    }
    const b = sp.get('book');
    if (b && bookByCode(b)) {
      setBook(b);
      if (!stVal) stVal = bookByCode(b)!.stage;
    }
    const c = sp.get('chapter');
    if (c) setChapter(c);
    const ct = sp.get('cat');
    if (ct) {
      setCat(ct);
      if (!stVal) stVal = ct.startsWith('p:') ? 'primary' : 'junior';
    }
    if (stVal) setStage(stVal);
    const q = sp.get('q');
    if (q) setQuery(q);
    setReady(true);
  }, []);

  // 筛选条件写回 URL
  useEffect(() => {
    if (!ready || typeof window === 'undefined') return;
    const sp = new URLSearchParams();
    if (stage) sp.set('stage', stage);
    if (grade != null) sp.set('grade', String(grade));
    if (book) sp.set('book', book);
    if (chapter) sp.set('chapter', chapter);
    if (cat) sp.set('cat', cat);
    if (query.trim()) sp.set('q', query.trim());
    const qs = sp.toString();
    window.history.replaceState(null, '', `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`);
  }, [ready, stage, grade, book, chapter, cat, query]);

  // ① 学段
  const stagePool = useMemo(
    () => topics.filter((t) => !stage || stageOf(t) === stage),
    [stage],
  );
  const stageCounts = useMemo(
    () => ({
      all: topics.length,
      primary: topics.filter((t) => stageOf(t) === 'primary').length,
      junior: topics.filter((t) => stageOf(t) === 'junior').length,
    }),
    [],
  );
  // ② 年级（受学段约束）
  const gradeOptions = useMemo(
    () =>
      GRADES.filter((g) => stagePool.some((t) => t.grade.includes(g))).map((g) => ({
        grade: g,
        count: stagePool.filter((t) => t.grade.includes(g)).length,
      })),
    [stagePool],
  );
  // ③ 册次（受学段 + 年级约束）
  const gradePool = useMemo(
    () => stagePool.filter((t) => grade == null || t.grade.includes(grade)),
    [stagePool, grade],
  );
  const bookOptions = useMemo(
    () =>
      BOOKS_ALL.filter((b) => gradePool.some((t) => t.book === b.code)).map((b) => ({
        book: b,
        count: gradePool.filter((t) => t.book === b.code).length,
      })),
    [gradePool],
  );
  // ④ 章节（受学段 + 年级 + 册次约束）
  const bookPool = useMemo(
    () => gradePool.filter((t) => !book || t.book === book),
    [gradePool, book],
  );
  const chapterGroups = useMemo(() => {
    const map = new Map<string, { book: BookInfo; chapters: { key: string; chapter: string; count: number }[] }>();
    for (const t of bookPool) {
      if (!t.book || !t.chapter) continue;
      const b = bookByCode(t.book);
      if (!b) continue;
      if (!map.has(t.book)) map.set(t.book, { book: b, chapters: [] });
      const g = map.get(t.book)!;
      const key = `${t.book}|${t.chapter}`;
      let c = g.chapters.find((x) => x.key === key);
      if (!c) {
        c = { key, chapter: t.chapter, count: 0 };
        g.chapters.push(c);
      }
      c.count += 1;
    }
    const out = Array.from(map.values()).sort((a, b) => bookOrdinal(a.book.code) - bookOrdinal(b.book.code));
    for (const g of out) g.chapters.sort((a, b) => chapterOrdinal(a.chapter) - chapterOrdinal(b.chapter));
    return out;
  }, [bookPool]);

  // ⑤ 类型（受学段 + 年级 + 册次 + 章节约束）
  const chapterPool = useMemo(
    () =>
      bookPool.filter((t) => {
        if (!chapter) return true;
        return `${t.book}|${t.chapter}` === chapter;
      }),
    [bookPool, chapter],
  );
  const catOptions = useMemo(() => {
    const present = new Map<string, number>();
    for (const t of chapterPool) {
      if (!t.category) continue;
      const k = catKey(stageOf(t), t.category);
      present.set(k, (present.get(k) || 0) + 1);
    }
    const opts: { value: string; label: string; count: number }[] = [];
    const push = (s: 'primary' | 'junior') => {
      const order = s === 'primary' ? PRIMARY_CATEGORY_ORDER : JUNIOR_CATEGORY_ORDER;
      const prefix = s === 'primary' ? 'p' : 'j';
      for (const c of order) {
        const k = `${prefix}:${c}`;
        const n = present.get(k);
        if (n) {
          opts.push({
            value: k,
            label: stage === '' ? `${s === 'primary' ? '小学' : '初中'} · ${c}` : c,
            count: n,
          });
        }
      }
    };
    if (stage !== 'junior') push('primary');
    if (stage !== 'primary') push('junior');
    return opts;
  }, [chapterPool, stage]);

  // 若已选类型在当前条件下没有结果 → 清掉
  useEffect(() => {
    if (cat && !catOptions.some((o) => o.value === cat)) setCat('');
  }, [catOptions, cat]);

  // 最终结果
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return chapterPool.filter((t) => {
      if (cat && !matchesCat(t, cat)) return false;
      if (!q) return true;
      const b = bookByCode(t.book);
      const hay = [
        t.name,
        t.description,
        t.chapter || '',
        t.category || '',
        b?.label || '',
        b?.short || '',
        t.grade.map(gradeLabel).join(' '),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [chapterPool, cat, query]);

  // 结果按 册次 → 章节 分组，组内保持题库原顺序
  const groups = useMemo(() => {
    if (!results.length) return [];
    const ordered = [...results].sort((a, b) => {
      const dBook = bookOrdinal(a.book) - bookOrdinal(b.book);
      if (dBook !== 0) return dBook;
      return chapterOrdinal(a.chapter) - chapterOrdinal(b.chapter);
    });
    const out: { book: BookInfo; chapters: { key: string; chapter: string; list: Topic[] }[] }[] = [];
    for (const t of ordered) {
      const b = bookByCode(t.book);
      if (!b || !t.chapter) continue;
      let g = out[out.length - 1];
      if (!g || g.book.code !== b.code) {
        g = { book: b, chapters: [] };
        out.push(g);
      }
      let c = g.chapters[g.chapters.length - 1];
      if (!c || c.chapter !== t.chapter) {
        c = { key: `${b.code}|${t.chapter}`, chapter: t.chapter, list: [] };
        g.chapters.push(c);
      }
      c.list.push(t);
    }
    return out;
  }, [results]);

  const changeStage = (v: StageFilter) => {
    setStage(v);
    setGrade((g) => {
      if (g == null) return null;
      if (v === '') return g;
      return v === 'primary' ? (g <= 6 ? g : null) : g >= 7 ? g : null;
    });
    setCat('');
    setBook('');
    setChapter('');
  };
  const changeGrade = (g: number | null) => {
    setGrade(g);
    if (g != null) setStage(g >= 7 ? 'junior' : 'primary');
    setBook('');
    setChapter('');
    if (g != null) {
      const want = g >= 7 ? 'j:' : 'p:';
      setCat((c) => (c.startsWith(want) ? c : ''));
    }
  };
  const changeBook = (code: string) => {
    setBook(code);
    setChapter('');
    if (code) {
      const info = bookByCode(code);
      if (info) {
        setGrade(info.grade);
        setStage(info.stage);
        const want = info.stage === 'primary' ? 'p:' : 'j:';
        setCat((c) => (c.startsWith(want) ? c : ''));
      }
    }
  };
  const changeChapter = (key: string) => {
    setChapter(key);
    if (key) {
      const info = bookByCode(key.split('|')[0]);
      if (info) {
        setBook(info.code);
        setGrade(info.grade);
        setStage(info.stage);
      }
    }
  };
  const clearFilters = () => {
    setStage('');
    setGrade(null);
    setBook('');
    setChapter('');
    setCat('');
    setQuery('');
  };

  const hasFilter = !!stage || grade != null || !!book || !!chapter || !!cat || !!query.trim();

  const stats = useMemo(() => {
    const totalTopics = topics.length;
    const totalEquations = topics.reduce((acc, t) => acc + t.model.equations.length, 0);
    const totalVariables = topics.reduce((acc, t) => acc + t.model.variables.length, 0);
    return { totalTopics, totalEquations, totalVariables };
  }, []);

  return (
    <div className="min-h-screen">
      <HomeIntro />
      <section className="relative hidden overflow-hidden md:block">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 md:pt-20 pb-6 sm:pb-10">
          <div className="text-center">
            <h1 className="text-[32px] sm:text-5xl md:text-6xl font-extrabold text-gray-900 mb-4 sm:mb-5 leading-[1.14] tracking-tight">
              <span className="block">看懂一道母题，</span>
              <span className="block mt-1.5 bg-gradient-to-r from-primary-500 via-primary-400 to-cyan-500 bg-clip-text text-transparent">就开了一窍</span>
            </h1>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 px-4 sm:px-0">
              <Link
                href="#topics"
                aria-label="开始学习数学母题"
                className="btn-primary inline-flex items-center justify-center min-w-[150px] px-8 py-3 font-bold rounded-full touch-target focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2"
              >
                开始学习
              </Link>
              <Link
                href="/practice"
                aria-label="进入AI智能练习"
                className="btn-glass inline-flex items-center justify-center min-w-[150px] px-8 py-3 font-bold rounded-full touch-target focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2"
              >
                AI 智能练习
              </Link>
            </div>

            <div className="mt-8 sm:mt-11 grid grid-cols-3 gap-3 sm:gap-5 max-w-xl mx-auto">
              <div className="glass-card glass-hover px-3 py-4 sm:py-5 rounded-3xl">
                <div className="text-2xl md:text-3xl font-extrabold bg-gradient-to-br from-primary-600 to-cyan-500 bg-clip-text text-transparent">{stats.totalTopics}</div>
                <div className="text-xs md:text-sm text-gray-500 mt-1 font-medium">母题类型</div>
              </div>
              <div className="glass-card glass-hover px-3 py-4 sm:py-5 rounded-3xl">
                <div className="text-2xl md:text-3xl font-extrabold bg-gradient-to-br from-primary-600 to-cyan-500 bg-clip-text text-transparent">{stats.totalEquations}</div>
                <div className="text-xs md:text-sm text-gray-500 mt-1 font-medium">公式方程</div>
              </div>
              <div className="glass-card glass-hover px-3 py-4 sm:py-5 rounded-3xl">
                <div className="text-2xl md:text-3xl font-extrabold bg-gradient-to-br from-primary-600 to-cyan-500 bg-clip-text text-transparent">{stats.totalVariables}</div>
                <div className="text-xs md:text-sm text-gray-500 mt-1 font-medium">变量参数</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <CheckinStrip />

      <KaiqiaoStrip />

      <ContinueCard />

      <section id="topics" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 md:py-14">
        <div className="text-center mb-5 md:mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900">数学母题库</h2>
        </div>

        {/* 筛选：学段 → 年级 → 册次 → 章节 → 类型，逐级联动，每项带数量 */}
        <div className="glass-card p-4 md:p-5 mb-4 md:mb-5">
          <div className="relative">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              id="topic-search"
              type="search"
              placeholder="搜索母题、章节、类型"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="搜索母题"
              className="glass-input w-full pl-10 pr-4 py-3 rounded-xl focus:outline-none text-gray-900 placeholder-gray-400"
            />
          </div>

          <div className="mt-3 space-y-2.5">
            <div className="flex items-center gap-2">
              <span className="w-8 shrink-0 text-xs font-semibold text-gray-400">学段</span>
              <div className="flex flex-wrap gap-1.5">
                {([
                  ['', '全部', stageCounts.all],
                  ['primary', '小学', stageCounts.primary],
                  ['junior', '初中', stageCounts.junior],
                ] as [StageFilter, string, number][]).map(([v, label, n]) => (
                  <button
                    key={v || 'all'}
                    type="button"
                    onClick={() => changeStage(v)}
                    aria-pressed={stage === v}
                    className={`${chipBase} ${stage === v ? chipOn : chipOff}`}
                  >
                    {label}
                    <span className="ml-1 text-[11px] opacity-70 tabular-nums">{n}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-8 shrink-0 text-xs font-semibold text-gray-400">年级</span>
              <div className="no-scrollbar -mx-1 flex flex-1 gap-1.5 overflow-x-auto px-1 py-0.5">
                <button
                  type="button"
                  onClick={() => changeGrade(null)}
                  aria-pressed={grade == null}
                  className={`${chipBase} ${grade == null ? chipOn : chipOff}`}
                >
                  全部
                </button>
                {gradeOptions.map((o) => (
                  <button
                    key={o.grade}
                    type="button"
                    onClick={() => changeGrade(o.grade)}
                    aria-pressed={grade === o.grade}
                    className={`${chipBase} ${grade === o.grade ? chipOn : chipOff}`}
                  >
                    {gradeLabel(o.grade)}
                    <span className="ml-1 text-[11px] opacity-70 tabular-nums">{o.count}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-gray-400">册次</span>
                <select
                  value={book}
                  onChange={(e) => changeBook(e.target.value)}
                  aria-label="选择册次"
                  className="glass-input w-full px-3 py-2.5 rounded-xl focus:outline-none cursor-pointer text-gray-900 text-sm"
                >
                  <option value="">全部册次（{bookPool.length}）</option>
                  {bookOptions.map(({ book: b, count }) => (
                    <option key={b.code} value={b.code}>
                      {b.label}（{count}）
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-gray-400">章节</span>
                <select
                  value={chapter}
                  onChange={(e) => changeChapter(e.target.value)}
                  aria-label="选择章节"
                  className="glass-input w-full px-3 py-2.5 rounded-xl focus:outline-none cursor-pointer text-gray-900 text-sm"
                >
                  <option value="">全部章节</option>
                  {chapterGroups.length === 1
                    ? chapterGroups[0].chapters.map((c) => (
                        <option key={c.key} value={c.key}>
                          {c.chapter}（{c.count}）
                        </option>
                      ))
                    : chapterGroups.map((g) => (
                        <optgroup key={g.book.code} label={g.book.label}>
                          {g.chapters.map((c) => (
                            <option key={c.key} value={c.key}>
                              {c.chapter}（{c.count}）
                            </option>
                          ))}
                        </optgroup>
                      ))}
                </select>
              </label>

              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-gray-400">类型</span>
                <select
                  value={cat}
                  onChange={(e) => {
                    const v = e.target.value;
                    setCat(v);
                    if (v && stage === '') setStage(v.startsWith('p:') ? 'primary' : 'junior');
                  }}
                  aria-label="选择类型"
                  className="glass-input w-full px-3 py-2.5 rounded-xl focus:outline-none cursor-pointer text-gray-900 text-sm"
                >
                  <option value="">全部类型</option>
                  {catOptions.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}（{o.count}）
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>
        </div>

        <div className="mb-4 md:mb-5 flex items-center justify-between gap-3">
          <div className="text-sm text-gray-600">
            共 <span className="font-semibold text-gray-900 tabular-nums">{results.length}</span> 个母题
            {groups.length > 0 ? <span className="text-gray-400"> · {groups.length} 册</span> : null}
          </div>
          {hasFilter ? (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex min-h-[36px] items-center rounded-full border border-white/80 bg-white/60 px-3 text-sm font-medium text-gray-600 hover:bg-white/90"
            >
              清空筛选
            </button>
          ) : null}
        </div>

        {/* 目录：按 册次 → 章节 分组 */}
        {groups.map((g) => {
          const count = g.chapters.reduce((n, c) => n + c.list.length, 0);
          return (
            <section key={g.book.code} className="glass-card mb-4 p-4 sm:mb-5 sm:p-5">
              <div className="mb-3 flex items-baseline justify-between gap-3 sm:mb-4">
                <div className="flex min-w-0 items-baseline gap-2">
                  <h3 className="text-lg font-bold text-gray-900 sm:text-xl">{g.book.label}</h3>
                  <span className="text-xs text-gray-400">{g.book.edition}</span>
                </div>
                <span className="shrink-0 text-xs text-gray-500 tabular-nums">{count} 个母题</span>
              </div>
              <div className="space-y-4">
                {g.chapters.map((c) => (
                  <div key={c.key}>
                    <div className="mb-2 flex items-center gap-2">
                      <span className="h-3.5 w-1 shrink-0 rounded-full bg-gradient-to-b from-primary-400 to-cyan-500" aria-hidden="true" />
                      <h4 className="text-sm font-bold text-gray-700">{c.chapter}</h4>
                      <span className="text-[11px] text-gray-400 tabular-nums">{c.list.length}</span>
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
                      {c.list.map((t) => (
                        <TopicRow key={t.id} topic={t} learned={!!kaiqiao[t.id]} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        })}

        {results.length === 0 && (
          <div className="glass-card py-12 text-center md:py-16">
            <h3 className="text-base md:text-lg font-semibold text-gray-900">没有匹配的母题</h3>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-3 inline-flex min-h-[40px] items-center rounded-full border border-white/80 bg-white/60 px-4 text-sm font-medium text-gray-600 hover:bg-white/90"
            >
              清空筛选
            </button>
          </div>
        )}
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 md:py-16">
        <div className="glass-card relative overflow-hidden p-6 md:p-10">
          <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-gradient-to-br from-primary-400/30 to-cyan-400/20 blur-3xl" />
          <div aria-hidden="true" className="pointer-events-none absolute -left-10 -bottom-24 h-56 w-56 rounded-full bg-accent-300/25 blur-3xl" />
          <div className="relative flex flex-col md:flex-row items-center justify-center gap-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href="/lab"
                aria-label="进入数学实验室"
                className="btn-glass inline-flex items-center justify-center min-w-[140px] px-8 py-3 font-bold rounded-full touch-target focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
              >
                数学实验室
              </Link>
              <Link
                href="/profile"
                aria-label="查看学习进度"
                className="btn-primary inline-flex items-center justify-center min-w-[140px] px-8 py-3 font-bold rounded-full touch-target focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2"
              >
                学习进度
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
