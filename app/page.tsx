"use client";

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { topics, Topic } from '@/lib/topics';
import ContinueCard from '@/components/ContinueCard';
import HeroKnowledge from '@/components/HeroKnowledge';

const gradeOptions = [
  { value: 'all', label: '全部' },
  { value: '3', label: '三年级' },
  { value: '4', label: '四年级' },
  { value: '5', label: '五年级' },
  { value: '6', label: '六年级' },
];

const categoryOptions = [
  { value: 'all', label: '全部' },
  { value: 'sum-difference', label: '和差' },
  { value: 'sum-multiple', label: '和倍差倍' },
  { value: 'distance', label: '行程' },
  { value: 'area', label: '面积' },
  { value: 'volume', label: '体积' },
  { value: 'chicken-rabbit', label: '鸡兔同笼' },
  { value: 'tree-planting', label: '植树' },
  { value: 'fraction', label: '分数百分数' },
];

const categoryGroups: Record<string, string[]> = {
  all: topics.map((t) => t.id),
  'sum-difference': ['sum-difference'],
  'sum-multiple': ['sum-multiple', 'difference-multiple'],
  distance: ['distance', 'meeting', 'chase', 'train-bridge', 'boat-stream'],
  area: ['area', 'triangle-area', 'trapezoid-area', 'parallelogram', 'circle', 'square', 'combined-shape'],
  volume: ['volume', 'cube', 'cylinder'],
  'chicken-rabbit': ['chicken-rabbit'],
  'tree-planting': ['tree-planting'],
  fraction: ['fraction', 'percentage', 'ratio'],
};

const topicNo = new Map(topics.map((t, i) => [t.id, String(i + 1).padStart(2, '0')]));

const TopicRow = ({ topic }: { topic: Topic }) => (
  <li className="border-b border-[#16223C]/10">
    <Link
      href={`/topic/${topic.id}`}
      aria-label={`查看${topic.name}，${topic.description}`}
      className="topic-row group flex items-baseline gap-3 py-4 pl-1 pr-2 sm:gap-4"
    >
      <span className="topic-no" aria-hidden="true">
        {topicNo.get(topic.id)}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
          <span className="topic-name text-[17px] font-semibold leading-snug text-[#16223C]">
            {topic.name}
          </span>
          <span className="text-xs text-[#5B6784]">
            {topic.grade.map((g) => `${g}年级`).join('、')}
          </span>
        </span>
        <span className="mt-1 block break-anywhere text-sm leading-relaxed text-[#5B6784]">
          {topic.description}
        </span>
      </span>
      <svg
        className="mt-1 h-4 w-4 flex-shrink-0 self-center text-[#8793B0] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[#2F49C6]"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
      </svg>
    </Link>
  </li>
);

