'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useUser } from './user';
import type { CheckinEventDetail, CheckinSummary, Reward, StarItem } from './checkin-types';

export type Celebration =
  | { kind: 'complete'; summary: CheckinSummary; awards: StarItem[] }
  | { kind: 'awards'; awards: StarItem[] };

type CheckinCtx = {
  summary: CheckinSummary | null;
  rewards: Reward[];
  loading: boolean;
  refresh: () => Promise<void>;
  /** 每天打卡完成的庆祝层 / 新增星星的提示 */
  celebration: Celebration | null;
  dismissCelebration: () => void;
  applyEvent: (detail: CheckinEventDetail) => void;
};

const Ctx = createContext<CheckinCtx | null>(null);

export function useCheckin(): CheckinCtx {
  const v = useContext(Ctx);
  if (!v) throw new Error('useCheckin must be used inside CheckinProvider');
  return v;
}

export function CheckinProvider({ children }: { children: ReactNode }) {
  const { user } = useUser();
  const [summary, setSummary] = useState<CheckinSummary | null>(null);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [loading, setLoading] = useState(false);
  const [celebration, setCelebration] = useState<Celebration | null>(null);
  const userIdRef = useRef<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/me/checkin', { credentials: 'same-origin', cache: 'no-store' });
      if (!res.ok) {
        setSummary(null);
        return;
      }
      const data = (await res.json()) as { checkin?: CheckinSummary; rewards?: Reward[] };
      if (data.checkin) setSummary(data.checkin);
      if (Array.isArray(data.rewards)) setRewards(data.rewards);
    } catch {
      /* 离线时保留上一次数据 */
    } finally {
      setLoading(false);
    }
  }, []);

  const refresh = useCallback(async () => {
    if (!userIdRef.current) {
      setSummary(null);
      setRewards([]);
      return;
    }
    await load();
  }, [load]);

  // 登录状态变化时拉取；退出时清空，避免下一位使用者看到上一位的数据
  useEffect(() => {
    const uid = user?.id || null;
    if (userIdRef.current === uid) return;
    userIdRef.current = uid;
    setCelebration(null);
    if (uid) {
      setLoading(true);
      void load();
    } else {
      setSummary(null);
      setRewards([]);
      setLoading(false);
    }
  }, [user, load]);

  const applyEvent = useCallback((detail: CheckinEventDetail) => {
    if (!detail) return;
    if (detail.checkin) setSummary(detail.checkin);
    const awards = Array.isArray(detail.newAwards) ? detail.newAwards : [];
    if (detail.justCompleted && detail.checkin) {
      setCelebration({ kind: 'complete', summary: detail.checkin, awards });
    } else if (awards.length > 0) {
      setCelebration({ kind: 'awards', awards });
    }
  }, []);

  // 作答 / 开窍 / 一组全对 的接口响应会广播 learn:checkin
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onEvent = (ev: Event) => {
      const d = (ev as CustomEvent).detail as CheckinEventDetail | undefined;
      if (d && d.checkin) applyEvent(d);
    };
    window.addEventListener('learn:checkin', onEvent as EventListener);
    return () => window.removeEventListener('learn:checkin', onEvent as EventListener);
  }, [applyEvent]);

  const dismissCelebration = useCallback(() => setCelebration(null), []);

  const value = useMemo<CheckinCtx>(
    () => ({ summary, rewards, loading, refresh, celebration, dismissCelebration, applyEvent }),
    [summary, rewards, loading, refresh, celebration, dismissCelebration, applyEvent]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
