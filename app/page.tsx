"use client";

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { topics, Topic } from '@/lib/topics';
import { BOOKS, JUNIOR_CATEGORIES } from '@/lib/junior-defs';
import { PRIMARY_CATEGORIES } from '@/lib/primary-defs';
import ContinueCard from '@/components/ContinueCard';
import KaiqiaoStrip from '@/components/KaiqiaoProgress';
import HomeIntro from '@/components/HomeIntro';
import { CheckinStrip } from '@/components/DailyCheckin';
import { useUser } from '@/lib/user';

const gradeOptions = [
  { value: 'all', label: '全部年级' },
  { value: '3', label: '三年级' },
  { value: '4', label: '四年级' },
  { value: '5', label: '五年级' },
  { value: '6', label: '六年级' },
  { value: '7', label: '七年级' },
  { value: '8', label: '八年级' },
  { value: '9', label: '九年级' },
];

const bookOptions = [{ value: 'all', label: '全部册次' }, ...BOOKS.map((b) => ({ value: b.code, label: b.label }))];

const categoryOptions = [
  { value: 'all', label: '全部类型' },
  { value: 'sum-difference', label: '和差问题' },
  { value: 'sum-multiple', label: '和倍差倍' },
  { value: 'distance', label: '行程问题' },
  { value: 'area', label: '面积计算' },
  { value: 'volume', label: '体积计算' },
  { value: 'chicken-rabbit', label: '鸡兔同笼' },
  { value: 'tree-planting', label: '植树问题' },
  { value: 'fraction', label: '分数百分数' },
  ...PRIMARY_CATEGORIES.map((c) => ({ value: 'pcat:' + c, label: '小学 · ' + c })),
  ...JUNIOR_CATEGORIES.map((c) => ({ value: 'cat:' + c, label: '初中 · ' + c })),
];

const categoryGroups: Record<string, string[]> = {
  'all': topics.map(t => t.id),
  'sum-difference': ['sum-difference'],
  'sum-multiple': ['sum-multiple', 'difference-multiple'],
  'distance': ['distance', 'meeting', 'chase', 'train-bridge', 'boat-stream'],
  'area': ['area', 'triangle-area', 'trapezoid-area', 'parallelogram', 'circle', 'square', 'combined-shape'],
  'volume': ['volume', 'cube', 'cylinder'],
  'chicken-rabbit': ['chicken-rabbit'],
  'tree-planting': ['tree-planting'],
  'fraction': ['fraction', 'percentage', 'ratio'],
};

