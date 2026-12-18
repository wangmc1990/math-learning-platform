'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { topics, type Topic } from '@/lib/topics';
import { bookOrdinal, chapterOrdinal } from '@/lib/curriculum';
import { useUser } from '@/lib/user';

/** 已开窍的母题数量 */
export function kaiqiaoCount(map: Record<string, string>): number {
  let n = 0;
  for (const t of topics) if (map[t.id]) n += 1;
  return n;
}

const GRADES = [3, 4, 5, 6, 7, 8, 9] as const;
const GRADE_LABEL: Record<number, string> = {
  3: '三年级',
  4: '四年级',
  5: '五年级',
  6: '六年级',
  7: '七年级',
  8: '八年级',
  9: '九年级',
};

/** 小学星光青蓝、初中金光 */
const gradeColor = (g: number) => (g <= 6 ? '#7DD3FC' : '#FDE68A');

/** 光阶顺序：三年级 → 九年级；同一年级按册次、章节顺序 */
const ORDERED: Topic[] = [...topics].sort((a, b) => {
  const ga = a.grade[0] ?? 9;
  const gb = b.grade[0] ?? 9;
  if (ga !== gb) return ga - gb;
  const dBook = bookOrdinal(a.book) - bookOrdinal(b.book);
  if (dBook !== 0) return dBook;
  return chapterOrdinal(a.chapter) - chapterOrdinal(b.chapter);
});

const BY_GRADE: Record<number, Topic[]> = (() => {
  const m: Record<number, Topic[]> = {};
  for (const g of GRADES) m[g] = [];
  for (const t of ORDERED) {
    const g = t.grade[0];
    if (m[g]) m[g].push(t);
  }
  return m;
})();

/** 每盏灯在光阶里的位置 */
const POS: Record<string, { gi: number; j: number }> = (() => {
  const m: Record<string, { gi: number; j: number }> = {};
  GRADES.forEach((g, gi) => BY_GRADE[g].forEach((t, j) => (m[t.id] = { gi, j })));
  return m;
})();

/** 漂浮的萤火（确定性伪随机，服务端/客户端一致） */
const FLIES = (() => {
  let seed = 20261218;
  const rnd = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  return Array.from({ length: 22 }, () => ({
    x: rnd(),
    y: rnd(),
    r: 0.8 + rnd() * 1.5,
    d: rnd() * 8,
  }));
})();

type Map = Record<string, string>;

function Fireflies({ w, h }: { w: number; h: number }) {
  return (
    <g aria-hidden="true">
      {FLIES.map((f, i) => (
        <circle
          key={i}
          cx={f.x * w}
          cy={f.y * h}
          r={f.r}
          fill="#FDE68A"
          opacity={0.5}
          className="kq-firefly"
          style={{ animationDelay: `${(-f.d).toFixed(2)}s` }}
        />
      ))}
    </g>
  );
}

/* ============================================================
 * 桌面 · 光阶（宽屏）：7 级台阶（三年级 → 九年级），173 盏灯沿阶排开
 * ============================================================ */
const WW = 1000;
const WH = 356;
const WPAD = 52;
const WBASE = 318;
const WRISE = 29;
const WUNIT = (WW - WPAD * 2) / ORDERED.length;
const WLAMP_H = 11;

const WG = (() => {
  let cum = 0;
  return GRADES.map((g, gi) => {
    const list = BY_GRADE[g];
    const x0 = WPAD + cum * WUNIT;
    const w = list.length * WUNIT;
    const treadY = WBASE - gi * WRISE;
    const item = { g, gi, list, x0, w, treadY, cum };
    cum += list.length;
    return item;
  });
})();

/** 走到第 count 盏灯时的台阶轮廓线与前沿坐标 */
function wideFrontier(count: number): { d: string; fx: number; fy: number } {
  let rem = Math.max(0, Math.min(count, ORDERED.length));
  const off = 3; // 光带贴在台阶沿下方一点，不被灯条挡住
  let d = `M ${WPAD} ${WBASE + off}`;
  let fx = WPAD;
  let fy = WBASE + off;
  for (let i = 0; i < WG.length; i++) {
    const s = WG[i];
    const n = s.list.length;
    if (rem <= 0) break;
    const take = Math.min(rem, n);
    fx = s.x0 + take * WUNIT;
    fy = s.treadY + off;
    d += ` H ${fx.toFixed(1)}`;
    rem -= take;
    if (take === n && i < WG.length - 1) {
      fy = s.treadY - WRISE + off;
      d += ` V ${fy}`;
    }
  }
  return { d, fx, fy };
}

