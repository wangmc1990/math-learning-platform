'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { SUBJECT_META, Subject, subjectLabel, gradeLabel } from '@/lib/questions';
import { useUser } from '@/lib/user';
import {
  clearWrong,
  FavItem,
  readFavorites,
  readWrong,
  removeFavorite,
  removeWrong,
  WrongItem,
} from '@/lib/client';

type Tab = 'fav' | 'wrong';

export default function FavoritesClient() {
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<Tab>('fav');
  const [favs, setFavs] = useState<FavItem[]>([]);
  const [wrongs, setWrongs] = useState<WrongItem[]>([]);
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [loaded, setLoaded] = useState(false);
  const { user, syncedAt } = useUser();

  useEffect(() => {
    const t = searchParams.get('tab');
    setTab(t === 'wrong' ? 'wrong' : 'fav');
    setLoaded(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 账号书库同步完成后刷新列表（登录 / 退出 / 换设备）
  useEffect(() => {
    setFavs(readFavorites());
    setWrongs(Object.values(readWrong()).sort((a, b) => (a.lastAt < b.lastAt ? 1 : -1)));
  }, [syncedAt]);

  const filteredFavs = useMemo(
    () => favs.filter((f) => subjectFilter === 'all' || f.subject === subjectFilter),
    [favs, subjectFilter]
  );
  const filteredWrongs = useMemo(
    () => wrongs.filter((w) => subjectFilter === 'all' || w.subject === subjectFilter),
    [wrongs, subjectFilter]
  );

  const list = tab === 'fav' ? filteredFavs : filteredWrongs;
  const totalForTab = tab === 'fav' ? favs.length : wrongs.length;

  const practiceHref = (mode: 'fav' | 'wrong') => {
    const qs = new URLSearchParams();
    qs.set('mode', mode);
    if (subjectFilter !== 'all') qs.set('subject', subjectFilter);
    qs.set('count', '50');
    return `/subjects/practice?${qs.toString()}`;
  };

  const handleRemoveFav = (id: string) => {
    removeFavorite(id);
    setFavs(readFavorites());
  };

  const handleRemoveWrong = (id: string) => {
    removeWrong(id);
    setWrongs(Object.values(readWrong()));
  };

  return (
    <div className="max-w-3xl mx-auto px-3 sm:px-6 py-4 sm:py-8">
      <div className="mb-5">
        <Link href="/subjects" className="text-sm text-primary-600 hover:underline">
          ← 返回综合学科
        </Link>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">收藏与错题</h1>
        <p className="text-gray-500 text-sm mt-1">
          {user
            ? `已登录「${user.nickname}」：收藏和错题存在账号里，手机、平板、电脑自动同步。`
            : '收藏和错题目前保存在这台设备上，登录账号后可跨设备同步。'}
        </p>
        {!user && (
          <Link href="/login?next=/favorites" className="inline-block mt-2 text-sm text-primary-600 hover:underline">
            登录 / 注册 →
          </Link>
        )}
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-2 gap-2 mb-3 sm:mb-4">
        <button
          type="button"
          onClick={() => setTab('fav')}
          aria-pressed={tab === 'fav'}
          className={`px-3 sm:px-4 min-h-[44px] whitespace-nowrap rounded-lg text-sm font-medium transition-colors ${
            tab === 'fav' ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
          }`}
        >
          ★ 我的收藏（{favs.length}）
        </button>
        <button
          type="button"
          onClick={() => setTab('wrong')}
          aria-pressed={tab === 'wrong'}
          className={`px-3 sm:px-4 min-h-[44px] whitespace-nowrap rounded-lg text-sm font-medium transition-colors ${
            tab === 'wrong' ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
          }`}
        >
          错题本（{wrongs.length}）
        </button>
      </div>

      {/* 筛选 + 操作 */}
      <div className="bg-white rounded-xl border border-gray-100 p-3 sm:p-4 mb-4 flex flex-wrap items-center gap-2 sm:gap-3">
        <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
          <span className="text-sm text-gray-600">学科</span>
          {[
            { v: 'all', label: '全部' },
            { v: 'history', label: '历史' },
            { v: 'geography', label: '地理' },
            { v: 'biology', label: '生物' },
          ].map((o) => (
            <button
              key={o.v}
              type="button"
              onClick={() => setSubjectFilter(o.v)}
              aria-pressed={subjectFilter === o.v}
              className={`px-3 min-h-[40px] sm:min-h-0 rounded-lg text-sm ${
                subjectFilter === o.v ? 'bg-primary-600 text-white' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
        <div className="w-full sm:w-auto sm:ml-auto flex flex-wrap gap-2">
          {totalForTab > 0 && (
            <Link
              href={practiceHref(tab)}
              className="flex-1 sm:flex-none min-h-[44px] inline-flex items-center justify-center px-4 py-2 rounded-lg bg-primary-600 text-white text-sm font-medium hover:bg-primary-700 transition-colors"
            >
              练这 {list.length} 题
            </Link>
          )}
          {tab === 'wrong' && wrongs.length > 0 && (
            <button
              type="button"
              onClick={() => {
                if (window.confirm('确定清空错题本吗？')) {
                  clearWrong();
                  setWrongs([]);
                }
              }}
              className="px-4 py-2 rounded-lg bg-gray-50 text-gray-600 text-sm font-medium hover:bg-gray-100"
            >
              清空错题本
            </button>
          )}
        </div>
      </div>

      {/* 列表 */}
      {loaded && list.length === 0 && (
        <div className="bg-white rounded-xl border border-gray-100 p-10 text-center text-gray-500">
          {tab === 'fav' ? (
            <>
              还没有收藏的题目。
              <br />
              去综合学科练习时，点题目右上角的 ☆ 就能收藏。
            </>
          ) : (
            <>错题本是空的，继续保持！</>
          )}
          <div className="mt-4">
            <Link
              href="/subjects"
              className="inline-block px-4 py-2 rounded-lg bg-primary-600 text-white text-sm font-medium hover:bg-primary-700"
            >
              去综合学科练习
            </Link>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {list.map((item) => {
          const sm = SUBJECT_META[item.subject as Subject];
          return (
            <div key={item.id} className="bg-white rounded-xl border border-gray-100 p-3 sm:p-4">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className={`text-xs px-2 py-0.5 rounded-full ${sm?.badge || 'bg-gray-100 text-gray-600'}`}>
                  {sm?.icon} {subjectLabel(item.subject)}
                </span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                  {gradeLabel(item.grade)}{item.term}册
                </span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-primary-50 text-primary-700">
                  {item.type === 'single' ? '选择题' : '问答题'}
                </span>
                {tab === 'wrong' && 'count' in item && (
                  <span className="text-xs text-red-600">答错 {(item as WrongItem).count} 次</span>
                )}
                <button
                  type="button"
                  onClick={() =>
                    tab === 'fav' ? handleRemoveFav(item.id) : handleRemoveWrong(item.id)
                  }
                  className="ml-auto min-h-[40px] px-3 -my-1.5 text-xs text-gray-400 hover:text-red-600"
                  aria-label="移除"
                >
                  移除
                </button>
              </div>
              <div className="text-sm text-gray-800 leading-relaxed break-anywhere">{item.stem}</div>
              <div className="text-xs text-gray-400 mt-2">{item.unit}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
