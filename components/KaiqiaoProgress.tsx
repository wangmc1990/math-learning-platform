'use client';

import Link from 'next/link';
import { topics } from '@/lib/topics';
import { useUser } from '@/lib/user';

const pad2 = (n: number) => String(n).padStart(2, '0');

/** 已开窍的母题数量 */
export function kaiqiaoCount(map: Record<string, string>): number {
  let n = 0;
  for (const t of topics) if (map[t.id]) n += 1;
  return n;
}

/**
 * 37 个小格：已开窍的涂成主色蓝，没开窍的留灰底。
 * 纯展示（不可点），避免 37 个小按钮造成过小的点击目标与过长的 Tab 顺序。
 */
export function KaiqiaoCells({ map }: { map: Record<string, string> }) {
  return (
    <ol className="flex flex-wrap gap-1" aria-hidden="true">
      {topics.map((t, i) => {
        const on = !!map[t.id];
        return (
          <li
            key={t.id}
            title={`${pad2(i + 1)} ${t.name}${on ? ' · 已开窍' : ''}`}
            className={`kaiqiao-cell${on ? ' is-on' : ''}`}
          >
            {pad2(i + 1)}
          </li>
        );
      })}
    </ol>
  );
}

/** 首页的「开窍进度」条：白卡片 + 一句进度 + 37 个小格 */
export default function KaiqiaoStrip() {
  const { user, kaiqiao, loading } = useUser();
  const total = topics.length;
  const done = kaiqiaoCount(kaiqiao);
  const next = topics.find((t) => !kaiqiao[t.id]);

  return (
    <section aria-label="开窍进度" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-6">
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 sm:p-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h2 className="text-base font-bold text-gray-900">开窍进度</h2>
              <span className="text-sm text-gray-600">
                已开窍{' '}
                <span className="text-2xl font-bold leading-none text-primary-600 tabular-nums">{done}</span>
                <span className="text-gray-500"> / {total} 个母题</span>
              </span>
            </div>
            <p className="mt-1 text-sm leading-relaxed text-gray-500">
              {loading
                ? '读取中…'
                : done === 0
                  ? '点开一个母题，把分步演示看到最后一步，这里就会亮起一格。'
                  : next
                    ? user
                      ? `看懂一个是一个，还差 ${total - done} 个。进度跟着账号走。`
                      : `看懂一个是一个，还差 ${total - done} 个。登录后换设备也能接着算。`
                    : '37 个母题都开窍了，回头再翻一遍也值。'}
            </p>
          </div>
          {next ? (
            <Link
              href={`/topic/${next.id}`}
              className="inline-flex min-h-[44px] w-fit flex-shrink-0 items-center text-sm font-medium text-primary-600 hover:underline"
            >
              下一个还没开窍：{next.name} →
            </Link>
          ) : null}
        </div>
        <div className="mt-3">
          <KaiqiaoCells map={kaiqiao} />
        </div>
        <p className="sr-only" aria-live="polite">
          已开窍 {done} / {total} 个母题
        </p>
      </div>
    </section>
  );
}

/** 「我的」页开窍进度卡：数字、小格、已开窍的母题清单 */
export function KaiqiaoBoard() {
  const { kaiqiao } = useUser();
  const total = topics.length;
  const done = kaiqiaoCount(kaiqiao);
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  const next = topics.find((t) => !kaiqiao[t.id]);
  const doneList = topics.filter((t) => kaiqiao[t.id]);

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 sm:p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-gray-900">开窍进度</h2>
          <p className="mt-1 text-sm text-gray-500">
            已经开窍{' '}
            <span className="text-2xl font-bold leading-none text-primary-600 tabular-nums">{done}</span>
            <span> / {total} 个母题</span>
            <span className="ml-1.5 text-xs text-gray-400">{pct}%</span>
          </p>
        </div>
        {next ? (
          <Link
            href={`/topic/${next.id}`}
            className="flex-shrink-0 min-h-[44px] px-4 inline-flex items-center rounded-lg bg-primary-50 text-primary-700 text-sm font-medium hover:bg-primary-100"
          >
            再开窍一个：{next.name} →
          </Link>
        ) : (
          <span className="text-sm font-bold text-amber-600">37 个母题全部开窍</span>
        )}
      </div>

      <div className="mt-3">
        <KaiqiaoCells map={kaiqiao} />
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

      <p className="mt-3 text-xs leading-relaxed text-gray-400">
        把任意一个母题的分步演示看到最后一步，对应的方格就会点亮，并记到你的账号里。
      </p>
    </div>
  );
}