const TopicCard = ({ topic, index, learned }: { topic: Topic; index: number; learned?: boolean }) => {
  return (
    <Link
      href={`/topic/${topic.id}`}
      aria-label={`查看${topic.name}，${topic.description}`}
      className="group bg-white rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 p-5 border border-gray-100 hover:border-primary-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-1"
      style={{ '--animation-delay': `${index * 0.05}s` } as React.CSSProperties}
    >
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-lg bg-primary-50 flex items-center justify-center text-xl font-semibold text-primary-600 group-hover:bg-primary-100 transition-colors">
          {topic.name.charAt(0)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <h3 className="text-base font-semibold text-gray-900 group-hover:text-primary-600 transition-colors truncate">
              {topic.name}
            </h3>
            {learned ? (
              <span className="flex-shrink-0 px-1.5 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-[11px] font-semibold text-amber-700 leading-none">
                已开窍
              </span>
            ) : null}
          </div>
          <p className="text-sm text-gray-500 mt-1 line-clamp-2">
            {topic.description}
          </p>
        </div>
        <div className="w-8 h-8 rounded-md bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-primary-50 group-hover:text-primary-500 transition-colors flex-shrink-0">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </div>
      
      <div className="mt-4 pt-4 border-t border-gray-100">
        <div className="flex items-center justify-between">
          <div className="text-xs text-gray-400">
            {topic.model.variables.length} 个变量
          </div>
          <div className="flex items-center gap-1.5">
            {topic.grade.map((g) => (
              <span
                key={g}
                className="px-2 py-0.5 bg-primary-50 text-primary-600 text-xs font-medium rounded-md"
              >
                {g}年级
              </span>
            ))}
          </div>
        </div>
      </div>
    </Link>
  );
};

export default function HomePage() {
  const { kaiqiao } = useUser();
  const [selectedGrade, setSelectedGrade] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedBook, setSelectedBook] = useState('all');
  const [selectedChapter, setSelectedChapter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const chapterOptions = useMemo(() => {
    const list = Array.from(new Set(topics.filter((t) => selectedBook === 'all' || t.book === selectedBook).map((t) => t.chapter).filter(Boolean))) as string[];
    return [{ value: 'all', label: '全部章节' }, ...list.map((c) => ({ value: c, label: c }))];
  }, [selectedBook]);

  const filteredTopics = useMemo(() => {
    return topics.filter((topic) => {
      if (selectedGrade !== 'all' && !topic.grade.includes(Number(selectedGrade))) {
        return false;
      }
      
      if (selectedCategory.startsWith('pcat:')) {
        // 小学领域：只匹配小学母题（初中母题带 book 字段）
        if (topic.book || topic.category !== selectedCategory.slice(5)) return false;
      } else if (selectedCategory.startsWith('cat:')) {
        if (!topic.book || topic.category !== selectedCategory.slice(4)) return false;
      } else {
        const categoryIds = categoryGroups[selectedCategory] || [];
        if (selectedCategory !== 'all' && !categoryIds.includes(topic.id)) {
          return false;
        }
      }

      if (selectedBook !== 'all' && topic.book !== selectedBook) return false;
      if (selectedChapter !== 'all' && topic.chapter !== selectedChapter) return false;
      
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          topic.name.toLowerCase().includes(query) ||
          topic.description.toLowerCase().includes(query)
        );
      }
      
      return true;
    });
  }, [selectedGrade, selectedCategory, selectedBook, selectedChapter, searchQuery]);

  const stats = useMemo(() => {
    const totalTopics = topics.length;
    const totalEquations = topics.reduce((acc, t) => acc + t.model.equations.length, 0);
    const totalVariables = topics.reduce((acc, t) => acc + t.model.variables.length, 0);
    return { totalTopics, totalEquations, totalVariables };
  }, []);

  return (
    <div className="min-h-screen">
      <HomeIntro />
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-600 to-primary-800">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 md:py-24">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-white/10 rounded-full mb-5 sm:mb-8">
              <span className="text-white/90 text-sm font-medium">小学 · 初中数学母题交互学习平台</span>
            </div>
            
            <h1 className="text-[28px] sm:text-4xl md:text-5xl font-bold text-white mb-4 sm:mb-6 leading-tight">
              <span className="block">让数学学习</span>
              <span className="block mt-2 text-primary-100">更有趣、更直观</span>
            </h1>
            
            <p className="text-[15px] sm:text-base md:text-lg text-white/80 max-w-2xl mx-auto mb-7 sm:mb-10 leading-relaxed">
              通过交互式可视化模型，帮助小学生、初中生理解数学母题的核心原理，
              让抽象的数学概念变得生动易懂
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 px-4 sm:px-0">
              <Link
                href="#topics"
                aria-label="开始学习数学母题"
                className="inline-flex items-center justify-center min-w-[140px] px-8 py-3 bg-white text-primary-700 font-semibold rounded-lg shadow-md hover:shadow-lg transition-all duration-200 active:scale-95 touch-target focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                开始学习
              </Link>
              <Link
                href="/practice"
                aria-label="进入AI智能练习"
                className="inline-flex items-center justify-center min-w-[140px] px-8 py-3 bg-white/10 text-white font-semibold rounded-lg border border-white/20 hover:bg-white/20 transition-all duration-200 active:scale-95 touch-target focus:outline-none focus:ring-2 focus:ring-white/50"
              >
                AI 智能练习
              </Link>
            </div>
            
            <div className="mt-8 sm:mt-12 md:mt-16 grid grid-cols-3 gap-4 sm:gap-6 md:gap-10 max-w-lg mx-auto">
              <div className="text-center">
                <div className="text-2xl md:text-3xl font-bold text-white">{stats.totalTopics}</div>
                <div className="text-xs md:text-sm text-white/70 mt-1">母题类型</div>
              </div>
              <div className="text-center">
                <div className="text-2xl md:text-3xl font-bold text-white">{stats.totalEquations}</div>
                <div className="text-xs md:text-sm text-white/70 mt-1">公式方程</div>
              </div>
              <div className="text-center">
                <div className="text-2xl md:text-3xl font-bold text-white">{stats.totalVariables}</div>
                <div className="text-xs md:text-sm text-white/70 mt-1">变量参数</div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-slate-50 to-transparent" />
      </section>

      <CheckinStrip />

      <KaiqiaoStrip />

      <ContinueCard />

      <section id="topics" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 md:py-16">
        <div className="text-center mb-6 md:mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">数学母题库</h2>
          <p className="text-gray-600">选择年级和类型，找到适合你的数学学习内容</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 md:p-6 mb-6 md:mb-8">
          <div className="flex flex-col lg:flex-row gap-4 md:gap-6">
            <div className="flex-1">
              <label htmlFor="topic-search" className="block text-sm font-medium text-gray-700 mb-2">
                搜索母题
              </label>
              <div className="relative">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  id="topic-search"
                  type="text"
                  placeholder="搜索母题名称或描述..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="搜索母题"
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-gray-900 placeholder-gray-400"
                />
              </div>
            </div>

            <div className="lg:w-56 md:w-48">
              <label htmlFor="grade-select" className="block text-sm font-medium text-gray-700 mb-2">
                选择年级
              </label>
              <div className="relative">
                <select
                  id="grade-select"
                  value={selectedGrade}
                  onChange={(e) => setSelectedGrade(e.target.value)}
                  aria-label="选择年级"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 appearance-none cursor-pointer text-gray-900"
                >
                  {gradeOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>

            <div className="lg:w-56 md:w-48">
              <label htmlFor="category-select" className="block text-sm font-medium text-gray-700 mb-2">
                选择类型
              </label>
              <div className="relative">
                <select
                  id="category-select"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  aria-label="选择类型"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 appearance-none cursor-pointer text-gray-900"
                >
                  {categoryOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 md:gap-6 mt-4">
            <div className="sm:w-56">
              <label htmlFor="book-select" className="block text-sm font-medium text-gray-700 mb-2">初中册次</label>
              <div className="relative">
                <select
                  id="book-select"
                  value={selectedBook}
                  onChange={(e) => { setSelectedBook(e.target.value); setSelectedChapter('all'); }}
                  aria-label="选择册次"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 appearance-none cursor-pointer text-gray-900"
                >
                  {bookOptions.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
                <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
            <div className="sm:flex-1">
              <label htmlFor="chapter-select" className="block text-sm font-medium text-gray-700 mb-2">章节（按北师大版六三制）</label>
              <div className="relative">
                <select
                  id="chapter-select"
                  value={selectedChapter}
                  onChange={(e) => setSelectedChapter(e.target.value)}
                  aria-label="选择章节"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 appearance-none cursor-pointer text-gray-900"
                >
                  {chapterOptions.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
                <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between mb-4 md:mb-6">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
            </svg>
            共找到 <span className="font-semibold text-gray-900">{filteredTopics.length}</span> 个母题
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-6">
          {filteredTopics.map((topic, index) => (
            <TopicCard key={topic.id} topic={topic} index={index} learned={!!kaiqiao[topic.id]} />
          ))}
        </div>

        {filteredTopics.length === 0 && (
          <div className="text-center py-12 md:py-16">
            <div className="text-5xl md:text-6xl mb-4">🔍</div>
            <h3 className="text-lg md:text-xl font-semibold text-gray-900 mb-2">未找到匹配的母题</h3>
            <p className="text-gray-600">请尝试调整筛选条件或搜索关键词</p>
          </div>
        )}
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 md:py-16">
        <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-2xl p-6 md:p-10 text-white">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-center md:text-left">
              <h2 className="text-xl md:text-2xl font-bold mb-3">准备好开始数学学习之旅了吗？</h2>
              <p className="text-white/80 max-w-xl text-sm md:text-base">
                通过我们的交互式可视化模型，让孩子在玩中学、学中乐，轻松掌握小学数学核心知识
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href="/lab"
                aria-label="进入数学实验室"
                className="inline-flex items-center justify-center min-w-[140px] px-8 py-3 bg-white text-primary-700 font-semibold rounded-lg shadow-md hover:shadow-lg transition-all duration-200 active:scale-95 touch-target focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                数学实验室
              </Link>
              <Link
                href="/profile"
                aria-label="查看学习进度"
                className="inline-flex items-center justify-center min-w-[140px] px-8 py-3 bg-white/10 text-white font-semibold rounded-lg border border-white/20 hover:bg-white/20 transition-all duration-200 active:scale-95 touch-target focus:outline-none focus:ring-2 focus:ring-white/50"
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