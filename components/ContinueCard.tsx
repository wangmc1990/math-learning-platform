'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useUser } from '@/lib/user';
import { readLastConfig, type LastConfig } from '@/lib/client';
import { subjectLabel, gradeLabel } from '@/lib/questions';

const MODE_LABEL: Record<string, string> = {
  random: '随机练习',
  order: '顺序练习',
  fav: '收藏夹练习',
  wrong: '错题重练',
};

function configHref(c: LastConfig): string {
  const qs = new URLSearchParams();
  if (c.subject) qs.set('subject', c.subject);
  if (c.grade) qs.set('grade', c.grade);
  if (c.term) qs.set('term', c.term);
  if (c.unit) qs.set('unit', c.unit);
  if (c.type) qs.set('type', c.type);
  qs.set('mode', c.mode || 'random');
  qs.set('count', String(c.count || 10));
  return `/subjects/practice?${qs.toString()}`;
}

function configLabel(c: LastConfig): string {
  const parts: string[] = [];
  if (c.subject) parts.push(subjectLabel(c.subject));
  if (c.grade) parts.push(gradeLabel(c.grade));
  if (c.term) parts.push(`${c.term}册`);
  if (c.unit) parts.push(c.unit);
  parts.push(MODE_LABEL[c.mode || 'random'] || '练习');
  parts.push(`${c.count || 10} 题`);
  return parts.join(' / ');
}

/** 首页「书签条」：把账号 / 本机的上次练习配置直接接回练习页 */
export default function ContinueCard() {
  const { user, loading, syncedAt } = useUser();
  const [cfg, setCfg] = useState<LastConfig | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setCfg(readLastConfig());
    setReady(true);
  }, [user, syncedAt]);

  if (!ready || loading) return null;

  if (!cfg && !user) return null;

  return (
    <div className="mx-auto max-w-6xl px-5 pt-6 sm:px-8 sm:pt-8 lg:px-10">
      <div className="flex items-stretch overflow-hidden rounded-md border border-[#16223C]/15 bg-white">
        <span className="w-1.5 flex-shrink-0 bg-[#E8831F]" aria-hidden="true" />
        <div className="flex flex-1 flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#8793B0]">
              <span className="font-medium text-[#C66A0D]">书签</span>
              {user && <span>已登录：{user.nickname}</span>}
            </div>
            {cfg ? (
              <div className="mt-0.5 break-anywhere text-[15px] font-medium text-[#16223C]">
                <span className="text-[#2F49C6]">上次练到：</span>
                {configLabel(cfg)}
              </div>
            ) : (
              <div className="mt-0.5 text-[15px] font-medium text-[#16223C]">
                综合学科（历史、地理、生物）已就绪
              </div>
            )}
          </div>
          <div className="flex flex-shrink-0 items-center">
            {cfg ? (
              <Link href={configHref(cfg)} className="btn-ink min-h-[44px] px-4 text-sm">
                接着练
              </Link>
            ) : (
              <Link href="/subjects" className="btn-ink min-h-[44px] px-4 text-sm">
                去练习
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
