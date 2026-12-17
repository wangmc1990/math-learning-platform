'use client';
import { topics as ALL_TOPICS } from '@/lib/topics';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

/** 服务端渲染时退化为 useEffect；浏览器里在首帧绘制前执行，避免已看过的用户闪一下开场 */
const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

/**
 * 首页开场动画（打开首页前播放一次）：
 * 数学公式、历史年代、地理与生物知识……从屏幕四周快速向中间聚拢，
 * 在中心拼成「开窍」两个字，停一停，再淡出露出首页。
 *
 * - 同一标签页（会话）只播一次；地址带 ?intro=1 可强制重看（新标签页打开首页也会播）
 * - 点任意处、按 Esc 或点「跳过」立即进首页
 * - prefers-reduced-motion 直接进首页（CSS 也先隐藏，避免闪一下）
 * - 播放期间锁定滚动，结束后恢复
 */

let playedThisTab = false;
const INTRO_SEEN_KEY = 'learn_intro_seen_v1';

const FONT_SERIF =
  '"Songti SC","Noto Serif SC","Source Han Serif SC","STSong","SimSun",Georgia,"Noto Serif CJK SC",serif';
const FONT_SANS =
  '"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans SC","Noto Sans CJK SC",system-ui,sans-serif';

const INK = 'rgb(15,23,42)';
const PRIMARY = 'rgb(37,99,235)';
const AMBER = 'rgb(180,83,9)';

