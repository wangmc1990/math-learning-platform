'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useUser } from '@/lib/user';
import { CHECKIN_RULES, type FamilyChild, type Reward } from '@/lib/checkin-types';

type Overview = { children: FamilyChild[]; rewards: Reward[]; today: string };

function bjDayKey(offsetDays = 0): string {
  const d = new Date(Date.now() + 8 * 3600 * 1000 + offsetDays * 24 * 3600 * 1000);
  return d.toISOString().slice(0, 10);
}

function fmtTime(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  const bj = new Date(d.getTime() + 8 * 3600 * 1000);
  return `${pad(bj.getUTCMonth() + 1)}-${pad(bj.getUTCDate())} ${pad(bj.getUTCHours())}:${pad(bj.getUTCMinutes())}`;
}

const SUBJECT_LABEL: Record<string, string> = {
  math: '数学',
  history: '历史',
  geography: '地理',
  biology: '生物',
};

function subjectName(s: string): string {
  return SUBJECT_LABEL[s] || s;
}

export default function FamilyPage() {
  const { user, loading, refresh } = useUser();
  const [data, setData] = useState<Overview | null>(null);
  const [status, setStatus] = useState<'idle' | 'unauth' | 'forbidden' | 'error' | 'ok'>('idle');
  const [errMsg, setErrMsg] = useState('');
  const [busy, setBusy] = useState('');
  const [bindCode, setBindCode] = useState('');
  const [activating, setActivating] = useState(false);
  const [activateErr, setActivateErr] = useState('');
  const [newRewardLabel, setNewRewardLabel] = useState('');
  const [newRewardStars, setNewRewardStars] = useState('');
  const [newRewardNote, setNewRewardNote] = useState('');

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/family/overview', { credentials: 'same-origin', cache: 'no-store' });
      if (res.status === 401) {
        setStatus('unauth');
        return;
      }
      if (res.status === 403) {
        setStatus('forbidden');
        return;
      }
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const d = (await res.json()) as Overview;
      setData(d);
      setStatus('ok');
    } catch {
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      setStatus('unauth');
      return;
    }
    void load();
  }, [user, loading, load]);

  const act = useCallback(
    async (payload: Record<string, unknown>, okHint?: string) => {
      setBusy(String(payload.action || ''));
      setErrMsg('');
      try {
        const res = await fetch('/api/family/action', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify(payload),
        });
        const d = (await res.json().catch(() => ({}))) as { ok?: boolean; message?: string };
        if (!res.ok || !d.ok) {
          setErrMsg(d.message || '操作失败，请重试');
          return false;
        }
        await load();
        if (okHint) setErrMsg('');
        return true;
      } catch {
        setErrMsg('网络异常，操作失败');
        return false;
      } finally {
        setBusy('');
      }
    },
    [load]
  );

  const rewardOptions = useMemo<Reward[]>(() => data?.rewards || [], [data]);

  if (loading || status === 'idle') {
    return <div className="max-w-3xl mx-auto px-4 py-16 text-center text-gray-500">加载中…</div>;
  }

  if (status === 'unauth') {
    return (
      <div className="max-w-md mx-auto px-4 py-12 text-center">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h1 className="text-lg font-bold text-gray-900">家长看板</h1>
          <p className="mt-2 text-sm text-gray-500">请先用家长账号登录。</p>
          <Link
            href="/login"
            className="mt-5 inline-flex min-h-[48px] w-full items-center justify-center rounded-lg bg-primary-600 text-white font-semibold hover:bg-primary-700"
          >
            去登录
          </Link>
        </div>
      </div>
    );
  }

  if (status === 'forbidden') {
    return (
      <div className="max-w-md mx-auto px-4 py-12 text-center">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h1 className="text-lg font-bold text-gray-900">家长看板</h1>
          <p className="mt-2 text-sm text-gray-500">
            这个页面只有家长账号可以打开。孩子账号只能看到自己的学习记录。
          </p>
          <button
            type="button"
            disabled={activating}
            onClick={async () => {
              setActivating(true);
              setActivateErr('');
              try {
                const res = await fetch('/api/family/activate', { method: 'POST', credentials: 'same-origin' });
                if (!res.ok) throw new Error('HTTP ' + res.status);
                await refresh();
                await load();
              } catch {
                setActivateErr('开通失败，请稍后再试');
              } finally {
                setActivating(false);
              }
            }}
            className="mt-5 inline-flex min-h-[48px] w-full items-center justify-center rounded-lg bg-amber-500 text-white font-semibold hover:bg-amber-600 disabled:opacity-60"
          >
            {activating ? '开通中…' : '我是家长，开通家长看板'}
          </button>
          {activateErr ? <p className="mt-2 text-sm text-red-600">{activateErr}</p> : null}
          <p className="mt-2 text-xs text-gray-400">开通后即可用「孩子给的 6 位绑定码」绑定孩子</p>
          <Link href="/" className="mt-4 inline-flex min-h-[44px] items-center justify-center px-5 rounded-lg bg-primary-50 text-primary-700 font-medium">
            回首页
          </Link>
        </div>
      </div>
    );
  }

  if (status === 'error' || !data) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center text-gray-500">
        <p>家长看板加载失败，请检查网络后重试。</p>
        <button
          type="button"
          onClick={() => void load()}
          className="mt-3 min-h-[44px] px-5 rounded-lg bg-primary-600 text-white text-sm font-medium"
        >
          重新加载
        </button>
      </div>
    );
  }

  const yesterday = bjDayKey(-1);
  const today = bjDayKey(0);

  return (
    <div className="max-w-3xl mx-auto px-3 sm:px-6 py-4 sm:py-8 space-y-4 sm:space-y-5">
      {/* 顶部说明 */}
      <div className="bg-gradient-to-r from-amber-500 to-orange-500 rounded-2xl p-4 sm:p-5 text-white">
        <h1 className="text-lg sm:text-xl font-bold">家长看板</h1>
        <p className="mt-1 text-sm text-white/85 leading-relaxed">
          看孩子的学习数据、今日打卡和星星；奖励兑换由你确认。孩子账号看不到这个页面。
        </p>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <span className="rounded-full bg-white/20 px-2.5 py-1">今日 {today}</span>
          <span className="rounded-full bg-white/20 px-2.5 py-1">作业量 7 / 14 / 21 题叠加</span>
          <span className="rounded-full bg-white/20 px-2.5 py-1">每天最多 {CHECKIN_RULES.dailyCap} 星</span>
        </div>
      </div>

      {/* 绑定孩子 */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 sm:p-5">
        <h2 className="text-sm font-semibold text-gray-900">绑定孩子账号</h2>
        <p className="text-xs text-gray-500 mt-1 leading-relaxed">
          让孩子登录后在「我的」页点「生成家长绑定码」，把屏幕上 6 位数字填在这里（10 分钟内有效，只能用一次）。
        </p>
        <div className="mt-3 flex flex-col sm:flex-row gap-2">
          <input
            value={bindCode}
            onChange={(e) => setBindCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            inputMode="numeric"
            placeholder="孩子的 6 位绑定码"
            aria-label="孩子的 6 位绑定码"
            maxLength={6}
            className="flex-1 min-h-[44px] px-3 rounded-lg border border-gray-200 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-900 tracking-widest"
          />
          <button
            type="button"
            disabled={busy === 'bindCode' || bindCode.length !== 6}
            onClick={async () => {
              const ok = await act({ action: 'bindCode', code: bindCode });
              if (ok) setBindCode('');
            }}
            className="min-h-[44px] px-5 rounded-lg bg-primary-600 text-white text-sm font-semibold disabled:opacity-50 hover:bg-primary-700"
          >
            {busy === 'bindCode' ? '绑定中…' : '绑定'}
          </button>
        </div>
      </div>

      {errMsg ? (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {errMsg}
        </div>
      ) : null}

      {data.children.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 text-center text-sm text-gray-500">
          还没有绑定孩子账号。在上面输入用户名绑定后，这里会显示孩子的学习数据。
        </div>
      ) : (
        data.children.map((c) => (
          <ChildCard
            key={c.id}
            child={c}
            rewards={rewardOptions}
            busy={busy}
            yesterday={yesterday}
            today={today}
            act={act}
          />
        ))
      )}

      {/* 奖励清单管理 */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 sm:p-5">
        <h2 className="text-base font-semibold text-gray-900">奖励清单</h2>
        <p className="text-xs text-gray-500 mt-1">
          星星攒够后由你在这里（孩子的卡片里）确认兑换。清单可以自己改：加一个“实际的”奖励，或删掉不合适的。
        </p>
        <ul className="mt-3 space-y-1.5">
          {data.rewards.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-3 rounded-lg border border-gray-100 px-3 py-2 text-sm">
              <div className="min-w-0">
                <div className="font-medium text-gray-900 break-anywhere">{r.label}</div>
                {r.note ? <div className="text-xs text-gray-500 break-anywhere">{r.note}</div> : null}
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="font-bold text-amber-600 tabular-nums">{r.stars} ⭐</span>
                <button
                  type="button"
                  disabled={busy === 'removeReward'}
                  onClick={() => void act({ action: 'removeReward', id: r.id })}
                  className="min-h-[36px] px-2.5 rounded-md text-xs text-gray-500 hover:bg-gray-100"
                >
                  删除
                </button>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-[1fr_90px_1fr_auto] gap-2">
          <input
            value={newRewardLabel}
            onChange={(e) => setNewRewardLabel(e.target.value)}
            placeholder="新奖励，如：一辆想买的滑板"
            aria-label="新奖励名称"
            className="min-h-[44px] px-3 rounded-lg border border-gray-200 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm text-gray-900"
          />
          <input
            value={newRewardStars}
            onChange={(e) => setNewRewardStars(e.target.value.replace(/[^\d]/g, ''))}
            placeholder="星数"
            inputMode="numeric"
            aria-label="需要的星数"
            className="min-h-[44px] px-3 rounded-lg border border-gray-200 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm text-gray-900"
          />
          <input
            value={newRewardNote}
            onChange={(e) => setNewRewardNote(e.target.value)}
            placeholder="备注（可选）"
            aria-label="奖励备注"
            className="min-h-[44px] px-3 rounded-lg border border-gray-200 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm text-gray-900"
          />
          <button
            type="button"
            disabled={busy === 'addReward' || !newRewardLabel.trim() || !newRewardStars}
            onClick={async () => {
              const ok = await act({
                action: 'addReward',
                label: newRewardLabel.trim(),
                stars: Number(newRewardStars),
                note: newRewardNote.trim() || undefined,
              });
              if (ok) {
                setNewRewardLabel('');
                setNewRewardStars('');
                setNewRewardNote('');
              }
            }}
            className="min-h-[44px] px-4 rounded-lg bg-primary-600 text-white text-sm font-semibold disabled:opacity-50 hover:bg-primary-700"
          >
            添加
          </button>
        </div>
      </div>

      <p className="text-xs leading-relaxed text-gray-400 px-1">
        打卡规则：每天做满 7 题打上卡（+1 星），做到 14 题再 +1 星，做到 21 题再 +1 星；当天首次开窍一个数学母题 +2 星；
        错题重做答对 +1 星（每天最多 2 题）；单组 ≥8 题全对 +1 星；连续打卡 7 天 +5 星、30 天 +20 星。每天最多 {CHECKIN_RULES.dailyCap} 颗星（连续奖励另计）。
        孩子断签可以在这里豁免 / 补签一天：当天不算星星，但连续天数不会断。
      </p>
    </div>
  );
}

/* ======================= 单个孩子的卡片 ======================= */

function ChildCard({
  child: c,
  rewards,
  busy,
  yesterday,
  today,
  act,
}: {
  child: FamilyChild;
  rewards: Reward[];
  busy: string;
  yesterday: string;
  today: string;
  act: (payload: Record<string, unknown>) => Promise<boolean>;
}) {
  const s = c.checkin;
  const t = s.todayStatus;
  const [exDate, setExDate] = useState(yesterday);
  const [exNote, setExNote] = useState('');
  const [rewardId, setRewardId] = useState('');
  const [confirmUnbind, setConfirmUnbind] = useState(false);

  const selectedReward = rewards.find((r) => r.id === rewardId) || null;
  const enough = selectedReward ? s.balance >= selectedReward.stars : false;
  const exemptOnDate = Boolean(s.week.find((d) => d.date === exDate)?.exempt);

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 sm:p-5 space-y-4">
      {/* 孩子信息 */}
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-full bg-primary-600 text-white text-lg font-bold flex items-center justify-center flex-shrink-0">
          {c.nickname.slice(0, 1)}
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-base font-bold text-gray-900 truncate">{c.nickname}</div>
          <div className="text-xs text-gray-500">@{c.username} · 已学习 {c.stats.days} 天</div>
        </div>
        <button
          type="button"
          onClick={async () => {
            if (!confirmUnbind) {
              setConfirmUnbind(true);
              return;
            }
            await act({ action: 'unbind', childId: c.id });
          }}
          className={`flex-shrink-0 min-h-[36px] px-2.5 rounded-md text-xs ${
            confirmUnbind ? 'bg-red-50 text-red-600 font-semibold' : 'text-gray-400 hover:bg-gray-100'
          }`}
        >
          {confirmUnbind ? '再点一次解绑' : '解绑'}
        </button>
      </div>

      {/* 今日打卡 */}
      <div className={`rounded-xl border p-3 sm:p-4 ${t.checked ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50/60 border-amber-200'}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm font-semibold text-gray-900">
            今日打卡：
            {t.exempt ? (
              <span className="text-sky-600">已豁免 / 补签</span>
            ) : t.checked ? (
              <span className="text-emerald-600">已完成 ✓</span>
            ) : (
              <span className="text-amber-600">未完成（还差 {Math.max(0, CHECKIN_RULES.tiers[0] - t.q)} 题）</span>
            )}
            <span className="ml-2 font-normal text-gray-600">
              做 {t.q} 题 · +{t.stars} ⭐
            </span>
          </div>
          <div className="text-xs text-gray-600">
            连续 <span className="font-bold text-primary-600 tabular-nums">{s.streak}</span> 天 · 本周 {s.weekStars} ⭐
          </div>
        </div>

        <div className="mt-2.5 grid grid-cols-7 gap-1">
          {s.week.map((d) => (
            <div
              key={d.date}
              className={`rounded-lg py-1.5 text-center text-[11px] border ${
                d.exempt
                  ? 'bg-sky-50 border-sky-200 text-sky-700'
                  : d.checked
                    ? 'bg-white border-emerald-300 text-emerald-700'
                    : d.future
                      ? 'bg-white/40 border-dashed border-gray-200 text-gray-300'
                      : 'bg-white/60 border-gray-200 text-gray-400'
              }`}
              title={`${d.date}${d.exempt ? ' 豁免/补签' : d.checked ? ` 已打卡 +${d.stars}⭐` : ''}`}
            >
              <div className="font-semibold">{d.label.slice(1)}</div>
              <div>{d.exempt ? '免' : d.checked ? '✓' : '·'}</div>
            </div>
          ))}
        </div>

        {t.raw.length > 0 ? (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {t.raw.map((r) => (
              <span key={r.key} className="rounded-full bg-white px-2 py-0.5 text-[11px] text-gray-700 border border-gray-100">
                {r.label} <span className="font-semibold text-amber-600">+{r.stars}⭐</span>
              </span>
            ))}
          </div>
        ) : null}
      </div>

      {/* 星星与数据 */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
        <div className="rounded-lg bg-amber-50 py-2">
          <div className="text-lg font-bold text-amber-600 tabular-nums">⭐ {s.balance}</div>
          <div className="text-[11px] text-amber-700/70 mt-0.5">可用星星</div>
        </div>
        <div className="rounded-lg bg-gray-50 py-2">
          <div className="text-lg font-bold text-gray-900 tabular-nums">{c.stats.total}</div>
          <div className="text-[11px] text-gray-500 mt-0.5">累计做题</div>
        </div>
        <div className="rounded-lg bg-gray-50 py-2">
          <div className="text-lg font-bold text-gray-900 tabular-nums">{c.stats.accuracy}%</div>
          <div className="text-[11px] text-gray-500 mt-0.5">正确率</div>
        </div>
        <div className="rounded-lg bg-gray-50 py-2">
          <div className="text-lg font-bold text-gray-900 tabular-nums">{c.kaiqiaoCount}/{c.topicTotal}</div>
          <div className="text-[11px] text-gray-500 mt-0.5">已开窍母题</div>
        </div>
      </div>

      {/* 目标 */}
      <div>
        <div className="text-xs font-medium text-gray-500 mb-1.5">长期目标</div>
        <div className="space-y-1.5">
          <GoalRow
            label={`连续打卡 21 天（进度 ${Math.min(c.goals.streakMonth.current, c.goals.streakMonth.target)}/${c.goals.streakMonth.target} 天）`}
            done={c.goals.streakMonth.done}
            pct={Math.min(100, Math.round((c.goals.streakMonth.current / c.goals.streakMonth.target) * 100))}
          />
          <GoalRow label={`数学母题全部开窍（${c.kaiqiaoCount}/${c.topicTotal}）`} done={c.goals.kaiqiaoAll.done} pct={Math.round((c.kaiqiaoCount / Math.max(1, c.topicTotal)) * 100)} />
          <GoalRow label={`七~九年级初中 ${c.juniorTotal} 个母题全开窍（${c.juniorKaiqiaoCount}/${c.juniorTotal}）`} done={c.goals.juniorAll.done} pct={Math.round((c.juniorKaiqiaoCount / Math.max(1, c.juniorTotal)) * 100)} />
          <GoalRow label={`综合学科错题清零（现在 ${c.wrongCount} 道错题）`} done={c.goals.wrongZero.done} />
        </div>
      </div>

      {/* 兑换奖励 */}
      <div className="rounded-xl border border-gray-100 p-3">
        <div className="text-sm font-semibold text-gray-900">兑换奖励（扣星，需你确认）</div>
        <div className="mt-2 flex flex-col sm:flex-row gap-2">
          <select
            value={rewardId}
            onChange={(e) => setRewardId(e.target.value)}
            aria-label="选择奖励"
            className="flex-1 min-h-[44px] px-3 rounded-lg border border-gray-200 bg-gray-50 text-sm text-gray-900"
          >
            <option value="">选一个奖励…</option>
            {rewards.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}（{r.stars}⭐）
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={busy === 'redeem' || !selectedReward || !enough}
            onClick={async () => {
              if (!selectedReward) return;
              const ok = await act({ action: 'redeem', childId: c.id, rewardId: selectedReward.id });
              if (ok) setRewardId('');
            }}
            className="min-h-[44px] px-4 rounded-lg bg-amber-500 text-white text-sm font-semibold disabled:opacity-40 hover:bg-amber-600"
          >
            {selectedReward && !enough ? `还差 ${selectedReward.stars - s.balance} ⭐` : '确认兑换'}
          </button>
        </div>
        {s.ledger.length > 0 ? (
          <ul className="mt-2 space-y-1 text-xs text-gray-600">
            {s.ledger.slice(0, 5).map((l, i) => (
              <li key={`${l.at}-${i}`} className="flex justify-between gap-2">
                <span className="min-w-0 break-anywhere">{fmtTime(l.at)} 兑换：{l.label}</span>
                <span className="flex-shrink-0 text-rose-500 font-semibold tabular-nums">-{l.stars}⭐</span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      {/* 豁免 / 补签 */}
      <div className="rounded-xl border border-gray-100 p-3">
        <div className="text-sm font-semibold text-gray-900">豁免 / 补签某一天</div>
        <p className="text-xs text-gray-500 mt-0.5">生病、考试等没打卡的情况，豁免当天：不加星，但连续打卡不断。</p>
        <div className="mt-2 flex flex-col sm:flex-row gap-2">
          <input
            type="date"
            value={exDate}
            max={today}
            onChange={(e) => setExDate(e.target.value)}
            aria-label="选择日期"
            className="min-h-[44px] px-3 rounded-lg border border-gray-200 bg-gray-50 text-sm text-gray-900"
          />
          <input
            value={exNote}
            onChange={(e) => setExNote(e.target.value)}
            placeholder="原因（可选），如：发烧"
            aria-label="豁免原因"
            className="flex-1 min-h-[44px] px-3 rounded-lg border border-gray-200 bg-gray-50 text-sm text-gray-900"
          />
          <button
            type="button"
            disabled={busy === 'exempt' || !exDate}
            onClick={() => act({ action: 'exempt', childId: c.id, date: exDate, on: true, note: exNote.trim() || undefined })}
            className="min-h-[44px] px-4 rounded-lg bg-primary-600 text-white text-sm font-semibold disabled:opacity-50 hover:bg-primary-700"
          >
            {exemptOnDate ? '已豁免 · 再次点保存' : '豁免这一天'}
          </button>
        </div>
        {exemptOnDate ? (
          <button
            type="button"
            onClick={() => act({ action: 'exempt', childId: c.id, date: exDate, on: false })}
            className="mt-2 text-xs text-sky-600 hover:underline"
          >
            取消 {exDate} 的豁免
          </button>
        ) : null}
      </div>

      {/* 薄弱单元 */}
      {c.weakUnits.length > 0 ? (
        <div>
          <div className="text-xs font-medium text-gray-500 mb-1.5">薄弱单元（正确率低于 75%）</div>
          <ul className="space-y-1 text-sm">
            {c.weakUnits.map((w) => (
              <li key={`${w.subject}|${w.grade}|${w.term}|${w.unit}`} className="flex items-center justify-between gap-2 text-gray-700">
                <span className="min-w-0 break-anywhere">
                  {subjectName(w.subject)} · {w.grade}年级{w.term}册 · {w.unit}
                </span>
                <span className="flex-shrink-0 text-xs font-semibold text-red-500 tabular-nums">
                  {w.accuracy}% ({w.correct}/{w.total})
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {/* 最近作答 */}
      {c.recent.length > 0 ? (
        <div>
          <div className="text-xs font-medium text-gray-500 mb-1.5">最近作答</div>
          <ul className="space-y-1 text-xs">
            {c.recent.map((r, i) => (
              <li key={`${r.at}-${i}`} className="flex items-start gap-2 text-gray-600">
                <span className={`mt-0.5 flex-shrink-0 font-bold ${r.correct ? 'text-emerald-600' : 'text-red-500'}`}>
                  {r.correct ? '✓' : '✗'}
                </span>
                <span className="min-w-0 flex-1 break-anywhere">
                  {r.module === 'math' ? `数学 · ${r.unit}` : r.stem || `${subjectName(r.subject)} · ${r.unit}`}
                </span>
                <span className="flex-shrink-0 text-gray-400 tabular-nums">{fmtTime(r.at)}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {/* 错题 */}
      {c.wrong.length > 0 ? (
        <div>
          <div className="text-xs font-medium text-gray-500 mb-1.5">错题本（最近 {c.wrong.length} 道，共 {c.wrongCount} 道）</div>
          <ul className="space-y-1 text-xs text-gray-600">
            {c.wrong.slice(0, 5).map((w) => (
              <li key={w.id} className="break-anywhere">
                <span className="text-gray-400 mr-1">{subjectName(w.subject)} · {w.unit}</span>
                {w.stem}
              </li>
            ))}
          </ul>
        </div>
      ) : c.stats.total > 0 ? (
        <div className="text-xs text-emerald-600">错题本是空的，综合学科错题已清零。</div>
      ) : null}
    </div>
  );
}

function GoalRow({ label, done, pct }: { label: string; done: boolean; pct?: number }) {
  return (
    <div>
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className={done ? 'text-emerald-700 font-semibold' : 'text-gray-600'}>
          {done ? '✓ ' : ''}
          {label}
        </span>
        {done ? <span className="flex-shrink-0 text-emerald-600 font-semibold">已达成</span> : null}
      </div>
      {typeof pct === 'number' && !done ? (
        <div className="mt-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div className="h-full bg-primary-500 rounded-full" style={{ width: `${pct}%` }} />
        </div>
      ) : null}
    </div>
  );
}
