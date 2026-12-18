'use client';
import { topics as ALL_TOPICS } from '@/lib/topics';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

/** 服务端渲染时退化为 useEffect；浏览器里在首帧绘制前执行，避免已看过的用户闪一下开场 */
const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

/**
 * 首页开场动画（约 5 秒，深墨幕）：「一隙光 · 晨雾玻璃」主题的开场
 *
 *  0.0–0.5s  墨幕亮起：深墨底上，青蓝光晕从中心慢慢透出
 *  0.1–2.9s  聚：近两百条知识碎片（数学公式 / 历地生 / 理化 / 古诗文）+ 三千多个光点，
 *            分远中近三层，沿缓弯弧线从四周加速飞向中央「开窍」的笔画位置
 *  3.0–3.55s 开：中央一道横向光缝向上下展开，「开窍」由光缝里显形，
 *            一笔荧光黄短划从左到右掠过字面（开窍一瞬）
 *  3.7–4.1s  字幕：173 个母题，看懂了就开窍
 *  4.15–4.9s 散幕：墨幕沿光缝向上下溶开，露出背后的首页
 *
 * - 同一标签页（会话）只播一次；地址带 ?intro=1 可强制重看
 * - 点任意处、按 Esc / Enter / 空格 或点「跳过」立即进首页
 * - prefers-reduced-motion 直接进首页（CSS 也先隐藏，避免闪一下）
 * - 播放期间锁定滚动，结束后恢复
 */

let playedThisTab = false;
const INTRO_SEEN_KEY = 'learn_intro_seen_v2';

const FONT_SERIF =
  '"Songti SC","Noto Serif SC","Source Han Serif SC","STSong","SimSun",Georgia,"Noto Serif CJK SC",serif';
const FONT_SANS =
  '"Manrope","PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans SC","Noto Sans CJK SC",system-ui,sans-serif';

const INK_BG = '#07101F';
const LIGHT = '#F7FAFF';
const C_WHITE = 'rgba(236,244,255,0.92)';
const C_CYAN = '#7DD3FC';
const C_SKY = '#38BDF8';
const C_YELLOW = '#FDE047';
const C_MUTED = 'rgba(148,163,184,0.82)';

