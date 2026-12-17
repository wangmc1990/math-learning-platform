import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { dayKey } from './store.server';
import { topics } from './topics';
import {
  BASE_Q,
  CHECKIN_RULES,
  DEFAULT_REWARDS,
  type CheckinDaySummary,
  type CheckinEventDetail,
  type CheckinLedger,
  type CheckinSummary,
  type CheckinWeekDay,
  type Reward,
  type StarItem,
} from './checkin-types';

/**
 * 每日打卡 + 星星（服务端，data/store/checkin.json）
 * 以及家长看板配置（data/store/family.json）
 *
 * 所有写操作都是「读文件 → 改内存 → 临时文件 rename」，单进程同步写。
 */

/* ======================= 文件读写 ======================= */

function storeDir(): string {
  return path.join(process.cwd(), 'data', 'store');
}

function readJson<T>(name: string, fallback: T): T {
  try {
    return JSON.parse(fs.readFileSync(path.join(storeDir(), name), 'utf8')) as T;
  } catch {
    return fallback;
  }
}

function writeJson(name: string, data: unknown) {
  const p = path.join(storeDir(), name);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  const tmp = `${p}.tmp-${process.pid}-${crypto.randomBytes(4).toString('hex')}`;
  fs.writeFileSync(tmp, JSON.stringify(data), 'utf8');
  fs.renameSync(tmp, p);
}

/* ======================= 日期工具（北京时间 key） ======================= */

