import type { Question } from './questions';

/* ---------------- 收藏夹 ---------------- */

export type FavItem = {
  id: string;
  subject: string;
  grade: number;
  term: string;
  unit: string;
  type: string;
  stem: string;
  savedAt: string;
};

export type WrongItem = {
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

export type AttemptInput = {
  qid: string;
  module: 'subject' | 'math';
  correct: boolean;
  subject?: string;
  grade?: string | number;
  term?: string;
  unit?: string;
  /** 这次作答的题目之前是否在错题本里（答对 = 错题重做，当天 +1 星，每天最多 2 题） */
  wasWrong?: boolean;
};

const FAV_KEY = 'learn_fav_v1';
const WRONG_KEY = 'learn_wrong_v1';
const AUTOREAD_KEY = 'learn_autoread_v1';
const AUTONEXT_KEY = 'learn_autonext_v1';
const LAST_CFG_KEY = 'learn_last_cfg_v1';

function safeGet(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* quota / privacy mode */
  }
}

function safeRemove(key: string) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}

/* ---------------- 账号同步（登录后启用） ---------------- */

let syncEnabled = false;

/** 由 UserProvider 在登录/退出时调用：登录后收藏、错题、作答记录会写入账号 */
export function setSyncEnabled(v: boolean) {
  syncEnabled = v;
}

export function isSyncEnabled(): boolean {
  return syncEnabled;
}

function postJson(url: string, body: unknown) {
  if (!syncEnabled || typeof window === 'undefined') return;
  try {
    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify(body),
      keepalive: true,
    }).catch(() => {
      /* 离线时忽略，下一次操作会重试 */
    });
  } catch {
    /* ignore */
  }
}

/** 把账号里的收藏 / 错题写入本机缓存，供各模块直接读取 */
export function writeLibraryCache(favorites: FavItem[], wrongs: WrongItem[]) {
  safeSet(FAV_KEY, JSON.stringify(Array.isArray(favorites) ? favorites : []));
  const map: Record<string, WrongItem> = {};
  for (const w of Array.isArray(wrongs) ? wrongs : []) {
    if (w && w.id) map[w.id] = w;
  }
  safeSet(WRONG_KEY, JSON.stringify(map));
}

/** 退出登录后清掉本机缓存，避免下一位使用者看到上一位的数据 */
export function clearLibraryCache() {
  safeRemove(FAV_KEY);
  safeRemove(WRONG_KEY);
}

function emitCheckin(data: Record<string, unknown> | null | undefined) {
  if (typeof window === 'undefined' || !data || !data.checkin) return;
  window.dispatchEvent(
    new CustomEvent('learn:checkin', {
      detail: {
        checkin: data.checkin,
        justCompleted: data.justCompleted === true,
        newAwards: Array.isArray(data.newAwards) ? data.newAwards : [],
      },
    })
  );
}

/** 记录一次作答（综合学科 / 数学 AI 练习），仅登录后上报；返回的打卡结果会广播 learn:checkin 事件 */
export function recordAttempt(input: AttemptInput) {
  if (!syncEnabled || typeof window === 'undefined') return;
  try {
    fetch('/api/me/attempt', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify(input),
      keepalive: true,
    })
      .then((res) => res.json())
      .then((data) => emitCheckin(data as Record<string, unknown>))
      .catch(() => {
        /* 离线时忽略，下一次操作会重试 */
      });
  } catch {
    /* ignore */
  }
}

/** 一组 ≥8 题全对：告诉服务端今天 +1 星（每天 1 次） */
export function claimPerfectGroup() {
  if (!syncEnabled || typeof window === 'undefined') return;
  try {
    fetch('/api/me/checkin/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({ type: 'perfect-group' }),
      keepalive: true,
    })
      .then((res) => res.json())
      .then((data) => emitCheckin(data as Record<string, unknown>))
      .catch(() => {});
  } catch {
    /* ignore */
  }
}

/** 保存“继续学习”的上次练习配置（本机 + 账号） */
export function saveLastConfig(cfg: LastConfig) {
  const next = { ...cfg, at: new Date().toISOString() };
  safeSet(LAST_CFG_KEY, JSON.stringify(next));
  postJson('/api/me/prefs', { lastConfig: next });
}

export function readLastConfig(): LastConfig | null {
  const raw = safeGet(LAST_CFG_KEY);
  if (!raw) return null;
  try {
    const obj = JSON.parse(raw);
    return obj && typeof obj === 'object' ? (obj as LastConfig) : null;
  } catch {
    return null;
  }
}

/* ---------------- 收藏 ---------------- */

export function readFavorites(): FavItem[] {
  const raw = safeGet(FAV_KEY);
  if (!raw) return [];
  try {
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? (arr as FavItem[]) : [];
  } catch {
    return [];
  }
}

function writeFavorites(arr: FavItem[]) {
  safeSet(FAV_KEY, JSON.stringify(arr));
}

export function isFavorite(id: string): boolean {
  return readFavorites().some((f) => f.id === id);
}