/** 聚拢进来的各种知识（数学 / 历史 / 地理 / 生物 / 理化 / 语文） */
const POOL: Array<{ text: string; serif?: boolean; color?: string }> = [
  // —— 数学（小学 + 初中）——
  { text: 'a² + b² = c²', serif: true, color: C_CYAN },
  { text: 'S = πr²', serif: true, color: C_CYAN },
  { text: 'C = 2πr', serif: true, color: C_WHITE },
  { text: 'S = (a + b) × h ÷ 2', serif: true, color: C_CYAN },
  { text: 'V = 底面积 × 高', serif: true, color: C_WHITE },
  { text: '(和 + 差) ÷ 2 = 大数', serif: true, color: C_WHITE },
  { text: '和 ÷ (倍数 + 1) = 小数', serif: true, color: C_WHITE },
  { text: '差 ÷ (倍数 − 1) = 小数', serif: true, color: C_WHITE },
  { text: '路程 ÷ 速度和 = 相遇时间', serif: false, color: C_WHITE },
  { text: '鸡兔同笼：假设全是鸡', serif: false, color: C_WHITE },
  { text: 'π ≈ 3.14159', serif: true, color: C_YELLOW },
  { text: 'x = (−b ± √Δ) ÷ 2a', serif: true, color: C_CYAN },
  { text: 'a² − b² = (a + b)(a − b)', serif: true, color: C_WHITE },
  { text: '(a + b)² = a² + 2ab + b²', serif: true, color: C_WHITE },
  { text: 'y = kx + b', serif: true, color: C_CYAN },
  { text: 'y = ax² + bx + c', serif: true, color: C_CYAN },
  { text: 'y = k ÷ x', serif: true, color: C_WHITE },
  { text: '|k| 的几何意义：面积不变', serif: false, color: C_YELLOW },
  { text: '拉窗帘：同底等高，面积不变', serif: false, color: C_YELLOW },
  { text: '平行线拐点：∠ = ∠ + ∠', serif: false, color: C_WHITE },
  { text: '手拉手：两个三角形全等', serif: false, color: C_WHITE },
  { text: '一线三等角 → 相似', serif: false, color: C_WHITE },
  { text: '将军饮马：两点之间线段最短', serif: false, color: C_YELLOW },
  { text: '垂径定理：CD ⊥ AB → AE = EB', serif: true, color: C_CYAN },
  { text: '圆周角 = 圆心角的一半', serif: false, color: C_WHITE },
  { text: 'x₁ + x₂ = −b ÷ a', serif: true, color: C_WHITE },
  { text: 'sin²θ + cos²θ = 1', serif: true, color: C_CYAN },
  { text: '1 + 2 + … + n = n(n + 1) ÷ 2', serif: true, color: C_WHITE },
  { text: '1 千米 = 1000 米', serif: false, color: C_MUTED },
  { text: '同底等高 → 面积相等', serif: false, color: C_WHITE },
  // —— 历史 ——
  { text: '秦始皇统一六国', serif: false, color: C_WHITE },
  { text: '1840 年 鸦片战争', serif: false, color: C_WHITE },
  { text: '张骞出使西域', serif: false, color: C_YELLOW },
  { text: '《史记》司马迁', serif: false, color: C_WHITE },
  { text: '郑和下西洋', serif: false, color: C_WHITE },
  { text: '贞观之治', serif: false, color: C_YELLOW },
  { text: '1911 年 辛亥革命', serif: false, color: C_WHITE },
  { text: '丝绸之路', serif: false, color: C_MUTED },
  { text: '商鞅变法', serif: false, color: C_WHITE },
  { text: '甲午中日战争', serif: false, color: C_MUTED },
  // —— 地理 ——
  { text: '地球自转一周约 24 小时', serif: false, color: C_WHITE },
  { text: '七大洲，四大洋', serif: false, color: C_WHITE },
  { text: '等高线越密，坡度越陡', serif: false, color: C_WHITE },
  { text: '秦岭—淮河一线', serif: false, color: C_YELLOW },
  { text: '季风气候：雨热同期', serif: false, color: C_WHITE },
  { text: '长江：世界第三长河', serif: false, color: C_WHITE },
  { text: '板块运动：碰撞与挤压', serif: false, color: C_MUTED },
  { text: '赤道周长约 4 万千米', serif: false, color: C_WHITE },
  { text: '东经 120° 北京时间', serif: false, color: C_MUTED },
  // —— 生物 ——
  { text: '光合作用：CO₂ + H₂O → 有机物 + O₂', serif: false, color: C_WHITE },
  { text: '细胞是生命活动的基本单位', serif: false, color: C_WHITE },
  { text: '食物链：草 → 兔 → 鹰', serif: false, color: C_WHITE },
  { text: '血液循环：动脉 → 毛细血管 → 静脉', serif: false, color: C_WHITE },
  { text: 'DNA 双螺旋', serif: false, color: C_YELLOW },
  { text: '基因控制性状', serif: false, color: C_MUTED },
  { text: '呼吸作用在线粒体', serif: false, color: C_WHITE },
  { text: '生态系统：生产者 · 消费者 · 分解者', serif: false, color: C_MUTED },
  { text: '反射弧：感受器 → 神经中枢 → 效应器', serif: false, color: C_WHITE },
  // —— 物理 / 化学 ——
  { text: 'H₂O 是水', serif: false, color: C_CYAN },
  { text: '光速 ≈ 3 × 10⁸ m/s', serif: true, color: C_WHITE },
  { text: '光年是距离单位', serif: false, color: C_WHITE },
  { text: 'E = mc²', serif: true, color: C_YELLOW },
  { text: 'F = ma', serif: true, color: C_CYAN },
  { text: '欧姆定律 I = U ÷ R', serif: true, color: C_CYAN },
  { text: 'P = UI', serif: true, color: C_WHITE },
  { text: '浮力 F = ρgV', serif: true, color: C_WHITE },
  { text: 'pH < 7 显酸性', serif: false, color: C_WHITE },
  { text: '质量守恒定律', serif: false, color: C_MUTED },
  { text: '能量守恒定律', serif: false, color: C_WHITE },
  { text: '2H₂ + O₂ = 2H₂O', serif: true, color: C_CYAN },
  // —— 语文 / 古诗文 ——
  { text: '床前明月光', serif: true, color: C_WHITE },
  { text: '海内存知己', serif: true, color: C_WHITE },
  { text: '学而时习之', serif: true, color: C_YELLOW },
  { text: '天将降大任于是人也', serif: true, color: C_WHITE },
  { text: '先天下之忧而忧', serif: true, color: C_WHITE },
  { text: '路漫漫其修远兮', serif: true, color: C_YELLOW },
  { text: '长风破浪会有时', serif: true, color: C_WHITE },
  { text: '问渠那得清如许', serif: true, color: C_WHITE },
  // —— 补充：小学 / 初中数学 ——
  { text: 'S = a × b', serif: true, color: C_WHITE },
  { text: 'C = 4a', serif: true, color: C_MUTED },
  { text: 'V = a³', serif: true, color: C_CYAN },
  { text: 'V = πr²h', serif: true, color: C_WHITE },
  { text: '除以一个数 = 乘它的倒数', serif: false, color: C_WHITE },
  { text: '0.25 = 1/4 = 25%', serif: true, color: C_YELLOW },
  { text: '最大公因数 · 最小公倍数', serif: false, color: C_WHITE },
  { text: '1 小时 = 60 分', serif: false, color: C_MUTED },
  { text: '三角形内角和 = 180°', serif: false, color: C_CYAN },
  { text: '同位角相等 → 两直线平行', serif: false, color: C_WHITE },
  { text: '中位线 = 底边的一半', serif: false, color: C_WHITE },
  { text: '对角线互相平分 → 平行四边形', serif: false, color: C_WHITE },
  { text: 'Δ = b² − 4ac', serif: true, color: C_YELLOW },
  { text: 'y = a(x − h)² + k', serif: true, color: C_CYAN },
  { text: 'tan A = 对边 ÷ 邻边', serif: true, color: C_WHITE },
  { text: '弧长 = nπr ÷ 180', serif: true, color: C_WHITE },
  { text: '圆心角 = 2 × 圆周角', serif: false, color: C_CYAN },
  { text: 'a³ + b³ = (a + b)(a² − ab + b²)', serif: true, color: C_WHITE },
  { text: 'a² + b² = c²（勾股定理）', serif: true, color: C_CYAN },
  { text: '对称轴：x = −b ÷ 2a', serif: false, color: C_WHITE },
  // —— 补充：历史 ——
  { text: '文景之治', serif: false, color: C_WHITE },
  { text: '开元盛世', serif: false, color: C_YELLOW },
  { text: '王安石变法', serif: false, color: C_WHITE },
  { text: '《资治通鉴》', serif: false, color: C_MUTED },
  { text: '郑成功收复台湾', serif: false, color: C_WHITE },
  { text: '1919 年 五四运动', serif: false, color: C_WHITE },
  { text: '都江堰 · 李冰', serif: false, color: C_MUTED },
  // —— 补充：地理 ——
  { text: '海拔每升 100 米，气温降 0.6℃', serif: false, color: C_WHITE },
  { text: '地球公转一周约 365 天', serif: false, color: C_WHITE },
  { text: '亚洲：面积最大的一洲', serif: false, color: C_WHITE },
  { text: '黄河——母亲河', serif: false, color: C_YELLOW },
  { text: '热带雨林：全年高温多雨', serif: false, color: C_MUTED },
  { text: '季风区与非季风区', serif: false, color: C_WHITE },
  // —— 补充：生物 ——
  { text: '线粒体：细胞的动力车间', serif: false, color: C_WHITE },
  { text: '蒸腾作用：根部到叶片', serif: false, color: C_WHITE },
  { text: 'DNA → 基因 → 性状', serif: false, color: C_YELLOW },
  { text: '食物网：多条食物链交错', serif: false, color: C_MUTED },
  { text: '血液循环：体循环 + 肺循环', serif: false, color: C_WHITE },
  // —— 补充：物理 / 化学 ——
  { text: 'ρ = m ÷ V', serif: true, color: C_CYAN },
  { text: 's = vt', serif: true, color: C_WHITE },
  { text: '杠杆平衡：F₁L₁ = F₂L₂', serif: true, color: C_CYAN },
  { text: '电功 W = UIt', serif: true, color: C_WHITE },
  { text: '化合价代数和为 0', serif: false, color: C_MUTED },
  { text: 'CaCO₃ → CaO + CO₂', serif: true, color: C_CYAN },
  { text: '燃烧三条件：可燃物 · 氧气 · 着火点', serif: false, color: C_WHITE },
  // —— 补充：语文 / 古诗文 ——
  { text: '春眠不觉晓', serif: true, color: C_WHITE },
  { text: '举头望明月', serif: true, color: C_WHITE },
  { text: '会当凌绝顶', serif: true, color: C_YELLOW },
  { text: '沉舟侧畔千帆过', serif: true, color: C_WHITE },
  { text: '山重水复疑无路', serif: true, color: C_WHITE },
  { text: '大漠孤烟直', serif: true, color: C_MUTED },
];

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
const easeOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 2.2);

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
  cxp: number;
  cyp: number;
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
  cxp: number;
  cyp: number;
  tx: number;
  ty: number;
  rot: number;
  delay: number;
  dur: number;
  alpha: number;
};

