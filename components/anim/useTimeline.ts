'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/** 进入一步时的入场动效时长（真实毫秒，按 speed 缩放） */
const ENTER_MS = 550;

export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

export type Timeline = {
  step: number;
  playing: boolean;
  speed: number;
  /** 进入当前步的缓动进度 0..1 */
  progress: number;
  play: () => void;
  pause: () => void;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  replay: () => void;
  goTo: (i: number) => void;
  setSpeed: (s: number) => void;
  reduced: boolean;
};

/**
 * 步骤状态机：默认停在第 1 步；播放后按每步 durationMs 自动推进；
 * rAF 驱动、卸载清理；上一步/下一步/重播/变速都会重启当前步的入场动效。
 */
export function useTimeline(durations: number[]): Timeline {
  const count = durations.length;
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeedState] = useState(1);
  const [progress, setProgress] = useState(1);
  const [reduced, setReduced] = useState(false);

  const stepRef = useRef(0);
  const playingRef = useRef(false);
  const speedRef = useRef(1);
  const reducedRef = useRef(false);
  const elapsedRef = useRef(ENTER_MS);
  const lastTsRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const durationsRef = useRef(durations);
  durationsRef.current = durations;
  const countRef = useRef(count);
  countRef.current = count;

  // 尊重 prefers-reduced-motion：直接跳到静止状态，仍可手动步进
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => {
      reducedRef.current = mq.matches;
      setReduced(mq.matches);
      if (mq.matches) {
        setProgress(1);
        elapsedRef.current = ENTER_MS;
      }
    };
    apply();
    if (mq.addEventListener) mq.addEventListener('change', apply);
    else if ((mq as unknown as { addListener?: (fn: () => void) => void }).addListener) {
      (mq as unknown as { addListener: (fn: () => void) => void }).addListener(apply);
    }
    return () => {
      if (mq.removeEventListener) mq.removeEventListener('change', apply);
    };
  }, []);

  const stopLoop = useCallback(() => {
    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const tick = useCallback((ts: number) => {
    rafRef.current = null;
    const dt = Math.min(120, Math.max(0, ts - lastTsRef.current));
    lastTsRef.current = ts;

    if (playingRef.current) {
      elapsedRef.current += dt * speedRef.current;
    } else {
      // 暂停时只推进入场动效（按 1× 速度）
      elapsedRef.current += dt;
    }

    const pRaw = reducedRef.current ? 1 : Math.min(1, elapsedRef.current / ENTER_MS);
    const p = Math.round(easeOutCubic(pRaw) * 40) / 40;
    setProgress((prev) => (prev === p ? prev : p));

    const dur = durationsRef.current[stepRef.current] ?? 2200;
    if (playingRef.current && elapsedRef.current >= dur) {
      if (stepRef.current < countRef.current - 1) {
        stepRef.current += 1;
        setStep(stepRef.current);
        elapsedRef.current = 0;
        setProgress(0);
      } else {
        playingRef.current = false;
        setPlaying(false);
      }
    }

    if (playingRef.current || elapsedRef.current < ENTER_MS) {
      rafRef.current = requestAnimationFrame(tick);
    }
  }, []);

  const startLoop = useCallback(() => {
    if (rafRef.current != null) return;
    lastTsRef.current = performance.now();
    rafRef.current = requestAnimationFrame(tick);
  }, [tick]);

  const goTo = useCallback(
    (i: number) => {
      const target = Math.max(0, Math.min(countRef.current - 1, i));
      stepRef.current = target;
      setStep(target);
      elapsedRef.current = 0;
      setProgress(reducedRef.current ? 1 : 0);
      startLoop();
    },
    [startLoop],
  );

  const play = useCallback(() => {
    // 停在最后一步且已播完：从头再播
    const dur = durationsRef.current[countRef.current - 1] ?? 2200;
    if (stepRef.current === countRef.current - 1 && elapsedRef.current >= dur) {
      stepRef.current = 0;
      setStep(0);
      elapsedRef.current = 0;
      setProgress(reducedRef.current ? 1 : 0);
    }
    playingRef.current = true;
    setPlaying(true);
    startLoop();
  }, [startLoop]);

  const pause = useCallback(() => {
    playingRef.current = false;
    setPlaying(false);
  }, []);

  const toggle = useCallback(() => {
    if (playingRef.current) pause();
    else play();
  }, [pause, play]);

  const next = useCallback(() => {
    if (stepRef.current < countRef.current - 1) goTo(stepRef.current + 1);
  }, [goTo]);

  const prev = useCallback(() => {
    if (stepRef.current > 0) goTo(stepRef.current - 1);
  }, [goTo]);

  const replay = useCallback(() => {
    stepRef.current = 0;
    setStep(0);
    elapsedRef.current = 0;
    setProgress(reducedRef.current ? 1 : 0);
    playingRef.current = true;
    setPlaying(true);
    startLoop();
  }, [startLoop]);

  const setSpeed = useCallback((s: number) => {
    speedRef.current = s;
    setSpeedState(s);
  }, []);

  // 步数变化（换母题）时回到第 1 步并暂停
  useEffect(() => {
    stepRef.current = 0;
    setStep(0);
    elapsedRef.current = ENTER_MS;
    setProgress(1);
    playingRef.current = false;
    setPlaying(false);
    stopLoop();
  }, [count, stopLoop]);

  useEffect(() => stopLoop, [stopLoop]);

  return { step, playing, speed, progress, play, pause, toggle, next, prev, replay, goTo, setSpeed, reduced };
}
