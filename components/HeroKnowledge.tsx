'use client';

import { useEffect, useRef } from 'react';

/**
 * 首页开场动画：知识向中间汇聚。
 * 数学公式、历史年代、地理常识、生物知识……一张张小纸条从画面四周出现，
 * 沿着向心的轨迹加速聚拢，在中央标题后面消散 —— 各种知识汇成一个道理。
 * 尊重 prefers-reduced-motion（只画一帧静止画面），离屏 / 切后台自动暂停。
 */

type KnowledgeItem = {
  text: string;
  serif: boolean;
  mark: boolean; // 荧光笔涂抹样式；否则是白底小卡片
  size?: number;
};

const POOL: KnowledgeItem[] = [
  // 数学
  { text: 'a² + b² = c²', serif: true, mark: false, size: 16 },
  { text: 'S = (a + b) × h ÷ 2', serif: true, mark: false, size: 15 },
  { text: '(和 + 差) ÷ 2 = 大数', serif: true, mark: true, size: 15 },
  { text: '和 ÷ (倍数 + 1) = 小数', serif: true, mark: false, size: 15 },
  { text: '差 ÷ (倍数 − 1) = 小数', serif: true, mark: false, size: 15 },
  { text: 'V = 底面积 × 高', serif: true, mark: false, size: 15 },
  { text: 'S = πr²', serif: true, mark: true, size: 17 },
  { text: '路程 ÷ 速度和 = 相遇时间', serif: true, mark: false, size: 14 },
  { text: '周长 = 2 × (长 + 宽)', serif: true, mark: false, size: 14 },
  { text: 'π ≈ 3.14159', serif: true, mark: true, size: 16 },
  // 历史
  { text: '秦始皇统一六国', serif: false, mark: false },
  { text: '1840 年 鸦片战争', serif: false, mark: false },
  { text: '张骞出使西域', serif: false, mark: true },
  { text: '《史记》司马迁', serif: false, mark: false },
  { text: '郑和下西洋', serif: false, mark: false },
  { text: '贞观之治', serif: false, mark: true },
  // 地理
  { text: '地球自转一周约 24 小时', serif: false, mark: false },
  { text: '七大洲，四大洋', serif: false, mark: false },
  { text: '等高线越密，坡度越陡', serif: false, mark: false },
  { text: '秦岭—淮河一线', serif: false, mark: true },
  // 生物
  { text: '光合作用：二氧化碳 + 水 → 有机物 + 氧气', serif: false, mark: false, size: 13 },
  { text: '细胞是生命活动的基本单位', serif: false, mark: false, size: 13 },
  { text: '食物链：草 → 兔 → 鹰', serif: false, mark: false },
  { text: '血液循环：动脉 → 毛细血管 → 静脉', serif: false, mark: false, size: 13 },
  // 其他
  { text: 'H₂O 是水', serif: false, mark: false },
  { text: '光年是距离单位', serif: false, mark: false },
  { text: '1 千米 = 1000 米', serif: false, mark: true },
];

const FONT_SERIF =
  '"Songti SC","Noto Serif SC","Source Han Serif SC","STSong","SimSun",Georgia,"Noto Serif CJK SC",serif';
const FONT_SANS =
  '"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans SC","Noto Sans CJK SC",system-ui,sans-serif';

const INK = '22,34,60';
const AMBER = '217,119,6';
const HIGHLIGHT = '255,215,114';