type Speck = { x: number; y: number; r: number; a: number; vy: number; f: number; p: number };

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

/** 时间轴（秒）：聚拢 → 开字 → 字幕 → 散幕，共约 4 秒 */
const T_GLYPH = 3.0;
const T_HL = 3.22;
const T_CAP = 3.68;
const T_DISS = 4.15;
const T_END = 4.9;

export default function HomeIntro() {
  const [phase, setPhase] = useState<'intro' | 'leaving' | 'done'>('intro');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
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
    leaveTimer.current = window.setTimeout(() => setPhase('done'), 320);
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

  // Esc / Enter / 空格 跳过
  useEffect(() => {
    if (phase !== 'intro') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') leave();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, leave]);

  // 开场动画本体
  useIsoLayoutEffect(() => {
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
    let specks: Speck[] = [];
    let done = false;

    const build = () => {
      cx = w / 2;
      cy = h * 0.455;
      fs = Math.round(Math.min(w * 0.21, h * 0.24, 172));
      const g = sampleGlyphs(fs, cx, cy);
      layout = { pts: g.pts, w1: g.w1, gap: g.gap, width: g.width, left: g.left ?? cx - g.width / 2 };

      const pts = g.pts.slice();
      for (let i = pts.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pts[i], pts[j]] = [pts[j], pts[i]];
      }

      const diag = Math.hypot(w, h);
      const isSmall = w < 640;

      // —— 1) 光点：飞向「开窍」的笔画位置，落定后组成字 ——
      const dotColors = [C_WHITE, C_WHITE, C_WHITE, C_WHITE, C_WHITE, C_WHITE, C_CYAN, C_CYAN, C_SKY, C_YELLOW];
      const dotMax = isSmall ? 1800 : 3400;
      dots = pts.slice(0, dotMax).map((p) => {
        const ang = rand(0, Math.PI * 2);
        const R = diag * rand(0.5, 0.78);
        const sx = cx + Math.cos(ang) * R;
        const sy = cy + Math.sin(ang) * R * 0.92;
        const dx = p.x - sx;
        const dy = p.y - sy;
        const len = Math.hypot(dx, dy) || 1;
        const arc = rand(-0.1, 0.1) * len;
        return {
          sx,
          sy,
          cxp: (sx + p.x) / 2 - (dy / len) * arc,
          cyp: (sy + p.y) / 2 + (dx / len) * arc,
          tx: p.x,
          ty: p.y,
          delay: rand(0.02, 1.35),
          dur: rand(1.25, 1.6),
          r: rand(1.0, 2.1) * Math.min(1, fs / 120),
          color: dotColors[Math.floor(Math.random() * dotColors.length)],
        };
      });

      // —— 2) 知识碎片：远中近三层，九十多个 ——
      const k = isSmall ? 96 : w < 1024 ? 140 : 190;
      const order = POOL.map((_, i) => i);
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
      const baseSize = Math.min(20, Math.max(13, fs * 0.108));
      texts = Array.from({ length: k }, (_, i) => {
        const item = POOL[order[i % order.length]];
        const layerRnd = Math.random();
        const layer = layerRnd < 0.3 ? 0 : layerRnd < 0.72 ? 1 : 2; // 0 远 / 1 中 / 2 近
        const tgt = pts[Math.floor(Math.random() * pts.length)] || { x: cx, y: cy };
        const ang = rand(0, Math.PI * 2);
        const R = diag * [rand(0.44, 0.58), rand(0.54, 0.68), rand(0.62, 0.8)][layer];
        const sx = cx + Math.cos(ang) * R;
        const sy = cy + Math.sin(ang) * R * 0.9;
        const dx = tgt.x - sx;
        const dy = tgt.y - sy;
        const len = Math.hypot(dx, dy) || 1;
        const arc = rand(-0.15, 0.15) * len;
        const size = Math.round(baseSize * [0.8, 1, 1.18][layer]);
        return {
          text: item.text,
          font: `${item.serif ? 600 : 500} ${size}px ${item.serif ? FONT_SERIF : FONT_SANS}`,
          color: item.color || C_WHITE,
          sx,
          sy,
          cxp: (sx + tgt.x) / 2 - (dy / len) * arc,
          cyp: (sy + tgt.y) / 2 + (dx / len) * arc,
          tx: tgt.x,
          ty: tgt.y,
          rot: rand(-0.4, 0.4),
          delay: [rand(0.0, 0.38), rand(0.04, 0.76), rand(0.06, 1.05)][layer],
          dur: [rand(1.6, 1.9), rand(1.5, 1.8), rand(1.4, 1.72)][layer],
          alpha: [0.5, 0.78, 1][layer],
        };
      });

      // —— 3) 墨幕里的微尘：从第 0 帧就在，避免开场空屏 ——
      const dustN = isSmall ? 60 : 110;
      specks = Array.from({ length: dustN }, () => ({
        x: rand(0, w),
        y: rand(0, h),
        r: rand(0.7, 1.7),
        a: rand(0.12, 0.38),
        vy: rand(4, 14),
        f: rand(0.4, 1.1),
        p: rand(0, Math.PI * 2),
      }));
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

      // ===== 0) 墨幕：散幕阶段沿光缝向上下溶开 =====
      const dp = t > T_DISS ? clamp01((t - T_DISS) / (T_END - T_DISS - 0.04)) : 0;
      const contentFade = 1 - smooth(dp * 3.4);
      const gapHalf = fs * 0.66 + easeOut(dp) * h * 0.72;

      ctx.fillStyle = INK_BG;
      if (dp <= 0) {
        ctx.fillRect(0, 0, w, h);
      } else {
        if (cy - gapHalf > 0) ctx.fillRect(0, 0, w, cy - gapHalf);
        if (cy + gapHalf < h) ctx.fillRect(0, cy + gapHalf, w, h - cy - gapHalf);
      }

      // 中心青蓝光晕，越接近开字越亮；右下角点一点暖黄
      const glow = smooth(t / 2.9);
      const rg = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.58);
      rg.addColorStop(0, `rgba(14,165,233,${(0.1 + 0.16 * glow) * (1 - dp)})`);
      rg.addColorStop(0.55, `rgba(6,182,212,${(0.05 + 0.06 * glow) * (1 - dp)})`);
      rg.addColorStop(1, 'rgba(7,16,31,0)');
      ctx.fillStyle = rg;
      if (dp <= 0) {
        ctx.fillRect(0, 0, w, h);
      } else {
        if (cy - gapHalf > 0) ctx.fillRect(0, 0, w, cy - gapHalf);
        if (cy + gapHalf < h) ctx.fillRect(0, cy + gapHalf, w, h - cy - gapHalf);
      }
      const wg = ctx.createRadialGradient(w * 0.84, h * 0.88, 0, w * 0.84, h * 0.88, Math.max(w, h) * 0.42);
      wg.addColorStop(0, `rgba(250,204,21,${0.06 * (1 - dp)})`);
      wg.addColorStop(1, 'rgba(250,204,21,0)');
      ctx.fillStyle = wg;
      if (dp <= 0) ctx.fillRect(0, 0, w, h);
      else {
        if (cy - gapHalf > 0) ctx.fillRect(0, 0, w, cy - gapHalf);
        if (cy + gapHalf < h) ctx.fillRect(0, cy + gapHalf, w, h - cy - gapHalf);
      }

      if (contentFade <= 0.01) {
        // 墨幕散完前，内容已经淡出，只留光缝边缘的余辉
      } else {
        // ===== 1) 微尘 =====
        for (const d of specks) {
          const yy = (((d.y - t * d.vy) % h) + h) % h;
          const xx = d.x + Math.sin(t * d.f + d.p) * 14;
          const tw = 0.55 + 0.45 * Math.sin(t * d.f * 1.7 + d.p);
          ctx.globalAlpha = d.a * tw * contentFade;
          ctx.fillStyle = 'rgb(186,230,253)';
          ctx.beginPath();
          ctx.arc(xx, yy, d.r, 0, Math.PI * 2);
          ctx.fill();
        }

        // ===== 2) 光点：沿缓弯弧线加速飞向笔画位置，落定后留在原处 =====
        for (const d of dots) {
          const p = (t - d.delay) / d.dur;
          if (p <= 0) continue;
          const e = Math.pow(clamp01(p), 2.05);
          const inv = 1 - e;
          const x = inv * inv * d.sx + 2 * inv * e * d.cxp + e * e * d.tx;
          const y = inv * inv * d.sy + 2 * inv * e * d.cyp + e * e * d.ty;
          const a = Math.min(1, p * 6) * (p >= 1 ? 0.9 : 0.95) * contentFade;
          if (a <= 0.01) continue;
          ctx.globalAlpha = a;
          ctx.fillStyle = d.color;
          ctx.beginPath();
          ctx.arc(x, y, d.r, 0, Math.PI * 2);
          ctx.fill();
        }

        // ===== 3) 知识碎片：远中近三层，接近中心时缩小淡出 =====
        for (const s of texts) {
          const p = (t - s.delay) / s.dur;
          if (p <= 0 || p >= 1) continue;
          const e = Math.pow(p, 2.05);
          const inv = 1 - e;
          const x = inv * inv * s.sx + 2 * inv * e * s.cxp + e * e * s.tx;
          const y = inv * inv * s.sy + 2 * inv * e * s.cyp + e * e * s.ty;
          const fadeIn = smooth(p / 0.12);
          const fadeOut = p > 0.84 ? 1 - smooth((p - 0.84) / 0.16) : 1;
          const alpha = fadeIn * fadeOut * s.alpha * contentFade;
          if (alpha <= 0.01) continue;
          const scale = (0.9 + 0.1 * smooth(p / 0.15)) * (1 - 0.32 * smooth((p - 0.84) / 0.16));
          ctx.save();
          ctx.globalAlpha = alpha;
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
        ctx.globalAlpha = 1;
      }

      // ===== 4) 开：一道横向光缝向上下展开，「开窍」由光缝里显形 =====
      const gp = t > T_GLYPH ? clamp01((t - T_GLYPH) / 0.55) : 0;
      const glyphFade = 1 - smooth(dp * 2.8);
      if (gp > 0 && glyphFade > 0.01) {
        const gs = smooth(gp);
        const bandH = Math.max(2, fs * 1.24 * gs);
        const top = cy - bandH / 2;
        ctx.save();
        ctx.globalAlpha = glyphFade;
        ctx.beginPath();
        ctx.rect(0, top, w, bandH);
        ctx.clip();

        // 白色「开窍」
        ctx.font = `900 ${fs}px ${FONT_SERIF}`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = LIGHT;
        ctx.fillText('开', layout.left, cy);
        ctx.fillText('窍', layout.left + layout.w1 + layout.gap, cy);

        // 一笔荧光黄短划从左到右掠过字面：被划到的部分变成深墨色
        const hp = smooth((t - T_HL) / 0.6);
        if (hp > 0) {
          const bx = layout.left - fs * 0.08;
          const by = cy + fs * 0.02;
          const bw = (layout.width + fs * 0.16) * hp;
          const bh = fs * 0.34;
          const br = bh * 0.46;
          ctx.fillStyle = '#FDE047';
          rr(ctx, bx, by, bw, bh, br);
          ctx.fill();
          ctx.save();
          rr(ctx, bx, by, bw, bh, br);
          ctx.clip();
          ctx.fillStyle = '#081326';
          ctx.fillText('开', layout.left, cy);
          ctx.fillText('窍', layout.left + layout.w1 + layout.gap, cy);
          ctx.restore();
        }
        ctx.restore();

        // 光缝边缘的余辉
        if (gs < 1) {
          const la = (1 - gs) * 0.9;
          const lg = ctx.createLinearGradient(0, 0, w, 0);
          lg.addColorStop(0, 'rgba(125,211,252,0)');
          lg.addColorStop(0.5, `rgba(224,242,254,${la})`);
          lg.addColorStop(1, 'rgba(125,211,252,0)');
          ctx.fillStyle = lg;
          ctx.fillRect(0, top - 1, w, 2);
          ctx.fillRect(0, top + bandH - 1, w, 2);
        }
      }

      // ===== 5) 字幕：173 个母题，看懂了就开窍 =====
      const ca = smooth((t - T_CAP) / 0.42) * glyphFade;
      if (ca > 0.01) {
        ctx.save();
        ctx.globalAlpha = ca * 0.9;
        ctx.fillStyle = 'rgba(214,228,255,0.92)';
        const capSize = Math.round(Math.min(19, Math.max(14, fs * 0.125)));
        ctx.font = `600 ${capSize}px ${FONT_SANS}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(ALL_TOPICS.length + ' 个母题，看懂了就开窍', cx, cy + fs * 0.72);
        ctx.restore();
      }

      // 光缝边缘在散幕时再亮一下
      if (dp > 0) {
        const eGap = easeOut(dp);
        const gh = fs * 0.66 + eGap * h * 0.72;
        const la = (1 - dp) * 0.7;
        for (const yy of [cy - gh, cy + gh]) {
          if (yy < 0 || yy > h) continue;
          const lg = ctx.createLinearGradient(0, 0, w, 0);
          lg.addColorStop(0, 'rgba(125,211,252,0)');
          lg.addColorStop(0.5, `rgba(224,242,254,${la})`);
          lg.addColorStop(1, 'rgba(125,211,252,0)');
          ctx.fillStyle = lg;
          ctx.fillRect(0, yy - 1.2, w, 2.4);
        }
      }
    };

    // 首帧先画好不透明墨幕，再把外层 div 的底色让给画布，避免闪一下页面
    paint(0);
    if (overlayRef.current) overlayRef.current.style.backgroundColor = 'transparent';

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
      ref={overlayRef}
      className="home-intro fixed inset-0 z-[100] overflow-hidden transition-opacity duration-300 ease-out"
      role="presentation"
      onClick={leave}
      style={{
        opacity: phase === 'leaving' ? 0 : 1,
        backgroundColor: INK_BG,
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
        className="absolute right-4 inline-flex min-h-[44px] items-center rounded-full border border-white/20 bg-white/10 px-4 text-sm font-medium text-white/80 backdrop-blur-md hover:border-white/40 hover:bg-white/20 hover:text-white"
        style={{ top: 'max(16px, env(safe-area-inset-top))' }}
      >
        跳过
      </button>
    </div>
  );
}
