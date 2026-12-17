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
  return parts.join(' · ');
}

/** 首页「继续学习」条：把账号 / 本机的上次练习配置直接接回练习页 */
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-6">
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          {user && <div className="text-xs text-gray-400">已登录：{user.nickname}</div>}
          {cfg ? (
            <>
              <div className="text-sm font-medium text-gray-900 break-anywhere">
                <span className="text-primary-600">继续上次：</span>
                {configLabel(cfg)}
              </div>
            </>
          ) : (
            <div className="text-sm font-medium text-gray-900">综合学科（历史 · 地理 · 生物）已就绪</div>
          )}
        </div>
        <div className="flex-shrink-0 flex items-center gap-2">
          {cfg ? (
            <Link
              href={configHref(cfg)}
              className="min-h-[44px] px-4 inline-flex items-center rounded-lg bg-primary-600 text-white text-sm font-medium hover:bg-primary-700"
            >
              继续 →
            </Link>
          ) : (
            <Link
              href="/subjects"
              className="min-h-[44px] px-4 inline-flex items-center rounded-lg bg-primary-600 text-white text-sm font-medium hover:bg-primary-700"
            >
              去练习 →
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
