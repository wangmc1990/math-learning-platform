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

const FAV_KEY = 'learn_fav_v1';
const WRONG_KEY = 'learn_wrong_v1';
const AUTOREAD_KEY = 'learn_autoread_v1';
const AUTONEXT_KEY = 'learn_autonext_v1';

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
  return true;
}

export function removeFavorite(id: string) {
  writeFavorites(readFavorites().filter((f) => f.id !== id));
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
}

export function removeWrong(id: string) {
  const map = readWrong();
  if (map[id]) {
    delete map[id];
    writeWrong(map);
  }
}

export function clearWrong() {
  writeWrong({});
}

/* ---------------- 偏好 ---------------- */

export function readAutoRead(): boolean {
  return safeGet(AUTOREAD_KEY) === '1';
}

export function saveAutoRead(v: boolean) {
  safeSet(AUTOREAD_KEY, v ? '1' : '0');
}

export function readAutoNext(): boolean {
  return safeGet(AUTONEXT_KEY) === '1';
}

export function saveAutoNext(v: boolean) {
  safeSet(AUTONEXT_KEY, v ? '1' : '0');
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
