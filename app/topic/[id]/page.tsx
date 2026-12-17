"use client";

import { useState } from 'react';
import { getTopicById, Topic } from '@/lib/topics';
import { juniorDefaults } from '@/lib/junior-defs';
import { primaryDefaults } from '@/lib/primary-defs';
import { MathState, evaluateTopic } from '@/core/mathEngine';
import { VisualizationEngine } from '@/components/VisualizationEngine';
import { MathProblemPanel } from '@/components/MathProblemPanel';
import { TabbedExplainPanel } from '@/components/TabbedExplainPanel';
import { Problem } from '@/core/generator';

interface TopicPageProps {
  params: {
    id: string;
  };
}

export default function TopicPage({ params }: TopicPageProps) {
  const topic = getTopicById(params.id);
  
  if (!topic) {
    return (
      <div className="flex flex-col items-center justify-center h-screen">
        <div className="text-6xl mb-4">🔍</div>
        <h1 className="text-2xl font-bold text-surface-800 mb-2">母题不存在</h1>
        <p className="text-gray-500">未找到 ID 为 "{params.id}" 的数学母题</p>
        <button 
          onClick={() => window.location.href = '/'}
          className="mt-4 px-6 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
        >
          返回首页
        </button>
      </div>
    );
  }
  
  const [state, setState] = useState<MathState>(() => {
    const jd = juniorDefaults(params.id);
    if (Object.keys(jd).length > 0) return jd;
    const pd = primaryDefaults(params.id);
    if (Object.keys(pd).length > 0) return pd;
    const initialState: MathState = {};
    topic.interaction.inputs.forEach((input) => {
      initialState[input] = 20;
    });
    return initialState;
  });
  
  const [currentProblem, setCurrentProblem] = useState<Problem | null>(null);
  
  const handleStateChange = (updates: Partial<MathState>) => {
    setState((prev) => {
      const nextState: MathState = { ...prev };
      Object.entries(updates).forEach(([key, value]) => {
        if (value !== undefined) {
          nextState[key] = value;
        }
      });
      return nextState;
    });
  };
  
  const handleProblemChange = (problem: Problem) => {
    setCurrentProblem(problem);
  };
  
  const getCalculatedState = (): MathState => {
    const calculated = { ...state };
    
    switch (topic.id) {
      case 'sum-difference':
        calculated.A = ((state.S ?? 100) + (state.D ?? 20)) / 2;
        calculated.B = Math.max(0, ((state.S ?? 100) - (state.D ?? 20)) / 2);
        break;
      case 'sum-multiple':
        calculated.small = (state.sum ?? 120) / ((state.multiple ?? 2) + 1);
        calculated.large = calculated.small * (state.multiple ?? 2);
        break;
      case 'difference-multiple': {
        const dmK = state.multiple ?? 3;
        calculated.small = dmK > 1 ? (state.diff ?? 30) / (dmK - 1) : 0;
        calculated.large = calculated.small * dmK;
        break;
      }
      case 'multiplication':
        calculated.product = (state.A ?? 10) * (state.B ?? 5);
        calculated.quotient = state.B !== 0 ? (state.A ?? 10) / (state.B ?? 5) : 0;
        break;
      case 'distance':
        calculated.distance = (state.speed ?? 60) * (state.time ?? 2);
        calculated.avgSpeed = state.time !== 0 ? (state.speed ?? 60) : 0;
        break;
      case 'meeting':
        calculated.time = (state.distance ?? 100) / ((state.speedA ?? 30) + (state.speedB ?? 20));
        break;
      case 'chase': {
        const speedDiff = (state.fastSpeed ?? 60) - (state.slowSpeed ?? 40);
        calculated.time = speedDiff > 0 ? (state.distance ?? 20) / speedDiff : 0;
        break;
      }
      case 'area':
        calculated.area = (state.length ?? 10) * (state.width ?? 5);
        calculated.perimeter = 2 * ((state.length ?? 10) + (state.width ?? 5));
        break;
      case 'triangle-area':
        calculated.area = ((state.base ?? 10) * (state.height ?? 5)) / 2;
        break;
      case 'square':
        calculated.area = (state.side ?? 5) * (state.side ?? 5);
        calculated.perimeter = 4 * (state.side ?? 5);
        break;
      case 'parallelogram':
        calculated.area = (state.base ?? 12) * (state.height ?? 6);
        break;
      case 'trapezoid-area':
        calculated.area = ((state.topBase ?? 5) + (state.bottomBase ?? 10)) * (state.height ?? 4) / 2;
        break;
      case 'volume':
        calculated.volume = (state.length ?? 5) * (state.width ?? 4) * (state.height ?? 3);
        calculated.surface = 2 * ((state.length ?? 5) * (state.width ?? 4) + (state.length ?? 5) * (state.height ?? 3) + (state.width ?? 4) * (state.height ?? 3));
        break;
      case 'average':
        calculated.average = state.count !== 0 ? (state.sum ?? 100) / (state.count ?? 5) : 0;
        break;
      case 'normalization':
        calculated.unit = state.count !== 0 ? (state.total ?? 100) / (state.count ?? 5) : 0;
        calculated.newTotal = calculated.unit * (state.newCount ?? 8);
        break;
      case 'summary':
        calculated.total = (state.unit ?? 20) * (state.count ?? 5);
        calculated.newCount = state.newUnit !== 0 ? calculated.total / (state.newUnit ?? 25) : 0;
        break;
      case 'chicken-rabbit': {
        const heads = state.heads ?? 30;
        const rawRabbit = ((state.legs ?? 100) - 2 * heads) / 2;
        calculated.rabbit = Math.min(heads, Math.max(0, rawRabbit));
        calculated.chicken = heads - calculated.rabbit;
        break;
      }
      case 'age':
        calculated.diff = (state.fatherAge ?? 35) - (state.childAge ?? 5);
        calculated.futureFatherAge = (state.fatherAge ?? 35) + (state.yearsLater ?? 10);
        calculated.futureChildAge = (state.childAge ?? 5) + (state.yearsLater ?? 10);
        break;
      case 'tree-planting':
        calculated.gapCount = state.interval !== 0 ? (state.length ?? 100) / (state.interval ?? 10) : 0;
        calculated.treesBoth = calculated.gapCount + 1;
        calculated.treesOne = calculated.gapCount;
        calculated.treesClosed = calculated.gapCount;
        break;
      case 'fraction':
        calculated.sumNumerator = (state.numeratorA ?? 1) * (state.denominatorB ?? 4) + (state.numeratorB ?? 1) * (state.denominatorA ?? 2);
        calculated.sumDenominator = (state.denominatorA ?? 2) * (state.denominatorB ?? 4);
        calculated.productNumerator = (state.numeratorA ?? 1) * (state.numeratorB ?? 1);
        calculated.productDenominator = (state.denominatorA ?? 2) * (state.denominatorB ?? 4);
        break;
      case 'percentage':
        calculated.percent = state.whole !== 0 ? ((state.part ?? 25) / (state.whole ?? 100)) * 100 : 0;
        break;
      case 'ratio':
        calculated.d = state.a !== 0 ? ((state.b ?? 2) * (state.c ?? 6)) / (state.a ?? 3) : 0;
        break;
      case 'remainder':
        calculated.quotient = Math.floor((state.dividend ?? 23) / (state.divisor ?? 5));
        calculated.remainder = (state.dividend ?? 23) % (state.divisor ?? 5);
        break;
      default: {
        // 其余母题直接用 mathEngine 求值：变量值与公式/答案同源，不再显示 0
        try {
          const res = evaluateTopic(topic.id, state).state;
          Object.assign(calculated, res);
        } catch {
          // 未知母题保持原样
        }
        break;
      }
    }
    
    return calculated;
  };
  
  const calculatedState = getCalculatedState();
  
  return (
    <div className="min-h-screen bg-slate-50">
      <header data-sticky-top className="bg-white/90 backdrop-blur-md border-b border-gray-100 lg:sticky lg:top-16 lg:z-40">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 sm:py-3">
          <nav className="flex flex-wrap items-center gap-x-3 gap-y-1 sm:gap-4">
            <button 
              onClick={() => window.location.href = '/'}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              <span className="text-sm font-medium">返回</span>
            </button>
            <div className="h-6 w-px bg-gray-200" />
            <div className="flex items-center gap-3">
              <span className="text-xl font-bold text-primary-600">{topic.name.charAt(0)}</span>
              <div>
                <h1 className="text-base sm:text-lg font-bold text-gray-900">{topic.name}</h1>
                <p className="hidden xl:block text-xs text-gray-500">{topic.description}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 ml-auto">
              {topic.grade.map((g) => (
                <span
                  key={g}
                  className="px-2.5 py-1 bg-primary-50 text-primary-600 text-xs font-medium rounded-md"
                >
                  {g <= 6 ? `${g}年级` : `七${g === 7 ? '' : g === 8 ? '二' : '三'}年级`}
                </span>
              ))}
            </div>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-3 sm:px-5 lg:px-8 py-3 sm:py-4 xl:py-6">
        <div className="space-y-4 lg:space-y-5">
          {/* 平板（md 起，含竖屏 768–1023）也采用左右分栏：左题目 / 右舞台，打开即可一屏看全动画 */}
          <div className="grid grid-cols-1 md:grid-cols-10 gap-4 lg:gap-5">
            <div className="md:col-span-4 lg:col-span-3">
              <div className="md:sticky md:top-20 lg:top-[9rem]">
                <MathProblemPanel topic={topic} state={state} calculatedState={calculatedState} onStateChange={handleStateChange} onProblemChange={handleProblemChange} />
              </div>
            </div>

            <div className="md:col-span-6 lg:col-span-7">
              <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-3 sm:p-4 xl:p-5">
                {/* 舞台自带标题栏（xxx · 分步演示），这行仅在桌面大屏保留，平板上省出高度给动画 */}
                <div className="hidden xl:flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-primary-600 flex items-center justify-center">
                      <span className="text-white">◎</span>
                    </div>
                    <div>
                      <h2 className="text-base font-semibold text-gray-900">可视化模型</h2>
                      <p className="text-xs text-gray-500">拖动下方滑块调整参数，实时观察模型变化</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 px-3 py-1.5 bg-green-50 rounded-lg">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    <span className="text-xs font-medium text-green-700">实时更新</span>
                  </div>
                </div>

                <div className="relative">
                  <VisualizationEngine topic={topic} state={calculatedState} onStateChange={handleStateChange} problem={currentProblem} />
                </div>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -top-3 left-6 px-3 py-1 bg-white rounded-full border border-gray-200 shadow-sm z-10">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-primary-500 rounded-full" />
                <span className="text-xs font-medium text-gray-600">深入学习</span>
              </div>
            </div>
            <TabbedExplainPanel topic={topic} state={calculatedState} />
          </div>
        </div>
      </main>
    </div>
  );
}