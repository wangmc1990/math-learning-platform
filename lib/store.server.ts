import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import type { Question } from './questions';
import { loadBank } from './bank.server';

/**
 * 服务端用户数据仓库（data/store/*.json）
 * - 账号：用户名 + 密码（scrypt 加盐哈希），会话令牌只存 sha256
 * - 学习状态：收藏 / 错题（按题目 id）
 * - 学习统计：做题数、正确率、各学科各册进度、薄弱单元、每日做题数、最近记录
 * - 偏好：上次练习配置（继续学习）、自动朗读 / 自动下一组
 *
 * 说明：单进程 Node，所有读写为同步文件操作 + 临时文件 rename，避免半写文件。
 */

export const SESSION_COOKIE = 'learn_sid';
export const SESSION_TTL_MS = 30 * 24 * 3600 * 1000;

export type UserRec = {
  id: string;
  username: string;
  nickname: string;
  salt: string;
  hash: string;
  createdAt: string;
  lastLoginAt?: string;
};

export type PublicUser = { id: string; username: string; nickname: string; createdAt: string };

export type LastConfig = {
  subject?: string;
  grade?: string;
  term?: string;
  unit?: string;
  type?: string;
  mode?: string;
  count?: number;
  at?: string;
};

export type Prefs = {
  lastConfig?: LastConfig | null;
  autoRead?: boolean;
  autoNext?: boolean;
  updatedAt?: string;
};

export type QState = {
  fav?: boolean;
  favAt?: string;
  wrong?: boolean;
  wrongCount?: number;
  wrongAt?: string;
  seen?: number;
  correct?: number;
  lastAt?: string;
};

export type AttemptRec = {
  at: string;
  module: string;
  subject: string;
  grade?: string;
  term?: string;
  unit: string;
  qid: string;
  correct: boolean;
};

export type FavOut = {
  id: string;
  subject: string;
  grade: number;
  term: string;
  unit: string;
  type: string;
  stem: string;
  savedAt: string;
};

export type WrongOut = {
  id: string;
  subject: string;
  grade: number;
  term: string;
  unit: string;
  type: string;
  stem: string;
  count: number;
  lastAt: string;
};

type UsersFile = { users: UserRec[] };
type SessionsFile = { sessions: Record<string, { userId: string; createdAt: number; expiresAt: number }> };
type StatesFile = Record<string, Record<string, QState>>;
type PrefsFile = Record<string, Prefs>;

export type StatsFile = {
  total: number;
  correct: number;
  bySubject: Record<string, { total: number; correct: number }>;
  byGT: Record<string, { total: number; correct: number }>;
  byUnit: Record<string, { total: number; correct: number; subject: string; grade: string; term: string; unit: string }>;
  byDay: Record<string, number>;
  recent: AttemptRec[];
};

export class AuthError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

/* ---------------- 文件读写 ---------------- */

function storeDir(): string {
  return path.join(process.cwd(), 'data', 'store');
}

function filePath(name: string): string {
  return path.join(storeDir(), name);
}

function readJson<T>(name: string, fallback: T): T {
  try {
    return JSON.parse(fs.readFileSync(filePath(name), 'utf8')) as T;
  } catch {
    return fallback;
  }
}

function writeJson(name: string, data: unknown) {
  const p = filePath(name);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  const tmp = `${p}.tmp-${process.pid}-${crypto.randomBytes(4).toString('hex')}`;
  fs.writeFileSync(tmp, JSON.stringify(data), 'utf8');
  fs.renameSync(tmp, p);
}

export function dayKey(ts: number = Date.now()): string {
  return new Date(ts + 8 * 3600 * 1000).toISOString().slice(0, 10);
}

function nowIso(): string {
  return new Date().toISOString();
}

/* ---------------- 密码与会话 ---------------- */

function scryptHash(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 }).toString('hex');
}

