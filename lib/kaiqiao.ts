'use client';

/**
 * 开窍进度（本机缓存）
 * - 学生把某个母题的分步演示走到最后一步，就记为这个母题“开窍”了
 * - 未登录时存 localStorage；登录后由 UserProvider 并入账号（服务器 data/store/kaiqiao.json）
 * - 退出登录时清掉本机记录，避免下一位使用者看到上一位的数据
 */

export type KaiqiaoMap = Record<string, string>; // topicId -> 首次开窍时间（ISO）

const KEY = 'learn_kaiqiao_v1';

export function readKaiqiaoLocal(): KaiqiaoMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const out: KaiqiaoMap = {};
    for (const [id, at] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof id === 'string' && id) out[id] = typeof at === 'string' ? at : new Date().toISOString();
    }
    return out;
  } catch {
    return {};
  }
}

export function writeKaiqiaoLocal(map: KaiqiaoMap) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(map));
  } catch {
    /* 隐私模式 / 配额不足时忽略 */
  }
}

export function clearKaiqiaoLocal() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
