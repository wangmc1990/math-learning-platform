'use client';

import { useEffect, useState } from 'react';
import type { ComponentType } from 'react';
import TimesTables from '@/components/lab/TimesTables';
import PiRain from '@/components/lab/PiRain';
import FourierWave from '@/components/lab/FourierWave';
import DoublePendulum from '@/components/lab/DoublePendulum';
import PrimeSpiral from '@/components/lab/PrimeSpiral';
import Collatz from '@/components/lab/Collatz';
import FractalTree from '@/components/lab/FractalTree';

type ExpId = 'times' | 'pi' | 'wave' | 'pendulum' | 'primes' | 'collatz' | 'tree';

const EXPS: { id: ExpId; name: string; char: string; hint: string; Comp: ComponentType }[] = [
  { id: 'times', name: '乘法星图', char: '乘', hint: '圆上连线，k = 2 画出心形线', Comp: TimesTables },
  { id: 'pi', name: 'π 雨', char: 'π', hint: '圆里下雨，数出圆周率', Comp: PiRain },
  { id: 'wave', name: '圆画方波', char: '波', hint: '一串旋转的圆，画成方波', Comp: FourierWave },
  { id: 'pendulum', name: '混沌双摆', char: '摆', hint: '只差 0.001 弧度，很快各走各的', Comp: DoublePendulum },
  { id: 'primes', name: '素数螺旋', char: '素', hint: '素数排成螺旋，斜线自己冒出来', Comp: PrimeSpiral },
  { id: 'collatz', name: '冰雹数', char: '雹', hint: '27 要跳 111 步才回到 1', Comp: Collatz },
  { id: 'tree', name: '分形树', char: '树', hint: '一根树枝，长成一片森林', Comp: FractalTree },
];

export default function LabPage() {
  const [active, setActive] = useState<ExpId>('times');

  useEffect(() => {
    try {
      const q = new URLSearchParams(window.location.search).get('e');
      if (q && EXPS.some((e) => e.id === q)) setActive(q as ExpId);
    } catch {
      /* ignore */
    }
  }, []);

  const pick = (id: ExpId) => {
    setActive(id);
    try {
      const u = new URL(window.location.href);
      u.searchParams.set('e', id);
      window.history.replaceState(null, '', u.toString());
    } catch {
      /* ignore */
    }
  };

  const cur = EXPS.find((e) => e.id === active) || EXPS[0];
  const Cur = cur.Comp;

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-6 py-4 sm:py-8">
      <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3 sm:mb-5">数学实验室</h1>

      <div className="lg:grid lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-5 lg:items-start">
        {/* 实验切换：手机横向滚动，桌面左侧竖排 */}
        <nav
          aria-label="选择实验"
          className="flex gap-2 overflow-x-auto no-scrollbar -mx-3 px-3 pb-1 mb-2 sm:mx-0 sm:px-0 lg:mb-0 lg:flex-col lg:gap-1.5 lg:overflow-visible lg:sticky lg:top-20"
        >
          {EXPS.map((e) => {
            const on = e.id === active;
            return (
              <button
                key={e.id}
                type="button"
                onClick={() => pick(e.id)}
                aria-pressed={on}
                className={`flex-shrink-0 lg:w-full flex items-center gap-2.5 min-h-[44px] px-2.5 py-2 rounded-2xl lg:rounded-xl border text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${
                  on
                    ? 'bg-gradient-to-r from-primary-500 to-cyan-500 text-white border-transparent shadow-[0_12px_26px_-16px_rgba(14,165,233,0.8)]'
                    : 'glass-chip text-gray-700 hover:bg-white/85'
                }`}
              >
                <span
                  className={`w-7 h-7 rounded-lg flex items-center justify-center text-[13px] font-bold flex-shrink-0 ${
                    on
                      ? 'bg-white/25 text-white'
                      : 'bg-gradient-to-br from-primary-500 to-cyan-500 text-white'
                  }`}
                  aria-hidden="true"
                >
                  {e.char}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold whitespace-nowrap leading-tight">
                    {e.name}
                  </span>
                  <span
                    className={`hidden lg:block text-[11px] truncate mt-0.5 ${
                      on ? 'text-white/80' : 'text-gray-500'
                    }`}
                  >
                    {e.hint}
                  </span>
                </span>
              </button>
            );
          })}
        </nav>

        <section className="glass-card overflow-hidden">
          <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3 border-b border-white/60">
            <h2 className="text-sm sm:text-base font-bold text-gray-900 whitespace-nowrap">
              {cur.name}
            </h2>
            <span className="text-[11px] sm:text-xs text-gray-500 truncate">{cur.hint}</span>
          </div>
          <Cur key={cur.id} />
        </section>
      </div>
    </div>
  );
}
