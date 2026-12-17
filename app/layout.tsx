import './globals.css';
import type { Metadata, Viewport } from 'next';
import HeaderNav from '@/components/HeaderNav';
import BottomNav from '@/components/BottomNav';
import { UserProvider } from '@/lib/user';

export const metadata: Metadata = {
  title: 'MathLab - 小学数学母题交互学习系统',
  description: '基于母题的小学数学交互学习平台，通过可视化动画帮助学生理解数学概念',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#3b82f6',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN" className="scroll-smooth">
      <body className="min-h-screen bg-slate-50">
        {/* 首屏绘制前判断：本会话已看过开场（或开启减少动态效果）时先隐藏开场层，避免闪一下 */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var s=sessionStorage.getItem('learn_intro_seen_v1')==='1';var f=location.search.indexOf('intro')!==-1;var r=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;if((s&&!f)||r)document.documentElement.classList.add('intro-seen');}catch(e){}",
          }}
        />
        <UserProvider>
          <HeaderNav />
          <main className="min-h-screen">
            {children}
          </main>
          <footer className="bg-white border-t border-gray-100 mt-10 sm:mt-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 md:py-8">
              <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
                    <span className="text-white text-sm font-bold">M</span>
                  </div>
                  <span className="font-semibold text-gray-900">MathLab</span>
                </div>
                <p className="text-sm text-gray-600 text-center">小学数学母题交互学习系统 - 让数学学习更有趣</p>
              </div>
            </div>
          </footer>
          <BottomNav />
        </UserProvider>
      </body>
    </html>
  );
}
