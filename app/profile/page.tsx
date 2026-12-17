'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useUser } from '@/lib/user';
import { KaiqiaoBoard } from '@/components/KaiqiaoProgress';
import { CheckinBoard } from '@/components/DailyCheckin';
import { SUBJECTS, SUBJECT_META, Subject, subjectLabel, gradeLabel } from '@/lib/questions';
import type { LastConfig } from '@/lib/client';

type Overview = {
  user: { id: string; username: string; nickname: string; createdAt: string };
  stats: { total: number; correct: number; accuracy: number; days: number; streak: number; today: number };
  bySubject: Record<string, { total: number; correct: number }>;
  byGT: Record<string, { total: number; correct: number }>;
  bank: { total: number; bySubject: Record<string, number>; byGT: Record<string, number> };
  favCount: number;
  wrongCount: number;
  lastConfig: LastConfig | null;
  weakUnits: Array<{ subject: string; grade: string; term: string; unit: string; total: number; correct: number; accuracy: number }>;
  recent: Array<{ at: string; module: string; subject: string; grade?: string; term?: string; unit: string; qid: string; correct: boolean; stem?: string }>;
};

const MODE_LABEL: Record<string, string> = {
  random: '随机练习',
  order: '顺序练习',
  fav: '收藏夹练习',
  wrong: '错题重练',
};

function configHref(c: LastConfig): string {
  const qs = new URLSearchParams();
  if (c.subject) qs.set('subject', c.subject);
  if (c.grade) qs.set('grade', c.grade);
  if (c.term) qs.set('term', c.term);
  if (c.unit) qs.set('unit', c.unit);
  if (c.type) qs.set('type', c.type);
  qs.set('mode', c.mode || 'random');
  qs.set('count', String(c.count || 10));
  return `/subjects/practice?${qs.toString()}`;
}

function configLabel(c: LastConfig): string {
  const parts: string[] = [];
  if (c.subject) parts.push(subjectLabel(c.subject));
  if (c.grade) parts.push(gradeLabel(c.grade));
  if (c.term) parts.push(`${c.term}册`);
  if (c.unit) parts.push(c.unit);
  parts.push(MODE_LABEL[c.mode || 'random'] || '练习');
  parts.push(`${c.count || 10} 题`);
  return parts.join(' · ');
}