function WideStair({ map, done }: { map: Map; done: number }) {
  const router = useRouter();
  const next = ORDERED.find((t) => !map[t.id]);
  const lit = wideFrontier(done);
  const full = wideFrontier(ORDERED.length);
  const topY = WG[WG.length - 1].treadY;
  const allDone = done >= ORDERED.length;
  const bx = 944;
  const by = topY - 44;

  const nextPos = next ? POS[next.id] : null;
  const nextLampX = nextPos ? WG[nextPos.gi].x0 + (nextPos.j + 0.5) * WUNIT : 0;
  const nextLampY = nextPos ? WG[nextPos.gi].treadY - WLAMP_H / 2 - 1 : 0;
  const chipW = 46;
  const chipH = 17;
  const chipY = nextLampY - 10 - chipH;

  return (
    <svg
      viewBox={`0 0 ${WW} ${WH}`}
      className="hidden h-auto w-full select-none md:block"
      role="img"
      aria-label={`开窍光阶：已开窍 ${done} / ${ORDERED.length} 个母题`}
    >
      <defs>
        <linearGradient id="kq-bg-w" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0A152B" />
          <stop offset="55%" stopColor="#0F2447" />
          <stop offset="100%" stopColor="#173862" />
        </linearGradient>
        <radialGradient id="kq-sun-w" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.75" />
          <stop offset="45%" stopColor="#FBBF24" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="kq-step-w" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9CC7FF" stopOpacity="0.14" />
          <stop offset="60%" stopColor="#5B8FD6" stopOpacity="0.05" />
          <stop offset="100%" stopColor="#14233F" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="kq-flow-w" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="70%" stopColor="#67E8F9" />
          <stop offset="100%" stopColor="#FDE68A" />
        </linearGradient>
        <linearGradient id="kq-sweep-w" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="50%" stopColor="#E0F2FE" stopOpacity="0.10" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <filter id="kq-glow-w" x="-250%" y="-250%" width="600%" height="600%">
          <feGaussianBlur stdDeviation="2.3" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* 夜空 + 右上角日出光晕 */}
      <rect x="0" y="0" width={WW} height={WH} rx="18" fill="url(#kq-bg-w)" />
      <circle cx="952" cy="18" r="300" fill="url(#kq-sun-w)" />
      <Fireflies w={WW} h={WH} />

      {/* 台阶与灯 */}
      {WG.map((s) => {
        const litN = s.list.filter((t) => map[t.id]).length;
        const all = litN === s.list.length;
        return (
          <g key={s.g}>
            <rect
              x={s.x0}
              y={s.treadY}
              width={s.w + 0.4}
              height={WBASE - s.treadY + 30}
              fill="url(#kq-step-w)"
            />
            {s.list.map((t, j) => {
              const on = !!map[t.id];
              const lx = s.x0 + j * WUNIT + 0.75;
              const lw = WUNIT - 1.5;
              const ly = s.treadY - WLAMP_H - 1;
              return on ? (
                <rect
                  key={t.id}
                  x={lx}
                  y={ly}
                  width={lw}
                  height={WLAMP_H}
                  rx={1.3}
                  fill={gradeColor(s.g)}
                  filter="url(#kq-glow-w)"
                  className="kq-lamp-on"
                  style={{
                    animationDelay: `${Math.min(1.4, (s.cum + j) * 0.01).toFixed(2)}s, ${(
                      1.4 +
                      ((s.cum + j) * 37) % 40 / 10
                    ).toFixed(2)}s`,
                  }}
                >
                  <title>{`${t.name} · 已开窍`}</title>
                </rect>
              ) : (
                <rect
                  key={t.id}
                  x={lx}
                  y={ly}
                  width={lw}
                  height={WLAMP_H}
                  rx={1.3}
                  fill="rgba(148,163,184,0.20)"
                  stroke="rgba(148,163,184,0.16)"
                  strokeWidth="0.4"
                />
              );
            })}
            <text
              x={s.x0 + 5}
              y={s.treadY + 17}
              fontSize="12"
              fontWeight="700"
              fill={all ? '#FDE68A' : litN > 0 ? 'rgba(226,232,240,0.94)' : 'rgba(148,163,184,0.78)'}
              style={{ userSelect: 'none' }}
            >
              {GRADE_LABEL[s.g]}
              <tspan
                dx="4"
                fontSize="11.5"
                fontWeight="600"
                fill={all ? 'rgba(253,230,138,0.9)' : 'rgba(148,163,184,0.92)'}
              >
                {all ? '全亮' : `${litN}/${s.list.length}`}
              </tspan>
            </text>
          </g>
        );
      })}

      {/* 台阶轮廓：未走到的部分 + 已点亮（流光）的部分 */}
      <path d={full.d} fill="none" stroke="rgba(203,213,225,0.20)" strokeWidth="1.4" strokeLinejoin="round" />
      {done > 0 ? (
        <>
          <path
            d={lit.d}
            fill="none"
            stroke="rgba(56,189,248,0.30)"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={lit.d}
            fill="none"
            stroke="url(#kq-flow-w)"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="kq-flow"
          />
          <circle cx={lit.fx} cy={lit.fy} r="3.4" fill="#FFFFFF" filter="url(#kq-glow-w)" className="kq-frontier" />
        </>
      ) : null}

      {/* 顶端灯塔 */}
      <g>
        <g className="kq-beacon-rays">
          {[0, 45, 90, 135].map((a) => {
            const r = (a * Math.PI) / 180;
            return (
              <line
                key={a}
                x1={bx}
                y1={by}
                x2={bx + 40 * Math.cos(r)}
                y2={by + 40 * Math.sin(r)}
                stroke="rgba(253,230,138,0.32)"
                strokeWidth="2"
                strokeLinecap="round"
              />
            );
          })}
        </g>
        <circle cx={bx} cy={by} r="17" fill="url(#kq-sun-w)" />
        <circle
          cx={bx}
          cy={by}
          r="8.5"
          fill={allDone ? '#FEF3C7' : 'rgba(253,230,138,0.85)'}
          filter="url(#kq-glow-w)"
          className="kq-beacon-core"
        />
        <circle cx={bx} cy={by} r="3.4" fill="#FFFFFF" opacity="0.92" />
      </g>

      {/* 下一盏：脉冲光圈 + 标签 */}
      {next && nextPos ? (
        <g
          style={{ cursor: 'pointer' }}
          onClick={() => router.push(`/topic/${next.id}`)}
          aria-label={`下一盏：${next.name}`}
        >
          <circle cx={nextLampX} cy={nextLampY} r="8" fill="none" stroke="#FDE68A" strokeWidth="1.2" className="kq-ring" />
          <circle
            cx={nextLampX}
            cy={nextLampY}
            r="8"
            fill="none"
            stroke="#FDE68A"
            strokeWidth="1.2"
            className="kq-ring"
            style={{ animationDelay: '1.1s' }}
          />
          <rect
            x={nextLampX - chipW / 2}
            y={chipY}
            width={chipW}
            height={chipH}
            rx={8.5}
            fill="rgba(250,204,21,0.16)"
            stroke="rgba(253,230,138,0.8)"
            strokeWidth="0.9"
          />
          <path
            d={`M ${nextLampX - 4} ${chipY + chipH} L ${nextLampX} ${chipY + chipH + 5} L ${nextLampX + 4} ${chipY + chipH} Z`}
            fill="rgba(253,230,138,0.8)"
          />
          <text x={nextLampX} y={chipY + 12} textAnchor="middle" fontSize="10" fontWeight="700" fill="#FDE68A">
            下一盏
          </text>
        </g>
      ) : null}

      {/* 晨光扫过 */}
      <g className="kq-sweep" aria-hidden="true" style={{ pointerEvents: 'none' }}>
        <polygon points={`0,0 120,0 50,${WH} -70,${WH}`} fill="url(#kq-sweep-w)" />
      </g>
    </svg>
  );
}

