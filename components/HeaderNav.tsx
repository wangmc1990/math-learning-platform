"use client";

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useUser } from '@/lib/user';

const navLinks = [
  { href: '/', label: '母题库' },
  { href: '/practice', label: 'AI练习' },
  { href: '/lab', label: '数学实验室' },
  { href: '/profile', label: '学习进度' },
  { href: '/subjects', label: '综合学科' },
  { href: '/favorites', label: '收藏' },
];

export default function HeaderNav() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();
  const { user, loading } = useUser();

  const isActive = (href: string) =>
    pathname === href || (href !== '/' && pathname.startsWith(href));

  return (
    <nav data-sticky-top className="glass-header sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-16">
          <Link
            href="/"
            className="flex items-center gap-3 focus:outline-none focus:ring-2 focus:ring-primary-500 rounded-lg px-2 py-1"
            aria-label="开窍首页"
          >
            <img
              src="/brand/logo-tile.png"
              alt=""
              width={40}
              height={40}
              className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg shadow-sm"
            />
            <span className="text-lg sm:text-xl font-extrabold tracking-tight text-gray-900">
              开窍
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`font-semibold touch-target focus:outline-none focus:ring-2 focus:ring-primary-500 rounded-full px-3 transition-all ${
                  isActive(link.href)
                    ? 'text-primary-700 bg-white/75 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_6px_14px_-10px_rgba(11,18,32,0.4)]'
                    : 'text-gray-600 hover:text-primary-600 hover:bg-white/50'
                }`}
                aria-label={link.label}
              >
                {link.label}
              </Link>
            ))}
            {user?.isParent ? (
              <Link
                href="/family"
                className={`font-medium touch-target focus:outline-none focus:ring-2 focus:ring-primary-500 rounded-lg px-2 transition-colors ${
                  isActive('/family') ? 'text-amber-600' : 'text-amber-700/80 hover:text-amber-700'
                }`}
                aria-label="家长看板"
              >
                家长看板
              </Link>
            ) : null}
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {loading ? (
              <span className="hidden sm:inline-block w-20 h-9 rounded-lg bg-gray-100 animate-pulse" aria-hidden="true" />
            ) : user ? (
              <Link
                href="/profile"
                className="glass-chip hidden sm:flex items-center gap-2 px-3 py-2 text-primary-700 rounded-full hover:bg-white/85 transition-colors font-semibold touch-target focus:outline-none focus:ring-2 focus:ring-primary-500"
                aria-label={`我的账号：${user.nickname}`}
              >
                <span className="w-6 h-6 rounded-full bg-gradient-to-br from-primary-500 to-cyan-500 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                  {user.nickname.slice(0, 1)}
                </span>
                <span className="max-w-[7rem] truncate">{user.nickname}</span>
              </Link>
            ) : (
              <Link
                href="/login"
                className="btn-primary hidden sm:flex items-center gap-2 px-5 py-2.5 rounded-full font-semibold touch-target focus:outline-none focus:ring-2 focus:ring-primary-500"
                aria-label="登录"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <span>登录</span>
              </Link>
            )}

            <button
              className="md:hidden w-11 h-11 flex items-center justify-center text-gray-600 hover:text-primary-600 hover:bg-white/70 rounded-xl transition-colors touch-target focus:outline-none focus:ring-2 focus:ring-primary-500"
              aria-label={isMenuOpen ? '关闭菜单' : '打开菜单'}
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {isMenuOpen && (
          <div className="glass-card md:hidden mt-2 mb-3 p-2 rounded-2xl">
            <div className="flex flex-col gap-1.5 max-h-[calc(100vh-4rem)] overflow-y-auto">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`font-medium px-4 py-3 rounded-lg touch-target transition-colors ${
                    isActive(link.href)
                      ? 'text-primary-700 bg-white/80'
                      : 'text-gray-600 hover:text-primary-600 hover:bg-white/50'
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                  aria-label={link.label}
                >
                  {link.label}
                </Link>
              ))}
              {user?.isParent ? (
                <Link
                  href="/family"
                  onClick={() => setIsMenuOpen(false)}
                  className={`font-medium px-4 py-3 rounded-lg touch-target transition-colors ${
                    isActive('/family') ? 'text-amber-700 bg-amber-50' : 'text-amber-700 hover:bg-amber-50'
                  }`}
                >
                  家长看板
                </Link>
              ) : null}
              {user ? (
                <Link
                  href="/profile"
                  onClick={() => setIsMenuOpen(false)}
                  className="btn-primary flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-semibold touch-target mt-2"
                >
                  <span className="w-6 h-6 rounded-full bg-white/20 text-white text-xs font-bold flex items-center justify-center">
                    {user.nickname.slice(0, 1)}
                  </span>
                  <span>{user.nickname} · 学习进度</span>
                </Link>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setIsMenuOpen(false)}
                  className="glass-chip flex items-center justify-center gap-2 px-4 py-3 text-primary-700 rounded-xl font-semibold touch-target mt-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  <span>登录 / 注册</span>
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