function tokenHash(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function toPublicUser(u: UserRec): PublicUser {
  return { id: u.id, username: u.username, nickname: u.nickname, createdAt: u.createdAt };
}

export function registerUser(usernameRaw: string, passwordRaw: string, nicknameRaw?: string): { user: UserRec; token: string } {
  const username = String(usernameRaw || '').trim();
  const password = String(passwordRaw || '');
  if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
    throw new AuthError(400, 'bad_username', '用户名需为 3-20 位字母、数字或下划线');
  }
  if (password.length < 6 || password.length > 64) {
    throw new AuthError(400, 'bad_password', '密码长度需为 6-64 位');
  }
  const nickname = String(nicknameRaw || '').trim().slice(0, 16) || username;
  const data = readJson<UsersFile>('users.json', { users: [] });
  const lower = username.toLowerCase();
  if (data.users.some((u) => u.username.toLowerCase() === lower)) {
    throw new AuthError(409, 'username_taken', '这个用户名已经被使用了，换一个试试');
  }
  const salt = crypto.randomBytes(16).toString('hex');
  const user: UserRec = {
    id: 'u_' + crypto.randomBytes(8).toString('hex'),
    username,
    nickname,
    salt,
    hash: scryptHash(password, salt),
    createdAt: nowIso(),
    lastLoginAt: nowIso(),
  };
  data.users.push(user);
  writeJson('users.json', data);
  const token = createSession(user.id);
  return { user, token };
}

export function loginUser(usernameRaw: string, passwordRaw: string): { user: UserRec; token: string } | null {
  const username = String(usernameRaw || '').trim().toLowerCase();
  if (!username) return null;
  const data = readJson<UsersFile>('users.json', { users: [] });
  const user = data.users.find((u) => u.username.toLowerCase() === username);
  if (!user) return null;
  let ok = false;
  try {
    const got = Buffer.from(scryptHash(String(passwordRaw || ''), user.salt), 'hex');
    const want = Buffer.from(user.hash, 'hex');
    ok = got.length === want.length && crypto.timingSafeEqual(got, want);
  } catch {
    ok = false;
  }
  if (!ok) return null;
  user.lastLoginAt = nowIso();
  writeJson('users.json', data);
  const token = createSession(user.id);
  return { user, token };
}

export function createSession(userId: string): string {
  const token = crypto.randomBytes(32).toString('base64url');
  const data = readJson<SessionsFile>('sessions.json', { sessions: {} });
  const now = Date.now();
  for (const [k, v] of Object.entries(data.sessions)) {
    if (v.expiresAt <= now) delete data.sessions[k];
  }
  const keys = Object.keys(data.sessions);
  if (keys.length > 300) {
    keys
      .map((k) => ({ k, exp: data.sessions[k].expiresAt }))
      .sort((a, b) => a.exp - b.exp)
      .slice(0, keys.length - 300)
      .forEach(({ k }) => delete data.sessions[k]);
  }
  data.sessions[tokenHash(token)] = { userId, createdAt: now, expiresAt: now + SESSION_TTL_MS };
  writeJson('sessions.json', data);
  return token;
}

export function userByToken(token: string | null | undefined): UserRec | null {
  if (!token) return null;
  const data = readJson<SessionsFile>('sessions.json', { sessions: {} });
  const rec = data.sessions[tokenHash(token)];
  if (!rec || rec.expiresAt <= Date.now()) return null;
  const users = readJson<UsersFile>('users.json', { users: [] }).users;
  return users.find((u) => u.id === rec.userId) || null;
}

export function destroyToken(token: string | null | undefined) {
  if (!token) return;
  const data = readJson<SessionsFile>('sessions.json', { sessions: {} });
  delete data.sessions[tokenHash(token)];
  writeJson('sessions.json', data);
}

/* ---------------- 收藏 / 错题 ---------------- */

function isEmptyState(q: QState): boolean {
  return !q.fav && !q.wrong && !q.seen;
}

export function getUserStates(userId: string): Record<string, QState> {
  return readJson<StatesFile>('states.json', {})[userId] || {};
}

export function setFav(userId: string, qid: string, on: boolean) {
  const st = readJson<StatesFile>('states.json', {});
  const u = (st[userId] ||= {});
  if (on) {
    const q = (u[qid] ||= {});
    q.fav = true;
    q.favAt = q.favAt || nowIso();
    q.lastAt = nowIso();
  } else {
    const q = u[qid];
    if (q) {
      delete q.fav;
      delete q.favAt;
      if (isEmptyState(q)) delete u[qid];
    }
  }
  writeJson('states.json', st);
}

