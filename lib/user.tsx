'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  applyPrefsToLocal,
  clearLibraryCache,
  readFavorites,
  readWrong,
  setSyncEnabled,
  writeLibraryCache,
  type FavItem,
  type LastConfig,
  type WrongItem,
} from './client';
import { clearKaiqiaoLocal, readKaiqiaoLocal, writeKaiqiaoLocal, type KaiqiaoMap } from './kaiqiao';

export type PublicUser = { id: string; username: string; nickname: string; createdAt: string; isParent?: boolean };

type Prefs = { lastConfig?: LastConfig | null; autoRead?: boolean; autoNext?: boolean } | null;

type AuthResult = { ok: boolean; message?: string };

type UserCtx = {
  user: PublicUser | null;
  loading: boolean;
  /** 账号书库（收藏 / 错题）最近一次同步的时间戳，供页面在同步后刷新 */
  syncedAt: number;
  /** 已开窍的母题：topicId -> 首次开窍时间（ISO） */
  kaiqiao: KaiqiaoMap;
  /** 把一个母题记为已开窍（分步演示走到最后一步时调用） */
  markKaiqiao: (topicId: string) => void;
  login: (username: string, password: string) => Promise<AuthResult>;
  register: (username: string, password: string, nickname: string, role?: 'student' | 'parent') => Promise<AuthResult>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
};

const Ctx = createContext<UserCtx | null>(null);

export function useUser(): UserCtx {
  const v = useContext(Ctx);
  if (!v) throw new Error('useUser must be used inside UserProvider');
  return v;
}