export default function HomePage() {
  const [selectedGrade, setSelectedGrade] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [bankTotal, setBankTotal] = useState<number | null>(null);

  useEffect(() => {
    let alive = true;
    fetch('/api/bank')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: { total?: number }) => {
        if (alive && typeof d.total === 'number') setBankTotal(d.total);
      })
      .catch(() => {
        /* 题库数量取不到时不影响首页 */
      });
    return () => {
      alive = false;
    };
  }, []);

  const filteredTopics = useMemo(() => {
    return topics.filter((topic) => {
      if (selectedGrade !== 'all' && !topic.grade.includes(Number(selectedGrade))) {
        return false;
      }

      const categoryIds = categoryGroups[selectedCategory] || [];
      if (selectedCategory !== 'all' && !categoryIds.includes(topic.id)) {
        return false;
      }

      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          topic.name.toLowerCase().includes(query) ||
          topic.description.toLowerCase().includes(query)
        );
      }

      return true;
    });
  }, [selectedGrade, selectedCategory, searchQuery]);

  const hasFilter = selectedGrade !== 'all' || selectedCategory !== 'all' || searchQuery !== '';

  const clearFilters = () => {
    setSelectedGrade('all');
    setSelectedCategory('all');
    setSearchQuery('');
  };

  return (
    <div>
      {/* ===== 开场：各种知识向中间汇聚 ===== */}
      <section
        className="relative isolate overflow-hidden border-b border-[#16223C]/10"
        aria-labelledby="hero-title"
      >
        <HeroKnowledge className="absolute inset-0 h-full w-full" />
        <div className="hero-veil pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="hero-fade-bottom pointer-events-none absolute inset-x-0 bottom-0 h-20" aria-hidden="true" />

        <div className="relative mx-auto flex min-h-[calc(100svh-64px)] max-w-6xl flex-col items-center justify-center px-5 pb-16 pt-12 text-center sm:px-8 sm:pb-20 sm:pt-16 lg:px-10">
          <p className="hero-step hero-kicker" style={{ '--enter-delay': '0ms' } as React.CSSProperties}>
            37 个母题，看懂了就开窍
          </p>
          <h1
            id="hero-title"
            className="hero-step hero-title mt-4"
            style={{ '--enter-delay': '90ms' } as React.CSSProperties}
          >
            先看懂为什么，
            <br />
            再去做题。
          </h1>
          <p
            className="hero-step hero-lede mx-auto mt-5"
            style={{ '--enter-delay': '180ms' } as React.CSSProperties}
          >
            每个母题拆成 4 到 5 步：一句话、一个画面，让你看到公式是怎么来的。
            可以暂停、回退、换数字，直到想明白。
          </p>

          <div
            className="hero-step mt-8 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row sm:items-center"
            style={{ '--enter-delay': '270ms' } as React.CSSProperties}
          >
            <Link href="/topic/sum-difference" className="btn-ink w-full sm:w-auto">
              看一个母题：和差问题
            </Link>
            <a href="#topics" className="btn-line w-full sm:w-auto">
              翻母题目录
            </a>
          </div>

          <div
            className="hero-step mt-10 flex max-w-2xl flex-wrap justify-center gap-x-8 gap-y-2 border-t border-[#16223C]/15 pt-4 text-sm text-[#414E6C]"
            style={{ '--enter-delay': '360ms' } as React.CSSProperties}
          >
            <p>
              <span className="font-display mr-1 text-[17px] font-bold text-[#16223C]">37</span>
              个母题，分步动画讲解
            </p>
            <p>
              <span className="font-display mr-1 text-[17px] font-bold text-[#16223C]">{bankTotal ?? 792}</span>
              道综合学科题
            </p>
            <p>学习记录跟着账号走</p>
          </div>

          <a
            href="#topics"
            className="hero-step mt-8 inline-flex w-fit items-center gap-2 text-sm text-[#5B6784] hover:text-[#16223C]"
            style={{ '--enter-delay': '430ms' } as React.CSSProperties}
          >
            <span>向下翻看目录</span>
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </a>
        </div>

      </section>

      <ContinueCard />

      {/* ===== 母题目录 ===== */}
      <section id="topics" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-12 sm:px-8 sm:py-16 lg:px-10">
        <div className="flex flex-col gap-3 border-b border-[#16223C]/15 pb-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="section-title">母题目录</h2>
            <p className="mt-1.5 text-[15px] text-[#5B6784]">
              选一个你正在学的题，点开就是分步画面。
            </p>
          </div>
          <p className="text-sm tabular-nums text-[#5B6784]" aria-live="polite">
            显示 {filteredTopics.length} 个 / 共 {topics.length} 个
          </p>
        </div>

        <div className="mt-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-[#16223C]/25 pb-1 focus-within:border-[#2F49C6]">
            <svg className="h-5 w-5 flex-shrink-0 text-[#8793B0]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <label htmlFor="topic-search" className="sr-only">
              搜索母题
            </label>
            <input
              id="topic-search"
              type="search"
              placeholder="搜索母题，比如“鸡兔同笼”"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full min-w-0 bg-transparent py-2 text-[15px] text-[#16223C] outline-none placeholder:text-[#8793B0]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="min-h-[40px] flex-shrink-0 px-2 text-sm text-[#5B6784] hover:text-[#16223C]"
              >
                清空
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-1 gap-y-1" role="group" aria-label="按年级筛选">
            <span className="mr-1 text-sm text-[#8793B0]">年级</span>
            {gradeOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={selectedGrade === option.value}
                onClick={() => setSelectedGrade(option.value)}
                className={`filter-tab ${selectedGrade === option.value ? 'is-active' : ''}`}
              >
                {option.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-x-1 gap-y-1" role="group" aria-label="按类型筛选">
            <span className="mr-1 text-sm text-[#8793B0]">类型</span>
            {categoryOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={selectedCategory === option.value}
                onClick={() => setSelectedCategory(option.value)}
                className={`filter-tab ${selectedCategory === option.value ? 'is-active' : ''}`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <ol className="topic-index mt-4 grid gap-x-10 md:grid-cols-2">
          {filteredTopics.map((topic) => (
            <TopicRow key={topic.id} topic={topic} />
          ))}
        </ol>

        {filteredTopics.length === 0 && (
          <div className="border-b border-[#16223C]/10 py-14 text-center">
            <p className="font-display text-xl font-bold text-[#16223C]">没有符合条件的母题</p>
            <p className="mt-2 text-sm text-[#5B6784]">换一个年级或类型，或者清空筛选再看看。</p>
            {hasFilter && (
              <button type="button" onClick={clearFilters} className="btn-line mt-5">
                清空筛选
              </button>
            )}
          </div>
        )}
      </section>

      {/* ===== 综合学科 ===== */}
      <section className="mx-auto max-w-6xl px-5 pb-14 sm:px-8 sm:pb-20 lg:px-10">
        <div className="ink-panel relative overflow-hidden rounded-lg px-6 py-8 text-[#F3F5F9] sm:px-10 sm:py-12">
          <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl font-bold leading-snug sm:text-3xl">
                历史、地理、生物，{bankTotal ?? 792} 道题
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-white/70">
                七、八年级上下册的选择、填空和简答，每题带思考提示和解答。
                做对的、做错的、收藏的，都记在同一个账号里。
              </p>
            </div>
            <Link href="/subjects" className="btn-paper w-fit flex-shrink-0">
              去综合学科
            </Link>
          </div>
        </div>
      </section>

      {/* ===== 收尾 ===== */}
      <section className="mx-auto max-w-6xl px-5 pb-16 sm:px-8 sm:pb-20 lg:px-10">
        <div className="flex flex-col gap-6 border-t border-[#16223C]/15 pt-8 md:flex-row md:items-end md:justify-between">
          <p className="font-display max-w-xl text-2xl leading-snug text-[#16223C] sm:text-[28px]">
            看懂一题，
            <br className="sm:hidden" />
            就会了一类。
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/practice" className="btn-line">
              做数学练习
            </Link>
            <Link href="/lab" className="btn-line">
              打开数学实验室
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