export function setWrong(userId: string, qid: string, on: boolean, inc?: number) {
  const st = readJson<StatesFile>('states.json', {});
  const u = (st[userId] ||= {});
  if (on) {
    const q = (u[qid] ||= {});
    q.wrong = true;
    q.wrongCount = (q.wrongCount || 0) + (inc && inc > 0 ? inc : 1);
    q.wrongAt = nowIso();
    q.lastAt = nowIso();
  } else {
    const q = u[qid];
    if (q) {
      delete q.wrong;
      delete q.wrongCount;
      delete q.wrongAt;
      if (isEmptyState(q)) delete u[qid];
    }
  }
  writeJson('states.json', st);
}

export function clearWrongForUser(userId: string) {
  const st = readJson<StatesFile>('states.json', {});
  const u = st[userId];
  if (u) {
    for (const [qid, q] of Object.entries(u)) {
      delete q.wrong;
      delete q.wrongCount;
      delete q.wrongAt;
      if (isEmptyState(q)) delete u[qid];
    }
    writeJson('states.json', st);
  }
}

export function libraryForUser(userId: string): { favorites: FavOut[]; wrong: WrongOut[] } {
  const states = getUserStates(userId);
  const bank = new Map<string, Question>();
  for (const q of loadBank()) bank.set(q.id, q);
  const favorites: FavOut[] = [];
  const wrong: WrongOut[] = [];
  for (const [qid, s] of Object.entries(states)) {
    const q = bank.get(qid);
    if (!q) continue;
    if (s.fav) {
      favorites.push({
        id: q.id,
        subject: q.subject,
        grade: q.grade,
        term: q.term,
        unit: q.unit,
        type: q.type,
        stem: q.stem,
        savedAt: s.favAt || nowIso(),
      });
    }
    if (s.wrong) {
      wrong.push({
        id: q.id,
        subject: q.subject,
        grade: q.grade,
        term: q.term,
        unit: q.unit,
        type: q.type,
        stem: q.stem,
        count: s.wrongCount || 1,
        lastAt: s.wrongAt || nowIso(),
      });
    }
  }
  favorites.sort((a, b) => (a.savedAt < b.savedAt ? 1 : -1));
  wrong.sort((a, b) => (a.lastAt < b.lastAt ? 1 : -1));
  return { favorites, wrong };
}

/** 登录时把本机的收藏 / 错题并入账号 */
export function mergeLibrary(userId: string, favIds: string[], wrongIds: Array<{ id: string; count?: number }>) {
  const st = readJson<StatesFile>('states.json', {});
  const u = (st[userId] ||= {});
  for (const id of favIds) {
    if (!id) continue;
    const q = (u[id] ||= {});
    if (!q.fav) {
      q.fav = true;
      q.favAt = nowIso();
    }
  }
  for (const w of wrongIds) {
    if (!w || !w.id) continue;
    const q = (u[w.id] ||= {});
    if (!q.wrong) {
      q.wrong = true;
      q.wrongCount = Math.max(1, w.count || 1);
      q.wrongAt = nowIso();
    }
  }
  writeJson('states.json', st);
}

/* ---------------- 学习统计 ---------------- */

function emptyStats(): StatsFile {
  return { total: 0, correct: 0, bySubject: {}, byGT: {}, byUnit: {}, byDay: {}, recent: [] };
}

function statsName(userId: string): string {
  return path.join('stats', `${userId}.json`);
}

export function getStats(userId: string): StatsFile {
  const s = readJson<StatsFile>(statsName(userId), emptyStats());
  return {
    total: s.total || 0,
    correct: s.correct || 0,
    bySubject: s.bySubject || {},
    byGT: s.byGT || {},
    byUnit: s.byUnit || {},
    byDay: s.byDay || {},
    recent: Array.isArray(s.recent) ? s.recent : [],
  };
}

function bump(map: Record<string, { total: number; correct: number }>, key: string, correct: boolean) {
  const m = (map[key] ||= { total: 0, correct: 0 });
  m.total += 1;
  if (correct) m.correct += 1;
}

