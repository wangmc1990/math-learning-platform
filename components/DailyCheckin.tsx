'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useCheckin } from '@/lib/checkin';
import { useUser } from '@/lib/user';
import { CHECKIN_RULES, type CheckinSummary } from '@/lib/checkin-types';

/* ======================= 首页：今日打卡条 ======================= */

function nextTierNeed(s: CheckinSummary): { need: number | null; label: string } {
  const q = s.todayStatus.q;
  for (let i = 0; i < CHECKIN_RULES.tiers.length; i++) {
    if (q < CHECKIN_RULES.tiers[i]) {
      return { need: CHECKIN_RULES.tiers[i] - q, label: `再做 ${CHECKIN_RULES.tiers[i] - q} 题 +1 星（第 ${i + 1} 档 ${CHECKIN_RULES.tiers[i]} 题）` };
    }
  }
  return { need: null, label: '今天三档作业量都完成了' };
}

export function CheckinStrip() {
  const { user } = useUser();
  const { summary, loading } = useCheckin();

  if (!user) return null;
  if (!summary) {
    return loading ? (
      <section aria-label="今日打卡" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-6">
        <div className="h-[86px] rounded-xl border border-gray-100 bg-white shadow-sm animate-pulse" aria-hidden="true" />
      </section>
    ) : null;
  }

  const t = summary.todayStatus;
  const base = CHECKIN_RULES.tiers[0];
  const maxTier = CHECKIN_RULES.tiers[CHECKIN_RULES.tiers.length - 1];
  const pct = Math.min(100, Math.round((t.q / maxTier) * 100));
  const next = nextTierNeed(summary);

  return (
    <section aria-label="今日打卡" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-6">
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-5">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-11 h-11 flex-shrink-0 rounded-full flex items-center justify-center text-xl font-bold ${
                t.checked ? 'bg-emerald-500 text-white' : 'bg-amber-50 text-amber-500 border border-amber-200'
              }`}
              aria-hidden="true"
            >
              {t.checked ? '✓' : '★'}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                <h2 className="text-base font-bold text-gray-900">今日打卡</h2>
                <span className={`text-sm font-semibold ${t.checked ? 'text-emerald-600' : 'text-gray-500'}`}>
                  {t.checked ? '已完成' : `还差 ${Math.max(0, base - t.q)} 题`}
                </span>
                <span className="text-sm text-gray-500">
                  连续 <span className="font-bold text-primary-600 tabular-nums">{summary.streak}</span> 天
                </span>
                <span className="text-sm text-gray-500">
                  ⭐ <span className="font-bold text-amber-600 tabular-nums">{summary.balance}</span> 颗
                </span>
              </div>
              <p className="mt-1 text-xs sm:text-sm text-gray-500 leading-relaxed">
                今日已做 <span className="font-semibold text-gray-700 tabular-nums">{t.q}</span> 题
                <span className="mx-1.5 text-gray-300" aria-hidden="true">·</span>
                {next.label}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-shrink-0">
            <div className="flex items-end gap-1" aria-hidden="true">
              {summary.week.map((d) => (
                <div key={d.date} className="flex flex-col items-center gap-1 w-6">
                  <div
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                      d.exempt
                        ? 'bg-sky-100 text-sky-600 border border-sky-200'
                        : d.checked
                          ? 'bg-emerald-500 text-white'
                          : d.future
                            ? 'bg-gray-50 border border-dashed border-gray-200 text-transparent'
                            : 'bg-gray-100 text-gray-300'
                    } ${d.isToday ? 'ring-2 ring-primary-300 ring-offset-1' : ''}`}
                  >
                    {d.exempt ? '免' : d.checked ? '✓' : '·'}
                  </div>
                  <span className={`text-[10px] leading-none ${d.isToday ? 'text-primary-600 font-semibold' : 'text-gray-400'}`}>
                    {d.label.slice(1)}
                  </span>
                </div>
              ))}
            </div>
            <Link
              href="/profile"
              className="inline-flex min-h-[40px] items-center px-3 rounded-lg bg-primary-50 text-primary-700 text-sm font-medium hover:bg-primary-100"
            >
              看奖励 →
            </Link>
          </div>
        </div>

        <div className="mt-3 h-2 bg-gray-100 rounded-full overflow-hidden" aria-hidden="true">
          <div
            className={`h-full rounded-full transition-all duration-500 ${t.checked ? 'bg-emerald-500' : 'bg-amber-400'}`}
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="mt-1.5 flex justify-between text-[11px] text-gray-400 tabular-nums" aria-hidden="true">
          {CHECKIN_RULES.tiers.map((n) => (
            <span key={n} className={t.q >= n ? 'text-emerald-600 font-semibold' : ''}>
              {n} 题{t.q >= n ? ' ✓' : ''}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ======================= 「我的」页：打卡与星星卡 ======================= */

export function CheckinBoard() {
  const { user } = useUser();
  const { summary, rewards } = useCheckin();
  if (!user || !summary) return null;

  const t = summary.todayStatus;
  const next = nextTierNeed(summary);
  const monthGoal = CHECKIN_RULES.goals.streakMonth;

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-gray-900">每日打卡 · 星星</h2>
          <p className="mt-1 text-sm text-gray-500">
            连续打卡 <span className="text-2xl font-bold leading-none text-primary-600 tabular-nums">{summary.streak}</span> 天
            <span className="ml-2 text-xs text-gray-400">本周 +{summary.weekStars} ⭐</span>
          </p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-amber-600 leading-none tabular-nums">⭐ {summary.balance}</div>
          <div className="text-[11px] text-gray-400 mt-1">
            累计获得 {summary.earned} · 已兑换 {summary.spent}
          </div>
        </div>
      </div>

      {/* 今日进度 */}
      <div className="rounded-xl bg-slate-50 border border-gray-100 p-3 sm:p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="text-sm font-semibold text-gray-900">
            今天 {t.checked ? <span className="text-emerald-600">已打卡 ✓</span> : '还没打卡'}
            <span className="ml-2 font-normal text-gray-500">
              已做 <span className="font-semibold text-gray-800 tabular-nums">{t.q}</span> 题
              {t.total > 0 ? ` · 正确率 ${t.accuracy}%` : ''}
            </span>
          </div>
          <span className="text-xs text-gray-400 flex-shrink-0">今日 +{t.stars} ⭐</span>
        </div>

        <div className="mt-2 grid grid-cols-3 gap-1.5">
          {CHECKIN_RULES.tiers.map((n, i) => {
            const done = t.q >= n;
            return (
              <div
                key={n}
                className={`rounded-lg px-2 py-2 text-center border ${
                  done ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-white border-gray-200 text-gray-500'
                }`}
              >
                <div className="text-sm font-bold tabular-nums">{done ? '✓ ' : ''}{n} 题</div>
                <div className="text-[11px] mt-0.5">{i === 0 ? '基础打卡 +1⭐' : `叠加 +1⭐`}</div>
              </div>
            );
          })}
        </div>

        <ul className="mt-3 space-y-1 text-sm">
          {t.raw.length === 0 ? (
            <li className="text-gray-400 text-xs">今天还没有星星入账，先做几道题吧。</li>
          ) : (
            t.raw.map((r) => (
              <li key={r.key} className="flex items-center justify-between gap-2 text-gray-700">
                <span className="min-w-0 break-anywhere">{r.label}</span>
                <span className="flex-shrink-0 font-semibold text-amber-600 tabular-nums">+{r.stars} ⭐</span>
              </li>
            ))
          )}
          {t.exempt ? <li className="text-xs text-sky-600">今天由家长豁免 / 补签，连续天数保留，不计星星。</li> : null}
          {t.capped ? <li className="text-xs text-gray-400">已达到每日 {CHECKIN_RULES.dailyCap} 颗星星上限，多做的题明天继续算。</li> : null}
        </ul>
        {next.need !== null ? (
          <p className="mt-2 text-xs text-primary-600 font-medium">{next.label}</p>
        ) : (
          <p className="mt-2 text-xs text-emerald-600 font-medium">今天三档作业量都完成了，真棒！</p>
        )}
      </div>

      {/* 本周 */}
      <div>
        <div className="text-xs font-medium text-gray-500 mb-2">本周打卡</div>
        <div className="grid grid-cols-7 gap-1.5">
          {summary.week.map((d) => (
            <div
              key={d.date}
              className={`rounded-lg py-2 text-center border text-xs ${
                d.exempt
                  ? 'bg-sky-50 border-sky-200 text-sky-700'
                  : d.checked
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                    : d.future
                      ? 'bg-gray-50 border-dashed border-gray-200 text-gray-300'
                      : 'bg-white border-gray-200 text-gray-400'
              } ${d.isToday ? 'ring-2 ring-primary-300' : ''}`}
              title={`${d.date}${d.exempt ? ' 豁免/补签' : d.checked ? ` 已打卡 +${d.stars}⭐` : d.future ? ' 还没到' : ' 未打卡'}`}
            >
              <div className="font-semibold">{d.label}</div>
              <div className="mt-1 text-base leading-none" aria-hidden="true">{d.exempt ? '免' : d.checked ? '✓' : '·'}</div>
              <div className="mt-1 text-[10px] tabular-nums">{d.stars > 0 ? `+${d.stars}⭐` : '\u00a0'}</div>
            </div>
          ))}
        </div>
        <p className="sr-only">
          本周打卡 {summary.week.filter((d) => d.checked).length} 天，共获得 {summary.weekStars} 颗星
        </p>
      </div>

      {/* 连续打卡里程碑 */}
      <div className="rounded-xl border border-gray-100 p-3 text-sm">
        <div className="flex items-center justify-between">
          <span className="font-medium text-gray-800">连续打卡里程碑</span>
          <span className="text-xs text-gray-500">还差 {Math.max(0, monthGoal - summary.streak)} 天到 21 天月目标</span>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
          {CHECKIN_RULES.streakBonuses.map((b) => (
            <span
              key={b.days}
              className={`px-2 py-1 rounded-md border ${
                summary.streak >= b.days
                  ? 'bg-amber-50 border-amber-200 text-amber-700 font-semibold'
                  : 'bg-gray-50 border-gray-200 text-gray-500'
              }`}
            >
              连续 {b.days} 天 +{b.stars}⭐
            </span>
          ))}
          <span className="px-2 py-1 rounded-md border border-gray-200 bg-gray-50 text-gray-500">
            连续 21 天 → 月目标
          </span>
        </div>
      </div>

      {/* 奖励清单：星星兑换需家长确认 */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold text-gray-900">星星可以换什么</h3>
          <span className="text-[11px] text-gray-400">攒够后由家长确认兑换</span>
        </div>
        <ul className="space-y-1.5">
          {rewards.map((r) => {
            const enough = summary.balance >= r.stars;
            return (
              <li
                key={r.id}
                className={`flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-sm ${
                  enough ? 'border-amber-200 bg-amber-50' : 'border-gray-100 bg-white'
                }`}
              >
                <div className="min-w-0">
                  <div className="font-medium text-gray-900 break-anywhere">{r.label}</div>
                  {r.note ? <div className="text-xs text-gray-500 mt-0.5 break-anywhere">{r.note}</div> : null}
                </div>
                <div className="flex-shrink-0 text-right">
                  <div className="font-bold text-amber-600 tabular-nums">{r.stars} ⭐</div>
                  <div className={`text-[11px] mt-0.5 ${enough ? 'text-emerald-600 font-semibold' : 'text-gray-400'}`}>
                    {enough ? '已攒够，找家长兑换' : `还差 ${r.stars - summary.balance} ⭐`}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {/* 兑换流水 */}
      {summary.ledger.length > 0 ? (
        <div>
          <h3 className="text-sm font-semibold text-gray-900 mb-2">兑换记录</h3>
          <ul className="space-y-1 text-xs text-gray-600">
            {summary.ledger.map((l, i) => (
              <li key={`${l.at}-${i}`} className="flex items-center justify-between gap-2">
                <span className="min-w-0 break-anywhere">{l.label}</span>
                <span className="flex-shrink-0 text-rose-500 font-semibold tabular-nums">-{l.stars} ⭐</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <p className="text-xs leading-relaxed text-gray-400 border-t border-gray-100 pt-3">
        规则：每天做满 7 / 14 / 21 题，三档各 +1 星（叠加）；新开窍一个母题 +2 星；错题重做答对 +1 星（每天最多 2 题）；
        一组 ≥8 题全对 +1 星；连续 7 天 +5 星、30 天 +20 星。每天最多 {CHECKIN_RULES.dailyCap} 颗星（连续奖励另计），同一天同一题只算 1 题。
      </p>
    </div>
  );
}

/* ======================= 每天完成：庆祝动画 + 新星星提示 ======================= */

const SPARKS = Array.from({ length: 16 }, (_, i) => {
  const angle = (Math.PI * 2 * i) / 16 - Math.PI / 2;
  const dist = 104 + (i % 3) * 26;
  return {
    dx: Math.round(Math.cos(angle) * dist),
    dy: Math.round(Math.sin(angle) * dist),
    delay: (i % 4) * 45,
    size: i % 2 === 0 ? 18 : 13,
  };
});

export function CheckinOverlay() {
  const { celebration, dismissCelebration } = useCheckin();

  useEffect(() => {
    if (!celebration) return;
    const ms = celebration.kind === 'complete' ? 6000 : 3400;
    const t = setTimeout(dismissCelebration, ms);
    return () => clearTimeout(t);
  }, [celebration, dismissCelebration]);

  if (!celebration) return null;

  if (celebration.kind === 'awards') {
    return (
      <div className="pointer-events-none fixed inset-x-0 bottom-24 sm:bottom-10 z-[130] flex justify-center px-4">
        <div
          role="status"
          aria-live="polite"
          className="checkin-toast flex items-center gap-2 rounded-full bg-slate-900/95 px-4 py-2.5 text-sm font-medium text-white shadow-xl"
        >
          <span aria-hidden="true">⭐</span>
          <span className="break-anywhere">
            {celebration.awards.map((a) => `+${a.stars} 星 · ${a.label}`).join('　')}
          </span>
        </div>
      </div>
    );
  }

  const s = celebration.summary;
  const t = s.todayStatus;
  const base = CHECKIN_RULES.tiers[0];

  return (
    <div
      className="checkin-overlay fixed inset-0 z-[140] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkin-done-title"
      onClick={dismissCelebration}
    >
      <div
        className="checkin-card relative w-full max-w-sm overflow-hidden rounded-3xl bg-white p-6 text-center shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 星星爆发 */}
        <div className="pointer-events-none absolute left-1/2 top-[104px] h-0 w-0" aria-hidden="true">
          {SPARKS.map((sp, i) => (
            <span
              key={i}
              className="checkin-spark absolute text-amber-400"
              style={
                {
                  fontSize: `${sp.size}px`,
                  lineHeight: 1,
                  '--dx': `${sp.dx}px`,
                  '--dy': `${sp.dy}px`,
                  animationDelay: `${sp.delay}ms`,
                } as React.CSSProperties
              }
            >
              ★
            </span>
          ))}
        </div>

        <div className="checkin-badge relative mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-lg">
          <span className="text-4xl font-black" aria-hidden="true">✓</span>
          <span className="absolute -right-1 -top-1 flex h-8 w-8 items-center justify-center rounded-full bg-white text-lg shadow" aria-hidden="true">
            ⭐
          </span>
        </div>

        <h2 id="checkin-done-title" className="checkin-title mt-4 text-2xl font-extrabold text-gray-900">
          今日打卡完成！
        </h2>
        <p className="mt-1.5 text-sm text-gray-500">
          今天做了 <span className="font-semibold text-gray-800 tabular-nums">{t.q}</span> 题
          {t.q >= CHECKIN_RULES.tiers[CHECKIN_RULES.tiers.length - 1] ? '，三档作业量全满' : ''}
          <span className="mx-1.5 text-gray-300" aria-hidden="true">·</span>
          连击 <span className="font-bold text-primary-600 tabular-nums">{s.streak}</span> 天
        </p>

        <div className="checkin-title mt-4 inline-flex items-center gap-2 rounded-full bg-amber-50 border border-amber-200 px-4 py-2">
          <span className="text-lg" aria-hidden="true">⭐</span>
          <span className="text-base font-bold text-amber-600 tabular-nums">今日 +{t.stars} 颗</span>
          <span className="text-xs text-amber-700/70">共 {s.balance} 颗</span>
        </div>

        {celebration.awards.length > 0 ? (
          <ul className="mt-3 flex flex-wrap justify-center gap-1.5">
            {celebration.awards.map((a) => (
              <li key={a.key} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-700">
                {a.label} <span className="font-semibold text-amber-600">+{a.stars}⭐</span>
              </li>
            ))}
          </ul>
        ) : null}

        {t.q < CHECKIN_RULES.tiers[CHECKIN_RULES.tiers.length - 1] ? (
          <p className="mt-3 text-xs text-primary-600 font-medium">
            再做 {CHECKIN_RULES.tiers.find((n) => n > t.q)! - t.q} 题还能叠加 +1 星
          </p>
        ) : null}

        <button
          type="button"
          onClick={dismissCelebration}
          autoFocus
          className="mt-5 min-h-[48px] w-full rounded-xl bg-primary-600 px-5 py-3 text-base font-semibold text-white transition-colors hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
        >
          继续加油
        </button>
        <p className="mt-2 text-[11px] text-gray-400">
          达标 {base} 题即打卡 · 星星可在「我的」里看，攒够找家长兑换奖励
        </p>
      </div>
    </div>
  );
}