export function shiftDay(key: string, delta: number): string {
  const d = new Date(`${key}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}

export function isValidDateKey(s: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(new Date(`${s}T00:00:00Z`).getTime());
}

const WEEK_LABELS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

/** 本周（周一起）7 天的日期 key */
export function weekKeys(today: string): string[] {
  const d = new Date(`${today}T00:00:00Z`);
  const dow = (d.getUTCDay() + 6) % 7; // 周一 = 0
  const mon = shiftDay(today, -dow);
  return Array.from({ length: 7 }, (_, i) => shiftDay(mon, i));
}

/* ======================= 打卡数据 ======================= */

export type DayRec = {
  qids: string[];
  total: number;
  correct: number;
  kaiqiao: string[];
  wrongRedo: string[];
  perfect?: boolean;
};

export type CheckinUser = {
  days: Record<string, DayRec>;
  /** 家长豁免 / 补签：dayKey -> 记录 */
  exempt?: Record<string, { at: string; note?: string }>;
  /** 连续打卡里程碑奖励 */
  bonusLog?: Array<{ milestone: number; date: string; stars: number }>;
  /** 已兑换奖励（扣星） */
  spent?: CheckinLedger[];
};

type CheckinFile = Record<string, CheckinUser>;

function emptyDay(): DayRec {
  return { qids: [], total: 0, correct: 0, kaiqiao: [], wrongRedo: [] };
}

function normalizeDay(d: Partial<DayRec> | undefined): DayRec {
  return {
    qids: Array.isArray(d?.qids) ? d.qids : [],
    total: typeof d?.total === 'number' ? d.total : 0,
    correct: typeof d?.correct === 'number' ? d.correct : 0,
    kaiqiao: Array.isArray(d?.kaiqiao) ? d.kaiqiao : [],
    wrongRedo: Array.isArray(d?.wrongRedo) ? d.wrongRedo : [],
    perfect: Boolean(d?.perfect),
  };
}

function nowIso(): string {
  return new Date().toISOString();
}

function dayQualifies(u: CheckinUser, key: string): boolean {
  const d = u.days?.[key];
  if (d && Array.isArray(d.qids) && d.qids.length >= BASE_Q) return true;
  if (u.exempt && u.exempt[key]) return true;
  return false;
}

type RawEval = {
  q: number;
  total: number;
  correct: number;
  accuracy: number;
  raw: StarItem[];
  rawSum: number;
  stars: number;
  capped: boolean;
  checked: boolean;
  full: boolean;
};

function evalDay(d: Partial<DayRec> | undefined): RawEval {
  const q = Array.isArray(d?.qids) ? d.qids.length : 0;
  const total = typeof d?.total === 'number' ? d.total : 0;
  const correct = typeof d?.correct === 'number' ? d.correct : 0;
  const accuracy = total > 0 ? correct / total : 0;
  const raw: StarItem[] = [];
  const tiers = CHECKIN_RULES.tiers;
  tiers.forEach((need, i) => {
    if (q >= need) {
      raw.push({
        key: `tier${i}`,
        label: i === 0 ? `基础打卡（做满 ${need} 题）` : `作业量叠加第 ${i + 1} 档（${need} 题）`,
        stars: 1,
      });
    }
  });
  const full = q >= tiers[tiers.length - 1];
  const k = Array.isArray(d?.kaiqiao) ? d.kaiqiao : [];
  if (k.length > 0) {
    raw.push({ key: 'kaiqiao', label: `开窍 ${k.length} 个母题`, stars: k.length * CHECKIN_RULES.kaiqiaoStars });
  }
  const redo = Math.min(CHECKIN_RULES.redoCap, Array.isArray(d?.wrongRedo) ? d.wrongRedo.length : 0);
  if (redo > 0) {
    raw.push({ key: 'wrongRedo', label: `错题重做答对 ${redo} 题`, stars: redo });
  }
  if (d?.perfect) {
    raw.push({ key: 'perfect', label: `一组全对（≥${CHECKIN_RULES.perfectMin} 题）`, stars: 1 });
  }
  const rawSum = raw.reduce((a, b) => a + b.stars, 0);
  const stars = Math.min(CHECKIN_RULES.dailyCap, rawSum);
  return { q, total, correct, accuracy, raw, rawSum, stars, capped: rawSum > stars, checked: q >= BASE_Q, full };
}

function calcStreak(u: CheckinUser, today: string): { streak: number; start: string | null } {
  let cursor = today;
  if (!dayQualifies(u, cursor)) cursor = shiftDay(cursor, -1);
  let streak = 0;
  let start: string | null = null;
  for (let i = 0; i < 400; i++) {
    if (dayQualifies(u, cursor)) {
      streak += 1;
      start = cursor;
      cursor = shiftDay(cursor, -1);
    } else {
      break;
    }
  }
  return { streak, start };
}

/** 连续 7 / 30 天奖励：同一段连续期内只发一次；返回是否有改动 */
function applyBonuses(u: CheckinUser, today: string): boolean {
  const { streak, start } = calcStreak(u, today);
  if (!start) return false;
  const log = (u.bonusLog ||= []);
  let changed = false;
  for (const b of CHECKIN_RULES.streakBonuses) {
    if (streak >= b.days) {
      const already = log.some((e) => e.milestone === b.days && e.date >= start);
      if (!already) {
        log.push({ milestone: b.days, date: today, stars: b.stars });
        changed = true;
      }
    }
  }
  return changed;
}

function reloadUser(file: CheckinFile, userId: string): CheckinUser {
  const u = (file[userId] ||= { days: {} });
  if (!u.days || typeof u.days !== 'object') u.days = {};
  return u;
}

function buildSummary(u: CheckinUser, userId: string, today: string): CheckinSummary {
  const days = u.days || {};
  for (const k of Object.keys(days)) {
    days[k] = normalizeDay(days[k]);
  }
  const ev = evalDay(days[today]);
  const exemptToday = Boolean(u.exempt && u.exempt[today]);
  const todayStatus: CheckinDaySummary = {
    date: today,
    q: ev.q,
    total: ev.total,
    correct: ev.correct,
    accuracy: Math.round(ev.accuracy * 100),
    checked: ev.checked || exemptToday,
    full: ev.full,
    stars: exemptToday && ev.stars === 0 ? 0 : ev.stars,
    raw: ev.raw,
    capped: ev.capped,
    exempt: exemptToday,
  };

  let earned = 0;
  for (const [k, d] of Object.entries(days)) earned += evalDay(d).stars;
  const bonuses = (u.bonusLog || []).filter((b) => b && typeof b.stars === 'number');
  earned += bonuses.reduce((a, b) => a + b.stars, 0);
  const ledger = (u.spent || []).filter((s) => s && typeof s.stars === 'number').slice().sort((a, b) => (a.at < b.at ? 1 : -1));
  const spent = ledger.reduce((a, b) => a + b.stars, 0);

  const wk = weekKeys(today);
  const week: CheckinWeekDay[] = wk.map((date, i) => {
    const ex = Boolean(u.exempt && u.exempt[date]);
    const d = days[date];
    const q = d ? d.qids.length : 0;
    const e = evalDay(d);
    return {
      date,
      weekday: i,
      label: WEEK_LABELS[i],
      checked: q >= BASE_Q || ex,
      stars: e.stars,
      exempt: ex,
      future: date > today,
      isToday: date === today,
    };
  });
  const weekStars = week.reduce((a, b) => a + b.stars, 0);
  const { streak } = calcStreak(u, today);

  let kaiqiaoCount = 0;
  try {
    // 延迟 require，避免循环依赖
    const kq = readJson<Record<string, Record<string, string>>>('kaiqiao.json', {})[userId] || {};
    for (const t of topics) if (kq[t.id]) kaiqiaoCount += 1;
  } catch {
    kaiqiaoCount = 0;
  }

  return {
    today,
    todayStatus,
    balance: earned - spent,
    earned,
    spent,
    streak,
    week,
    weekStars,
    bonuses: bonuses.map((b) => ({ milestone: b.milestone, date: b.date, stars: b.stars })),
    ledger: ledger.slice(0, 20),
    kaiqiaoCount,
    topicTotal: topics.length,
  };
}

function diffAwards(before: StarItem[], after: StarItem[]): StarItem[] {
  const out: StarItem[] = [];
  for (const a of after) {
    const b = before.find((x) => x.key === a.key);
    if (!b) {
      out.push(a);
    } else if (a.stars > b.stars) {
      const delta = a.stars - b.stars;
      let label = a.label;
      if (a.key === 'kaiqiao') label = `新开窍 ${delta / CHECKIN_RULES.kaiqiaoStars} 个母题`;
      if (a.key === 'wrongRedo') label = `错题重做又答对 ${delta} 题`;
      out.push({ key: a.key, label, stars: delta });
    }
  }
  return out;
}

export function getCheckinSummary(userId: string): CheckinSummary {
  const file = readJson<CheckinFile>('checkin.json', {});
  const today = dayKey();
  const u = reloadUser(file, userId);
  if (applyBonuses(u, today)) writeJson('checkin.json', file);
  return buildSummary(u, userId, today);
}

export type CheckinEventResult = CheckinEventDetail & { justCompleted: boolean; newAwards: StarItem[] };

/** 记录一次作答（综合学科 / 数学练习）对当天打卡的影响 */
export function noteAttempt(userId: string, rec: { qid: string; correct: boolean; wasWrong?: boolean }): CheckinEventResult {
  const file = readJson<CheckinFile>('checkin.json', {});
  const u = reloadUser(file, userId);
  const today = dayKey();
  const day = (u.days[today] = normalizeDay(u.days[today]));
  const before = evalDay(day);
  const wasChecked = dayQualifies(u, today);

  const qid = String(rec.qid || '').slice(0, 120);
  if (qid && !day.qids.includes(qid)) day.qids.push(qid);
  day.total += 1;
  if (rec.correct) day.correct += 1;
  if (rec.correct && rec.wasWrong && qid && !day.wrongRedo.includes(qid)) day.wrongRedo.push(qid);

  applyBonuses(u, today);
  const after = evalDay(day);
  const justCompleted = !wasChecked && dayQualifies(u, today);
  const newAwards = diffAwards(before.raw, after.raw);
  writeJson('checkin.json', file);
  const summary = buildSummary(u, userId, today);
  return { checkin: summary, justCompleted, newAwards };
}

/** 首次开窍一个母题 → 当天 +2 星 */
export function noteKaiqiao(userId: string, topicId: string): CheckinEventResult {
  const file = readJson<CheckinFile>('checkin.json', {});
  const u = reloadUser(file, userId);
  const today = dayKey();
  const day = (u.days[today] = normalizeDay(u.days[today]));
  const before = evalDay(day);
  const wasChecked = dayQualifies(u, today);
  if (topicId && !day.kaiqiao.includes(topicId)) day.kaiqiao.push(topicId);
  applyBonuses(u, today);
  const after = evalDay(day);
  const justCompleted = !wasChecked && dayQualifies(u, today);
  const newAwards = diffAwards(before.raw, after.raw);
  writeJson('checkin.json', file);
  const summary = buildSummary(u, userId, today);
  return { checkin: summary, justCompleted, newAwards };
}

/** 一组 ≥8 题全对 → 当天 +1 星（每天 1 次） */
export function markPerfectGroup(userId: string): CheckinEventResult {
  const file = readJson<CheckinFile>('checkin.json', {});
  const u = reloadUser(file, userId);
  const today = dayKey();
  const day = (u.days[today] = normalizeDay(u.days[today]));
  const before = evalDay(day);
  const wasChecked = dayQualifies(u, today);
  day.perfect = true;
  applyBonuses(u, today);
  const after = evalDay(day);
  const justCompleted = !wasChecked && dayQualifies(u, today);
  const newAwards = diffAwards(before.raw, after.raw);
  writeJson('checkin.json', file);
  const summary = buildSummary(u, userId, today);
  return { checkin: summary, justCompleted, newAwards };
}

/** 家长豁免 / 补签某一天（抵消断签，当天视为已打卡但不加星） */
export function setExempt(userId: string, date: string, on: boolean, note?: string): CheckinSummary | null {
  if (!isValidDateKey(date)) return null;
  const today = dayKey();
  if (date > today) return null;
  if (date < shiftDay(today, -120)) return null;
  const file = readJson<CheckinFile>('checkin.json', {});
  const u = reloadUser(file, userId);
  u.exempt ||= {};
  if (on) {
    u.exempt[date] = { at: nowIso(), note: note ? String(note).slice(0, 40) : undefined };
  } else {
    delete u.exempt[date];
  }
  applyBonuses(u, today);
  writeJson('checkin.json', file);
  return buildSummary(u, userId, today);
}

/** 家长确认兑换奖励：扣星并记入流水 */
export function redeemReward(
  userId: string,
  reward: { label: string; stars: number }
): { ok: true; checkin: CheckinSummary } | { ok: false; error: string } {
  const stars = Math.round(Number(reward.stars));
  const label = String(reward.label || '').trim().slice(0, 60);
  if (!label || !(stars > 0)) return { ok: false, error: '奖励内容或星数不正确' };
  const file = readJson<CheckinFile>('checkin.json', {});
  const u = reloadUser(file, userId);
  const today = dayKey();
  if (applyBonuses(u, today)) {
    /* bonus 可能刚变化，不影响余额判断 */
  }
  const summary = buildSummary(u, userId, today);
  if (summary.balance < stars) return { ok: false, error: `星星不够：现有 ${summary.balance} 颗，需要 ${stars} 颗` };
  u.spent ||= [];
  u.spent.push({ at: nowIso(), stars, label });
  writeJson('checkin.json', file);
  return { ok: true, checkin: buildSummary(u, userId, today) };
}

/* ======================= 家长看板（family.json） ======================= */

type FamilyParentRec = { children: string[]; rewards?: Reward[]; createdAt?: string };
type BindCodeRec = { childId: string; exp: number };
type FamilyFile = { parents: Record<string, FamilyParentRec>; codes?: Record<string, BindCodeRec> };

/** 绑定码有效期：10 分钟 */
export const BIND_CODE_TTL_MS = 10 * 60 * 1000;

function readFamily(): FamilyFile {
  const f = readJson<FamilyFile>('family.json', { parents: {} });
  if (!f.parents || typeof f.parents !== 'object') f.parents = {};
  return f;
}

function writeFamily(f: FamilyFile) {
  writeJson('family.json', f);
}

export function isParentUser(userId: string | null | undefined): boolean {
  if (!userId) return false;
  const f = readFamily();
  return Boolean(f.parents[userId]);
}

export function getParentRewards(parentId: string): Reward[] {
  const f = readFamily();
  const list = f.parents[parentId]?.rewards;
  if (Array.isArray(list) && list.length > 0) return list;
  return DEFAULT_REWARDS;
}

/** 孩子端看到的奖励清单（来自绑定他的家长；没有家长时用默认清单） */
export function rewardsForChild(childId: string): Reward[] {
  const f = readFamily();
  for (const [pid, rec] of Object.entries(f.parents)) {
    if (Array.isArray(rec.children) && rec.children.includes(childId)) return getParentRewards(pid);
  }
  return DEFAULT_REWARDS;
}

export function childrenOf(parentId: string): string[] {
  return readFamily().parents[parentId]?.children || [];
}

export function bindChild(parentId: string, childId: string): { ok: true } | { ok: false; error: string } {
  if (!childId) return { ok: false, error: '缺少账号' };
  if (childId === parentId) return { ok: false, error: '不能绑定自己的账号' };
  const f = readFamily();
  for (const [pid, rec] of Object.entries(f.parents)) {
    if (pid !== parentId && rec.children.includes(childId)) return { ok: false, error: '这个账号已被其他家长绑定' };
  }
  const rec = (f.parents[parentId] ||= { children: [] });
  rec.children ||= [];
  if (rec.children.includes(childId)) return { ok: false, error: '这个账号已经绑定过了' };
  rec.children.push(childId);
  writeFamily(f);
  return { ok: true };
}

export function unbindChild(parentId: string, childId: string): boolean {
  const f = readFamily();
  const rec = f.parents[parentId];
  if (!rec || !rec.children) return false;
  const before = rec.children.length;
  rec.children = rec.children.filter((c) => c !== childId);
  if (rec.children.length === before) return false;
  writeFamily(f);
  return true;
}

export function addReward(parentId: string, label: string, stars: number, note?: string): Reward | null {
  const l = String(label || '').trim().slice(0, 40);
  const s = Math.round(Number(stars));
  if (!l || !(s > 0) || s > 999) return null;
  const f = readFamily();
  const rec = (f.parents[parentId] ||= { children: [] });
  if (!Array.isArray(rec.rewards) || rec.rewards.length === 0) rec.rewards = [...DEFAULT_REWARDS];
  const r: Reward = { id: 'r_' + crypto.randomBytes(4).toString('hex'), label: l, stars: s, note: note ? String(note).slice(0, 60) : undefined };
  rec.rewards.push(r);
  writeFamily(f);
  return r;
}

export function removeReward(parentId: string, rewardId: string): boolean {
  const f = readFamily();
  const rec = f.parents[parentId];
  if (!rec) return false;
  const list = Array.isArray(rec.rewards) && rec.rewards.length > 0 ? rec.rewards : [...DEFAULT_REWARDS];
  const next = list.filter((r) => r.id !== rewardId);
  if (next.length === list.length) return false;
  rec.rewards = next;
  writeFamily(f);
  return true;
}

/* ======================= 多家长：自助开通 + 绑定码 ======================= */

/** 任何登录账号都可以自助开通「家长看板」（幂等） */
export function activateParent(userId: string): boolean {
  if (!userId) return false;
  const f = readFamily();
  const rec = (f.parents[userId] ||= { children: [] });
  rec.children ||= [];
  if (!rec.createdAt) rec.createdAt = nowIso();
  writeFamily(f);
  return true;
}

/** 孩子当前绑定的家长 userId（未绑定返回 null） */
export function parentOfChild(childId: string): string | null {
  const f = readFamily();
  for (const [pid, rec] of Object.entries(f.parents)) {
    if (Array.isArray(rec.children) && rec.children.includes(childId)) return pid;
  }
  return null;
}

/** 孩子端生成 6 位绑定码（10 分钟有效，一次性）；一个孩子只能绑定一个家长 */
export function createBindCode(childId: string): { ok: true; code: string; expiresAt: number } | { ok: false; error: string } {
  if (!childId) return { ok: false, error: '请先登录' };
  if (parentOfChild(childId)) return { ok: false, error: '这个账号已经绑定了家长，如需更换请让家长先解绑' };
  const f = readFamily();
  const codes = (f.codes ||= {});
  const now = Date.now();
  for (const [k, v] of Object.entries(codes)) {
    if (!v || v.exp <= now) delete codes[k];
  }
  let code = '';
  for (let i = 0; i < 20; i++) {
    code = String(Math.floor(100000 + Math.random() * 900000));
    if (!codes[code]) break;
    code = '';
  }
  if (!code) return { ok: false, error: '生成失败，请重试' };
  const expiresAt = now + BIND_CODE_TTL_MS;
  codes[code] = { childId, exp: expiresAt };
  writeFamily(f);
  return { ok: true, code, expiresAt };
}

/** 家长输入孩子给的 6 位绑定码 → 建立绑定关系 */
export function bindByCode(parentId: string, codeRaw: string): { ok: true; childId: string } | { ok: false; error: string } {
  const code = String(codeRaw || '').replace(/\D/g, '').slice(0, 6);
  if (code.length !== 6) return { ok: false, error: '请输入 6 位数字绑定码' };
  const f = readFamily();
  const rec = f.codes?.[code];
  if (!rec) return { ok: false, error: '绑定码不正确，请核对孩子页面上显示的 6 位数字' };
  if (rec.exp <= Date.now()) {
    delete f.codes![code];
    writeFamily(f);
    return { ok: false, error: '绑定码已过期，请让孩子重新生成' };
  }
  const r = bindChild(parentId, rec.childId);
  if (!r.ok) return { ok: false, error: r.error };
  // bindChild 重新读过文件，这里再读一次删掉用过的码
  const f2 = readFamily();
  if (f2.codes) {
    delete f2.codes[code];
    writeFamily(f2);
  }
  return { ok: true, childId: rec.childId };
}

export { readFamily as _readFamily };