export function recordAttempt(userId: string, rec: AttemptRec) {
  const s = getStats(userId);
  const correct = Boolean(rec.correct);
  s.total += 1;
  if (correct) s.correct += 1;
  const subject = rec.subject || 'unknown';
  bump(s.bySubject, subject, correct);
  if (rec.grade && rec.term) bump(s.byGT, `${subject}|${rec.grade}|${rec.term}`, correct);
  if (rec.module === 'subject' && rec.grade && rec.term && rec.unit) {
    const k = `${subject}|${rec.grade}|${rec.term}|${rec.unit}`;
    const u = (s.byUnit[k] ||= { total: 0, correct: 0, subject, grade: String(rec.grade), term: rec.term, unit: rec.unit });
    u.total += 1;
    if (correct) u.correct += 1;
  } else if (rec.module === 'math') {
    const k = `math|${rec.unit}`;
    const u = (s.byUnit[k] ||= { total: 0, correct: 0, subject: 'math', grade: 'math', term: '', unit: rec.unit });
    u.total += 1;
    if (correct) u.correct += 1;
  }
  const d = dayKey();
  s.byDay[d] = (s.byDay[d] || 0) + 1;
  const dayKeys = Object.keys(s.byDay).sort();
  if (dayKeys.length > 200) {
    for (const k of dayKeys.slice(0, dayKeys.length - 200)) delete s.byDay[k];
  }
  s.recent.unshift({ ...rec, at: rec.at || nowIso(), subject, correct });
  if (s.recent.length > 40) s.recent.length = 40;
  writeJson(statsName(userId), s);
}

/** 连续学习天数：从今天（若今天没做则从昨天）往前数连续有做题记录的天数 */
export function calcStreak(byDay: Record<string, number>): number {
  let streak = 0;
  let cursor = Date.now();
  if (!byDay[dayKey(cursor)]) cursor -= 24 * 3600 * 1000;
  for (let i = 0; i < 400; i++) {
    const k = dayKey(cursor);
    if (byDay[k]) {
      streak += 1;
      cursor -= 24 * 3600 * 1000;
    } else {
      break;
    }
  }
  return streak;
}

/* ---------------- 偏好 ---------------- */

export function getPrefs(userId: string): Prefs {
  return readJson<PrefsFile>('prefs.json', {})[userId] || {};
}

export function setPrefs(userId: string, patch: Prefs): Prefs {
  const all = readJson<PrefsFile>('prefs.json', {});
  const cur = all[userId] || {};
  const next: Prefs = { ...cur, ...patch, updatedAt: nowIso() };
  all[userId] = next;
  writeJson('prefs.json', all);
  return next;
}

/* ---------------- 开窍进度（母题分步演示走到最后一步） ---------------- */

type KaiqiaoFile = Record<string, Record<string, string>>;

export function getKaiqiao(userId: string): Record<string, string> {
  return readJson<KaiqiaoFile>('kaiqiao.json', {})[userId] || {};
}

export function setKaiqiao(userId: string, topicId: string, on: boolean): Record<string, string> {
  const all = readJson<KaiqiaoFile>('kaiqiao.json', {});
  const u = (all[userId] ||= {});
  if (on) {
    if (!u[topicId]) u[topicId] = nowIso();
  } else {
    delete u[topicId];
  }
  writeJson('kaiqiao.json', all);
  return u;
}

/** 登录后把本机的开窍记录并入账号（只增不减，保留最早的时间） */
export function mergeKaiqiao(userId: string, ids: string[]): Record<string, string> {
  const all = readJson<KaiqiaoFile>('kaiqiao.json', {});
  const u = (all[userId] ||= {});
  let changed = false;
  for (const id of ids) {
    if (id && !u[id]) {
      u[id] = nowIso();
      changed = true;
    }
  }
  if (changed) writeJson('kaiqiao.json', all);
  return u;
}

/* ---------------- 用户查询（打卡 / 家长看板用） ---------------- */

export function listUsers(): UserRec[] {
  return readJson<UsersFile>('users.json', { users: [] }).users;
}

export function findUserByUsername(usernameRaw: string): UserRec | null {
  const u = String(usernameRaw || '').trim().toLowerCase();
  if (!u) return null;
  return listUsers().find((x) => x.username.toLowerCase() === u) || null;
}

export function findUserById(id: string): UserRec | null {
  if (!id) return null;
  return listUsers().find((x) => x.id === id) || null;
}
