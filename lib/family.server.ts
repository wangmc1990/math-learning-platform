import { loadBank } from './bank.server';
import {
  childrenOf,
  getCheckinSummary,
  getParentRewards,
  isParentUser,
} from './checkin.server';
import { calcStreak, dayKey, findUserById, getKaiqiao, getStats, getUserStates, libraryForUser } from './store.server';
import { topics } from './topics';
import type { FamilyChild, Reward } from './checkin-types';

/** 家长看板：把所有孩子的学习数据 + 打卡/星星汇总成一份 */
export function buildFamilyOverview(parentId: string): {
  children: FamilyChild[];
  rewards: Reward[];
  today: string;
} {
  const bank = loadBank();
  const stemById = new Map<string, string>();
  for (const q of bank) stemById.set(q.id, q.stem);
  const today = dayKey();
  const children: FamilyChild[] = [];

  for (const childId of childrenOf(parentId)) {
    const u = findUserById(childId);
    if (!u) continue;
    const stats = getStats(u.id);
    const states = getUserStates(u.id);
    let wrongCount = 0;
    for (const s of Object.values(states)) if (s.wrong) wrongCount += 1;

    const lib = libraryForUser(u.id);
    const wrong = lib.wrong.slice(0, 10).map((w) => ({
      id: w.id,
      subject: w.subject,
      unit: w.unit,
      stem: (w.stem || '').slice(0, 80),
      count: w.count,
      lastAt: w.lastAt,
    }));

    const weakUnits = Object.values(stats.byUnit)
      .filter((x) => x.total >= 3 && x.subject !== 'math' && x.correct / x.total < 0.75)
      .map((x) => ({ ...x, accuracy: Math.round((x.correct / x.total) * 100) }))
      .sort((a, b) => a.accuracy - b.accuracy)
      .slice(0, 3);

    const recent = stats.recent.slice(0, 6).map((r) => ({
      at: r.at,
      module: r.module,
      subject: r.subject,
      unit: r.unit,
      correct: r.correct,
      stem: r.module === 'subject' ? (stemById.get(r.qid) || '').slice(0, 60) : '',
    }));

    const checkin = getCheckinSummary(u.id);
    const kq = getKaiqiao(u.id);
    let kaiqiaoCount = 0;
    let juniorKaiqiaoCount = 0;
    let juniorTotal = 0;
    for (const t of topics) {
      if (kq[t.id]) kaiqiaoCount += 1;
      if (t.grade.some((g) => g >= 7)) {
        juniorTotal += 1;
        if (kq[t.id]) juniorKaiqiaoCount += 1;
      }
    }

    children.push({
      id: u.id,
      username: u.username,
      nickname: u.nickname,
      createdAt: u.createdAt,
      checkin,
      stats: {
        total: stats.total,
        correct: stats.correct,
        accuracy: stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0,
        days: Object.keys(stats.byDay).length,
        streak: calcStreak(stats.byDay),
        today: stats.byDay[today] || 0,
        bySubject: stats.bySubject,
      },
      kaiqiaoCount,
      juniorKaiqiaoCount,
      juniorTotal,
      topicTotal: topics.length,
      wrongCount,
      wrong,
      weakUnits,
      recent,
      goals: {
        streakMonth: {
          target: 21,
          current: checkin.streak,
          done: checkin.streak >= 21,
        },
        kaiqiaoAll: { done: kaiqiaoCount >= topics.length },
        juniorAll: { done: juniorTotal > 0 && juniorKaiqiaoCount >= juniorTotal },
        wrongZero: { done: wrongCount === 0 && stats.total > 0 },
      },
    });
  }

  return { children, rewards: getParentRewards(parentId), today };
}

export { isParentUser };
