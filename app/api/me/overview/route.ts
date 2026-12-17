import { NextRequest, NextResponse } from 'next/server';
import { loadBank } from '@/lib/bank.server';
import { calcStreak, dayKey, getPrefs, getStats, getUserStates, toPublicUser } from '@/lib/store.server';
import { currentUser, jsonError } from '@/lib/api.server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** 「我的」页数据：真实学习进度汇总 */
export async function GET(req: NextRequest) {
  const user = currentUser(req);
  if (!user) return jsonError(401, 'unauthorized', '请先登录');
  try {
    const stats = getStats(user.id);
    const bank = loadBank();
    const bankBySubject: Record<string, number> = {};
    const bankByGT: Record<string, number> = {};
    const stemById = new Map<string, string>();
    for (const q of bank) {
      bankBySubject[q.subject] = (bankBySubject[q.subject] || 0) + 1;
      const k = `${q.subject}|${q.grade}|${q.term}`;
      bankByGT[k] = (bankByGT[k] || 0) + 1;
      stemById.set(q.id, q.stem);
    }
    const states = getUserStates(user.id);
    let favCount = 0;
    let wrongCount = 0;
    for (const s of Object.values(states)) {
      if (s.fav) favCount += 1;
      if (s.wrong) wrongCount += 1;
    }
    const prefs = getPrefs(user.id);
    const today = stats.byDay[dayKey()] || 0;
    const days = Object.keys(stats.byDay).length;
    const accuracy = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;

    const weakUnits = Object.values(stats.byUnit)
      .filter((u) => u.total >= 3 && u.subject !== 'math' && u.correct / u.total < 0.75)
      .map((u) => ({ ...u, accuracy: Math.round((u.correct / u.total) * 100) }))
      .sort((a, b) => a.accuracy - b.accuracy)
      .slice(0, 3);

    const recent = stats.recent.slice(0, 12).map((r) => ({
      ...r,
      stem: r.module === 'subject' ? (stemById.get(r.qid) || '').slice(0, 70) : '',
    }));

    return NextResponse.json({
      user: toPublicUser(user),
      stats: {
        total: stats.total,
        correct: stats.correct,
        accuracy,
        days,
        streak: calcStreak(stats.byDay),
        today,
      },
      bySubject: stats.bySubject,
      byGT: stats.byGT,
      bank: { total: bank.length, bySubject: bankBySubject, byGT: bankByGT },
      favCount,
      wrongCount,
      lastConfig: prefs.lastConfig || null,
      weakUnits,
      recent,
    });
  } catch (e) {
    console.error('[me/overview]', e);
    return jsonError(500, 'internal_error', '读取失败');
  }
}
