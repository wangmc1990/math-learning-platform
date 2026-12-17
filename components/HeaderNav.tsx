'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useUser } from '@/lib/user';
import BrandMark from '@/components/BrandMark';

const navLinks = [
  { href: '/', label: '母题库' },
  { href: '/subjects', label: '综合学科' },
  { href: '/practice', label: '数学练习' },
  { href: '/lab', label: '实验室' },
  { href: '/favorites', label: '收藏' },
  { href: '/profile', label: '学习进度' },
];

export default function HeaderNav() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();
  const { user, loading } = useUser();

  const isActive = (href: string) =>
    pathname === href || (href !== '/' && pathname.startsWith(href));

  return (
    <nav className="sticky top-0 z-50 border-b border-[#16223C]/10 bg-[#F3F5F9]/90 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
        <div className="flex h-16 items-center justify-between gap-3">
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-md py-1 focus-visible:outline-none"
            aria-label="MathLab 首页"
          >
            <BrandMark className="h-7 w-7 shrink-0" />
            <span className="flex items-baseline gap-2">
              <span className="font-display text-[19px] font-bold leading-none tracking-tight text-[#16223C]">
                MathLab
              </span>
              <span className="hidden text-xs text-[#5B6784] sm:inline">小学数学母题</span>
            </span>
          </Link>

          <div className="hidden items-center gap-0.5 md:flex">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`nav-link ${isActive(link.href) ? 'is-active' : ''}`}
                aria-current={isActive(link.href) ? 'page' : undefined}
                aria-label={link.label}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {loading ? (
              <span className="hidden h-10 w-20 rounded-md bg-[#16223C]/5 animate-pulse sm:inline-block" aria-hidden="true" />
            ) : user ? (
              <Link
                href="/profile"
                className="hidden min-h-[40px] items-center gap-2 rounded-md border border-[#16223C]/15 bg-white px-2.5 text-sm font-medium text-[#16223C] hover:border-[#2F49C6]/45 sm:flex"
                aria-label={`我的账号：${user.nickname}`}
              >
                <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-[#2F49C6] text-xs font-bold text-white">
                  {user.nickname.slice(0, 1)}
                </span>
                <span className="max-w-[7rem] truncate">{user.nickname}</span>
              </Link>
            ) : (
              <Link
                href="/login"
                className="hidden min-h-[40px] items-center rounded-md border border-[#2F49C6] px-4 text-sm font-semibold text-[#2F49C6] hover:bg-[#2F49C6] hover:text-white sm:inline-flex"
                aria-label="登录"
              >
                登录
              </Link>
            )}

            <button
              type="button"
              className="flex h-11 w-11 items-center justify-center rounded-md text-[#16223C] hover:bg-[#16223C]/5 md:hidden"
              onClick={() => setIsMenuOpen((v) => !v)}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-nav"
              aria-label={isMenuOpen ? '关闭菜单' : '打开菜单'}
            >
              {isMenuOpen ? (
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {isMenuOpen && (
          <div id="mobile-nav" className="border-t border-[#16223C]/10 py-3 md:hidden">
            <div className="flex max-h-[calc(100vh-5rem)] flex-col overflow-y-auto">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex min-h-[48px] items-center justify-between border-b border-[#16223C]/8 px-2 text-[15px] ${
                    isActive(link.href)
                      ? 'font-semibold text-[#16223C]'
                      : 'text-[#414E6C]'
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                  aria-current={isActive(link.href) ? 'page' : undefined}
                >
                  <span
                    className={
                      isActive(link.href)
                        ? 'bg-[linear-gradient(transparent_56%,#FFD772_56%)] px-1'
                        : 'px-1'
                    }
                  >
                    {link.label}
                  </span>
                  <svg className="h-4 w-4 text-[#8793B0]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              ))}
              {user ? (
                <Link
                  href="/profile"
                  onClick={() => setIsMenuOpen(false)}
                  className="btn-ink mt-4 w-full"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20 text-xs font-bold">
                    {user.nickname.slice(0, 1)}
                  </span>
                  <span>{user.nickname} 的学习进度</span>
                </Link>
              ) : (
                <Link href="/login" onClick={() => setIsMenuOpen(false)} className="btn-ink mt-4 w-full">
                  登录 / 注册
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
