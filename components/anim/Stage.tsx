'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Scene, VIEW_W, VIEW_H } from './types';
import type { Timeline } from './useTimeline';

function speak(text: string) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'zh-CN';
    u.rate = 0.95;
    u.pitch = 1;
    window.speechSynthesis.speak(u);
  } catch {
    /* 语音不可用时静默降级 */
  }
}

const SPEEDS = [0.5, 1, 1.5];

export interface StageProps {
  title: string;
  icon: string;
  subtitle?: string;
  scenes: Scene[];
  timeline: Timeline;
  /** 参数组合不合法时的提示（红色提示条） */
  issue?: string | null;
  /** 已开窍（走到最后一步且已记录）时传入：显示“开窍”印章与开窍进度 */
  kaiqiao?: { count: number; total: number } | null;
  /** SVG 画布内容（已按 step / progress 计算） */
  children: React.ReactNode;
}

/**
 * 统一舞台：标题栏 + 16:9→13:9 画布 + 旁白字幕 + 公式条 + 进度点 + 控件条。
 * 所有母题共用这一份外壳，母题组件只负责画布内容。
 */
export function Stage({ title, icon, subtitle, scenes, timeline, issue, kaiqiao, children }: StageProps) {
  const { step, playing, speed, progress, toggle, next, prev, replay, goTo, setSpeed, reduced } = timeline;
  const scene = scenes[Math.min(step, scenes.length - 1)];
  const n = scenes.length;
  const [readAloud, setReadAloud] = useState(false);
  const readRef = useRef(false);
  readRef.current = readAloud;
  const lastSpokenRef = useRef('');
  const chipsRef = useRef<HTMLDivElement | null>(null);
  const activeChipRef = useRef<HTMLSpanElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLDivElement | null>(null);
  // 画布最大高度：桌面 420；平板/手机按视口高度自适应，保证「标题 + 画布 + 字幕 + 公式 + 步骤点 + 控件」
  // 整个舞台一屏看全，不用上下滑动。
  const [canvasMaxH, setCanvasMaxH] = useState(420);

  useEffect(() => {
    const fit = () => {
      const root = rootRef.current;
      const canvas = canvasRef.current;
      if (!root || !canvas) return;
      // 画布以外的舞台高度（标题栏 / 字幕 / 公式条 / 步骤条 / 控件条 / 开窍条）
      const chrome = root.offsetHeight - canvas.offsetHeight;
      const viewportH = window.visualViewport?.height ?? window.innerHeight;
      // 顶部吸顶导航会占掉一部分可视高度
      let reservedTop = 0;
      document.querySelectorAll<HTMLElement>('[data-sticky-top]').forEach((el) => {
        if (window.getComputedStyle(el).position === 'sticky') reservedTop += el.offsetHeight;
      });
      // 舞台在首屏上部（平板/桌面分栏）：把舞台上方的标题区也算进去，首屏不滚动就能看全；
      // 手机上舞台排在题目卡片下方，就按吸顶导航占位算（滚到舞台时同样一屏看全）。
      const top = root.getBoundingClientRect().top;
      const topInset = top >= 0 && top < viewportH * 0.45 ? top : reservedTop;
      const avail = viewportH - topInset - chrome - 10;
      const next = Math.max(180, Math.min(420, Math.floor(avail)));
      setCanvasMaxH((prev) => (Math.abs(prev - next) > 1 ? next : prev));
    };
    fit();
    window.addEventListener('resize', fit);
    window.addEventListener('orientationchange', fit);
    window.visualViewport?.addEventListener('resize', fit);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fit) : null;
    if (ro && rootRef.current) ro.observe(rootRef.current);
    return () => {
      window.removeEventListener('resize', fit);
      window.removeEventListener('orientationchange', fit);
      window.visualViewport?.removeEventListener('resize', fit);
      ro?.disconnect();
    };
  }, []);

  // 步骤切换时把当前公式条滚到可见（移动端公式条可横向滚动）
  useEffect(() => {
    const row = chipsRef.current;
    const chip = activeChipRef.current;
    if (!row || !chip) return;
    const chipRight = chip.offsetLeft + chip.offsetWidth;
    const viewRight = row.scrollLeft + row.clientWidth;
    if (chipRight > viewRight - 4 || chip.offsetLeft < row.scrollLeft) {
      const target = Math.max(0, chipRight - row.clientWidth + 8);
      row.scrollTo({ left: target, behavior: reduced ? 'auto' : 'smooth' });
    }
  }, [step, reduced]);

  // 切换步骤时，如开启朗读则播报当前步字幕
  useEffect(() => {
    if (!readAloud || !scene) return;
    const text = scene.formula ? `${scene.caption}。${scene.formula}` : scene.caption;
    if (lastSpokenRef.current === text) return;
    lastSpokenRef.current = text;
    speak(text);
  }, [readAloud, scene]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          /* noop */
        }
      }
    };
  }, []);

  const toggleRead = useCallback(() => {
    setReadAloud((on) => {
      const nextOn = !on;
      if (nextOn && scene) {
        const text = scene.formula ? `${scene.caption}。${scene.formula}` : scene.caption;
        lastSpokenRef.current = text;
        speak(text);
      } else if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          /* noop */
        }
      }
      return nextOn;
    });
  }, [scene]);

  const cycleSpeed = useCallback(() => {
    const idx = SPEEDS.indexOf(speed);
    setSpeed(SPEEDS[(idx + 1) % SPEEDS.length]);
  }, [speed, setSpeed]);

  const formulaScenes = scenes.map((s, i) => ({ s, i })).filter((x) => !!x.s.formula);

  return (
    <div ref={rootRef} className="rounded-xl bg-white">
      {/* 标题栏 */}
      <div className="flex items-start justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className="w-9 h-9 shrink-0 rounded-lg flex items-center justify-center text-lg"
            style={{ backgroundColor: 'var(--anim-primary-soft)' }}
            aria-hidden="true"
          >
            {icon}
          </span>
          <div className="min-w-0">
            <div className="text-[15px] sm:text-base font-semibold text-slate-800 leading-tight truncate">{title} · 分步演示</div>
            {subtitle ? <div className="text-xs text-slate-500 leading-snug">{subtitle}</div> : null}
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <span
            className="hidden sm:inline-flex items-center h-7 px-2.5 rounded-full text-xs font-medium"
            style={{ backgroundColor: playing ? 'var(--anim-green-soft)' : 'var(--anim-primary-soft)', color: playing ? '#047857' : '#1d4ed8' }}
          >
            {playing ? '播放中' : `第 ${step + 1}/${n} 步`}
          </span>
          <button
            type="button"
            onClick={toggleRead}
            aria-label={readAloud ? '关闭步骤朗读' : '朗读本步'}
            aria-pressed={readAloud}
            className="w-11 h-11 rounded-lg flex items-center justify-center text-base border transition-colors touch-manipulation"
            style={{
              borderColor: readAloud ? 'var(--anim-primary)' : 'var(--anim-grid)',
              backgroundColor: readAloud ? 'var(--anim-primary-soft)' : '#fff',
            }}
          >
            <span aria-hidden="true">{readAloud ? '🔊' : '🔈'}</span>
          </button>
        </div>
      </div>

      {/* 画布：按视口高度自适应，宽度按 520:360 比例收窄并居中 */}
      <div
        ref={canvasRef}
        className="anim-canvas rounded-xl overflow-hidden border mx-auto"
        style={{
          backgroundColor: 'var(--anim-canvas)',
          borderColor: 'var(--anim-grid)',
          width: '100%',
          maxWidth: Math.round((canvasMaxH * VIEW_W) / VIEW_H),
        }}
      >
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          width="100%"
          role="img"
          aria-label={`${title}分步演示：${scene?.caption ?? ''}`}
          style={{ display: 'block', width: '100%', height: 'auto', maxHeight: canvasMaxH }}
        >
          <title>{`${title}：${scene?.caption ?? ''}`}</title>
          {children}
        </svg>
      </div>

      {issue ? (
        <div
          role="status"
          className="mt-2 px-3 py-2 rounded-lg text-[13px] leading-snug flex items-start gap-1.5"
          style={{ backgroundColor: 'var(--anim-red-soft)', color: '#b91c1c' }}
        >
          <span aria-hidden="true" className="shrink-0">⚠</span>
          <span>{issue}</span>
        </div>
      ) : null}

      {/* 旁白字幕 */}
      <div className="mt-2.5 min-h-[3rem] sm:min-h-[3.25rem]" aria-live="polite" aria-atomic="true">
        <p
          className="text-[15px] sm:text-base text-slate-800 leading-snug m-0"
          style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
        >
          {scene?.caption}
        </p>
      </div>

      {/* 公式条：已出现的公式淡化，当前步高亮 */}
      {formulaScenes.length > 0 ? (
        <div ref={chipsRef} className="mt-1 mb-2 flex items-center gap-1.5 overflow-x-auto pb-1" style={{ scrollbarWidth: 'thin' }}>
          {formulaScenes.map(({ s, i }) => {
            const visible = i <= step;
            if (!visible) return null;
            const current = i === step;
            return (
              <span
                key={s.id}
                ref={current ? activeChipRef : undefined}
                className="shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1 font-mono text-[13px] sm:text-sm transition-colors"
                style={{
                  backgroundColor: current ? 'var(--anim-primary-soft)' : '#f1f5f9',
                  color: current ? '#1d4ed8' : '#94a3b8',
                  fontWeight: current ? 700 : 500,
                }}
              >
                {s.formula}
              </span>
            );
          })}
        </div>
      ) : null}

      {/* 进度条（可点击跳步） */}
      <div className="mt-2 flex items-center gap-1.5" role="tablist" aria-label="演示步骤">
        <span className="sm:hidden text-[11px] text-slate-500 tabular-nums shrink-0 w-8">{step + 1}/{n}</span>
        {scenes.map((s, i) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={i === step}
            aria-label={`第 ${i + 1} 步：${s.caption}`}
            onClick={() => goTo(i)}
            className="flex-1 h-6 flex items-center touch-manipulation"
          >
            <span
              className="block w-full rounded-full transition-all"
              style={{
                height: i === step ? 6 : 4,
                backgroundColor: i === step ? 'var(--anim-primary)' : i < step ? '#93c5fd' : 'var(--anim-grid)',
              }}
            />
          </button>
        ))}
      </div>

      {/* 控件条 */}
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={prev}
          disabled={step === 0}
          aria-label="上一步"
          className="anim-ctrl flex-1 basis-[28%] sm:basis-auto"
        >
          ◀ 上一步
        </button>
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? '暂停' : '播放'}
          className="anim-ctrl anim-ctrl-primary flex-1 basis-[36%] sm:basis-auto"
        >
          {playing ? '⏸ 暂停' : '▶ 播放'}
        </button>
        <button
          type="button"
          onClick={next}
          disabled={step === n - 1}
          aria-label="下一步"
          className="anim-ctrl flex-1 basis-[28%] sm:basis-auto"
        >
          下一步 ▶
        </button>
        <button type="button" onClick={replay} aria-label="重播" className="anim-ctrl flex-1 basis-[40%] sm:basis-auto">
          ↻ 重播
        </button>
        <button
          type="button"
          onClick={cycleSpeed}
          aria-label={`播放速度 ${speed} 倍，点击切换`}
          className="anim-ctrl flex-1 basis-[40%] sm:basis-auto"
        >
          速度 {speed}×
        </button>
      </div>

      {/* 开窍：走到最后一步，且已记入开窍进度 */}
      {kaiqiao ? (
        <div
          role="status"
          className="mt-3 flex items-center justify-between gap-3 rounded-lg px-3 py-2.5"
          style={{ backgroundColor: 'var(--anim-amber-soft)', border: '1px solid rgba(217,119,6,0.35)' }}
        >
          <div className="min-w-0">
            <div className="text-[13px] font-semibold sm:text-sm" style={{ color: 'var(--anim-ink)' }}>
              这一步看懂了，这个母题就开窍了
            </div>
            <div className="mt-0.5 text-xs" style={{ color: 'var(--anim-muted)' }}>
              已记入开窍进度：{kaiqiao.count} / {kaiqiao.total} 个母题
            </div>
          </div>
          <span className="kaiqiao-stamp" aria-hidden="true">
            开窍
          </span>
        </div>
      ) : null}
    </div>
  );
}
