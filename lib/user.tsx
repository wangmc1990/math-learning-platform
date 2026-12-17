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

export type PublicUser = { id: string; username: string; nickname: string; createdAt: string };

type Prefs = { lastConfig?: LastConfig | null; autoRead?: boolean; autoNext?: boolean } | null;

type AuthResult = { ok: boolean; message?: string };

type UserCtx = {
  user: PublicUser | null;
  loading: boolean;
  /** 账号书库（收藏 / 错题）最近一次同步的时间戳，供页面在同步后刷新 */
  syncedAt: number;
  login: (username: string, password: string) => Promise<AuthResult>;
  register: (username: string, password: string, nickname: string) => Promise<AuthResult>;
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

  const refresh = useCallback(async () => {
    const r = await fetchJson('/api/auth/me');
    if (r.ok && r.data.user) {
      setUser(r.data.user as PublicUser);
      applyPrefsToLocal(r.data.prefs as Prefs);
      setSyncEnabled(true);
      await pullLibrary();
    } else {
      setUser(null);
      setSyncEnabled(false);
    }
    setLoading(false);
  }, [pullLibrary]);

  useEffect(() => {
    if (bootRef.current) return;
    bootRef.current = true;
    void refresh();
  }, [refresh]);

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
      await applyPrefsFromServer();
    },
    [pullLibrary, applyPrefsFromServer]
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
    async (username: string, password: string, nickname: string): Promise<AuthResult> => {
      const r = await fetchJson('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, nickname }),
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
    setUser(null);
    setSyncedAt(Date.now());
  }, []);

  const value = useMemo<UserCtx>(
    () => ({ user, loading, syncedAt, login, register, logout, refresh }),
    [user, loading, syncedAt, login, register, logout, refresh]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
