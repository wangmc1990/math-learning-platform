'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { SUBJECTS, SUBJECT_META, Subject } from '@/lib/questions';
import { readFavorites, readWrong } from '@/lib/client';
import { useUser } from '@/lib/user';

type UnitInfo = { name: string; total: number; single: number; short: number };
type TermInfo = { total: number; units: UnitInfo[] };
type GradeInfo = { total: number; terms: Record<string, TermInfo> };
type SubjectInfo = { label: string; total: number; grades: Record<string, GradeInfo> };
type Meta = { total: number; subjects: Record<string, SubjectInfo> };

type PracticeParams = {
  subject: Subject;
  grade: number;
  term: string;
  unit?: string;
  type?: 'all' | 'single' | 'short';
  mode?: 'random' | 'order';
  count?: number;
};

function practiceHref(p: PracticeParams): string {
  const qs = new URLSearchParams();
  qs.set('subject', p.subject);
  qs.set('grade', String(p.grade));
  qs.set('term', p.term);
  if (p.unit) qs.set('unit', p.unit);
  if (p.type && p.type !== 'all') qs.set('type', p.type);
  qs.set('mode', p.mode || 'random');
  qs.set('count', String(p.count || 10));
  return `/subjects/practice?${qs.toString()}`;
}

export default function SubjectsPage() {
  const [meta, setMeta] = useState<Meta | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [subject, setSubject] = useState<Subject>('history');
  const [grade, setGrade] = useState<number>(7);
  const [term, setTerm] = useState<string>('上');
  const [favCount, setFavCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const { user, syncedAt } = useUser();

  useEffect(() => {
    let alive = true;
    fetch('/api/bank')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status))))
      .then((d: Meta) => {
        if (alive) setMeta(d);
      })
      .catch(() => {
        if (alive) setLoadError(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    setFavCount(readFavorites().length);
    setWrongCount(Object.keys(readWrong()).length);
  }, [syncedAt]);

  const subjectInfo = meta?.subjects?.[subject];
  const grades = useMemo(() => {
    if (!subjectInfo) return [] as number[];
    return Object.keys(subjectInfo.grades)
      .map((g) => Number(g))
      .sort((a, b) => a - b);
  }, [subjectInfo]);

  const gradeInfo = subjectInfo?.grades?.[String(grade)];
  const terms = useMemo(() => {
    if (!gradeInfo) return [] as string[];
    return Object.keys(gradeInfo.terms);
  }, [gradeInfo]);

  // 切换学科后，若当前年级/学期不可用，自动落到第一个可用项
  useEffect(() => {
    if (!subjectInfo) return;
    if (grades.length > 0 && !grades.includes(grade)) {
      setGrade(grades[0]);
      return;
    }
    if (terms.length > 0 && !terms.includes(term)) {
      setTerm(terms[0]);
    }
  }, [subjectInfo, grades, grade, terms, term]);

  const termInfo = gradeInfo?.terms?.[term];
  const units = termInfo?.units || [];

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 py-4 sm:py-8">
      <div className="mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">综合学科</h1>
        <p className="text-gray-500 mt-1">
          历史 · 地理 · 生物 ｜ 七、八年级 ｜ 全国常考题型 + 热点情境
        </p>
        <p className="text-gray-500 text-sm mt-1">
          选择题为主、穿插问答题；每题带提示、分步解析与语音朗读，答错可重选一次。
        </p>
      </div>

      {/* 学科切换 */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-4 sm:mb-6">
        {SUBJECTS.map((s) => {
          const sm = SUBJECT_META[s];
          const active = s === subject;
          const total = meta?.subjects?.[s]?.total || 0;
          return (
            <button
              key={s}
              type="button"
              onClick={() => setSubject(s)}
              aria-pressed={active}
              className={`text-left rounded-xl border-2 bg-white p-2 sm:p-4 transition-all focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                active ? `${sm.card} shadow-md` : 'border-gray-100 hover:border-gray-300'
              }`}
            >
              <div className="flex flex-col items-center gap-1 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
                  <span className="text-xl sm:text-2xl" aria-hidden="true">
                    {sm.icon}
                  </span>
                  <span className="text-[13px] sm:text-lg font-semibold text-gray-900 whitespace-nowrap">{sm.label}</span>
                </div>
                <span className={`text-[11px] sm:text-xs px-1.5 sm:px-2 py-0.5 rounded-full ${sm.badge}`}>{total} 题</span>
              </div>
              <p className="hidden sm:block text-xs text-gray-500 mt-2">{sm.desc}</p>
            </button>
          );
        })}
      </div>

      {loadError && (
        <div className="mb-6 rounded-lg bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">
          题库读取失败，请刷新重试。
        </div>
      )}

      {/* 年级 / 学期 */}
      <div className="bg-white rounded-xl border border-gray-100 p-3 sm:p-4 mb-4 sm:mb-6">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-2.5 sm:mb-3">
          <span className="text-sm font-medium text-gray-700 w-10 sm:w-12">年级</span>
          {grades.length === 0 && <span className="text-sm text-gray-400">该学科暂无题目</span>}
          {grades.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGrade(g)}
              aria-pressed={g === grade}
              className={`min-h-[40px] sm:min-h-0 px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                g === grade
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
              }`}
            >
              {g === 7 ? '七年级' : g === 8 ? '八年级' : `${g}年级`}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <span className="text-sm font-medium text-gray-700 w-10 sm:w-12">学期</span>
          {terms.length === 0 && <span className="text-sm text-gray-400">-</span>}
          {terms.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTerm(t)}
              aria-pressed={t === term}
              className={`min-h-[40px] sm:min-h-0 px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                t === term
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
              }`}
            >
              {t}册
            </button>
          ))}
          {termInfo && (
            <span className="text-xs sm:text-sm text-gray-500 w-full sm:w-auto sm:ml-auto">
              本册共 {termInfo.total} 题（选择 {units.reduce((a, u) => a + u.single, 0)} · 问答{' '}
              {units.reduce((a, u) => a + u.short, 0)}）
            </span>
          )}
        </div>
      </div>

      {/* 开始练习 */}
      {termInfo && termInfo.total > 0 && (
        <div className="rounded-2xl bg-gradient-to-r from-primary-500 via-primary-600 to-cyan-600 text-white p-4 sm:p-5 mb-4 sm:mb-6 shadow-[0_22px_48px_-24px_rgba(14,165,233,0.75)]">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="font-semibold text-base sm:text-lg">随机练一组（10 题）</div>
              <div className="text-sm text-white/80 mt-1">
                做完自动出下一组，可循环；选择题为主，混合少量问答题。
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
              <Link
                href={practiceHref({ subject, grade, term, mode: 'random', count: 10 })}
                className="col-span-2 sm:col-span-1 text-center px-5 min-h-[48px] inline-flex items-center justify-center rounded-lg bg-white text-primary-700 font-semibold hover:bg-primary-50 transition-colors"
              >
                开始随机练
              </Link>
              <Link
                href={practiceHref({ subject, grade, term, mode: 'order', count: 10 })}
                className={`${units.some((u) => u.short > 0) ? '' : 'col-span-2 sm:col-span-1'} text-center px-3 sm:px-5 min-h-[44px] inline-flex items-center justify-center rounded-lg bg-white/15 border border-white/30 text-white font-medium hover:bg-white/25 transition-colors`}
              >
                按顺序练
              </Link>
              {units.some((u) => u.short > 0) && (
                <Link
                  href={practiceHref({
                    subject,
                    grade,
                    term,
                    type: 'short',
                    mode: 'order',
                    count: 10,
                  })}
                  className="text-center px-3 sm:px-5 min-h-[44px] inline-flex items-center justify-center rounded-lg bg-white/15 border border-white/30 text-white font-medium hover:bg-white/25 transition-colors"
                >
                  只练问答题
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 收藏 / 错题 */}
      {user ? (
        <div className="mb-3 text-xs text-gray-500 flex items-center justify-between gap-2">
          <span>已登录「{user.nickname}」：收藏、错题和学习进度会自动同步到账号。</span>
          <Link href="/profile" className="flex-shrink-0 text-primary-600 hover:underline">
            学习进度 →
          </Link>
        </div>
      ) : (
        <div className="mb-3 text-xs text-gray-500 flex items-center justify-between gap-2">
          <span>尚未登录：做题记录只保存在这台设备上。</span>
          <Link href="/login?next=/subjects" className="flex-shrink-0 text-primary-600 hover:underline">
            登录同步 →
          </Link>
        </div>
      )}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-4 sm:mb-6">
        <Link
          href={favCount > 0 ? `/subjects/practice?mode=fav&subject=${subject}&count=50` : '/favorites'}
          className="bg-white rounded-xl border border-gray-100 p-3 sm:p-4 hover:border-primary-300 transition-colors"
        >
          <div className="text-sm text-gray-500">我的收藏</div>
          <div className="text-xl font-bold text-gray-900 mt-1">{favCount} 题</div>
          <div className="text-xs text-primary-600 mt-1">查看收藏夹 →</div>
        </Link>
        <Link
          href={wrongCount > 0 ? '/subjects/practice?mode=wrong&count=20' : '/favorites?tab=wrong'}
          className="bg-white rounded-xl border border-gray-100 p-3 sm:p-4 hover:border-primary-300 transition-colors"
        >
          <div className="text-sm text-gray-500">错题本</div>
          <div className="text-xl font-bold text-gray-900 mt-1">{wrongCount} 题</div>
          <div className="text-xs text-primary-600 mt-1">错题重练 →</div>
        </Link>
      </div>

      {/* 单元列表 */}
      <h2 className="text-lg font-semibold text-gray-900 mb-3">按单元练习</h2>
      {units.length === 0 && !loadError && (
        <div className="bg-white rounded-xl border border-gray-100 p-6 text-center text-gray-500">
          这个组合暂时还没有题目，更多题目正在补充中。
        </div>
      )}
      <div className="space-y-3">
        {units.map((u) => (
          <div key={u.name} className="bg-white rounded-xl border border-gray-100 p-3 sm:p-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="min-w-0">
                <div className="font-medium text-gray-900 break-anywhere text-sm sm:text-base">{u.name}</div>
                <div className="text-xs text-gray-500 mt-1">
                  共 {u.total} 题 · 选择 {u.single} · 问答 {u.short}
                </div>
              </div>
              <div className="flex flex-wrap gap-2 sm:flex-shrink-0">
                <Link
                  href={practiceHref({ subject, grade, term, unit: u.name, mode: 'random', count: 10 })}
                  className="flex-1 sm:flex-none justify-center whitespace-nowrap px-3 sm:px-3.5 min-h-[44px] sm:min-h-[40px] inline-flex items-center rounded-lg bg-primary-50 text-primary-700 text-sm font-medium hover:bg-primary-100 transition-colors"
                >
                  随机练本单元
                </Link>
                <Link
                  href={practiceHref({ subject, grade, term, unit: u.name, mode: 'order', count: 10 })}
                  className="flex-1 sm:flex-none justify-center whitespace-nowrap px-3 sm:px-3.5 min-h-[44px] sm:min-h-[40px] inline-flex items-center rounded-lg bg-gray-50 text-gray-600 text-sm font-medium hover:bg-gray-100 transition-colors"
                >
                  顺序练
                </Link>
                {u.short > 0 && (
                  <Link
                    href={practiceHref({
                      subject,
                      grade,
                      term,
                      unit: u.name,
                      type: 'short',
                      mode: 'order',
                      count: 10,
                    })}
                    className="flex-1 sm:flex-none justify-center whitespace-nowrap px-3 sm:px-3.5 min-h-[44px] sm:min-h-[40px] inline-flex items-center rounded-lg bg-amber-50 text-amber-700 text-sm font-medium hover:bg-amber-100 transition-colors"
                  >
                    问答题
                  </Link>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 text-sm text-gray-500">
        题目按近年全国各省市中考 / 期末的常考题型结构编写（改编原创），并穿插当下热点情境，标注于每题解析中。
        更多单元与年级的题目会陆续补充。
      </div>
    </div>
  );
}