async function fetchJson(url: string, init?: RequestInit): Promise<{ ok: boolean; status: number; data: Record<string, unknown> }> {
  try {
    const res = await fetch(url, { credentials: 'same-origin', cache: 'no-store', ...init });
    let data: Record<string, unknown> = {};
    try {
      const j = await res.json();
      if (j && typeof j === 'object') data = j as Record<string, unknown>;
    } catch {
      /* ignore */
    }
    return { ok: res.ok, status: res.status, data };
  } catch {
    return { ok: false, status: 0, data: {} };
  }
}

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncedAt, setSyncedAt] = useState(0);
  const [kaiqiao, setKaiqiaoState] = useState<KaiqiaoMap>({});
  const kaiqiaoRef = useRef<KaiqiaoMap>({});
  const userRef = useRef<PublicUser | null>(null);
  const bootRef = useRef(false);

  const pullLibrary = useCallback(async () => {
    const r = await fetchJson('/api/me/library');
    if (!r.ok) return;
    writeLibraryCache((r.data.favorites || []) as FavItem[], (r.data.wrong || []) as WrongItem[]);
    setSyncedAt(Date.now());
  }, []);

  const applyPrefsFromServer = useCallback(async () => {
    const r = await fetchJson('/api/auth/me');
    if (r.ok && r.data.prefs) applyPrefsToLocal(r.data.prefs as Prefs);
  }, []);

  const applyKaiqiao = useCallback((m: KaiqiaoMap) => {
    kaiqiaoRef.current = m;
    setKaiqiaoState(m);
  }, []);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  /** 登录后：把本机的开窍记录并入账号，再拿回合并后的完整记录 */
  const pullKaiqiao = useCallback(async () => {
    const local = readKaiqiaoLocal();
    const merge = Object.keys(local);
    const r = await fetchJson('/api/me/kaiqiao', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(merge.length ? { merge } : {}),
    });
    if (!r.ok) return;
    const server = (r.data.topics && typeof r.data.topics === 'object' ? r.data.topics : {}) as KaiqiaoMap;
    const merged: KaiqiaoMap = { ...local };
    for (const [id, at] of Object.entries(server)) {
      if (!merged[id]) merged[id] = typeof at === 'string' ? at : new Date().toISOString();
    }
    writeKaiqiaoLocal(merged);
    applyKaiqiao(merged);
  }, [applyKaiqiao]);

  /** 记录某个母题已开窍：本机立即生效；登录后同时写入账号 */
  const markKaiqiao = useCallback(
    (topicId: string) => {
      if (!topicId) return;
      const cur = kaiqiaoRef.current;
      if (cur[topicId]) return;
      const next: KaiqiaoMap = { ...cur, [topicId]: new Date().toISOString() };
      writeKaiqiaoLocal(next);
      applyKaiqiao(next);
      if (userRef.current) {
        void fetchJson('/api/me/kaiqiao', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ topicId }),
        }).then((r) => {
          if (typeof window === 'undefined') return;
          if (r.ok && r.data && r.data.checkin) {
            window.dispatchEvent(
              new CustomEvent('learn:checkin', {
                detail: {
                  checkin: r.data.checkin,
                  justCompleted: r.data.justCompleted === true,
                  newAwards: Array.isArray(r.data.newAwards) ? r.data.newAwards : [],
                },
              })
            );
          }
        });
      }
    },
    [applyKaiqiao]
  );

  const refresh = useCallback(async () => {
    const r = await fetchJson('/api/auth/me');
    if (r.ok && r.data.user) {
      setUser(r.data.user as PublicUser);
      applyPrefsToLocal(r.data.prefs as Prefs);
      setSyncEnabled(true);
      await Promise.all([pullLibrary(), pullKaiqiao()]);
    } else {
      setUser(null);
      setSyncEnabled(false);
      applyKaiqiao(readKaiqiaoLocal());
    }
    setLoading(false);
  }, [pullLibrary, pullKaiqiao, applyKaiqiao]);

  useEffect(() => {
    if (bootRef.current) return;
    bootRef.current = true;
    applyKaiqiao(readKaiqiaoLocal());
    void refresh();
  }, [refresh, applyKaiqiao]);

  /** 登录 / 注册成功后：把本机（未登录时）的收藏和错题并入账号，再拿回合并后的书库 */
  const afterAuth = useCallback(
    async (u: PublicUser) => {
      setUser(u);
      setSyncEnabled(true);
      const favorites = readFavorites().map((f) => f.id);
      const wrong = Object.values(readWrong()).map((w) => ({ id: w.id, count: w.count }));
      const r = await fetchJson('/api/me/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ favorites, wrong }),
      });
      if (r.ok) {
        writeLibraryCache((r.data.favorites || []) as FavItem[], (r.data.wrong || []) as WrongItem[]);
        setSyncedAt(Date.now());
      } else {
        await pullLibrary();
      }
      await Promise.all([applyPrefsFromServer(), pullKaiqiao()]);
    },
    [pullLibrary, applyPrefsFromServer, pullKaiqiao]
  );

  const login = useCallback(
    async (username: string, password: string): Promise<AuthResult> => {
      const r = await fetchJson('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      if (!r.ok || !r.data.user) {
        return { ok: false, message: String(r.data.message || '登录失败，请稍后再试') };
      }
      await afterAuth(r.data.user as PublicUser);
      return { ok: true };
    },
    [afterAuth]
  );

  const register = useCallback(
    async (username: string, password: string, nickname: string, role?: 'student' | 'parent'): Promise<AuthResult> => {
      const r = await fetchJson('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, nickname, role: role || 'student' }),
      });
      if (!r.ok || !r.data.user) {
        return { ok: false, message: String(r.data.message || '注册失败，请稍后再试') };
      }
      await afterAuth(r.data.user as PublicUser);
      return { ok: true };
    },
    [afterAuth]
  );

  const logout = useCallback(async () => {
    await fetchJson('/api/auth/logout', { method: 'POST' });
    setSyncEnabled(false);
    clearLibraryCache();
    clearKaiqiaoLocal();
    applyKaiqiao({});
    setUser(null);
    setSyncedAt(Date.now());
  }, [applyKaiqiao]);

  const value = useMemo<UserCtx>(
    () => ({ user, loading, syncedAt, kaiqiao, markKaiqiao, login, register, logout, refresh }),
    [user, loading, syncedAt, kaiqiao, markKaiqiao, login, register, logout, refresh]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
