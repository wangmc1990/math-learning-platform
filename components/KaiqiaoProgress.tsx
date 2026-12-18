'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { topics, Topic } from '@/lib/topics';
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

const GOLDEN = 2.399963229728653;

type Star = { t: Topic; x: number; y: number; on: boolean };
type Cluster = {
  grade: number;
  label: string;
  cx: number;
  cy: number;
  R: number;
  color: string;
  total: number;
  done: number;
  stars: Star[];
};

const byGrade = (() => {
  const m: Record<number, Topic[]> = {};
  for (const g of GRADES) m[g] = [];
  for (const t of topics) {
    const g = t.grade[0];
    if (m[g]) m[g].push(t);
  }
  return m;
})();

const clusterTotal = (() => {
  const m: Record<number, number> = {};
  for (const g of GRADES) m[g] = byGrade[g].length;
  return m;
})();

/** 预计算两种布局（桌面横排 / 手机竖排）的星团坐标，只依赖 173 个母题，不随进度变化 */
function buildClusters(layout: 'wide' | 'tall', map: Record<string, string>): Cluster[] {
  const wide = layout === 'wide';
  return GRADES.map((g, i) => {
    const list = byGrade[g];
    const n = list.length;
    const R = 12 + 3.05 * Math.sqrt(n);
    const cx = wide ? 86 + (i * (908 - 86)) / 6 : i % 2 === 0 ? 96 : 264;
    const cy = wide ? 238 - i * 21.5 : 62 + i * 86;
    const color = g <= 6 ? '#7DD3FC' : '#FDE68A';
    const stars: Star[] = list.map((t, j) => {
      const a = j * GOLDEN + g * 0.7;
      const r = R * Math.sqrt((j + 0.55) / n);
      return {
        t,
        x: cx + r * Math.cos(a),
        y: cy + r * Math.sin(a) * 0.94,
        on: !!map[t.id],
      };
    });
    return {
      grade: g,
      label: GRADE_LABEL[g],
      cx,
      cy,
      R,
      color,
      total: clusterTotal[g],
      done: stars.filter((s) => s.on).length,
      stars,
    };
  });
}

/** 背景星尘（确定性伪随机，每次渲染一致） */
const dust = (() => {
  let seed = 20261218;
  const rand = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  return Array.from({ length: 70 }, () => ({
    x: rand(),
    y: rand(),
    r: 0.35 + rand() * 0.9,
    o: 0.08 + rand() * 0.22,
  }));
})();