/** 切换收藏，返回切换后的状态（true=已收藏） */
export function toggleFavorite(q: Question): boolean {
  const list = readFavorites();
  const idx = list.findIndex((f) => f.id === q.id);
  if (idx >= 0) {
    list.splice(idx, 1);
    writeFavorites(list);
    postJson('/api/me/fav', { qid: q.id, on: false });
    return false;
  }
  list.unshift({
    id: q.id,
    subject: q.subject,
    grade: q.grade,
    term: q.term,
    unit: q.unit,
    type: q.type,
    stem: q.stem,
    savedAt: new Date().toISOString(),
  });
  writeFavorites(list);
  postJson('/api/me/fav', { qid: q.id, on: true });
  return true;
}

export function removeFavorite(id: string) {
  writeFavorites(readFavorites().filter((f) => f.id !== id));
  postJson('/api/me/fav', { qid: id, on: false });
}

/* ---------------- 错题本 ---------------- */
export function readWrong(): Record<string, WrongItem> {
  const raw = safeGet(WRONG_KEY);
  if (!raw) return {};
  try {
    const obj = JSON.parse(raw);
    return obj && typeof obj === 'object' && !Array.isArray(obj) ? (obj as Record<string, WrongItem>) : {};
  } catch {
    return {};
  }
}

function writeWrong(map: Record<string, WrongItem>) {
  safeSet(WRONG_KEY, JSON.stringify(map));
}

export function addWrong(q: Question) {
  const map = readWrong();
  const prev = map[q.id];
  map[q.id] = {
    id: q.id,
    subject: q.subject,
    grade: q.grade,
    term: q.term,
    unit: q.unit,
    type: q.type,
    stem: q.stem,
    count: (prev?.count || 0) + 1,
    lastAt: new Date().toISOString(),
  };
  writeWrong(map);
  postJson('/api/me/wrong', { qid: q.id, on: true });
}

export function removeWrong(id: string) {
  const map = readWrong();
  if (map[id]) {
    delete map[id];
    writeWrong(map);
  }
  postJson('/api/me/wrong', { qid: id, on: false });
}

export function clearWrong() {
  writeWrong({});
  postJson('/api/me/wrong', { clear: true });
}

/* ---------------- 偏好 ---------------- */

export function readAutoRead(): boolean {
  return safeGet(AUTOREAD_KEY) === '1';
}

export function saveAutoRead(v: boolean) {
  safeSet(AUTOREAD_KEY, v ? '1' : '0');
  postJson('/api/me/prefs', { autoRead: v });
}

export function readAutoNext(): boolean {
  return safeGet(AUTONEXT_KEY) === '1';
}

export function saveAutoNext(v: boolean) {
  safeSet(AUTONEXT_KEY, v ? '1' : '0');
  postJson('/api/me/prefs', { autoNext: v });
}

/** 登录后把账号里的偏好写回本机（只覆盖账号里有的字段） */
export function applyPrefsToLocal(prefs: { autoRead?: boolean; autoNext?: boolean; lastConfig?: LastConfig | null } | null | undefined) {
  if (!prefs) return;
  if (typeof prefs.autoRead === 'boolean') safeSet(AUTOREAD_KEY, prefs.autoRead ? '1' : '0');
  if (typeof prefs.autoNext === 'boolean') safeSet(AUTONEXT_KEY, prefs.autoNext ? '1' : '0');
  if (prefs.lastConfig) safeSet(LAST_CFG_KEY, JSON.stringify(prefs.lastConfig));
}

/* ---------------- 语音朗读（浏览器自带 TTS，零成本） ---------------- */

export function ttsAvailable(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.speechSynthesis !== 'undefined' &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  );
}

export function stopSpeaking() {
  if (ttsAvailable()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      /* ignore */
    }
  }
}

/** 按句切分并排队朗读；不依赖服务端，支持中文 */
export function speakText(text: string, opts?: { rate?: number }) {
  if (!ttsAvailable()) return;
  const synth = window.speechSynthesis;
  try {
    synth.cancel();
    const clean = text
      .replace(/\*\*/g, '')
      .replace(/[（(]\s*[）)]/g, '，')
      .replace(/\s+/g, ' ')
      .trim();
    if (!clean) return;
    const parts = clean.match(/[^。！？；\n]+[。！？；\n]?/g) || [clean];
    const chunks: string[] = [];
    for (const p of parts) {
      const s = p.trim();
      if (!s) continue;
      if (s.length <= 110) chunks.push(s);
      else {
        for (let i = 0; i < s.length; i += 110) chunks.push(s.slice(i, i + 110));
      }
    }
    let zhVoice: SpeechSynthesisVoice | undefined;
    try {
      const voices = synth.getVoices();
      zhVoice = voices.find((v) => /zh[-_]CN/i.test(v.lang)) || voices.find((v) => /^zh/i.test(v.lang));
    } catch {
      zhVoice = undefined;
    }
    for (const c of chunks) {
      const u = new SpeechSynthesisUtterance(c);
      u.lang = 'zh-CN';
      if (zhVoice) u.voice = zhVoice;
      u.rate = opts?.rate ?? 0.95;
      u.pitch = 1;
      synth.speak(u);
    }
  } catch (e) {
    console.error('[tts]', e);
  }
}