/** 聚拢进来的各种知识（数学公式 / 历史 / 地理 / 生物 / 理化） */
const POOL: Array<{ text: string; serif?: boolean; color?: string }> = [
  // 数学
  { text: 'a² + b² = c²', serif: true, color: PRIMARY },
  { text: 'S = πr²', serif: true, color: PRIMARY },
  { text: '(和 + 差) ÷ 2 = 大数', serif: true, color: INK },
  { text: '和 ÷ (倍数 + 1) = 小数', serif: true, color: INK },
  { text: '差 ÷ (倍数 − 1) = 小数', serif: true, color: INK },
  { text: 'S = (a + b) × h ÷ 2', serif: true, color: PRIMARY },
  { text: 'V = 底面积 × 高', serif: true, color: INK },
  { text: '路程 ÷ 速度和 = 相遇时间', serif: true, color: INK },
  { text: 'C = 2πr', serif: true, color: PRIMARY },
  { text: 'π ≈ 3.14159', serif: true, color: AMBER },
  { text: '鸡兔同笼：假设全是鸡', serif: false, color: INK },
  { text: '1 千米 = 1000 米', serif: false, color: INK },
  // 历史
  { text: '秦始皇统一六国', serif: false, color: INK },
  { text: '1840 年 鸦片战争', serif: false, color: INK },
  { text: '张骞出使西域', serif: false, color: AMBER },
  { text: '《史记》司马迁', serif: false, color: INK },
  { text: '郑和下西洋', serif: false, color: INK },
  { text: '贞观之治', serif: false, color: AMBER },
  { text: '1911 年 辛亥革命', serif: false, color: INK },
  // 地理
  { text: '地球自转一周约 24 小时', serif: false, color: INK },
  { text: '七大洲，四大洋', serif: false, color: INK },
  { text: '等高线越密，坡度越陡', serif: false, color: INK },
  { text: '秦岭—淮河一线', serif: false, color: AMBER },
  { text: '季风气候：雨热同期', serif: false, color: INK },
  // 生物
  { text: '光合作用：二氧化碳 + 水 → 有机物 + 氧气', serif: false, color: INK },
  { text: '细胞是生命活动的基本单位', serif: false, color: INK },
  { text: '食物链：草 → 兔 → 鹰', serif: false, color: INK },
  { text: '血液循环：动脉 → 毛细血管 → 静脉', serif: false, color: INK },
  { text: 'DNA 双螺旋', serif: false, color: AMBER },
  // 理化
  { text: 'H₂O 是水', serif: false, color: INK },
  { text: '光速 ≈ 3 × 10⁸ m/s', serif: true, color: INK },
  { text: '光年是距离单位', serif: false, color: INK },
  { text: 'E = mc²', serif: true, color: PRIMARY },
];

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rad = Math.min(r, h / 2, w / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

type Pt = { x: number; y: number };
type Dot = {
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  delay: number;
  dur: number;
  r: number;
  color: string;
};
type FlyText = {
  text: string;
  font: string;
  color: string;
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  ux: number;
  uy: number;
  sway: number;
  phase: number;
  rot: number;
  delay: number;
  dur: number;
};

/** 把「开窍」两个字画到离屏画布上，按像素采样出一组点，用来“拼字” */
function sampleGlyphs(fs: number, cx: number, cy: number) {
  const gap = Math.round(fs * 0.12);
  const pad = Math.ceil(fs * 0.22);
  const off = document.createElement('canvas');
  const oc = off.getContext('2d', { willReadFrequently: true });
  const fallback = { pts: [] as Pt[], w1: 0, gap, width: 0, left: cx, top: cy };
  if (!oc) return fallback;
  oc.font = `900 ${fs}px ${FONT_SERIF}`;
  const w1 = oc.measureText('开').width;
  const w2 = oc.measureText('窍').width;
  const total = w1 + gap + w2;
  const bw = Math.ceil(total + pad * 2);
  const bh = Math.ceil(fs * 1.36);
  off.width = bw;
  off.height = bh;
  oc.font = `900 ${fs}px ${FONT_SERIF}`;
  oc.textAlign = 'left';
  oc.textBaseline = 'middle';
  oc.fillStyle = '#fff';
  const midY = bh / 2;
  oc.fillText('开', pad, midY);
  oc.fillText('窍', pad + w1 + gap, midY);
  const data = oc.getImageData(0, 0, bw, bh).data;
  const step = fs >= 120 ? 7 : fs >= 86 ? 6 : 4;
  const pts: Pt[] = [];
  for (let y = 0; y < bh; y += step) {
    for (let x = 0; x < bw; x += step) {
      if (data[(y * bw + x) * 4 + 3] > 128) {
        pts.push({ x: cx - bw / 2 + x, y: cy - bh / 2 + y });
      }
    }
  }
  return { pts, w1, gap, width: total, left: cx - total / 2, top: cy - bh / 2 };
}

/** 完全播完的时刻（秒）：聚拢 ~0.9s → 显字 ~0.5s → 停留 → 结束 */
const T_GLYPH = 0.9;
const T_END = 2.5;

export default function HomeIntro() {
  const [phase, setPhase] = useState<'intro' | 'leaving' | 'done'>('intro');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const leaveTimer = useRef<number | null>(null);

  const leave = useCallback(() => {
    setPhase((p) => (p === 'intro' ? 'leaving' : p));
  }, []);

  // 同一标签页（会话）只播一次；地址带 ?intro=1 可强制重看；减少动态效果时直接进首页
  useIsoLayoutEffect(() => {
    if (phase !== 'intro') return;
    let reduce = false;
    let seen = playedThisTab;
    let forced = false;
    try {
      reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      seen = seen || window.sessionStorage.getItem(INTRO_SEEN_KEY) === '1';
      forced = new URLSearchParams(window.location.search).has('intro');
    } catch {
      /* 隐私模式等：忽略存储 */
    }
    if (reduce || (seen && !forced)) {
      playedThisTab = true;
      setPhase('done');
      return;
    }
    playedThisTab = true;
    try {
      window.sessionStorage.setItem(INTRO_SEEN_KEY, '1');
    } catch {
      /* ignore */
    }
  }, [phase]);

  // 淡出结束后卸载
  useEffect(() => {
    if (phase !== 'leaving') return;
    leaveTimer.current = window.setTimeout(() => setPhase('done'), 480);
    return () => {
      if (leaveTimer.current) window.clearTimeout(leaveTimer.current);
    };
  }, [phase]);

  // 播放期间锁定页面滚动，结束/卸载后恢复
  useEffect(() => {
    if (phase === 'done') return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [phase]);

  // Esc 跳过
  useEffect(() => {
    if (phase !== 'intro') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') leave();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, leave]);

  // 开场动画本体
  useEffect(() => {
    if (phase !== 'intro') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let startTs = 0;
    let fs = 96;
    let cx = 0;
    let cy = 0;
    let layout = { pts: [] as Pt[], w1: 0, gap: 0, width: 0, left: 0 };
    let dots: Dot[] = [];
    let texts: FlyText[] = [];
    let done = false;

    const build = () => {
      cx = w / 2;
      cy = h * 0.46;
      fs = Math.round(Math.min(w * 0.21, h * 0.24, 170));
      const g = sampleGlyphs(fs, cx, cy);
      layout = { pts: g.pts, w1: g.w1, gap: g.gap, width: g.width, left: g.left ?? cx - g.width / 2 };

      const pts = g.pts.slice();
      // 打乱，让点从四面八方随机落位
      for (let i = pts.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pts[i], pts[j]] = [pts[j], pts[i]];
      }
      const diag = Math.hypot(w, h);
      const colors = [PRIMARY, PRIMARY, PRIMARY, PRIMARY, PRIMARY, PRIMARY, INK, INK, INK, AMBER];

      dots = pts.slice(0, 1400).map((p) => {
        const ang = rand(0, Math.PI * 2);
        const R = diag * rand(0.48, 0.72);
        return {
          sx: cx + Math.cos(ang) * R,
          sy: cy + Math.sin(ang) * R * 0.9,
          tx: p.x,
          ty: p.y,
          delay: rand(0, 0.42),
          dur: rand(0.48, 0.86),
          r: rand(1.1, 2.2),
          color: colors[Math.floor(Math.random() * colors.length)],
        };
      });

      const k = Math.max(16, Math.min(30, Math.round(pts.length * 0.075)));
      texts = Array.from({ length: k }, (_, i) => {
        const item = POOL[(i * 7 + Math.floor(Math.random() * 3)) % POOL.length];
        const tgt = pts[Math.floor(Math.random() * pts.length)] || { x: cx, y: cy };
        const ang = rand(0, Math.PI * 2);
        const R = diag * rand(0.5, 0.72);
        const sx = cx + Math.cos(ang) * R;
        const sy = cy + Math.sin(ang) * R * 0.9;
        const dx = tgt.x - sx;
        const dy = tgt.y - sy;
        const len = Math.hypot(dx, dy) || 1;
        const size = Math.round(Math.min(19, Math.max(13, fs * 0.115)));
        return {
          text: item.text,
          font: `${item.serif ? 600 : 500} ${size}px ${item.serif ? FONT_SERIF : FONT_SANS}`,
          color: item.color || INK,
          sx,
          sy,
          tx: tgt.x,
          ty: tgt.y,
          ux: -dy / len,
          uy: dx / len,
          sway: rand(8, 22),
          phase: rand(0, Math.PI * 2),
          rot: rand(-0.35, 0.35),
          delay: rand(0, 0.24),
          dur: rand(0.5, 0.82),
        };
      });
    };

    const resize = () => {
      const nw = Math.max(1, Math.round(window.innerWidth));
      const nh = Math.max(1, Math.round(window.innerHeight));
      const ndpr = Math.min(2, window.devicePixelRatio || 1);
      w = nw;
      h = nh;
      dpr = ndpr;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
    };

    resize();

    const paint = (t: number) => {
      ctx.clearRect(0, 0, w, h);

      // 1) 小点：从四周飞向「开窍」的笔画位置，落定后留在那里，点组成字
      for (const d of dots) {
        const p = (t - d.delay) / d.dur;
        if (p <= 0) continue;
        const e = Math.pow(clamp01(p), 2.1);
        const x = d.sx + (d.tx - d.sx) * e;
        const y = d.sy + (d.ty - d.sy) * e;
        const a = Math.min(1, p * 5) * (p >= 1 ? 0.86 : 0.92);
        ctx.globalAlpha = a;
        ctx.fillStyle = d.color;
        ctx.beginPath();
        ctx.arc(x, y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 2) 各种知识的文字：加速飞向中心，接近时缩小淡出，落在字上
      for (const s of texts) {
        const p = (t - s.delay) / s.dur;
        if (p <= 0 || p >= 1) continue;
        const e = Math.pow(p, 2.1);
        const sway = Math.sin(p * Math.PI * 2 + s.phase) * s.sway * (1 - p);
        const x = s.sx + (s.tx - s.sx) * e + s.ux * sway;
        const y = s.sy + (s.ty - s.sy) * e + s.uy * sway;
        const alpha = smooth(p / 0.1) * (p > 0.8 ? 1 - smooth((p - 0.8) / 0.2) : 1);
        const scale = (0.94 + 0.06 * smooth(p / 0.15)) * (1 - 0.45 * smooth((p - 0.8) / 0.2));
        if (alpha <= 0.01) continue;
        ctx.save();
        ctx.globalAlpha = alpha * 0.94;
        ctx.translate(x, y);
        ctx.rotate(s.rot * (1 - e));
        ctx.scale(scale, scale);
        ctx.font = s.font;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = s.color;
        ctx.fillText(s.text, 0, 0);
        ctx.restore();
      }

      // 3) 字显出来：荧光笔划一道，再叠上墨色的「开窍」
      const ga = smooth((t - T_GLYPH) / 0.5);
      if (ga > 0) {
        const left = layout.left;
        const hp = smooth((t - (T_GLYPH + 0.08)) / 0.5);
        if (hp > 0) {
          ctx.save();
          ctx.globalAlpha = 0.82;
          ctx.fillStyle = '#fde68a';
          const hx = left - fs * 0.06;
          const hy = cy + fs * 0.04;
          const hh = fs * 0.4;
          rr(ctx, hx, hy, (layout.width + fs * 0.12) * hp, hh, Math.min(10, fs * 0.06));
          ctx.fill();
          ctx.restore();
        }

        ctx.save();
        ctx.globalAlpha = ga * 0.95;
        ctx.fillStyle = INK;
        ctx.font = `900 ${fs}px ${FONT_SERIF}`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText('开', left, cy);
        ctx.fillText('窍', left + layout.w1 + layout.gap, cy);
        ctx.restore();
      }

      // 4) 小字：37 个母题，看懂了就开窍
      const ca = smooth((t - (T_GLYPH + 0.35)) / 0.4);
      if (ca > 0) {
        ctx.save();
        ctx.globalAlpha = ca;
        ctx.fillStyle = '#64748b';
        const capSize = Math.round(Math.min(18, Math.max(14, fs * 0.135)));
        ctx.font = `500 ${capSize}px ${FONT_SANS}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(ALL_TOPICS.length + ' 个母题，看懂了就开窍', cx, cy + fs * 0.72);
        ctx.restore();
      }
    };

    const frame = (now: number) => {
      if (done) return;
      if (!startTs) startTs = now;
      const t = (now - startTs) / 1000;
      paint(Math.min(t, T_END));
      if (t >= T_END) {
        done = true;
        leave();
        return;
      }
      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);

    const onResize = () => {
      resize();
      if (done) return;
      const t = startTs ? (performance.now() - startTs) / 1000 : 0;
      paint(Math.min(t, T_END));
    };
    window.addEventListener('resize', onResize);

    return () => {
      done = true;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
  }, [phase, leave]);

  if (phase === 'done') return null;

  return (
    <div
      className="home-intro fixed inset-0 z-[100] overflow-hidden transition-opacity duration-[450ms] ease-out"
      role="presentation"
      onClick={leave}
      style={{
        opacity: phase === 'leaving' ? 0 : 1,
        backgroundColor: '#f8fafc',
        backgroundImage: 'radial-gradient(60% 50% at 50% 45%, #ffffff 0%, #f8fafc 72%)',
        cursor: 'pointer',
      }}
    >
      <canvas ref={canvasRef} className="block h-full w-full" aria-hidden="true" />
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          leave();
        }}
        aria-label="跳过开场动画，直接进入首页"
        className="absolute right-4 inline-flex min-h-[44px] items-center rounded-lg border border-gray-200 bg-white/90 px-3.5 text-sm font-medium text-gray-600 shadow-sm hover:border-gray-400 hover:text-gray-900"
        style={{ top: 'max(16px, env(safe-area-inset-top))' }}
      >
        跳过
      </button>
    </div>
  );
}
