import './globals.css';
import type { Metadata, Viewport } from 'next';
import HeaderNav from '@/components/HeaderNav';
import BottomNav from '@/components/BottomNav';
import { UserProvider } from '@/lib/user';
import { CheckinProvider } from '@/lib/checkin';
import { CheckinOverlay } from '@/components/DailyCheckin';

export const metadata: Metadata = {
  title: '开窍 · 数学母题交互学习系统',
  description: '开窍：小学到初中的数学母题交互学习平台，先看懂为什么，再去做题',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#EEF4FF',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN" className="scroll-smooth">
      <body className="min-h-screen">
        {/* 首屏绘制前判断：本会话已看过开场（或开启减少动态效果）时先隐藏开场层，避免闪一下 */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var s=sessionStorage.getItem('learn_intro_seen_v2')==='1';var f=location.search.indexOf('intro')!==-1;var r=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;if((s&&!f)||r)document.documentElement.classList.add('intro-seen');}catch(e){}",
          }}
        />
        <UserProvider>
          <CheckinProvider>
          <HeaderNav />
          <main className="min-h-screen">
            {children}
          </main>
          <footer className="glass-header mt-10 border-t border-b-0 sm:mt-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 md:py-8">
              <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <img src="/brand/logo-tile.png" alt="" width={32} height={32} className="w-8 h-8 rounded-lg shadow-sm" />
                  <span className="font-bold text-gray-900 tracking-tight">开窍</span>
                </div>
                <p className="text-sm text-gray-500 text-center">小学数学 · 初中数学母题交互学习系统 —— 看懂了就开窍</p>
              </div>
            </div>
          </footer>
          <BottomNav />
          <CheckinOverlay />
          </CheckinProvider>
        </UserProvider>
      </body>
    </html>
  );
}