function ConstellationSvg({
  layout,
  map,
  done,
  total,
}: {
  layout: 'wide' | 'tall';
  map: Record<string, string>;
  done: number;
  total: number;
}) {
  const router = useRouter();
  const wide = layout === 'wide';
  const W = wide ? 1000 : 360;
  const H = wide ? 330 : 640;
  const clusters = useMemo(() => buildClusters(layout, map), [layout, map]);

  const go = (id: string) => router.push(`/topic/${id}`);

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className={wide ? 'hidden h-auto w-full md:block' : 'block h-auto w-full md:hidden'}
      role="img"
      aria-label={`知识星座：已开窍 ${done} / ${total} 个母题`}
    >
      <defs>
        <filter id={`star-glow-${layout}`} x="-200%" y="-200%" width="500%" height="500%">
          <feGaussianBlur stdDeviation={wide ? 2.4 : 2.1} result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <radialGradient id={`sky-${layout}`} cx="50%" cy="0%" r="100%">
          <stop offset="0%" stopColor="#1B2B4A" />
          <stop offset="58%" stopColor="#0C1528" />
          <stop offset="100%" stopColor="#080E1C" />
        </radialGradient>
      </defs>

      <rect x="0" y="0" width={W} height={H} rx={wide ? 18 : 16} fill={`url(#sky-${layout})`} />
      {/* 星尘 */}
      <g aria-hidden="true">
        {dust.map((d, i) => (
          <circle key={i} cx={d.x * W} cy={d.y * H} r={d.r} fill="#E2E8F0" opacity={d.o} />
        ))}
      </g>
      {/* 星团之间的淡淡连线（一条穿过九年的星路） */}
      <polyline
        points={clusters.map((c) => `${c.cx},${c.cy}`).join(' ')}
        fill="none"
        stroke="rgba(226,232,240,0.10)"
        strokeWidth={wide ? 1.2 : 1}
        strokeDasharray={wide ? '2 8' : '2 7'}
        strokeLinecap="round"
        aria-hidden="true"
      />

      {clusters.map((c) => {
        const lit = c.stars.filter((s) => s.on);
        // 已点亮的星按方位角串成星座线
        const litSorted = [...lit].sort(
          (a, b) => Math.atan2(a.y - c.cy, a.x - c.cx) - Math.atan2(b.y - c.cy, b.x - c.cx),
        );
        const poly = litSorted.map((s) => `${s.x.toFixed(1)},${s.y.toFixed(1)}`).join(' ');
        const labelY = c.cy + c.R + (wide ? 21 : 20);
        return (
          <g key={c.grade}>
            {litSorted.length > 1 && (
              <polyline
                points={poly}
                fill="none"
                stroke={c.color}
                strokeOpacity={0.4}
                strokeWidth={wide ? 1.1 : 1}
                strokeLinejoin="round"
                strokeLinecap="round"
                aria-hidden="true"
              />
            )}
            {/* 未点亮：微弱的暗星 */}
            {c.stars.map((s) =>
              s.on ? null : (
                <circle
                  key={s.t.id}
                  cx={s.x}
                  cy={s.y}
                  r={wide ? 1.35 : 1.2}
                  fill="#94A3B8"
                  opacity={0.3}
                />
              ),
            )}
            {/* 已点亮：发光的星（可点，直达母题） */}
            {lit.map((s) => (
              <g key={s.t.id}>
                <circle
                  cx={s.x}
                  cy={s.y}
                  r={wide ? 2.7 : 2.6}
                  fill={c.color}
                  filter={`url(#star-glow-${layout})`}
                  className="constellation-star"
                  style={{ cursor: 'pointer', animationDelay: `${(((s.x * 13 + s.y * 7) % 420) / 100).toFixed(2)}s` }}
                  onClick={() => go(s.t.id)}
                >
                  <title>{`${s.t.name} · 已开窍`}</title>
                </circle>
                <circle
                  cx={s.x}
                  cy={s.y}
                  r={wide ? 1.05 : 1}
                  fill="#FFFFFF"
                  pointerEvents="none"
                  className="constellation-star"
                />
                {/* 更大一点的透明点击区 */}
                <circle
                  cx={s.x}
                  cy={s.y}
                  r={wide ? 7.5 : 8}
                  fill="transparent"
                  style={{ cursor: 'pointer' }}
                  onClick={() => go(s.t.id)}
                >
                  <title>{`${s.t.name} · 已开窍`}</title>
                </circle>
              </g>
            ))}
            {/* 星团名 + 进度 */}
            <text
              x={c.cx}
              y={labelY}
              textAnchor="middle"
              fontSize={wide ? 13.5 : 12.5}
              fontWeight={600}
              fill={c.done === c.total && c.total > 0 ? '#FDE68A' : 'rgba(226,232,240,0.74)'}
              style={{ letterSpacing: '0.02em', userSelect: 'none' }}
            >
              {c.label}
              <tspan fill="rgba(148,163,184,0.85)" fontWeight={500} fontSize={wide ? 12 : 11}>
                {'  '}
                {c.done}/{c.total}
              </tspan>
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function Legend() {
  return (
    <div className="pointer-events-none absolute right-3 top-3 flex items-center gap-3 text-[11px] font-medium text-slate-300/80">
      <span className="inline-flex items-center gap-1.5">
        <span className="h-1.5 w-1.5 rounded-full bg-sky-300 shadow-[0_0_8px_rgba(125,211,252,0.9)]" />
        小学
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-200 shadow-[0_0_8px_rgba(253,230,138,0.9)]" />
        初中
      </span>
    </div>
  );
}

/** 首页的「开窍进度」：标题数字 + 知识星座（九团星 · 每颗星是一个母题） */
export default function KaiqiaoStrip() {
  const { user, kaiqiao, loading } = useUser();
  const total = topics.length;
  const done = kaiqiaoCount(kaiqiao);
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  const next = topics.find((t) => !kaiqiao[t.id]);

  return (
    <section aria-label="开窍进度" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-6">
      <div className="glass-card p-4 sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
          <div>
            <h2 className="text-base font-bold text-gray-900">开窍进度</h2>
            <div className="mt-0.5 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold leading-none tracking-tight text-primary-600 tabular-nums">
                {done}
              </span>
              <span className="text-sm text-gray-500 tabular-nums">
                / {total} · {pct}%
              </span>
              {loading ? <span className="text-xs text-gray-400">读取中…</span> : null}
            </div>
          </div>
          {next ? (
            <Link
              href={`/topic/${next.id}`}
              className="inline-flex min-h-[44px] max-w-full items-center text-sm font-medium text-primary-600 hover:underline"
            >
              <span className="truncate">下一个：{next.name} →</span>
            </Link>
          ) : (
            <span className="text-sm font-bold text-amber-600">173 颗星全亮了</span>
          )}
        </div>

        <div className="relative mt-3 overflow-hidden rounded-[18px] shadow-[0_24px_48px_-30px_rgba(11,18,32,0.85)] ring-1 ring-white/15">
          <Legend />
          <ConstellationSvg layout="wide" map={kaiqiao} done={done} total={total} />
          <ConstellationSvg layout="tall" map={kaiqiao} done={done} total={total} />
        </div>

        {user ? null : (
          <p className="mt-2 text-xs text-gray-400">登录后进度跟着账号走</p>
        )}
        <p className="sr-only" aria-live="polite">
          已开窍 {done} / {total} 个母题
        </p>
      </div>
    </section>
  );
}

/** 「我的」页开窍进度卡：数字、知识星座、已开窍的母题清单 */
export function KaiqiaoBoard() {
  const { kaiqiao } = useUser();
  const total = topics.length;
  const done = kaiqiaoCount(kaiqiao);
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  const next = topics.find((t) => !kaiqiao[t.id]);
  const doneList = topics.filter((t) => kaiqiao[t.id]);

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
          <Link
            href={`/topic/${next.id}`}
            className="inline-flex min-h-[44px] max-w-full flex-shrink-0 items-center rounded-lg bg-primary-50 px-4 text-sm font-medium text-primary-700 hover:bg-primary-100"
          >
            <span className="truncate">再开窍一个：{next.name} →</span>
          </Link>
        ) : (
          <span className="text-sm font-bold text-amber-600">173 颗星全亮了</span>
        )}
      </div>

      <div className="relative mt-3 overflow-hidden rounded-[18px] shadow-[0_24px_48px_-30px_rgba(11,18,32,0.85)] ring-1 ring-white/15">
        <Legend />
        <ConstellationSvg layout="wide" map={kaiqiao} done={done} total={total} />
        <ConstellationSvg layout="tall" map={kaiqiao} done={done} total={total} />
      </div>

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