/* ============================================================
 * 手机 · 光阶（竖排）：7 条光带（三年级 → 九年级）
 * ============================================================ */
const TW = 360;
const TH = 352;
const TTOP = 8;
const TROW = 50;
const TSPINE = 16;

const tRowTop = (gi: number) => TTOP + gi * TROW;
const tNodeY = (gi: number) => TTOP + gi * TROW + 10;

/** 走到第 count 盏灯时，左侧光脊的终点 */
function tallFrontier(count: number): number {
  let rem = Math.max(0, Math.min(count, ORDERED.length));
  if (rem <= 0) return tNodeY(0);
  let y = tNodeY(0);
  for (let gi = 0; gi < GRADES.length; gi++) {
    const n = BY_GRADE[GRADES[gi]].length;
    if (rem <= 0) break;
    const take = Math.min(rem, n);
    rem -= take;
    if (take === n) {
      y = gi < GRADES.length - 1 ? tNodeY(gi + 1) : tNodeY(gi);
    } else {
      y = tNodeY(gi) + (take / n) * TROW;
    }
  }
  return y;
}

function TallStair({ map, done }: { map: Map; done: number }) {
  const router = useRouter();
  const next = ORDERED.find((t) => !map[t.id]);
  const nextPos = next ? POS[next.id] : null;
  const litY = tallFrontier(done);
  const allDone = done >= ORDERED.length;

  return (
    <svg
      viewBox={`0 0 ${TW} ${TH}`}
      className="block h-auto w-full select-none md:hidden"
      role="img"
      aria-label={`开窍光阶：已开窍 ${done} / ${ORDERED.length} 个母题`}
    >
      <defs>
        <linearGradient id="kq-bg-t" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0A152B" />
          <stop offset="60%" stopColor="#0F2447" />
          <stop offset="100%" stopColor="#173862" />
        </linearGradient>
        <linearGradient id="kq-flow-t" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="65%" stopColor="#67E8F9" />
          <stop offset="100%" stopColor="#FDE68A" />
        </linearGradient>
        <radialGradient id="kq-sun-t" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="kq-sweep-t" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="50%" stopColor="#E0F2FE" stopOpacity="0.10" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <filter id="kq-glow-t" x="-250%" y="-250%" width="600%" height="600%">
          <feGaussianBlur stdDeviation="2" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <rect x="0" y="0" width={TW} height={TH} rx="16" fill="url(#kq-bg-t)" />
      <circle cx="346" cy="6" r="150" fill="url(#kq-sun-t)" />
      <Fireflies w={TW} h={TH} />

      {/* 左侧光脊 */}
      <line
        x1={TSPINE}
        y1={tNodeY(0)}
        x2={TSPINE}
        y2={tNodeY(GRADES.length - 1)}
        stroke="rgba(203,213,225,0.18)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {done > 0 ? (
        <>
          <line
            x1={TSPINE}
            y1={tNodeY(0)}
            x2={TSPINE}
            y2={litY}
            stroke="rgba(56,189,248,0.3)"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <line
            x1={TSPINE}
            y1={tNodeY(0)}
            x2={TSPINE}
            y2={litY}
            stroke="url(#kq-flow-t)"
            strokeWidth="2.6"
            strokeLinecap="round"
            className="kq-flow"
          />
          <circle cx={TSPINE} cy={litY} r="3.8" fill="#FFFFFF" filter="url(#kq-glow-t)" className="kq-frontier" />
        </>
      ) : null}

      {GRADES.map((g, gi) => {
        const list = BY_GRADE[g];
        const n = list.length;
        const litN = list.filter((t) => map[t.id]).length;
        const all = litN === n;
        const top = tRowTop(gi);
        const nodeY = tNodeY(gi);
        const isNextGrade = nextPos?.gi === gi;
        const x0 = 30;
        const avail = TW - x0 - 12;
        const pitch = avail / n;
        const lw = Math.max(3.2, pitch - 1.8);
        const ly = top + 23;

        return (
          <g key={g}>
            {/* 节点 */}
            <circle
              cx={TSPINE}
              cy={nodeY}
              r={all ? 5.2 : 4.4}
              fill={litN > 0 ? gradeColor(g) : '#10213D'}
              stroke={litN > 0 ? 'none' : 'rgba(148,163,184,0.55)'}
              strokeWidth="1.2"
              filter={litN > 0 ? 'url(#kq-glow-t)' : undefined}
            />
            {all ? <circle cx={TSPINE} cy={nodeY} r="2" fill="#FFFFFF" /> : null}

            {/* 年级 + 进度 */}
            <text
              x={x0}
              y={top + 15}
              fontSize="12.5"
              fontWeight="700"
              fill={all ? '#FDE68A' : litN > 0 ? 'rgba(226,232,240,0.95)' : 'rgba(148,163,184,0.78)'}
              style={{ userSelect: 'none' }}
            >
              {GRADE_LABEL[g]}
              <tspan
                dx="5"
                fontSize="11.5"
                fontWeight="600"
                fill={all ? 'rgba(253,230,138,0.9)' : 'rgba(148,163,184,0.92)'}
              >
                {all ? '全亮' : `${litN}/${n}`}
              </tspan>
            </text>
            {isNextGrade ? (
              <text
                x={TW - 12}
                y={top + 15}
                textAnchor="end"
                fontSize="10.5"
                fontWeight="700"
                fill="#FDE68A"
                style={{ userSelect: 'none' }}
              >
                下一盏 ↓
              </text>
            ) : null}

            {/* 光带 */}
            {list.map((t, j) => {
              const on = !!map[t.id];
              const lx = x0 + j * pitch + (pitch - lw) / 2;
              return on ? (
                <rect
                  key={t.id}
                  x={lx}
                  y={ly}
                  width={lw}
                  height="11"
                  rx="2"
                  fill={gradeColor(g)}
                  filter="url(#kq-glow-t)"
                  className="kq-lamp-on"
                  style={{
                    animationDelay: `${Math.min(1.2, j * 0.015).toFixed(2)}s, ${(
                      1.3 +
                      ((j * 37) % 40) / 10
                    ).toFixed(2)}s`,
                  }}
                >
                  <title>{`${t.name} · 已开窍`}</title>
                </rect>
              ) : (
                <rect
                  key={t.id}
                  x={lx}
                  y={ly}
                  width={lw}
                  height="11"
                  rx="2"
                  fill="rgba(148,163,184,0.20)"
                  stroke="rgba(148,163,184,0.16)"
                  strokeWidth="0.4"
                />
              );
            })}

            {/* 下一盏：脉冲光圈 */}
            {isNextGrade && nextPos && next ? (
              <g
                style={{ cursor: 'pointer' }}
                onClick={() => router.push(`/topic/${next.id}`)}
                aria-label={`下一盏：${next.name}`}
              >
                <circle
                  cx={x0 + nextPos.j * pitch + pitch / 2}
                  cy={ly + 5.5}
                  r="9"
                  fill="none"
                  stroke="#FDE68A"
                  strokeWidth="1.2"
                  className="kq-ring"
                />
                <circle
                  cx={x0 + nextPos.j * pitch + pitch / 2}
                  cy={ly + 5.5}
                  r="9"
                  fill="none"
                  stroke="#FDE68A"
                  strokeWidth="1.2"
                  className="kq-ring"
                  style={{ animationDelay: '1.1s' }}
                />
              </g>
            ) : null}
          </g>
        );
      })}

      {allDone ? null : (
        <g className="kq-sweep kq-sweep-t" aria-hidden="true" style={{ pointerEvents: 'none' }}>
          <polygon points={`0,0 96,0 40,${TH} -56,${TH}`} fill="url(#kq-sweep-t)" />
        </g>
      )}
    </svg>
  );
}

