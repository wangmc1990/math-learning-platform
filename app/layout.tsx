import './globals.css';
import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import HeaderNav from '@/components/HeaderNav';
import BottomNav from '@/components/BottomNav';
import BrandMark from '@/components/BrandMark';
import { UserProvider } from '@/lib/user';

export const metadata: Metadata = {
  title: 'MathLab 小学数学母题',
  description: '37 个小学数学母题的分步动画演示：每一步讲清楚公式是怎么来的。',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#f3f5f9',
};

const footerLinks = [
  { href: '/', label: '母题库' },
  { href: '/subjects', label: '综合学科' },
  { href: '/practice', label: '数学练习' },
  { href: '/lab', label: '数学实验室' },
  { href: '/profile', label: '学习进度' },
];

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN" className="scroll-smooth">
      <body className="min-h-screen">
        <UserProvider>
          <HeaderNav />
          <main className="min-h-[60vh]">
            {children}
          </main>
          <footer className="mt-12 border-t border-[#16223C]/10">
            <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-8 sm:px-8 md:flex-row md:items-start md:justify-between lg:px-10">
              <div>
                <div className="flex items-center gap-2.5">
                  <BrandMark className="h-7 w-7" />
                  <span className="font-display text-[19px] font-bold tracking-tight text-[#16223C]">MathLab</span>
                </div>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#5B6784]">
                  小学数学母题的分步动画演示。先看懂为什么，再去做题。
                </p>
              </div>
              <div className="flex flex-wrap gap-x-7 gap-y-2 text-sm">
                {footerLinks.map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    className="inline-flex min-h-[36px] items-center text-[#414E6C] hover:text-[#2F49C6]"
                  >
                    {l.label}
                  </Link>
                ))}
              </div>
            </div>
            <div className="border-t border-[#16223C]/8">
              <div className="mx-auto max-w-6xl px-5 py-4 text-xs text-[#8793B0] sm:px-8 lg:px-10">
                MathLab　learn.818ysz.com
              </div>
            </div>
          </footer>
          <BottomNav />
        </UserProvider>
      </body>
    </html>
  );
}