type Snippet = {
  item: KnowledgeItem;
  angle: number;
  t: number; // 0 → 1 生命进度
  duration: number; // 秒
  phase: number;
  sway: number;
};

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const smooth = (x: number) => Math.max(0, Math.min(1, x));

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export default function HeroKnowledge({ className = '' }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const host = canvas.parentElement;
    if (!host) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

    let w = 0;
    let h = 0;
    let dpr = 1;
    let snips: Snippet[] = [];
    let pulses: { born: number; angle: number; len: number }[] = [];
    let clock = 0;
    let raf = 0;
    let last = 0;
    let running = false;
    let inView = true;

    const pickItem = (avoid?: string): KnowledgeItem => {
      for (let i = 0; i < 8; i++) {
        const it = POOL[Math.floor(Math.random() * POOL.length)];
        if (it.text !== avoid) return it;
      }
      return POOL[0];
    };

    const makeSnip = (initial: boolean): Snippet => {
      const item = pickItem();
      return {
        item,
        angle: rand(0, Math.PI * 2),
        t: initial ? rand(0, 0.92) : 0,
        duration: rand(7.5, 12),
        phase: rand(0, Math.PI * 2),
        sway: rand(6, 14),
      };
    };

    const seed = () => {
      const area = w * h;
      const count = Math.max(10, Math.min(22, Math.round(area / 52000)));
      snips = Array.from({ length: count }, () => makeSnip(true));
      pulses = [];
      clock = 0;
    };

    const paint = () => {
      ctx.clearRect(0, 0, w, h);
      if (w < 2 || h < 2) return;
      const cx = w * 0.5;
      const cy = h * 0.48;
      const ex = w * 0.62 + 48;
      const ey = h * 0.62 + 48;
      const mobile = w < 640;

      // 「开窍」的一瞬：有知识被吸收时，中心向外闪出几道短线
      if (pulses.length) {
        const base = Math.min(w, h) * 0.3;
        pulses = pulses.filter((p) => clock - p.born < 0.9);
        for (const p of pulses) {
          const k = (clock - p.born) / 0.9;
          const r0 = base + k * Math.min(w, h) * 0.16;
          ctx.save();
          ctx.globalAlpha = (1 - k) * 0.55;
          ctx.strokeStyle = 'rgb(' + AMBER + ')';
          ctx.lineWidth = 2;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(p.angle) * r0, cy + Math.sin(p.angle) * r0);
          ctx.lineTo(
            cx + Math.cos(p.angle) * (r0 + p.len * (1 - k * 0.5)),
            cy + Math.sin(p.angle) * (r0 + p.len * (1 - k * 0.5))
          );
          ctx.stroke();
          ctx.restore();
        }
      }

      for (const s of snips) {
        const t = s.t;
        const ease = Math.pow(t, 1.7);
        const cos = Math.cos(s.angle);
        const sin = Math.sin(s.angle);
        const sx = cx + cos * ex;
        const sy = cy + sin * ey;

        // 垂直方向的轻微摆动，让轨迹不那么机械
        const nx = -sin;
        const ny = cos;
        const sway = Math.sin(t * Math.PI * 3 + s.phase) * s.sway * (1 - t);

        const x = sx + (cx - sx) * ease + nx * sway;
        const y = sy + (cy - sy) * ease + ny * sway;

        const fadeStart = mobile ? 0.48 : 0.5;
        const fadeSpan = mobile ? 0.3 : 0.26;
        const fadeIn = smooth(t / 0.1);
        const fadeOut = t > fadeStart ? 1 - smooth((t - fadeStart) / fadeSpan) : 1;
        const alpha = fadeIn * fadeOut;
        if (alpha <= 0.01) continue;

        const scale =
          (0.92 + 0.08 * smooth(t / 0.14)) * (1 - 0.3 * smooth((t - fadeStart) / fadeSpan));

        const item = s.item;
        const size = item.size ?? 14;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(x, y);
        ctx.scale(scale, scale);
        ctx.font = `${item.serif ? 600 : 500} ${size}px ${item.serif ? FONT_SERIF : FONT_SANS}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = `rgb(${INK})`;

        const tw = ctx.measureText(item.text).width;

        if (item.mark) {
          // 荧光笔划过的一条底色
          const bh = Math.round(size * 0.66);
          ctx.fillStyle = `rgba(${HIGHLIGHT},0.72)`;
          rr(ctx, -tw / 2 - 6, 2, tw + 12, bh, 3);
          ctx.fill();
          ctx.fillStyle = `rgb(${INK})`;
          ctx.fillText(item.text, 0, 0);
        } else {
          const padX = mobile ? 10 : 12;
          const bh = size + 16;
          rr(ctx, -tw / 2 - padX, -bh / 2, tw + padX * 2, bh, 5);
          ctx.fillStyle = 'rgba(255,255,255,0.93)';
          ctx.fill();
          ctx.strokeStyle = `rgba(${INK},0.17)`;
          ctx.lineWidth = 1;
          ctx.stroke();
          // 左侧一个小色标
          ctx.fillStyle = `rgba(${item.serif ? '47,73,198' : AMBER},0.9)`;
          rr(ctx, -tw / 2 - padX + 5, -bh / 2 + 7, 3, bh - 14, 1.5);
          ctx.fill();
          ctx.fillStyle = `rgb(${INK})`;
          ctx.fillText(item.text, 0, 0);
        }
        ctx.restore();
      }
    };

    const frame = (now: number) => {
      if (!running) return;
      if (!last) last = now;
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      for (let i = 0; i < snips.length; i++) {
        const s = snips[i];
        s.t += dt / s.duration;
        if (s.t >= 1) {
          const item = pickItem(s.item.text);
          s.item = item;
          s.angle = rand(0, Math.PI * 2);
          s.t = 0;
          s.duration = rand(7.5, 12);
          s.phase = rand(0, Math.PI * 2);
          s.sway = rand(6, 14);
          pulses.push({ born: clock, angle: rand(0, Math.PI * 2), len: rand(26, 54) });
          if (pulses.length > 10) pulses.shift();
        }
      }
      clock += dt;
      paint();
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (running) return;
      if (reduce.matches || document.hidden || !inView) {
        paint();
        return;
      }
      running = true;
      last = 0;
      raf = requestAnimationFrame(frame);
    };

    const stop = () => {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    const resize = () => {
      const rect = host.getBoundingClientRect();
      const nw = Math.max(1, Math.round(rect.width));
      const nh = Math.max(1, Math.round(rect.height));
      const ndpr = Math.min(2, window.devicePixelRatio || 1);
      if (nw === w && nh === h && ndpr === dpr) return;
      w = nw;
      h = nh;
      dpr = ndpr;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
      paint();
    };

    resize();
    start();

    const ro = new ResizeObserver(() => resize());
    ro.observe(host);

    const io = new IntersectionObserver((entries) => {
      inView = entries[0]?.isIntersecting ?? true;
      if (inView) start();
      else stop();
    });
    io.observe(canvas);

    const onVisibility = () => {
      if (document.hidden) stop();
      else if (inView) start();
    };
    document.addEventListener('visibilitychange', onVisibility);

    const onReduceChange = () => {
      stop();
      if (reduce.matches) paint();
      else if (inView) start();
    };
    if (typeof reduce.addEventListener === 'function') {
      reduce.addEventListener('change', onReduceChange);
    }

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      if (typeof reduce.removeEventListener === 'function') {
        reduce.removeEventListener('change', onReduceChange);
      }
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className={`pointer-events-none ${className}`} />;
}