/* ============================================================
 * 对外组件
 * ============================================================ */

function useCountUp(target: number): number {
  const [v, setV] = useState(target);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (reduce || target === 0) {
      setV(target);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const dur = 900;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      setV(Math.round(target * e));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return v;
}

/** 回到首页时，如果开窍数比上次多 → 显示 “+N 新点亮” 并记住 */
function useFreshBadge(loading: boolean, done: number): number {
  const [fresh, setFresh] = useState(0);
  useEffect(() => {
    if (loading) return;
    try {
      const KEY = 'learn_kq_seen_count_v1';
      const prev = Number(window.localStorage.getItem(KEY) || '0');
      if (done > prev) setFresh(done - prev);
      if (done !== prev) window.localStorage.setItem(KEY, String(done));
    } catch {
      /* 忽略隐私模式等 */
    }
  }, [loading, done]);
  useEffect(() => {
    if (!fresh) return;
    const t = window.setTimeout(() => setFresh(0), 3600);
    return () => window.clearTimeout(t);
  }, [fresh]);
  return fresh;
}

function TargetInfo({ map, next }: { map: Map; next?: Topic }) {
  if (!next) return null;
  const g = next.grade[0];
  const remain = BY_GRADE[g].filter((t) => !map[t.id]).length;
  return (
    <span className="text-xs text-gray-500">
      还差 <span className="font-semibold text-primary-600 tabular-nums">{remain}</span> 个点亮{GRADE_LABEL[g]}
    </span>
  );
}

function NextButton({ next, className = '' }: { next?: Topic; className?: string }) {
  if (!next) return null;
  return (
    <Link
      href={`/topic/${next.id}`}
      className={`btn-primary inline-flex min-h-[40px] max-w-full items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 ${className}`}
    >
      <span className="truncate">点亮下一盏：{next.name}</span>
      <span aria-hidden="true">→</span>
    </Link>
  );
}

function StairScene({ map, done }: { map: Map; done: number }) {
  return (
    <div className="relative mt-3 overflow-hidden rounded-[18px] shadow-[0_24px_48px_-30px_rgba(11,18,32,0.85)] ring-1 ring-white/15">
      <WideStair map={map} done={done} />
      <TallStair map={map} done={done} />
    </div>
  );
}

/** 首页的「开窍进度」：点亮光阶（数字 + 173 盏灯 + 下一盏） */
export default function KaiqiaoStrip() {
  const { user, kaiqiao, loading } = useUser();
  const total = ORDERED.length;
  const done = kaiqiaoCount(kaiqiao);
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  const next = ORDERED.find((t) => !kaiqiao[t.id]);
  const shown = useCountUp(loading ? 0 : done);
  const fresh = useFreshBadge(loading, done);

  return (
    <section aria-label="开窍进度" className="mx-auto hidden max-w-7xl px-4 pt-5 sm:px-6 sm:pt-6 md:block lg:px-8">
      <div className="glass-card p-4 sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
          <div>
            <h2 className="text-base font-bold text-gray-900">开窍进度</h2>
            <div className="mt-0.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span className="text-3xl font-extrabold leading-none tracking-tight text-primary-600 tabular-nums">
                {shown}
              </span>
              <span className="text-sm text-gray-500 tabular-nums">
                / {total} · {pct}%
              </span>
              {fresh > 0 ? (
                <span
                  key={fresh}
                  className="kq-newbadge ml-1 inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-700 ring-1 ring-amber-300"
                >
                  +{fresh} 新点亮
                </span>
              ) : null}
              {loading ? <span className="text-xs text-gray-400">读取中…</span> : null}
            </div>
          </div>
          {next ? (
            <div className="flex max-w-full flex-col items-start gap-1 sm:items-end">
              <NextButton next={next} />
              <TargetInfo map={kaiqiao} next={next} />
            </div>
          ) : (
            <span className="text-sm font-bold text-amber-600">全部开窍 · 173 盏灯全亮</span>
          )}
        </div>

        <StairScene map={kaiqiao} done={done} />

        {user ? null : <p className="mt-2 text-xs text-gray-400">登录后进度跟着账号走</p>}
        <p className="sr-only" aria-live="polite">
          已开窍 {done} / {total} 个母题
        </p>
      </div>
    </section>
  );
}

/** 「我的」页开窍进度卡：数字、光阶、已开窍的母题清单 */
export function KaiqiaoBoard() {
  const { kaiqiao } = useUser();
  const total = ORDERED.length;
  const done = kaiqiaoCount(kaiqiao);
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  const next = ORDERED.find((t) => !kaiqiao[t.id]);
  const doneList = ORDERED.filter((t) => kaiqiao[t.id]);

  return (
    <div className="glass-card p-4 sm:p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-gray-900">开窍进度</h2>
          <p className="mt-1 text-sm text-gray-500">
            已开窍{' '}
            <span className="text-2xl font-bold leading-none text-primary-600 tabular-nums">{done}</span>
            <span> / {total} 个母题</span>
            <span className="ml-1.5 text-xs text-gray-400">{pct}%</span>
          </p>
        </div>
        {next ? (
          <div className="flex max-w-full flex-shrink-0 flex-col items-start gap-1 sm:items-end">
            <NextButton next={next} />
            <TargetInfo map={kaiqiao} next={next} />
          </div>
        ) : (
          <span className="text-sm font-bold text-amber-600">全部开窍 · 173 盏灯全亮</span>
        )}
      </div>

      <StairScene map={kaiqiao} done={done} />

      {doneList.length > 0 ? (
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-gray-100 pt-3 text-sm">
          <span className="text-xs text-gray-400">已开窍：</span>
          {doneList.map((t) => (
            <Link key={t.id} href={`/topic/${t.id}`} className="text-primary-600 hover:underline">
              {t.name}
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}