function fmtTime(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getMonth() + 1}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function fmtDate(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function unitHref(subject: string, grade: string, term: string, unit: string): string {
  const qs = new URLSearchParams();
  qs.set('subject', subject);
  qs.set('grade', grade);
  qs.set('term', term);
  qs.set('unit', unit);
  qs.set('mode', 'random');
  qs.set('count', '10');
  return `/subjects/practice?${qs.toString()}`;
}

export default function ProfilePage() {
  const router = useRouter();
  const { user, loading, logout } = useUser();
  const [data, setData] = useState<Overview | null>(null);
  const [fetchError, setFetchError] = useState(false);
  const [bindCode, setBindCode] = useState<{ code: string; expiresAt: number } | null>(null);
  const [bindErr, setBindErr] = useState('');
  const [bindBusy, setBindBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/me/overview', { credentials: 'same-origin', cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const d = (await res.json()) as Overview;
      setData(d);
      setFetchError(false);
    } catch {
      setFetchError(true);
    }
  }, []);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      setData(null);
      return;
    }
    void load();
  }, [user, loading, load]);

  if (loading) {
    return <div className="max-w-3xl mx-auto px-4 py-16 text-center text-gray-500">加载中…</div>;
  }

  /* ---------- 未登录 ---------- */
  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-8 sm:py-12">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 text-center">
          <div className="w-14 h-14 mx-auto rounded-full bg-primary-50 text-primary-600 flex items-center justify-center">
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <h1 className="mt-3 text-lg font-bold text-gray-900">登录后查看你的学习进度</h1>
          <p className="text-sm text-gray-500 mt-2 leading-relaxed">
            登录一个账号，综合学科和数学练习的做题记录、收藏、错题都会汇总在这里，
            <br className="hidden sm:inline" />
            手机、平板、电脑自动同步。
          </p>
          <div className="mt-5 flex flex-col gap-2.5">
            <Link
              href="/login"
              className="min-h-[48px] inline-flex items-center justify-center rounded-lg bg-primary-600 text-white font-semibold hover:bg-primary-700"
            >
              登录 / 注册
            </Link>
            <Link
              href="/subjects"
              className="min-h-[44px] inline-flex items-center justify-center rounded-lg bg-primary-50 text-primary-700 font-medium hover:bg-primary-100"
            >
              先不登录，去综合学科练习
            </Link>
          </div>
        </div>
      </div>
    );
  }

  /* ---------- 已登录，加载数据 ---------- */
  if (!data) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center text-gray-500">
        {fetchError ? (
          <>
            <p>学习数据加载失败，请检查网络后重试。</p>
            <button
              type="button"
              onClick={() => void load()}
              className="mt-3 min-h-[44px] px-5 rounded-lg bg-primary-600 text-white text-sm font-medium"
            >
              重新加载
            </button>
          </>
        ) : (
          '加载学习进度中…'
        )}
      </div>
    );
  }

  const s = data.stats;
  const mathStats = data.bySubject.math;
  const mathAcc = mathStats && mathStats.total > 0 ? Math.round((mathStats.correct / mathStats.total) * 100) : 0;

  return (
    <div className="max-w-3xl mx-auto px-3 sm:px-6 py-4 sm:py-8 space-y-4 sm:space-y-5">
      {/* 账号卡片 */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-2xl p-4 sm:p-5 text-white">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-white/20 text-white text-xl font-bold flex items-center justify-center flex-shrink-0">
            {data.user.nickname.slice(0, 1)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-lg font-bold truncate">{data.user.nickname}</div>
            <div className="text-xs text-white/75 mt-0.5">
              @{data.user.username} · {fmtDate(data.user.createdAt)} 加入 · 已学习 {s.days} 天
            </div>
          </div>
          <button
            type="button"
            onClick={async () => {
              await logout();
              router.refresh();
            }}
            className="flex-shrink-0 min-h-[40px] px-3 rounded-lg bg-white/15 hover:bg-white/25 text-sm font-medium"
          >
            退出
          </button>
        </div>

        <div className="grid grid-cols-4 gap-2 sm:gap-3 mt-4 text-center">
          <div>
            <div className="text-xl sm:text-2xl font-bold">{s.total}</div>
            <div className="text-[11px] sm:text-xs text-white/75 mt-0.5">累计做题</div>
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-bold">{s.accuracy}%</div>
            <div className="text-[11px] sm:text-xs text-white/75 mt-0.5">正确率</div>
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-bold">{s.streak}</div>
            <div className="text-[11px] sm:text-xs text-white/75 mt-0.5">连续天数</div>
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-bold">{s.today}</div>
            <div className="text-[11px] sm:text-xs text-white/75 mt-0.5">今日做题</div>
          </div>
        </div>
      </div>

      {user.isParent ? (
        <Link
          href="/family"
          className="flex items-center justify-between gap-3 bg-amber-50 rounded-xl border border-amber-200 p-4 hover:bg-amber-100 transition-colors"
        >
          <div className="min-w-0">
            <div className="text-sm font-semibold text-amber-800">家长看板</div>
            <div className="text-xs text-amber-700/80 mt-0.5">看孩子的学习数据、今日打卡与星星，确认奖励兑换</div>
          </div>
          <span className="flex-shrink-0 text-sm font-medium text-amber-700">打开 →</span>
        </Link>
      ) : null}

      {!user.isParent ? (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold text-gray-900">家长绑定</div>
            <div className="text-xs text-gray-500 mt-0.5 leading-relaxed">
              {bindCode
                ? '把这 6 位数字给家长，在「家长看板 → 绑定孩子」里输入即可（10 分钟内有效）。'
                : '让家长开通家长看板后，在这里生成 6 位绑定码给家长。'}
            </div>
            {bindCode ? (
              <div className="mt-2 flex items-center gap-3">
                <span className="text-2xl font-bold tracking-[0.3em] text-primary-700">{bindCode.code}</span>
                <span className="text-xs text-gray-400">{Math.max(0, Math.ceil((bindCode.expiresAt - Date.now()) / 60000))} 分钟内有效</span>
              </div>
            ) : null}
            {bindErr ? <div className="mt-1 text-xs text-red-600">{bindErr}</div> : null}
          </div>
          <button
            type="button"
            disabled={bindBusy}
            onClick={async () => {
              setBindBusy(true);
              setBindErr('');
              try {
                const res = await fetch('/api/family/code', { method: 'POST', credentials: 'same-origin' });
                const d = (await res.json().catch(() => ({}))) as { code?: string; expiresAt?: number; message?: string };
                if (!res.ok || !d.code) {
                  setBindErr(d.message || '生成失败，请稍后再试');
                  return;
                }
                setBindCode({ code: d.code, expiresAt: d.expiresAt || Date.now() + 600000 });
              } catch {
                setBindErr('网络异常，请重试');
              } finally {
                setBindBusy(false);
              }
            }}
            className="flex-shrink-0 min-h-[44px] px-4 rounded-lg bg-primary-50 text-primary-700 text-sm font-semibold hover:bg-primary-100 disabled:opacity-60"
          >
            {bindBusy ? '生成中…' : bindCode ? '重新生成' : '生成家长绑定码'}
          </button>
        </div>
      ) : null}

      {/* 每日打卡 · 星星 */}
      <CheckinBoard />

      {/* 开窍进度 */}
      <KaiqiaoBoard />

      {/* 继续学习 */}
      {data.lastConfig ? (
        <Link
          href={configHref(data.lastConfig)}
          className="block bg-white rounded-xl border border-primary-100 shadow-sm p-4 hover:border-primary-300 transition-colors"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs text-primary-600 font-medium">上次练到</div>
              <div className="text-sm font-semibold text-gray-900 mt-1 break-anywhere">{configLabel(data.lastConfig)}</div>
              {data.lastConfig.at && <div className="text-xs text-gray-400 mt-1">{fmtTime(data.lastConfig.at)}</div>}
            </div>
            <span className="flex-shrink-0 min-h-[44px] px-4 inline-flex items-center rounded-lg bg-primary-600 text-white text-sm font-medium">
              继续 →
            </span>
          </div>
        </Link>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex items-center justify-between gap-3">
          <div>
            <div className="text-sm font-semibold text-gray-900">还没有开始练习</div>
            <div className="text-xs text-gray-500 mt-1">从综合学科选一科开始，进度会自动记在这里</div>
          </div>
          <Link
            href="/subjects"
            className="flex-shrink-0 min-h-[44px] px-4 inline-flex items-center rounded-lg bg-primary-600 text-white text-sm font-medium"
          >
            去练习
          </Link>
        </div>
      )}

      {/* 各学科进度 */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 sm:p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-gray-900">综合学科进度</h2>
          <Link href="/subjects" className="text-sm text-primary-600 hover:underline">
            去练习 →
          </Link>
        </div>
        <div className="space-y-4">
          {SUBJECTS.map((subj) => {
            const meta = SUBJECT_META[subj as Subject];
            const done = data.bySubject[subj]?.total || 0;
            const total = data.bank.bySubject[subj] || 0;
            const pct = total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0;
            const sub = data.bySubject[subj];
            const acc = sub && sub.total > 0 ? Math.round((sub.correct / sub.total) * 100) : 0;
            return (
              <div key={subj}>
                <div className="flex items-center justify-between text-sm mb-1.5">
                  <span className="font-medium text-gray-800">
                    {meta.icon} {meta.label}
                    {sub && sub.total > 0 && <span className="text-xs text-gray-400 ml-2">正确率 {acc}%</span>}
                  </span>
                  <span className="text-gray-500 text-xs">
                    {done} / {total} 题
                  </span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-primary-600 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
                </div>
                <div className="grid grid-cols-4 gap-1.5 mt-2">
                  {[
                    { g: 7, t: '上', label: '七上' },
                    { g: 7, t: '下', label: '七下' },
                    { g: 8, t: '上', label: '八上' },
                    { g: 8, t: '下', label: '八下' },
                  ].map((c) => {
                    const k = `${subj}|${c.g}|${c.t}`;
                    const d = data.byGT[k]?.total || 0;
                    const tt = data.bank.byGT[k] || 0;
                    return (
                      <Link
                        key={k}
                        href={`/subjects/practice?subject=${subj}&grade=${c.g}&term=${encodeURIComponent(c.t)}&mode=random&count=10`}
                        className="min-h-[40px] rounded-lg bg-gray-50 hover:bg-primary-50 px-1 flex flex-col items-center justify-center"
                      >
                        <span className="text-[11px] text-gray-500">{c.label}</span>
                        <span className={`text-xs font-medium ${d > 0 ? 'text-primary-700' : 'text-gray-400'}`}>
                          {d}/{tt}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 数学 AI 练习 */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-gray-900">数学 AI 练习</h2>
            <p className="text-xs text-gray-500 mt-1">
              {mathStats && mathStats.total > 0
                ? `已练 ${mathStats.total} 题 · 正确率 ${mathAcc}%`
                : '还没有练过数学 AI 练习'}
            </p>
          </div>
          <Link
            href="/practice"
            className="flex-shrink-0 min-h-[44px] px-4 inline-flex items-center rounded-lg bg-primary-50 text-primary-700 text-sm font-medium hover:bg-primary-100"
          >
            去练习 →
          </Link>
        </div>
      </div>

      {/* 薄弱单元 */}
      {data.weakUnits.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 sm:p-5">
          <h2 className="text-base font-semibold text-gray-900 mb-3">需要加强的单元</h2>
          <div className="space-y-2.5">
            {data.weakUnits.map((w) => (
              <div key={`${w.subject}|${w.grade}|${w.term}|${w.unit}`} className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm text-gray-800 break-anywhere">
                    {subjectLabel(w.subject)} {gradeLabel(w.grade)}
                    {w.term}册 · {w.unit}
                  </div>
                  <div className="text-xs text-red-600 mt-0.5">
                    正确率 {w.accuracy}%（做过 {w.total} 题）
                  </div>
                </div>
                <Link
                  href={unitHref(w.subject, w.grade, w.term, w.unit)}
                  className="flex-shrink-0 min-h-[40px] px-3 inline-flex items-center rounded-lg bg-primary-50 text-primary-700 text-sm font-medium hover:bg-primary-100"
                >
                  练一练
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 最近练习 */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 sm:p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-semibold text-gray-900">最近练习</h2>
          <div className="flex items-center gap-3 text-xs">
            <Link href="/favorites" className="text-primary-600 hover:underline">
              收藏 {data.favCount}
            </Link>
            <Link href="/favorites?tab=wrong" className="text-primary-600 hover:underline">
              错题 {data.wrongCount}
            </Link>
          </div>
        </div>
        {data.recent.length === 0 ? (
          <p className="text-sm text-gray-500">还没有练习记录。</p>
        ) : (
          <div className="divide-y divide-gray-50">
            {data.recent.map((r, i) => (
              <div key={`${r.at}-${r.qid}-${i}`} className="py-2.5 flex items-start gap-2.5">
                <span
                  className={`mt-0.5 flex-shrink-0 w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center ${
                    r.correct ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
                  }`}
                >
                  {r.correct ? '✓' : '✗'}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm text-gray-800 break-anywhere">
                    {r.module === 'math'
                      ? `数学 AI · ${r.unit}`
                      : `${subjectLabel(r.subject)}${r.grade ? ' ' + gradeLabel(r.grade) + (r.term || '') + '册' : ''} · ${r.unit}`}
                  </div>
                  {r.stem && <div className="text-xs text-gray-500 mt-0.5 break-anywhere line-clamp-2">{r.stem}</div>}
                </div>
                <div className="flex-shrink-0 text-[11px] text-gray-400 whitespace-nowrap">{fmtTime(r.at)}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 快捷入口 */}
      <div className="grid grid-cols-4 gap-2">
        <Link
          href="/subjects"
          className="min-h-[56px] rounded-xl bg-white border border-gray-100 shadow-sm flex flex-col items-center justify-center text-sm font-medium text-gray-700 hover:border-primary-200"
        >
          <span>📚</span>
          <span className="mt-0.5">综合学科</span>
        </Link>
        <Link
          href="/favorites"
          className="min-h-[56px] rounded-xl bg-white border border-gray-100 shadow-sm flex flex-col items-center justify-center text-sm font-medium text-gray-700 hover:border-primary-200"
        >
          <span>⭐</span>
          <span className="mt-0.5">收藏 · 错题</span>
        </Link>
        <Link
          href="/practice"
          className="min-h-[56px] rounded-xl bg-white border border-gray-100 shadow-sm flex flex-col items-center justify-center text-sm font-medium text-gray-700 hover:border-primary-200"
        >
          <span>🧮</span>
          <span className="mt-0.5">数学练习</span>
        </Link>
        <Link
          href="/"
          className="min-h-[56px] rounded-xl bg-white border border-gray-100 shadow-sm flex flex-col items-center justify-center text-sm font-medium text-gray-700 hover:border-primary-200"
        >
          <span>🏠</span>
          <span className="mt-0.5">首页</span>
        </Link>
      </div>
    </div>
  );
}
