"use client";

import React, { useMemo, useState, useCallback, useEffect, useRef } from 'react';
import { MathState } from '@/core/mathEngine';
import { smartFormatNumber } from '@/core/formatter';
import { Problem } from '@/core/generator';

interface Feedback {
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
}

interface InteractiveVisualizationProps {
  state: MathState;
  problem?: Problem | null;
  onStateChange?: (updates: Partial<MathState>) => void;
}

const COLORS = {
  primary: { 50: '#eff6ff', 100: '#dbeafe', 200: '#bfdbfe', 300: '#93c5fd', 400: '#60a5fa', 500: '#3b82f6', 600: '#2563eb', 700: '#1d4ed8' },
  secondary: { 50: '#f0fdf4', 100: '#dcfce7', 200: '#bbf7d0', 300: '#86efac', 400: '#4ade80', 500: '#22c55e', 600: '#16a34a', 700: '#15803d' },
  accent: { 50: '#faf5ff', 100: '#f3e8ff', 200: '#e9d5ff', 300: '#d8b4fe', 400: '#c084fc', 500: '#a855f7', 600: '#9333ea', 700: '#7e22ce' },
  info: { 50: '#ecfeff', 100: '#cffafe', 200: '#a5f3fc', 300: '#67e8f9', 400: '#22d3ee', 500: '#06b6d4', 600: '#0891b2', 700: '#0e7490' },
  warning: { 50: '#fffbeb', 100: '#fef3c7', 200: '#fde68a', 300: '#fcd34d', 400: '#fbbf24', 500: '#f59e0b', 600: '#d97706', 700: '#b45309' },
  danger: { 50: '#fef2f2', 100: '#fee2e2', 200: '#fecaca', 300: '#fca5a5', 400: '#f87171', 500: '#ef4444', 600: '#dc2626', 700: '#b91c1c' },
};

const getLabel = (varName: string) => {
  const labels: Record<string, string> = {
    A: '数 A', B: '数 B', S: '和', D: '差', sum: '和', multiple: '倍数', diff: '差',
    small: '小数', large: '大数', speed: '速度', time: '时间', distance: '距离',
    length: '长度', width: '宽度', height: '高度', base: '底边', topBase: '上底',
    bottomBase: '下底', area: '面积', perimeter: '周长', volume: '体积',
    count: '个数', total: '总数', unit: '单量', average: '平均数',
    heads: '头数', legs: '腿数', chicken: '鸡', rabbit: '兔',
    fatherAge: '父亲年龄', childAge: '孩子年龄', yearsLater: '过几年',
    interval: '间距', gapCount: '间隔数', treesBoth: '两端都栽',
    treesOne: '一端栽', treesClosed: '封闭图形',
    dividend: '被除数', divisor: '除数', quotient: '商', remainder: '余数',
    speedA: '速度 A', speedB: '速度 B', fastSpeed: '快车速度', slowSpeed: '慢车速度',
    boatSpeed: '船速', streamSpeed: '水流速度',
    trainLength: '车长', bridgeLength: '桥长',
    hour: '小时', minute: '分钟', angle: '夹角',
    side: '边长', radius: '半径', diameter: '直径', circumference: '周长',
    people: '人数', item: '物品数', profit: '盈余', loss: '亏损',
    original: '原数', result: '结果', add: '加', subtract: '减', multiply: '乘', divide: '除',
    share: '每份数', setA: '集合A', setB: '集合B', both: '两者都',
    objects: '物体数', drawers: '抽屉数', minimum: '至少数',
    workA: '工作效率A', workB: '工作效率B', timeA: '时间A', timeB: '时间B',
  };
  return labels[varName] || varName;
};

const FeedbackPanel = ({ feedback, onClose }: { feedback: Feedback; onClose?: () => void }) => {
  const colorMap = {
    success: { bg: COLORS.secondary[50], border: COLORS.secondary[200], text: COLORS.secondary[700], icon: '✓' },
    error: { bg: COLORS.danger[50], border: COLORS.danger[200], text: COLORS.danger[700], icon: '✗' },
    warning: { bg: COLORS.warning[50], border: COLORS.warning[200], text: COLORS.warning[700], icon: '⚠' },
    info: { bg: COLORS.info[50], border: COLORS.info[200], text: COLORS.info[700], icon: 'ℹ' },
  };
  const colors = colorMap[feedback.type];

  return (
    <div className="flex items-start gap-3 p-3 rounded-lg border mb-4" style={{ backgroundColor: colors.bg, borderColor: colors.border }}>
      <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: colors.text, color: '#fff' }}>
        {colors.icon}
      </div>
      <div className="flex-1">
        <p className="text-sm font-medium" style={{ color: colors.text }}>{feedback.message}</p>
      </div>
      {onClose && (
        <button onClick={onClose} className="text-xs hover:text-gray-600" style={{ color: colors.text }}>关闭</button>
      )}
    </div>
  );
};

export const SumDifferenceVisualization = ({ state, problem, onStateChange }: InteractiveVisualizationProps) => {
  const sum = useMemo(() => state.S ?? state.sum ?? 44, [state]);
  const diff = useMemo(() => state.D ?? state.diff ?? 10, [state]);
  const numA = useMemo(() => (sum + diff) / 2, [sum, diff]);
  const numB = useMemo(() => (sum - diff) / 2, [sum, diff]);

  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [showExercise, setShowExercise] = useState(false);
  const [exerciseAnswer, setExerciseAnswer] = useState({ large: '', small: '' });
  const [exerciseResult, setExerciseResult] = useState<'correct' | 'wrong' | null>(null);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('easy');
  const [exerciseSum, setExerciseSum] = useState(0);
  const [exerciseDiff, setExerciseDiff] = useState(0);

  useEffect(() => {
    if (!isPlaying) return;
    setStep(0);
    const steps = [1, 2, 3, 4, 5];
    let current = 0;
    const interval = setInterval(() => {
      if (current < steps.length) {
        setStep(steps[current]);
        current++;
      } else {
        setIsPlaying(false);
        clearInterval(interval);
      }
    }, 2500);
    return () => clearInterval(interval);
  }, [sum, diff, isPlaying]);

  const handleTogglePlay = useCallback(() => {
    setIsPlaying(!isPlaying);
    setFeedback({ 
      type: 'info', 
      message: isPlaying ? '⏸️ 已暂停，点击继续学习' : '▶️ 继续学习中...' 
    });
  }, [isPlaying]);

  const handleReset = useCallback(() => {
    setStep(0);
    setIsPlaying(true);
    setFeedback(null);
  }, []);

  const handleNextStep = useCallback(() => {
    if (step < 5) {
      setStep(step + 1);
    }
  }, [step]);

  const handlePrevStep = useCallback(() => {
    if (step > 0) {
      setStep(step - 1);
    }
  }, [step]);

  const handleDrag = useCallback((value: number, type: 'sum' | 'diff') => {
    onStateChange?.({ [type === 'sum' ? 'S' : 'D']: value });
    setFeedback({ type: 'info', message: `${type === 'sum' ? '和' : '差'}的值已更新为 ${value}` });
    setStep(0);
    setIsPlaying(true);
  }, [onStateChange]);

  const generateExercise = useCallback(() => {
    let eSum: number, eDiff: number;
    if (difficulty === 'easy') {
      eSum = Math.floor(Math.random() * 30) + 20;
      eDiff = Math.floor(Math.random() * 10) + 2;
    } else if (difficulty === 'medium') {
      eSum = Math.floor(Math.random() * 50) + 50;
      eDiff = Math.floor(Math.random() * 20) + 5;
    } else {
      eSum = Math.floor(Math.random() * 100) + 100;
      eDiff = Math.floor(Math.random() * 30) + 10;
    }
    if (eDiff >= eSum) eDiff = Math.floor(eSum / 3);
    if ((eSum + eDiff) % 2 !== 0) eSum++;
    setExerciseSum(eSum);
    setExerciseDiff(eDiff);
    setExerciseAnswer({ large: '', small: '' });
    setExerciseResult(null);
    setShowExercise(true);
  }, [difficulty]);

  const checkAnswer = useCallback(() => {
    const correctLarge = (exerciseSum + exerciseDiff) / 2;
    const correctSmall = (exerciseSum - exerciseDiff) / 2;
    if (Number(exerciseAnswer.large) === correctLarge && Number(exerciseAnswer.small) === correctSmall) {
      setExerciseResult('correct');
      setFeedback({ type: 'success', message: '太棒了！回答正确！🎉' });
    } else {
      setExerciseResult('wrong');
      setFeedback({ type: 'error', message: `再试一次！正确答案：大数=${correctLarge}，小数=${correctSmall}` });
    }
  }, [exerciseSum, exerciseDiff, exerciseAnswer]);

  const stepMessages = [
    { title: '📖 题目介绍', desc: '小朋友们，一起来分糖果吧！' },
    { title: '🎯 第一步：理解数量', desc: '小兔子和小熊一共有44颗糖果' },
    { title: '⚖️ 第二步：找出差距', desc: '小兔子比小熊多10颗糖果' },
    { title: '🔍 第三步：推导公式', desc: '如果小熊也有小兔子那么多糖果...' },
    { title: '📝 第四步：计算答案', desc: '自己算一算，大数和小数各是多少？' },
    { title: '✨ 完成！', desc: '恭喜你学会了和差问题！' },
  ];

  return (
    <div className="space-y-4">
      {feedback && <FeedbackPanel feedback={feedback} onClose={() => setFeedback(null)} />}

      <div className="bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-2xl p-5 text-white shadow-xl">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🍬</span>
            <div>
              <div className="font-bold text-xl">和差问题学习</div>
              <div className="text-sm opacity-90">数学乐园 - 分糖果游戏</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={handleTogglePlay}
              className={`px-5 py-2 rounded-full text-sm font-bold transition-all flex items-center gap-2 ${
                isPlaying 
                  ? 'bg-red-500 hover:bg-red-600' 
                  : 'bg-green-500 hover:bg-green-600'
              }`}
            >
              {isPlaying ? '⏸️ 暂停' : '▶️ 继续'}
            </button>
            <button 
              onClick={handleReset}
              className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-full text-sm font-medium transition-colors backdrop-blur-sm"
            >
              🔄 重来
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="bg-gradient-to-r from-orange-100 to-amber-100 px-4 py-3 border-b">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-lg">{stepMessages[step].title}</span>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={handlePrevStep}
                disabled={step === 0}
                className="p-2 rounded-full hover:bg-white/50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                ◀️
              </button>
              <div className="flex gap-1">
                {[0, 1, 2, 3, 4, 5].map((s) => (
                  <div 
                    key={s}
                    className={`w-2 h-2 rounded-full transition-all ${
                      s <= step ? 'bg-purple-500 w-4' : 'bg-gray-300'
                    }`}
                  />
                ))}
              </div>
              <button 
                onClick={handleNextStep}
                disabled={step >= 5}
                className="p-2 rounded-full hover:bg-white/50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                ▶️
              </button>
            </div>
          </div>
          <div className="text-sm text-gray-600 mt-1">{stepMessages[step].desc}</div>
        </div>

        <div className="p-6">
          <div className="flex flex-col items-center mb-6">
            <div className="w-full max-w-md">
              <svg viewBox="0 0 400 200" className="w-full h-auto">
                <defs>
                  <linearGradient id="barGradientA" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#FF6B6B" />
                    <stop offset="100%" stopColor="#EE5A5A" />
                  </linearGradient>
                  <linearGradient id="barGradientB" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#4ECDC4" />
                    <stop offset="100%" stopColor="#45B7AA" />
                  </linearGradient>
                  <filter id="shadow">
                    <feDropShadow dx="0" dy="4" stdDeviation="4" floodOpacity="0.2"/>
                  </filter>
                </defs>

                <rect x="0" y="0" width="400" height="200" fill="#FFFBEB" rx="10" />

                <text x="200" y="30" textAnchor="middle" fontSize="16" fontWeight="bold" fill="#1F2937">
                  🍬 分糖果游戏
                </text>

                {step >= 1 && (
                  <text x="200" y="55" textAnchor="middle" fontSize="14" fill="#374151">
                    总共有 <tspan fill="#EF4444" fontWeight="bold">{smartFormatNumber(sum)}</tspan> 颗糖果
                  </text>
                )}

                <g transform="translate(30, 80)">
                  <rect x="0" y="0" width={step >= 2 ? numA * 5 : 0} height="40" rx="8" fill="url(#barGradientA)" filter="url(#shadow)" style={{ transition: 'width 1s ease-out' }} />
                  <rect x="0" y="0" width="200" height="40" rx="8" fill="#F3F4F6" />
                  <text x="20" y="28" fontSize="12" fontWeight="bold" fill="white" opacity={step >= 2 ? 1 : 0}>
                    🐰 {smartFormatNumber(numA)}
                  </text>
                  <text x="20" y="60" fontSize="11" fill="#6B7280">小兔子</text>
                </g>

                <g transform="translate(30, 140)">
                  <rect x="0" y="0" width={step >= 3 ? numB * 5 : 0} height="40" rx="8" fill="url(#barGradientB)" filter="url(#shadow)" style={{ transition: 'width 1s ease-out' }} />
                  <rect x="0" y="0" width="200" height="40" rx="8" fill="#F3F4F6" />
                  <text x="20" y="28" fontSize="12" fontWeight="bold" fill="white" opacity={step >= 3 ? 1 : 0}>
                    🐻 {smartFormatNumber(numB)}
                  </text>
                  <text x="20" y="60" fontSize="11" fill="#6B7280">小熊</text>
                </g>

                {step >= 2 && step <= 3 && (
                  <g>
                    <line x1={numA * 5 + 30} y1="80" x2={numA * 5 + 30} y2="120" stroke="#F59E0B" strokeWidth="3" strokeDasharray="5,5" />
                    <line x1={numB * 5 + 30} y1="140" x2={numB * 5 + 30} y2="180" stroke="#F59E0B" strokeWidth="3" strokeDasharray="5,5" />
                    <rect x={numB * 5 + 35} y="80" width={diff * 5 - 5} height="40" fill="#F59E0B" opacity="0.3" rx="4" />
                    <text x={numB * 5 + 30 + (diff * 5) / 2} y="108" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#D97706">
                      差 {smartFormatNumber(diff)}
                    </text>
                  </g>
                )}

                {step >= 4 && (
                  <g>
                    <rect x="100" y="155" width="200" height="35" rx="8" fill="#F0F9FF" stroke="#BAE6FD" />
                    <text x="200" y="178" textAnchor="middle" fontSize="12" fill="#0EA5E9">
                      💡 如果小熊也有 <tspan fontWeight="bold">{smartFormatNumber(numA)}</tspan> 颗糖果，
                      总数就变成 <tspan fontWeight="bold">{smartFormatNumber(sum + diff)}</tspan> 颗！
                    </text>
                  </g>
                )}
              </svg>
            </div>
          </div>

          {step >= 4 && (
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-100">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white rounded-lg p-3 shadow-sm">
                  <div className="text-xs text-gray-500 mb-1">🔢 计算大数</div>
                  <div className="text-sm font-bold text-red-500">
                    大数 = (和 + 差) ÷ 2
                  </div>
                  <div className="text-xs text-gray-600 mt-1">
                    ({smartFormatNumber(sum)} + {smartFormatNumber(diff)}) ÷ 2 = ?
                  </div>
                </div>
                <div className="bg-white rounded-lg p-3 shadow-sm">
                  <div className="text-xs text-gray-500 mb-1">🔢 计算小数</div>
                  <div className="text-sm font-bold text-teal-500">
                    小数 = (和 - 差) ÷ 2
                  </div>
                  <div className="text-xs text-gray-600 mt-1">
                    ({smartFormatNumber(sum)} - {smartFormatNumber(diff)}) ÷ 2 = ?
                  </div>
                </div>
              </div>
            </div>
          )}

          {step >= 5 && (
            <div className="bg-green-50 rounded-xl p-4 border border-green-200 mt-4">
              <div className="text-center">
                <span className="text-2xl">🎉</span>
                <div className="font-bold text-green-700 mt-2">推导完成！</div>
                <div className="text-sm text-gray-600 mt-1">
                  小兔子有 <span className="font-bold text-red-500">{smartFormatNumber(numA)}</span> 颗，
                  小熊有 <span className="font-bold text-teal-500">{smartFormatNumber(numB)}</span> 颗
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md p-4 border border-gray-100">
        <div className="flex items-center justify-between mb-3">
          <span className="font-bold text-gray-700">🎮 调整数值</span>
          <span className="text-sm text-gray-500">拖动滑块改变糖果数量</span>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-red-500">🍬 总糖果数 (和)</label>
              <span className="font-bold text-red-600">{smartFormatNumber(sum)}</span>
            </div>
            <input
              type="range" min="20" max="100" value={sum}
              onChange={(e) => handleDrag(Number(e.target.value), 'sum')}
              className="w-full h-3 bg-red-200 rounded-full appearance-none cursor-pointer accent-red-500"
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-teal-500">📊 相差数量 (差)</label>
              <span className="font-bold text-teal-600">{smartFormatNumber(diff)}</span>
            </div>
            <input
              type="range" min="1" max={sum - 1} value={diff}
              onChange={(e) => handleDrag(Math.min(Number(e.target.value), sum - 1), 'diff')}
              className="w-full h-3 bg-teal-200 rounded-full appearance-none cursor-pointer accent-teal-500"
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md p-4 border border-gray-100">
        <div className="flex items-center justify-between mb-3">
          <span className="font-bold text-gray-700">📝 练习题</span>
          <div className="flex gap-2">
            {(['easy', 'medium', 'hard'] as const).map((d) => (
              <button
                key={d}
                onClick={() => { setDifficulty(d); setShowExercise(false); }}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                  difficulty === d 
                    ? 'bg-purple-500 text-white' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {d === 'easy' ? '入门' : d === 'medium' ? '进阶' : '挑战'}
              </button>
            ))}
          </div>
        </div>
        
        {!showExercise ? (
          <button
            onClick={generateExercise}
            className="w-full py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg font-bold hover:from-purple-600 hover:to-pink-600 transition-all transform hover:scale-[1.02]"
          >
            🚀 开始做题
          </button>
        ) : (
          <div className="space-y-4">
            <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
              <div className="text-sm text-yellow-700 mb-2">题目：</div>
              <div className="font-medium text-gray-700">
                两筐苹果一共有 <span className="text-red-500 font-bold">{exerciseSum}</span> 个，
                第一筐比第二筐多 <span className="text-teal-500 font-bold">{exerciseDiff}</span> 个。
                两筐苹果各有多少个？
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-red-500">🍎 大数（第一筐）</label>
                <input
                  type="number"
                  value={exerciseAnswer.large}
                  onChange={(e) => setExerciseAnswer({ ...exerciseAnswer, large: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-400"
                  placeholder="输入大数"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-teal-500">🍐 小数（第二筐）</label>
                <input
                  type="number"
                  value={exerciseAnswer.small}
                  onChange={(e) => setExerciseAnswer({ ...exerciseAnswer, small: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-400"
                  placeholder="输入小数"
                />
              </div>
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={checkAnswer}
                disabled={!exerciseAnswer.large || !exerciseAnswer.small}
                className={`flex-1 py-3 rounded-lg font-bold transition-all ${
                  exerciseAnswer.large && exerciseAnswer.small
                    ? 'bg-green-500 text-white hover:bg-green-600'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                ✅ 提交答案
              </button>
              <button
                onClick={() => { setShowExercise(false); setExerciseAnswer({ large: '', small: '' }); }}
                className="px-4 py-3 bg-gray-100 text-gray-600 rounded-lg font-medium hover:bg-gray-200 transition-colors"
              >
                🔄 换一题
              </button>
            </div>

            {exerciseResult && (
              <div className={`p-3 rounded-lg text-center font-bold ${
                exerciseResult === 'correct' 
                  ? 'bg-green-100 text-green-600' 
                  : 'bg-red-100 text-red-600'
              }`}>
                {exerciseResult === 'correct' ? '🎉 太棒了！回答正确！' : '😅 再试一次吧！'}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export const SumMultipleVisualization = ({ state, onStateChange }: InteractiveVisualizationProps) => {
  const sum = useMemo(() => state.sum ?? 60, [state]);
  const multiple = useMemo(() => state.multiple ?? 2, [state]);
  const small = useMemo(() => sum / (multiple + 1), [sum, multiple]);
  const large = useMemo(() => small * multiple, [small, multiple]);

  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const handleChange = useCallback((type: 'sum' | 'multiple', value: number) => {
    onStateChange?.({ [type]: value });
    setFeedback({ type: 'info', message: `${type === 'sum' ? '和' : '倍数'}已更新为 ${value}` });
  }, [onStateChange]);

  const boxWidth = 70;
  const gap = 10;
  const padding = 30;
  const svgWidth = useMemo(() => {
    return padding * 2 + boxWidth + (multiple * (boxWidth + gap));
  }, [multiple, boxWidth, gap, padding]);

  return (
    <div className="space-y-4">
      {feedback && <FeedbackPanel feedback={feedback} onClose={() => setFeedback(null)} />}

      <div className="text-center mb-4">
        <div className="text-lg font-bold text-gray-800">和倍问题图解</div>
        <div className="text-sm text-gray-500 mt-1">和 = {smartFormatNumber(sum)}，大数是小数的 {multiple} 倍</div>
      </div>

      <div className="flex flex-col items-center overflow-x-auto pb-2">
        <svg viewBox={`0 0 ${svgWidth} 160`} className="w-full h-auto" style={{ minWidth: svgWidth }}>
          <defs>
            <linearGradient id="smallGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={COLORS.warning[400]} />
              <stop offset="100%" stopColor={COLORS.warning[500]} />
            </linearGradient>
            <linearGradient id="largeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={COLORS.accent[400]} />
              <stop offset="100%" stopColor={COLORS.accent[500]} />
            </linearGradient>
          </defs>

          <g transform={`translate(${padding}, 30)`}>
            <rect x="0" y="0" width={boxWidth} height="45" rx="6" fill="url(#smallGrad)" />
            <text x={boxWidth / 2} y="18" textAnchor="middle" fontSize="10" fontWeight="bold" fill="white">小数</text>
            <text x={boxWidth / 2} y="35" textAnchor="middle" fontSize="12" fontWeight="bold" fill="white">{smartFormatNumber(small)}</text>

            <g transform={`translate(${boxWidth + gap}, 0)`}>
              {Array.from({ length: multiple }).map((_, i) => (
                <g key={i} transform={`translate(${i * (boxWidth + gap)}, 0)`}>
                  <rect x="0" y="0" width={boxWidth} height="45" rx="6" fill="url(#largeGrad)"
                    style={{ animation: 'fadeIn 0.3s ease-out forwards', animationDelay: `${i * 0.15}s`, opacity: 0 }} />
                  <text x={boxWidth / 2} y="18" textAnchor="middle" fontSize="10" fontWeight="bold" fill="white">{smartFormatNumber(small)}</text>
                  {i === 0 && <text x={boxWidth / 2} y="35" textAnchor="middle" fontSize="12" fontWeight="bold" fill="white">×{multiple}</text>}
                </g>
              ))}
            </g>

            <line x1="0" y1="55" x2={boxWidth + (multiple * (boxWidth + gap))} y2="55" stroke="#e5e7eb" strokeWidth="2" strokeDasharray="4" />
            <text x={(boxWidth + multiple * (boxWidth + gap)) / 2} y="72" textAnchor="middle" fontSize="11" fill="#374151">
              总和 = {smartFormatNumber(sum)} ({multiple + 1}份)
            </text>
          </g>

          <g transform={`translate(${padding}, 100)`}>
            <rect x="0" y="0" width={svgWidth - padding * 2} height="40" fill="#f3f4f6" rx="8" />
            <text x={(svgWidth - padding * 2) / 2} y="25" textAnchor="middle" fontSize="12" fill="#1f2937">
              <tspan fontWeight="bold" fill="#3b82f6">小数</tspan> = 和 ÷ (倍数 + 1) = {smartFormatNumber(sum)} ÷ ({multiple} + 1) = {smartFormatNumber(small)}
            </text>
          </g>

          <style>{`
            @keyframes fadeIn {
              from { opacity: 0; transform: scale(0.9); }
              to { opacity: 1; transform: scale(1); }
            }
          `}</style>
        </svg>
      </div>

      <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-xl">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">和</label>
          <input type="range" min="10" max="200" value={sum} onChange={(e) => handleChange('sum', Number(e.target.value))} className="w-full" />
          <span className="font-mono text-blue-600">{smartFormatNumber(sum)}</span>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">倍数</label>
          <input type="range" min="2" max="10" value={multiple} onChange={(e) => handleChange('multiple', Number(e.target.value))} className="w-full" />
          <span className="font-mono text-purple-600">{multiple} 倍</span>
        </div>
      </div>

      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div className="grid grid-cols-2 gap-4 text-center">
          <div className="bg-yellow-50 rounded-lg p-3">
            <div className="text-xs text-gray-500 mb-1">📊 小数</div>
            <div className="text-xl font-bold text-yellow-600">{smartFormatNumber(small)}</div>
          </div>
          <div className="bg-purple-50 rounded-lg p-3">
            <div className="text-xs text-gray-500 mb-1">📈 大数</div>
            <div className="text-xl font-bold text-purple-600">{smartFormatNumber(large)}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const DifferenceMultipleVisualization = ({ state, onStateChange }: InteractiveVisualizationProps) => {
  const diff = useMemo(() => state.diff ?? 30, [state]);
  const multiple = useMemo(() => state.multiple ?? 3, [state]);
  const small = useMemo(() => diff / (multiple - 1), [diff, multiple]);
  const large = useMemo(() => small * multiple, [small, multiple]);

  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const handleChange = useCallback((type: 'diff' | 'multiple', value: number) => {
    onStateChange?.({ [type]: value });
    setFeedback({ type: 'info', message: `${type === 'diff' ? '差' : '倍数'}已更新为 ${value}` });
  }, [onStateChange]);

  return (
    <div className="space-y-4">
      {feedback && <FeedbackPanel feedback={feedback} onClose={() => setFeedback(null)} />}

      <div className="text-center mb-4">
        <div className="text-lg font-bold text-gray-800">差倍问题图解</div>
        <div className="text-sm text-gray-500 mt-1">差 = {smartFormatNumber(diff)}，大数是小数的 {multiple} 倍</div>
      </div>

      <div className="flex flex-col items-center">
        <svg viewBox="0 0 320 180" className="w-full max-w-sm h-auto">
          <defs>
            <linearGradient id="dmSmallGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={COLORS.warning[400]} />
              <stop offset="100%" stopColor={COLORS.warning[500]} />
            </linearGradient>
            <linearGradient id="dmLargeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={COLORS.accent[400]} />
              <stop offset="100%" stopColor={COLORS.accent[500]} />
            </linearGradient>
          </defs>

          <g transform="translate(20, 30)">
            <rect x="0" y="0" width={80} height="40" rx="4" fill="url(#dmSmallGrad)" />
            <text x="40" y="25" textAnchor="middle" fontSize="12" fontWeight="bold" fill="white">小数 = {smartFormatNumber(small)}</text>

            <g transform="translate(20, 55)">
              <rect x="0" y="0" width={80} height="40" rx="4" fill="url(#dmLargeGrad)" />
              <rect x="85" y="0" width={80 * (multiple - 1)} height="40" rx="4" fill="url(#dmLargeGrad)" opacity="0.7" />
              <text x="40" y="25" textAnchor="middle" fontSize="12" fontWeight="bold" fill="white">大数 = {smartFormatNumber(large)}</text>

              <rect x="85" y="-5" width={80 * (multiple - 1)} height="50" rx="2" fill="none" stroke="#ef4444" strokeWidth="2" strokeDasharray="5,3" />
              <text x={85 + (80 * (multiple - 1)) / 2} y="25" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#ef4444">差 = {smartFormatNumber(diff)}</text>
            </g>
          </g>

          <g transform="translate(20, 130)">
            <rect x="0" y="0" width="280" height="35" fill="#f3f4f6" rx="6" />
            <text x="140" y="22" textAnchor="middle" fontSize="12" fill="#1f2937">
              <tspan fontWeight="bold" fill="#3b82f6">小数</tspan> = 差 ÷ (倍数 - 1) = {smartFormatNumber(diff)} ÷ ({multiple} - 1) = {smartFormatNumber(small)}
            </text>
          </g>
        </svg>
      </div>

      <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-xl">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">差</label>
          <input type="range" min="5" max="100" value={diff} onChange={(e) => handleChange('diff', Number(e.target.value))} className="w-full" />
          <span className="font-mono text-red-600">{smartFormatNumber(diff)}</span>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">倍数</label>
          <input type="range" min="2" max="10" value={multiple} onChange={(e) => handleChange('multiple', Number(e.target.value))} className="w-full" />
          <span className="font-mono text-purple-600">{multiple} 倍</span>
        </div>
      </div>
    </div>
  );
};

export const MotionVisualization = ({ state, onStateChange }: InteractiveVisualizationProps) => {
  const speed = useMemo(() => state.speed ?? 50, [state]);
  const time = useMemo(() => state.time ?? 2, [state]);
  const distance = useMemo(() => speed * time, [speed, time]);

  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setCurrentTime(prev => {
        if (prev >= time) {
          setIsPlaying(false);
          setFeedback({ type: 'success', message: `车辆已到达终点！行驶距离：${smartFormatNumber(distance)} km` });
          return time;
        }
        return prev + 0.05;
      });
    }, 200);
    return () => clearInterval(timer);
  }, [isPlaying, time, distance]);

  const currentDistance = (currentTime / time) * distance;
  const progress = (currentTime / time) * 100;

  return (
    <div className="space-y-4">
      {feedback && <FeedbackPanel feedback={feedback} onClose={() => setFeedback(null)} />}

      <div className="grid grid-cols-3 gap-3">
        <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
          <div className="text-xs text-blue-600">速度</div>
          <div className="font-mono text-xl font-bold text-blue-600">{smartFormatNumber(speed)}</div>
          <div className="text-xs text-blue-500">km/h</div>
        </div>
        <div className="p-3 bg-cyan-50 rounded-lg border border-cyan-200">
          <div className="text-xs text-cyan-600">时间</div>
          <div className="font-mono text-xl font-bold text-cyan-600">{smartFormatNumber(Number(currentTime.toFixed(1)))}</div>
          <div className="text-xs text-cyan-500">/ {time} 小时</div>
        </div>
        <div className="p-3 bg-green-50 rounded-lg border border-green-200">
          <div className="text-xs text-green-600">路程</div>
          <div className="font-mono text-xl font-bold text-green-600">{smartFormatNumber(Number(currentDistance.toFixed(0)))}</div>
          <div className="text-xs text-green-500">/ {distance} km</div>
        </div>
      </div>

      <div className="relative min-h-[128px] rounded-xl border-2 border-green-200 bg-gradient-to-b from-green-50 to-green-100">
        <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-b from-gray-400 to-gray-600">
          <div className="absolute inset-x-0 top-0 h-1.5 bg-yellow-400" />
          <div className="absolute inset-x-0 top-7 flex">
            {Array.from({ length: 20 }).map((_, i) => (
              <div key={i} className="flex-1 flex justify-center">
                <div className="w-3 h-0.5 bg-white rounded-full" />
              </div>
            ))}
          </div>
        </div>

        <div className="absolute top-2 left-2 text-xs font-medium bg-white/80 px-2 py-0.5 rounded">起点</div>
        <div className="absolute top-2 right-2 text-xs font-medium bg-white/80 px-2 py-0.5 rounded">终点 {smartFormatNumber(distance)}km</div>

        <div className="absolute bottom-16 left-4 right-4">
          <div className="h-1.5 bg-white/60 rounded-full overflow-hidden">
            <div className="h-full bg-blue-500 rounded-full transition-all duration-100" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <div className="absolute bottom-16 transition-all duration-100" style={{ left: `calc(${progress}% + 16px)` }}>
          <div className="relative w-10 h-6">
            <div className="absolute inset-0 rounded bg-gradient-to-r from-blue-400 to-blue-600 shadow-lg">
              <div className="absolute top-0.5 left-1 w-3 h-1.5 bg-white/30 rounded" />
              <div className="absolute top-0.5 right-1 w-3 h-1.5 bg-white/30 rounded" />
            </div>
            <div className="absolute -bottom-0.5 left-0.5 w-2 h-2 bg-gray-700 rounded-full animate-spin" style={{ animationDuration: '0.5s' }} />
            <div className="absolute -bottom-0.5 right-0.5 w-2 h-2 bg-gray-700 rounded-full animate-spin" style={{ animationDuration: '0.5s' }} />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center gap-4">
        <button
          onClick={() => { setIsPlaying(!isPlaying); }}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 transition-colors"
        >
          {isPlaying ? '暂停' : '播放'}
        </button>
        <button
          onClick={() => { setCurrentTime(0); setIsPlaying(false); }}
          className="px-4 py-2 bg-gray-200 text-gray-600 rounded-lg font-medium hover:bg-gray-300 transition-colors"
        >
          重置
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-xl">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">速度 (km/h)</label>
          <input type="range" min="10" max="120" value={speed} onChange={(e) => onStateChange?.({ speed: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-blue-600">{smartFormatNumber(speed)} km/h</span>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">时间 (小时)</label>
          <input type="range" min="0.5" max="10" step="0.5" value={time} onChange={(e) => { onStateChange?.({ time: Number(e.target.value) }); setCurrentTime(0); }} className="w-full" />
          <span className="font-mono text-cyan-600">{smartFormatNumber(time)} 小时</span>
        </div>
      </div>

      <div className="text-center p-3 bg-green-50 rounded-lg">
        <span className="text-sm text-green-700">公式：</span>
        <span className="font-mono font-bold text-green-600">路程 = {smartFormatNumber(speed)} × {smartFormatNumber(time)} = {smartFormatNumber(distance)} km</span>
      </div>
    </div>
  );
};

export const MeetingVisualization = ({ state, onStateChange }: InteractiveVisualizationProps) => {
  const speedA = useMemo(() => state.speedA ?? 60, [state]);
  const speedB = useMemo(() => state.speedB ?? 40, [state]);
  const distance = useMemo(() => state.distance ?? 200, [state]);
  const meetingTime = useMemo(() => distance / (speedA + speedB), [distance, speedA, speedB]);

  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setCurrentTime(prev => {
        if (prev >= meetingTime) {
          setIsPlaying(false);
          setFeedback({ type: 'success', message: `两车已相遇！相遇时间：${smartFormatNumber(Number(meetingTime.toFixed(2)))} 小时` });
          return meetingTime;
        }
        return prev + 0.025;
      });
    }, 100);
    return () => clearInterval(timer);
  }, [isPlaying, meetingTime]);

  const distanceA = (speedA / (speedA + speedB)) * currentTime * (speedA + speedB);
  const distanceB = (speedB / (speedA + speedB)) * currentTime * (speedA + speedB);
  const progress = (currentTime / meetingTime) * 100;

  return (
    <div className="space-y-4">
      {feedback && <FeedbackPanel feedback={feedback} onClose={() => setFeedback(null)} />}

      <div className="grid grid-cols-3 gap-3">
        <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
          <div className="text-xs text-blue-600">甲车速度</div>
          <div className="font-mono text-xl font-bold text-blue-600">{smartFormatNumber(speedA)}</div>
          <div className="text-xs text-blue-500">km/h</div>
        </div>
        <div className="p-3 bg-green-50 rounded-lg border border-green-200">
          <div className="text-xs text-green-600">乙车速度</div>
          <div className="font-mono text-xl font-bold text-green-600">{smartFormatNumber(speedB)}</div>
          <div className="text-xs text-green-500">km/h</div>
        </div>
        <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
          <div className="text-xs text-purple-600">总距离</div>
          <div className="font-mono text-xl font-bold text-purple-600">{smartFormatNumber(distance)}</div>
          <div className="text-xs text-purple-500">km</div>
        </div>
      </div>

      <div className="relative min-h-[144px] rounded-xl border-2 border-purple-200 bg-gradient-to-b from-purple-50 to-purple-100">
        <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-b from-gray-400 to-gray-600">
          <div className="absolute inset-x-0 top-0 h-1.5 bg-yellow-400" />
          <div className="absolute inset-x-0 top-7 flex">
            {Array.from({ length: 20 }).map((_, i) => (
              <div key={i} className="flex-1 flex justify-center">
                <div className="w-3 h-0.5 bg-white rounded-full" />
              </div>
            ))}
          </div>
        </div>

        <div className="absolute top-2 left-2 text-xs font-medium bg-white/80 px-2 py-0.5 rounded border border-blue-200">甲车起点</div>
        <div className="absolute top-2 right-2 text-xs font-medium bg-white/80 px-2 py-0.5 rounded border border-green-200">乙车起点</div>
        <div className="absolute top-2 left-1/2 -translate-x-1/2 text-xs font-medium bg-purple-100 px-2 py-0.5 rounded border border-purple-300">
          距离: {smartFormatNumber(distance)} km
        </div>

        <div className="absolute bottom-16 left-4 right-4">
          <div className="h-2 bg-white/60 rounded-full overflow-hidden">
            <div className="h-full bg-blue-500 rounded-l-full transition-all duration-100" style={{ width: `${progress * (speedA / (speedA + speedB))}%` }} />
            <div className="h-full bg-green-500 rounded-r-full transition-all duration-100 absolute right-0" style={{ width: `${progress * (speedB / (speedA + speedB))}%` }} />
          </div>
        </div>

        <div className="absolute bottom-16 transition-all duration-100" style={{ left: `calc(${progress * (speedA / (speedA + speedB))}% + 16px)` }}>
          <div className="relative w-10 h-6">
            <div className="absolute inset-0 rounded bg-gradient-to-r from-blue-400 to-blue-600 shadow-lg" />
            <div className="absolute -bottom-0.5 left-0.5 w-2 h-2 bg-gray-700 rounded-full animate-spin" style={{ animationDuration: '0.5s' }} />
            <div className="absolute -bottom-0.5 right-0.5 w-2 h-2 bg-gray-700 rounded-full animate-spin" style={{ animationDuration: '0.5s' }} />
          </div>
        </div>

        <div className="absolute bottom-16 transition-all duration-100" style={{ right: `calc(${progress * (speedB / (speedA + speedB))}% + 16px)` }}>
          <div className="relative w-10 h-6">
            <div className="absolute inset-0 rounded bg-gradient-to-r from-green-400 to-green-600 shadow-lg" />
            <div className="absolute -bottom-0.5 left-0.5 w-2 h-2 bg-gray-700 rounded-full animate-spin" style={{ animationDuration: '0.5s' }} />
            <div className="absolute -bottom-0.5 right-0.5 w-2 h-2 bg-gray-700 rounded-full animate-spin" style={{ animationDuration: '0.5s' }} />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center gap-4">
        <button onClick={() => setIsPlaying(!isPlaying)} className="px-4 py-2 bg-purple-500 text-white rounded-lg font-medium hover:bg-purple-600 transition-colors">
          {isPlaying ? '暂停' : '播放'}
        </button>
        <button onClick={() => { setCurrentTime(0); setIsPlaying(false); }} className="px-4 py-2 bg-gray-200 text-gray-600 rounded-lg font-medium hover:bg-gray-300 transition-colors">
          重置
        </button>
      </div>

      <div className="text-center p-3 bg-purple-50 rounded-lg">
        <span className="text-sm text-purple-700">公式：</span>
        <span className="font-mono font-bold text-purple-600">相遇时间 = {smartFormatNumber(distance)} ÷ ({smartFormatNumber(speedA)} + {smartFormatNumber(speedB)}) = {smartFormatNumber(Number(meetingTime.toFixed(2)))} 小时</span>
      </div>
    </div>
  );
};

export const ChasingVisualization = ({ state, onStateChange }: InteractiveVisualizationProps) => {
  const fastSpeed = useMemo(() => state.fastSpeed ?? 80, [state]);
  const slowSpeed = useMemo(() => state.slowSpeed ?? 50, [state]);
  const distance = useMemo(() => state.distance ?? 60, [state]);
  const chaseTime = useMemo(() => distance / (fastSpeed - slowSpeed), [distance, fastSpeed, slowSpeed]);

  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setCurrentTime(prev => {
        if (prev >= chaseTime) {
          setIsPlaying(false);
          setFeedback({ type: 'success', message: `快车已追上慢车！追及时间：${smartFormatNumber(Number(chaseTime.toFixed(2)))} 小时` });
          return chaseTime;
        }
        return prev + 0.025;
      });
    }, 100);
    return () => clearInterval(timer);
  }, [isPlaying, chaseTime]);

  const slowProgress = ((slowSpeed * currentTime) / (fastSpeed * chaseTime)) * 100;
  const fastProgress = (currentTime / chaseTime) * 100;

  return (
    <div className="space-y-4">
      {feedback && <FeedbackPanel feedback={feedback} onClose={() => setFeedback(null)} />}

      <div className="grid grid-cols-3 gap-3">
        <div className="p-3 bg-red-50 rounded-lg border border-red-200">
          <div className="text-xs text-red-600">快车速度</div>
          <div className="font-mono text-xl font-bold text-red-600">{smartFormatNumber(fastSpeed)}</div>
          <div className="text-xs text-red-500">km/h</div>
        </div>
        <div className="p-3 bg-orange-50 rounded-lg border border-orange-200">
          <div className="text-xs text-orange-600">慢车速度</div>
          <div className="font-mono text-xl font-bold text-orange-600">{smartFormatNumber(slowSpeed)}</div>
          <div className="text-xs text-orange-500">km/h</div>
        </div>
        <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
          <div className="text-xs text-yellow-600">初始距离</div>
          <div className="font-mono text-xl font-bold text-yellow-600">{smartFormatNumber(distance)}</div>
          <div className="text-xs text-yellow-500">km</div>
        </div>
      </div>

      <div className="relative min-h-[144px] rounded-xl border-2 border-red-200 bg-gradient-to-b from-red-50 to-orange-50">
        <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-b from-gray-400 to-gray-600">
          <div className="absolute inset-x-0 top-0 h-1.5 bg-yellow-400" />
          <div className="absolute inset-x-0 top-7 flex">
            {Array.from({ length: 20 }).map((_, i) => (
              <div key={i} className="flex-1 flex justify-center">
                <div className="w-3 h-0.5 bg-white rounded-full" />
              </div>
            ))}
          </div>
        </div>

        <div className="absolute top-2 left-2 text-xs font-medium bg-white/80 px-2 py-0.5 rounded">起点</div>
        <div className="absolute top-2 left-1/4 text-xs font-medium bg-orange-100 px-2 py-0.5 rounded border border-orange-300">
          慢车先出发
        </div>

        <div className="absolute bottom-16 left-4 right-4">
          <div className="h-2 bg-white/60 rounded-full overflow-hidden">
            <div className="h-full bg-orange-400 rounded-full transition-all duration-100" style={{ width: `${slowProgress}%` }} />
            <div className="h-full bg-red-500 rounded-full transition-all duration-100 absolute" style={{ left: `${fastProgress - 10}%`, width: '10%' }} />
          </div>
        </div>

        <div className="absolute bottom-16 transition-all duration-100" style={{ left: `calc(${slowProgress}% + 16px)` }}>
          <div className="relative w-10 h-6">
            <div className="absolute inset-0 rounded bg-gradient-to-r from-orange-400 to-orange-600 shadow-lg" />
            <div className="absolute -bottom-0.5 left-0.5 w-2 h-2 bg-gray-700 rounded-full animate-spin" style={{ animationDuration: '0.6s' }} />
            <div className="absolute -bottom-0.5 right-0.5 w-2 h-2 bg-gray-700 rounded-full animate-spin" style={{ animationDuration: '0.6s' }} />
          </div>
        </div>

        <div className="absolute bottom-16 transition-all duration-100" style={{ left: `calc(${fastProgress}% + 16px)` }}>
          <div className="relative w-10 h-6">
            <div className="absolute inset-0 rounded bg-gradient-to-r from-red-400 to-red-600 shadow-lg" />
            <div className="absolute -bottom-0.5 left-0.5 w-2 h-2 bg-gray-700 rounded-full animate-spin" style={{ animationDuration: '0.4s' }} />
            <div className="absolute -bottom-0.5 right-0.5 w-2 h-2 bg-gray-700 rounded-full animate-spin" style={{ animationDuration: '0.4s' }} />
            <div className="absolute -top-1 right-0 w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center gap-4">
        <button onClick={() => setIsPlaying(!isPlaying)} className="px-4 py-2 bg-red-500 text-white rounded-lg font-medium hover:bg-red-600 transition-colors">
          {isPlaying ? '暂停' : '播放'}
        </button>
        <button onClick={() => { setCurrentTime(0); setIsPlaying(false); }} className="px-4 py-2 bg-gray-200 text-gray-600 rounded-lg font-medium hover:bg-gray-300 transition-colors">
          重置
        </button>
      </div>

      <div className="text-center p-3 bg-red-50 rounded-lg">
        <span className="text-sm text-red-700">公式：</span>
        <span className="font-mono font-bold text-red-600">追及时间 = {smartFormatNumber(distance)} ÷ ({smartFormatNumber(fastSpeed)} - {smartFormatNumber(slowSpeed)}) = {smartFormatNumber(Number(chaseTime.toFixed(2)))} 小时</span>
      </div>
    </div>
  );
};

export const RectangleAreaVisualization = ({ state, onStateChange }: InteractiveVisualizationProps) => {
  const length = useMemo(() => state.length ?? 10, [state]);
  const width = useMemo(() => state.width ?? 6, [state]);
  const area = useMemo(() => length * width, [length, width]);
  const perimeter = useMemo(() => (length + width) * 2, [length, width]);

  const [hoveredCell, setHoveredCell] = useState<string | null>(null);

  const cells = useMemo(() => {
    const result = [];
    for (let i = 0; i < length; i++) {
      for (let j = 0; j < width; j++) {
        result.push(`${i}-${j}`);
      }
    }
    return result;
  }, [length, width]);

  return (
    <div className="space-y-4">
      <div className="text-center mb-4">
        <div className="text-lg font-bold text-gray-800">长方形面积计算</div>
        <div className="text-sm text-gray-500 mt-1">通过格子计数理解面积公式</div>
      </div>

      <div className="flex flex-col items-center">
        <div className="inline-grid gap-0.5 p-3 bg-gray-100 rounded-xl" style={{ gridTemplateColumns: `repeat(${Math.min(width, 12)}, minmax(0, 1fr))` }}>
          {cells.map((cell, i) => {
            const row = parseInt(cell.split('-')[0]);
            const col = parseInt(cell.split('-')[1]);
            return (
              <div
                key={cell}
                className="w-6 h-6 sm:w-7 sm:h-7 rounded-sm cursor-pointer transition-all duration-200 hover:scale-110"
                style={{
                  background: `linear-gradient(135deg, ${COLORS.primary[400]}, ${COLORS.primary[600]})`,
                  animation: 'scaleIn 0.2s ease-out forwards',
                  animationDelay: `${i * 0.01}s`,
                  opacity: hoveredCell === cell ? 0.7 : 1,
                  transform: hoveredCell === cell ? 'scale(1.1)' : 'scale(1)',
                }}
                onMouseEnter={() => setHoveredCell(cell)}
                onMouseLeave={() => setHoveredCell(null)}
                title={`位置: (${row + 1}, ${col + 1})`}
              />
            );
          })}
        </div>

        <div className="mt-4 text-center">
          <div className="font-mono text-lg">
            <span className="text-gray-600">{smartFormatNumber(length)}</span>
            <span className="text-gray-400"> × </span>
            <span className="text-gray-600">{smartFormatNumber(width)}</span>
            <span className="text-gray-400"> = </span>
            <span className="font-bold text-blue-600">{smartFormatNumber(area)}</span>
          </div>
          <div className="text-sm text-gray-500 mt-1">共 {smartFormatNumber(cells.length)} 个小格子</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 p-4 bg-gray-50 rounded-xl">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">长</label>
          <input type="range" min="2" max="20" value={length} onChange={(e) => onStateChange?.({ length: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-blue-600">{smartFormatNumber(length)}</span>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">宽</label>
          <input type="range" min="2" max="15" value={width} onChange={(e) => onStateChange?.({ width: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-green-600">{smartFormatNumber(width)}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
          <div className="text-xs text-blue-600">面积</div>
          <div className="font-mono text-xl font-bold text-blue-600">{smartFormatNumber(area)}</div>
          <div className="text-xs text-blue-500">平方单位</div>
        </div>
        <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
          <div className="text-xs text-purple-600">周长</div>
          <div className="font-mono text-xl font-bold text-purple-600">{smartFormatNumber(perimeter)}</div>
          <div className="text-xs text-purple-500">长度单位</div>
        </div>
      </div>
    </div>
  );
};

export const TriangleAreaVisualization = ({ state, onStateChange }: InteractiveVisualizationProps) => {
  const base = useMemo(() => state.base ?? 10, [state]);
  const height = useMemo(() => state.height ?? 6, [state]);
  const area = useMemo(() => (base * height) / 2, [base, height]);
  const rectangleArea = useMemo(() => base * height, [base, height]);

  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      if (step < 4) {
        setStep(s => s + 1);
      } else {
        setIsPlaying(false);
      }
    }, 2000 / speed);
    return () => clearInterval(interval);
  }, [isPlaying, step, speed]);

  const handleNext = () => {
    if (step < 4) setStep(step + 1);
  };

  const handlePrev = () => {
    if (step > 0) setStep(step - 1);
  };

  const handleReset = () => {
    setStep(0);
    setIsPlaying(false);
  };

  const togglePlay = () => {
    if (step >= 4) {
      setStep(0);
    }
    setIsPlaying(!isPlaying);
  };

  const scale = 8;
  const svgWidth = 400;
  const svgHeight = 220;
  const leftX = 60;
  const bottomY = 160;
  const topY = bottomY - height * scale;
  const rightX = leftX + base * scale;
  const midX = (leftX + rightX) / 2;

  const steps = [
    { title: '📐 认识三角形', desc: '三角形有三条边和三个角', formula: '' },
    { title: '📏 画出辅助线', desc: '从顶点作底边的垂线，这就是高', formula: '' },
    { title: '🔄 补成矩形', desc: '在三角形旁边补上一个完全一样的三角形', formula: '' },
    { title: '📝 推导公式', desc: '三角形面积是矩形面积的一半', formula: `S = ${smartFormatNumber(base)} × ${smartFormatNumber(height)} ÷ 2` },
    { title: '✅ 计算结果', desc: `面积 = ${smartFormatNumber(area)}`, formula: `S = ${smartFormatNumber(area)}` },
  ];

  return (
    <div className="space-y-4">
      <div className="bg-gradient-to-r from-pink-500 to-rose-500 rounded-xl p-4 text-white shadow-lg">
        <div className="text-center">
          <div className="text-xl font-bold">🔺 三角形面积学习</div>
          <div className="text-sm opacity-90 mt-1">探索三角形的奥秘！</div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="bg-gradient-to-r from-orange-50 to-amber-50 px-4 py-3 border-b">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-bold text-gray-800">{steps[step].title}</div>
              <div className="text-sm text-gray-600">{steps[step].desc}</div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={handleReset} className="p-2 rounded-full hover:bg-white/50 transition-colors" title="重置">🔄</button>
              <button onClick={handlePrev} disabled={step === 0} className="p-2 rounded-full hover:bg-white/50 disabled:opacity-30 transition-colors">◀️</button>
              <button onClick={togglePlay} className={`p-2 rounded-full transition-colors ${isPlaying ? 'bg-pink-500 text-white' : 'hover:bg-white/50'}`}>
                {isPlaying ? '⏸️' : '▶️'}
              </button>
              <button onClick={handleNext} disabled={step >= 4} className="p-2 rounded-full hover:bg-white/50 disabled:opacity-30 transition-colors">▶️▶️</button>
            </div>
          </div>
          <div className="flex gap-1 mt-2">
            {[0, 1, 2, 3, 4].map((s) => (
              <div key={s} className={`flex-1 h-1.5 rounded-full transition-all ${s <= step ? 'bg-pink-500' : 'bg-gray-200'}`} />
            ))}
          </div>
        </div>

        <div className="p-4">
          <div className="flex flex-col items-center">
            <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-auto">
              <defs>
                <linearGradient id="triMainGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#EC4899" />
                  <stop offset="100%" stopColor="#BE185D" />
                </linearGradient>
                <linearGradient id="triCopyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#F472B6" />
                  <stop offset="100%" stopColor="#DB2777" />
                </linearGradient>
                <linearGradient id="rectGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#06B6D4" />
                  <stop offset="100%" stopColor="#0891B2" />
                </linearGradient>
              </defs>

              {step >= 1 && (
                <polygon
                  points={`${leftX},${bottomY} ${rightX},${bottomY} ${midX},${topY}`}
                  fill="url(#triMainGrad)"
                  stroke="#DB2777"
                  strokeWidth="2"
                />
              )}

              {step >= 2 && (
                <g>
                  <line x1={leftX} y1={bottomY} x2={rightX} y2={bottomY} stroke="#6B7280" strokeWidth="2" strokeDasharray="4" />
                  <line x1={midX} y1={topY} x2={midX} y2={bottomY} stroke="#6B7280" strokeWidth="2" strokeDasharray="4" />
                  <rect x={midX - 4} y={bottomY - 4} width="8" height="8" fill="#6B7280" rx="1" />
                  <text x={midX} y={bottomY + 18} textAnchor="middle" fontSize="11" fill="#374151">底 = {smartFormatNumber(base)}</text>
                  <text x={midX + 16} y={topY + (bottomY - topY) / 2} fontSize="11" fill="#374151">高 = {smartFormatNumber(height)}</text>
                </g>
              )}

              {step >= 3 && (
                <g>
                  <polygon
                    points={`${rightX},${bottomY} ${rightX + (rightX - leftX)},${bottomY} ${rightX},${topY}`}
                    fill="url(#triCopyGrad)"
                    stroke="#DB2777"
                    strokeWidth="2"
                    opacity="0.8"
                  />
                  <polygon
                    points={`${leftX},${topY} ${rightX},${topY} ${rightX + (rightX - leftX)},${bottomY} ${leftX},${bottomY}`}
                    fill="url(#rectGrad)"
                    stroke="#0891B2"
                    strokeWidth="2"
                    opacity="0.2"
                  />
                  <text x={rightX + (rightX - leftX) / 2} y={topY + 14} textAnchor="middle" fontSize="10" fill="#0891B2">矩形</text>
                  <text x={rightX + (rightX - leftX) / 2} y={topY + 28} textAnchor="middle" fontSize="9" fill="#0891B2">面积 = {smartFormatNumber(rectangleArea)}</text>
                </g>
              )}

              {step >= 4 && (
                <g>
                  <rect x="50" y={svgHeight - 40} width={svgWidth - 100} height="32" rx="8" fill="#FEF3C7" />
                  <text x={svgWidth / 2} y={svgHeight - 22} textAnchor="middle" fontSize="12" fill="#92400E">
                    <tspan fill="#EC4899" fontWeight="bold">三角形面积</tspan> = 底 × 高 ÷ 2
                  </text>
                </g>
              )}

              {(step === 0 || step === 1) && (
                <text x={midX} y={topY + (bottomY - topY) / 2} textAnchor="middle" fontSize="16" fontWeight="bold" fill="white">
                  ?
                </text>
              )}

              {step >= 4 && (
                <text x={midX} y={topY + (bottomY - topY) / 2} textAnchor="middle" fontSize="16" fontWeight="bold" fill="white">
                  {smartFormatNumber(area)}
                </text>
              )}
            </svg>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="text-sm font-medium text-gray-600">播放速度</div>
          <div className="flex items-center gap-2">
            <button onClick={() => setSpeed(0.5)} className={`px-2 py-1 rounded text-xs ${speed === 0.5 ? 'bg-pink-500 text-white' : 'bg-gray-100'}`}>0.5x</button>
            <button onClick={() => setSpeed(1)} className={`px-2 py-1 rounded text-xs ${speed === 1 ? 'bg-pink-500 text-white' : 'bg-gray-100'}`}>1x</button>
            <button onClick={() => setSpeed(2)} className={`px-2 py-1 rounded text-xs ${speed === 2 ? 'bg-pink-500 text-white' : 'bg-gray-100'}`}>2x</button>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">📏 底边长度</label>
            <input type="range" min="3" max="20" value={base} onChange={(e) => { onStateChange?.({ base: Number(e.target.value) }); handleReset(); }} className="w-full h-2 bg-pink-200 rounded-full appearance-none cursor-pointer accent-pink-500" />
            <div className="flex justify-between">
              <span className="text-xs text-gray-500">3</span>
              <span className="font-mono text-lg font-bold text-pink-600">{smartFormatNumber(base)}</span>
              <span className="text-xs text-gray-500">20</span>
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">📐 高度</label>
            <input type="range" min="2" max="15" value={height} onChange={(e) => { onStateChange?.({ height: Number(e.target.value) }); handleReset(); }} className="w-full h-2 bg-pink-200 rounded-full appearance-none cursor-pointer accent-pink-500" />
            <div className="flex justify-between">
              <span className="text-xs text-gray-500">2</span>
              <span className="font-mono text-lg font-bold text-pink-600">{smartFormatNumber(height)}</span>
              <span className="text-xs text-gray-500">15</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-r from-pink-50 to-rose-50 rounded-xl p-4 border border-pink-200">
        <div className="text-center">
          <div className="text-sm text-gray-600 mb-2">🔍 公式推导过程</div>
          <div className="font-mono text-gray-800 space-y-2">
            <div className="flex items-center justify-center gap-2">
              <span className="text-pink-500">①</span>
              <span>矩形面积</span>
              <span>=</span>
              <span className="font-bold">{smartFormatNumber(base)} × {smartFormatNumber(height)}</span>
              <span>=</span>
              <span className="font-bold text-blue-600">{smartFormatNumber(rectangleArea)}</span>
            </div>
            <div className="flex items-center justify-center gap-2">
              <span className="text-pink-500">②</span>
              <span>三角形面积</span>
              <span>=</span>
              <span className="font-bold">矩形面积 ÷ 2</span>
              <span>=</span>
              <span className="font-bold text-pink-600">{smartFormatNumber(rectangleArea)} ÷ 2</span>
            </div>
            <div className="flex items-center justify-center gap-2">
              <span className="text-pink-500">③</span>
              <span className="font-bold text-pink-600 text-xl">面积 = {smartFormatNumber(area)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const CircleAreaVisualization = ({ state, onStateChange }: InteractiveVisualizationProps) => {
  const radius = useMemo(() => state.radius ?? 5, [state]);
  const area = useMemo(() => Math.PI * radius * radius, [radius]);
  const circumference = useMemo(() => 2 * Math.PI * radius, [radius]);

  return (
    <div className="space-y-4">
      <div className="text-center mb-4">
        <div className="text-lg font-bold text-gray-800">圆形面积计算</div>
        <div className="text-sm text-gray-500 mt-1">探索圆的半径与面积的关系</div>
      </div>

      <div className="flex flex-col items-center">
        <svg viewBox="0 0 200 200" className="w-full max-w-sm h-auto">
          <defs>
            <linearGradient id="circleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={COLORS.info[400]} />
              <stop offset="100%" stopColor={COLORS.info[600]} />
            </linearGradient>
          </defs>

          <circle cx="100" cy="100" r={Math.min(radius * 12, 80)} fill="url(#circleGrad)" stroke={COLORS.info[500]} strokeWidth="2" />
          
          <line x1="100" y1="100" x2={100 + Math.min(radius * 12, 80)} y2="100" stroke="#6b7280" strokeWidth="2" />
          <circle cx={100 + Math.min(radius * 12, 80)} cy="100" r="4" fill="#374151" />
          
          <text x={100 + Math.min(radius * 12, 80) / 2} y="92" textAnchor="middle" fontSize="10" fill="#374151">半径 = {smartFormatNumber(radius)}</text>
          
          <text x="100" y="105" textAnchor="middle" fontSize="14" fontWeight="bold" fill="white">{smartFormatNumber(Number(area.toFixed(2)))}</text>
        </svg>
      </div>

      <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-xl">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">半径</label>
          <input type="range" min="1" max="10" value={radius} onChange={(e) => onStateChange?.({ radius: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-cyan-600">{smartFormatNumber(radius)}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="p-3 bg-cyan-50 rounded-lg border border-cyan-200">
          <div className="text-xs text-cyan-600">面积</div>
          <div className="font-mono text-xl font-bold text-cyan-600">{smartFormatNumber(Number(area.toFixed(2)))}</div>
          <div className="text-xs text-cyan-500">面积</div>
        </div>
        <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
          <div className="text-xs text-blue-600">周长</div>
          <div className="font-mono text-xl font-bold text-blue-600">{smartFormatNumber(Number(circumference.toFixed(2)))}</div>
          <div className="text-xs text-blue-500">2πr</div>
        </div>
      </div>
    </div>
  );
};

export const RemainderVisualization = ({ state, onStateChange }: InteractiveVisualizationProps) => {
  const dividend = useMemo(() => state.dividend ?? 23, [state]);
  const divisor = useMemo(() => state.divisor ?? 5, [state]);
  const quotient = useMemo(() => Math.floor(dividend / divisor), [dividend, divisor]);
  const remainder = useMemo(() => dividend % divisor, [dividend, divisor]);

  const [phase, setPhase] = useState(0);

  useEffect(() => {
    setPhase(0);
    const timers = [
      setTimeout(() => setPhase(1), 500),
      setTimeout(() => setPhase(2), 2000),
      setTimeout(() => setPhase(3), 3500),
      setTimeout(() => setPhase(4), 5000),
    ];
    return () => timers.forEach(clearTimeout);
  }, [dividend, divisor]);

  const handleReset = useCallback(() => {
    setPhase(0);
    setTimeout(() => setPhase(1), 300);
    setTimeout(() => setPhase(2), 1200);
    setTimeout(() => setPhase(3), 2500);
    setTimeout(() => setPhase(4), 3500);
  }, []);

  const cellSize = 28;
  const gap = 4;
  const colsPerGroup = Math.min(divisor, 6);
  const groupWidth = colsPerGroup * (cellSize + gap) - gap;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-600">有余数的除法</span>
        <button onClick={handleReset} className="text-xs px-3 py-1 bg-gray-100 text-gray-600 rounded-full hover:bg-gray-200 transition-colors">
          重新播放
        </button>
      </div>

      <div className="flex flex-col items-center">
        <svg viewBox={`0 0 ${Math.min(quotient + 1, 6) * (groupWidth + 20) + 40} ${100}`} className="w-full max-w-lg h-auto">
          <defs>
            <linearGradient id="groupGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={COLORS.secondary[400]} />
              <stop offset="100%" stopColor={COLORS.secondary[600]} />
            </linearGradient>
            <linearGradient id="remainderGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={COLORS.warning[400]} />
              <stop offset="100%" stopColor={COLORS.warning[600]} />
            </linearGradient>
          </defs>

          {phase >= 1 && (
            <text x="20" y="20" fontSize="14" fontWeight="bold" fill="#1f2937">{smartFormatNumber(dividend)} ÷ {smartFormatNumber(divisor)}</text>
          )}

          {phase >= 2 && Array.from({ length: quotient }).map((_, i) => (
            <g key={i} transform={`translate(${20 + i * (groupWidth + 20)}, 30)`}>
              {Array.from({ length: divisor }).map((_, j) => {
                const idx = i * divisor + j;
                return (
                  <rect
                    key={j}
                    x={j % colsPerGroup * (cellSize + gap)}
                    y={Math.floor(j / colsPerGroup) * (cellSize + gap)}
                    width={cellSize}
                    height={cellSize}
                    rx="4"
                    fill="url(#groupGrad)"
                    style={{ animation: 'scaleIn 0.2s ease-out forwards', animationDelay: `${idx * 0.05}s`, opacity: 0 }}
                  />
                );
              })}
              <text x={groupWidth / 2} y={-5} textAnchor="middle" fontSize="10" fill="#16a34a">第{i + 1}组</text>
            </g>
          ))}

          {phase >= 3 && remainder > 0 && (
            <g transform={`translate(${20 + quotient * (groupWidth + 20)}, 30)`}>
              {Array.from({ length: remainder }).map((_, j) => (
                <rect
                  key={j}
                  x={j % colsPerGroup * (cellSize + gap)}
                  y={Math.floor(j / colsPerGroup) * (cellSize + gap)}
                  width={cellSize}
                  height={cellSize}
                  rx="4"
                  fill="url(#remainderGrad)"
                  style={{ animation: 'scaleIn 0.3s ease-out forwards', animationDelay: `${j * 0.1 + 0.5}s`, opacity: 0 }}
                />
              ))}
              <text x={Math.min(remainder * (cellSize + gap), groupWidth) / 2} y={-5} textAnchor="middle" fontSize="10" fill="#ea580c">余数</text>
            </g>
          )}

          {phase >= 4 && (
            <g transform="translate(20, 75)">
              <text fontSize="12" fill="#1f2937">
                <tspan fontWeight="bold">{smartFormatNumber(dividend)}</tspan>
                <tspan> ÷ </tspan>
                <tspan fontWeight="bold">{smartFormatNumber(divisor)}</tspan>
                <tspan> = </tspan>
                <tspan fontWeight="bold" fill="#22c55e">{smartFormatNumber(quotient)}</tspan>
                <tspan> 余 </tspan>
                <tspan fontWeight="bold" fill="#f59e0b">{smartFormatNumber(remainder)}</tspan>
              </text>
            </g>
          )}
        </svg>
      </div>

      <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-xl">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">被除数</label>
          <input type="range" min="5" max="100" value={dividend} onChange={(e) => onStateChange?.({ dividend: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-blue-600">{smartFormatNumber(dividend)}</span>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">除数</label>
          <input type="range" min="2" max="20" value={divisor} onChange={(e) => onStateChange?.({ divisor: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-green-600">{smartFormatNumber(divisor)}</span>
        </div>
      </div>

      <div className="text-center p-3 bg-yellow-50 rounded-lg">
        <span className="text-sm text-yellow-700">重要规律：</span>
        <span className="font-mono font-bold text-yellow-600">余数 &lt; 除数（{smartFormatNumber(remainder)} &lt; {smartFormatNumber(divisor)}）</span>
      </div>
    </div>
  );
};

export const TreePlantingVisualization = ({ state, onStateChange }: InteractiveVisualizationProps) => {
  const length = useMemo(() => state.length ?? 100, [state]);
  const interval = useMemo(() => state.interval ?? 10, [state]);
  const gapCount = useMemo(() => length / interval, [length, interval]);
  const treesBoth = useMemo(() => gapCount + 1, [gapCount]);
  const treesOne = useMemo(() => gapCount, [gapCount]);
  const treesClosed = useMemo(() => gapCount, [gapCount]);

  const [mode, setMode] = useState<'both' | 'one' | 'closed'>('both');

  const treePositions = useMemo(() => {
    const positions = [];
    const totalWidth = 320;
    const spacing = totalWidth / gapCount;
    
    for (let i = 0; i <= gapCount; i++) {
      positions.push(spacing * i);
    }
    return positions;
  }, [gapCount]);

  const getTreeCount = () => {
    switch (mode) {
      case 'both': return treesBoth;
      case 'one': return treesOne;
      case 'closed': return treesClosed;
    }
  };

  const svgWidth = 360;
  const svgHeight = 150;

  return (
    <div className="space-y-4">
      <div className="text-center mb-4">
        <div className="text-lg font-bold text-gray-800">植树问题</div>
        <div className="text-sm text-gray-500 mt-1">总长 = {smartFormatNumber(length)}m，间距 = {smartFormatNumber(interval)}m</div>
      </div>

      <div className="flex items-center justify-center gap-2 mb-4">
        <button
          onClick={() => setMode('both')}
          className={`px-4 py-2 text-sm rounded-full transition-colors ${mode === 'both' ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
        >
          两端都栽
        </button>
        <button
          onClick={() => setMode('one')}
          className={`px-4 py-2 text-sm rounded-full transition-colors ${mode === 'one' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
        >
          一端栽
        </button>
        <button
          onClick={() => setMode('closed')}
          className={`px-4 py-2 text-sm rounded-full transition-colors ${mode === 'closed' ? 'bg-purple-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
        >
          封闭图形
        </button>
      </div>

      <div className="flex flex-col items-center overflow-x-auto pb-2">
        <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-auto" style={{ minWidth: svgWidth }}>
          <defs>
            <filter id="treeShadow">
              <feDropShadow dx="2" dy="4" stdDeviation="3" floodOpacity="0.2"/>
            </filter>
          </defs>

          <line x1="20" y1={svgHeight - 25} x2={svgWidth - 20} y2={svgHeight - 25} stroke="#6b7280" strokeWidth="3" />
          
          {treePositions.map((pos, i) => {
            const shouldShow = mode === 'both' || (mode === 'one' && i < gapCount) || (mode === 'closed' && i < gapCount);
            const treeX = pos + 20;
            return shouldShow ? (
              <g key={i} transform={`translate(${treeX}, ${svgHeight - 25})`}>
                <line x1="0" y1="0" x2="0" y2={-40 - i % 2 * 10} stroke="#22c55e" strokeWidth="3" />
                <ellipse cx="0" cy={-45 - i % 2 * 10} rx="14" ry="16" fill="#16a34a" filter="url(#treeShadow)" />
                <ellipse cx="-7" cy={-38 - i % 2 * 10} rx="9" ry="11" fill="#22c55e" />
                <ellipse cx="7" cy={-38 - i % 2 * 10} rx="9" ry="11" fill="#22c55e" />
                <circle cx="0" cy={-52 - i % 2 * 10} r="3" fill="#fbbf24" />
                <text x="0" y={svgHeight - 25 + 20} textAnchor="middle" fontSize="9" fill="#6b7280">
                  {i + 1}
                </text>
              </g>
            ) : null;
          })}

          {mode === 'one' && treePositions.length > 0 && (
            <g transform={`translate(${treePositions[treePositions.length - 1] + 20}, ${svgHeight - 25})`}>
              <circle cx="0" cy="-8" r="10" fill="#fee2e2" stroke="#ef4444" strokeWidth="2" />
              <text x="0" y="-5" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#ef4444">不栽</text>
            </g>
          )}

          {mode === 'closed' && treePositions.length > 0 && (
            <g transform={`translate(${treePositions[0] + 20}, ${svgHeight - 25})`}>
              <line x1="0" y1="0" x2="0" y2="-45" stroke="#a855f7" strokeWidth="4" strokeDasharray="5,3" />
              <ellipse cx="0" cy="-50" rx="14" ry="16" fill="#7e22ce" filter="url(#treeShadow)" />
              <ellipse cx="-7" cy="-43" rx="9" ry="11" fill="#a855f7" />
              <ellipse cx="7" cy="-43" rx="9" ry="11" fill="#a855f7" />
              <circle cx="0" cy="-57" r="3" fill="#fbbf24" />
              <rect x="-25" y="-65" width="50" height="12" rx="4" fill="#f3f4f6" />
              <text x="0" y="-57" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#7e22ce">起点=终点</text>
            </g>
          )}

          <text x={svgWidth / 2} y={svgHeight - 5} textAnchor="middle" fontSize="12" fontWeight="bold" fill="#1f2937">
            {mode === 'both' && `棵数 = 间隔数 + 1 = ${smartFormatNumber(gapCount)} + 1 = ${smartFormatNumber(treesBoth)}`}
            {mode === 'one' && `棵数 = 间隔数 = ${smartFormatNumber(gapCount)}`}
            {mode === 'closed' && `棵数 = 间隔数 = ${smartFormatNumber(gapCount)}`}
          </text>
        </svg>
      </div>

      <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-xl">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">总长 (m)</label>
          <input type="range" min="20" max="200" value={length} onChange={(e) => onStateChange?.({ length: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-green-600">{smartFormatNumber(length)}m</span>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">间距 (m)</label>
          <input type="range" min="5" max="30" value={interval} onChange={(e) => onStateChange?.({ interval: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-blue-600">{smartFormatNumber(interval)}m</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="p-3 bg-green-50 rounded-lg border border-green-200">
          <div className="text-xs text-green-600">两端都栽</div>
          <div className="font-mono text-xl font-bold text-green-600">{smartFormatNumber(treesBoth)}</div>
        </div>
        <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
          <div className="text-xs text-blue-600">一端栽</div>
          <div className="font-mono text-xl font-bold text-blue-600">{smartFormatNumber(treesOne)}</div>
        </div>
        <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
          <div className="text-xs text-purple-600">封闭图形</div>
          <div className="font-mono text-xl font-bold text-purple-600">{smartFormatNumber(treesClosed)}</div>
        </div>
      </div>
    </div>
  );
};

export const AverageVisualization = ({ state, onStateChange }: InteractiveVisualizationProps) => {
  const total = useMemo(() => state.sum ?? 100, [state]);
  const count = useMemo(() => state.count ?? 4, [state]);
  const average = useMemo(() => total / count, [total, count]);

  const [showAnimation, setShowAnimation] = useState(false);

  const bars = useMemo(() => {
    const result = [];
    const remainder = total % count;
    const base = Math.floor(total / count);
    
    for (let i = 0; i < count; i++) {
      result.push(base + (i < remainder ? 1 : 0));
    }
    return result;
  }, [total, count]);

  return (
    <div className="space-y-4">
      <div className="text-center mb-4">
        <div className="text-lg font-bold text-gray-800">平均数问题</div>
        <div className="text-sm text-gray-500 mt-1">总数 = {smartFormatNumber(total)}，个数 = {smartFormatNumber(count)}</div>
      </div>

      <div className="flex flex-col items-center">
        <svg viewBox="0 0 280 160" className="w-full max-w-sm h-auto">
          <defs>
            <linearGradient id="barGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={COLORS.warning[400]} />
              <stop offset="100%" stopColor={COLORS.warning[600]} />
            </linearGradient>
            <linearGradient id="avgGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={COLORS.accent[400]} />
              <stop offset="100%" stopColor={COLORS.accent[600]} />
            </linearGradient>
          </defs>

          <text x="140" y="20" textAnchor="middle" fontSize="12" fill="#374151">原始数据分布</text>

          {bars.map((value, i) => (
            <g key={i} transform={`translate(${30 + i * 60}, 40)`}>
              <rect
                x="0"
                y={100 - value * 6}
                width="40"
                height={value * 6}
                rx="4"
                fill={showAnimation ? 'url(#avgGrad)' : 'url(#barGrad)'}
                style={{ animation: 'growUp 0.5s ease-out forwards', animationDelay: `${i * 0.1}s`, transformOrigin: 'bottom' }}
              />
              <text x="20" y={115} textAnchor="middle" fontSize="10" fill="#374151">{value}</text>
              <text x="20" y={100 - value * 6 - 5} textAnchor="middle" fontSize="10" fontWeight="bold" fill="white">{value}</text>
            </g>
          ))}

          {showAnimation && (
            <g>
              <line x1="20" y1={100 - average * 6} x2="260" y2={100 - average * 6} stroke="#a855f7" strokeWidth="2" strokeDasharray="5,3" />
              <text x="270" y={100 - average * 6 + 4} fontSize="10" fill="#a855f7">平均数 = {smartFormatNumber(average)}</text>
            </g>
          )}

          <style>{`
            @keyframes growUp {
              from { height: 0; }
              to { height: var(--target-height); }
            }
          `}</style>
        </svg>
      </div>

      <button
        onClick={() => setShowAnimation(!showAnimation)}
        className="w-full py-2 bg-amber-500 text-white rounded-lg font-medium hover:bg-amber-600 transition-colors"
      >
        {showAnimation ? '隐藏平均数' : '显示平均数'}
      </button>

      <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-xl">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">总数</label>
          <input type="range" min="10" max="200" value={total} onChange={(e) => { onStateChange?.({ sum: Number(e.target.value) }); setShowAnimation(false); }} className="w-full" />
          <span className="font-mono text-amber-600">{smartFormatNumber(total)}</span>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">个数</label>
          <input type="range" min="2" max="10" value={count} onChange={(e) => { onStateChange?.({ count: Number(e.target.value) }); setShowAnimation(false); }} className="w-full" />
          <span className="font-mono text-amber-600">{smartFormatNumber(count)}</span>
        </div>
      </div>

      <div className="text-center p-3 bg-amber-50 rounded-lg">
        <span className="font-mono font-bold text-amber-600">平均数 = {smartFormatNumber(total)} ÷ {smartFormatNumber(count)} = {smartFormatNumber(average)}</span>
      </div>
    </div>
  );
};

export const ChickenRabbitVisualization = ({ state, onStateChange }: InteractiveVisualizationProps) => {
  const heads = useMemo(() => state.heads ?? 35, [state]);
  const legs = useMemo(() => state.legs ?? 94, [state]);
  const chicken = useMemo(() => (heads * 4 - legs) / 2, [heads, legs]);
  const rabbit = useMemo(() => heads - chicken, [heads, chicken]);
  const assumedLegs = useMemo(() => heads * 2, [heads]);
  const legDifference = useMemo(() => legs - heads * 2, [heads, legs]);

  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [animalSize, setAnimalSize] = useState(1);
  const [chickenColor, setChickenColor] = useState('#f59e0b');
  const [rabbitColor, setRabbitColor] = useState('#a855f7');
  const [showAnimation, setShowAnimation] = useState(true);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      if (step < 5) {
        setStep(s => s + 1);
      } else {
        setIsPlaying(false);
      }
    }, 2500 / speed);
    return () => clearInterval(interval);
  }, [isPlaying, step, speed]);

  useEffect(() => {
    setStep(0);
    setIsPlaying(false);
  }, [heads, legs]);

  const handlePrev = () => setStep(s => Math.max(0, s - 1));
  const handleNext = () => setStep(s => Math.min(5, s + 1));
  const handleReset = () => {
    setStep(0);
    setIsPlaying(false);
  };
  const handlePlayPause = () => setIsPlaying(p => !p);

  const steps = [
    { title: '🐔🐰 问题描述', desc: '笼子里有鸡和兔，共有头和腿', formula: `头数 = ${smartFormatNumber(heads)}，腿数 = ${smartFormatNumber(legs)}` },
    { title: '🤔 假设法', desc: '假设笼子里全部都是鸡', formula: `假设腿数 = ${smartFormatNumber(heads)} × 2 = ${smartFormatNumber(assumedLegs)}` },
    { title: '⚖️ 计算差额', desc: '实际腿数比假设多了多少', formula: `差额 = ${smartFormatNumber(legs)} - ${smartFormatNumber(assumedLegs)} = ${smartFormatNumber(legDifference)}` },
    { title: '🔄 还原兔子', desc: '每只兔比鸡多2条腿，差额÷2=兔数', formula: `兔数 = ${smartFormatNumber(legDifference)} ÷ 2 = ${smartFormatNumber(rabbit)}` },
    { title: '🐔 计算鸡数', desc: '总头数减去兔数就是鸡数', formula: `鸡数 = ${smartFormatNumber(heads)} - ${smartFormatNumber(rabbit)} = ${smartFormatNumber(chicken)}` },
    { title: '✅ 验证结果', desc: '验证计算是否正确', formula: `${smartFormatNumber(chicken)}×2 + ${smartFormatNumber(rabbit)}×4 = ${smartFormatNumber(legs)} ✓` },
  ];

  const displayHeads = Math.min(heads, 10);
  const displayChicken = Math.min(chicken, 10);
  const displayRabbit = Math.min(rabbit, 10);

  const ChickenSVG = ({ index }: { index: number }) => {
    const animOffset = index * 0.15;
    return (
      <g style={{ transform: `scale(${animalSize})` }}>
        <g style={{ transform: showAnimation ? `translateY(${Math.sin(Date.now() / 500 + animOffset) * 2}px)` : 'translateY(0)' }}>
          <path d="M8 25 Q5 35 8 42" stroke="#8B4513" strokeWidth="2" fill="none" />
          <path d="M18 25 Q21 35 18 42" stroke="#8B4513" strokeWidth="2" fill="none" />
          <ellipse cx="8" cy="44" rx="3" ry="2" fill="#654321" />
          <ellipse cx="18" cy="44" rx="3" ry="2" fill="#654321" />
        </g>
        <ellipse cx="13" cy="20" rx="12" ry="10" fill={chickenColor} />
        <g transform="translate(13, 8)">
          <polygon points="0,-12 6,-5 0,-8 -6,-5" fill="#ef4444" />
          <polygon points="2,-10 8,-4 2,-6" fill="#ef4444" opacity="0.8" />
          <polygon points="-2,-10 -8,-4 -2,-6" fill="#ef4444" opacity="0.8" />
        </g>
        <ellipse cx="6" cy="18" rx="4" ry="3" fill={chickenColor} opacity="0.8" />
        <circle cx="7" cy="16" r="2" fill="white" />
        <circle cx="7.5" cy="16" r="1" fill="#1f2937" />
        <path d="M11 20 L14 18 L11 22" fill="#FF6B35" />
        <path d="M20 22 Q28 18 25 28" stroke={chickenColor} strokeWidth="3" fill="none" />
        <ellipse cx="26" cy="27" rx="4" ry="3" fill={chickenColor} />
        <path d="M4 20 Q0 22 2 16" stroke={chickenColor} strokeWidth="2" fill="none" />
        <path d="M2 20 Q-2 24 0 18" stroke={chickenColor} strokeWidth="2" fill="none" />
        <g style={{ transform: showAnimation ? `rotate(${-5 + Math.sin(Date.now() / 300 + animOffset) * 5}deg)` : 'rotate(0deg)', transformOrigin: '10px 20px' }}>
          <path d="M8 22 Q6 28 10 26" stroke="#8B4513" strokeWidth="2" fill="none" />
          <path d="M18 22 Q20 28 16 26" stroke="#8B4513" strokeWidth="2" fill="none" />
        </g>
      </g>
    );
  };

  const RabbitSVG = ({ index }: { index: number }) => {
    const animOffset = index * 0.15;
    return (
      <g style={{ transform: `scale(${animalSize})` }}>
        <g style={{ transform: showAnimation ? `translateY(${Math.sin(Date.now() / 400 + animOffset) * 1.5}px)` : 'translateY(0)' }}>
          <ellipse cx="6" cy="40" rx="4" ry="3" fill="#654321" />
          <ellipse cx="12" cy="42" rx="4" ry="3" fill="#654321" />
          <ellipse cx="18" cy="40" rx="4" ry="3" fill="#654321" />
          <ellipse cx="24" cy="42" rx="4" ry="3" fill="#654321" />
        </g>
        <ellipse cx="15" cy="25" rx="14" ry="12" fill={rabbitColor} />
        <g transform="translate(15, -5)">
          <ellipse cx="-5" cy="0" rx="4" ry="15" fill={rabbitColor} />
          <ellipse cx="-5" cy="0" rx="2" ry="15" fill="white" opacity="0.7" />
          <ellipse cx="5" cy="0" rx="4" ry="15" fill={rabbitColor} />
          <ellipse cx="5" cy="0" rx="2" ry="15" fill="white" opacity="0.7" />
        </g>
        <circle cx="10" cy="22" r="4" fill="white" />
        <circle cx="20" cy="22" r="4" fill="white" />
        <circle cx="11" cy="22" r="2" fill="#1f2937" />
        <circle cx="21" cy="22" r="2" fill="#1f2937" />
        <circle cx="12" cy="21" r="0.8" fill="white" />
        <circle cx="22" cy="21" r="0.8" fill="white" />
        <ellipse cx="15" cy="28" rx="3" ry="2" fill="#FFB6C1" />
        <line x1="12" y1="29" x2="6" y2="30" stroke="#1f2937" strokeWidth="1" />
        <line x1="18" y1="29" x2="24" y2="30" stroke="#1f2937" strokeWidth="1" />
        <ellipse cx="28" cy="28" rx="5" ry="3" fill={rabbitColor} />
        <g style={{ transform: showAnimation ? `rotate(${Math.sin(Date.now() / 250 + animOffset) * 3}deg)` : 'rotate(0deg)', transformOrigin: '15px 25px' }}>
          <path d="M8 28 Q6 35 10 36" stroke="#8B4513" strokeWidth="2" fill="none" />
          <path d="M14 28 Q13 37 16 38" stroke="#8B4513" strokeWidth="2" fill="none" />
          <path d="M16 28 Q17 37 14 38" stroke="#8B4513" strokeWidth="2" fill="none" />
          <path d="M22 28 Q24 35 20 36" stroke="#8B4513" strokeWidth="2" fill="none" />
        </g>
      </g>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-600">🐔🐰 鸡兔同笼</span>
        <div className="flex items-center gap-2">
          <button onClick={handlePlayPause} className="text-xs px-3 py-1 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition-colors">
            {isPlaying ? '⏸ 暂停' : '▶ 播放'}
          </button>
          <button onClick={handleReset} className="text-xs px-3 py-1 bg-gray-100 text-gray-600 rounded-full hover:bg-gray-200 transition-colors">
            🔄 重置
          </button>
        </div>
      </div>

      <div className="flex items-center justify-center gap-1">
        {steps.map((_, i) => (
          <div
            key={i}
            className={`flex-1 h-2 rounded-full transition-all duration-300 ${i <= step ? 'bg-blue-500' : 'bg-gray-200'}`}
          />
        ))}
      </div>

      <div className="p-4 bg-gradient-to-r from-amber-50 to-blue-50 rounded-xl border border-amber-200">
        <div className="text-lg font-bold text-gray-800">{steps[step].title}</div>
        <div className="text-sm text-gray-600 mt-1">{steps[step].desc}</div>
        {steps[step].formula && (
          <div className="mt-2 p-3 bg-white rounded-lg font-mono text-blue-600 text-sm border border-blue-100">
            {steps[step].formula}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="p-3 bg-amber-50 rounded-lg border border-amber-200">
          <div className="text-xs text-amber-600">总头数</div>
          <div className="font-mono text-xl font-bold text-amber-600">{smartFormatNumber(heads)}</div>
        </div>
        <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
          <div className="text-xs text-blue-600">总腿数</div>
          <div className="font-mono text-xl font-bold text-blue-600">{smartFormatNumber(legs)}</div>
        </div>
      </div>

      <div className="flex flex-col items-center">
        <svg viewBox="0 0 320 260" className="w-full max-w-sm h-auto">
          <defs>
            <linearGradient id="woodGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#8B4513" />
              <stop offset="25%" stopColor="#A0522D" />
              <stop offset="50%" stopColor="#8B4513" />
              <stop offset="75%" stopColor="#A0522D" />
              <stop offset="100%" stopColor="#8B4513" />
            </linearGradient>
            <linearGradient id="strawGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#F4E4BA" />
              <stop offset="100%" stopColor="#E6D5A8" />
            </linearGradient>
            <filter id="cageShadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="2" dy="2" stdDeviation="3" floodOpacity="0.3" />
            </filter>
            <filter id="animalGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>

          <rect x="10" y="30" width="300" height="200" fill="url(#strawGrad)" rx="4" />
          
          <g filter="url(#cageShadow)">
            <rect x="10" y="30" width="300" height="200" fill="none" stroke="url(#woodGrad)" strokeWidth="4" rx="4" />
            <line x1="10" y1="60" x2="310" y2="60" stroke="url(#woodGrad)" strokeWidth="3" />
            <line x1="10" y1="90" x2="310" y2="90" stroke="url(#woodGrad)" strokeWidth="3" />
            <line x1="10" y1="120" x2="310" y2="120" stroke="url(#woodGrad)" strokeWidth="3" />
            <line x1="10" y1="150" x2="310" y2="150" stroke="url(#woodGrad)" strokeWidth="3" />
            <line x1="10" y1="180" x2="310" y2="180" stroke="url(#woodGrad)" strokeWidth="3" />
            
            <line x1="40" y1="30" x2="40" y2="230" stroke="url(#woodGrad)" strokeWidth="2" />
            <line x1="80" y1="30" x2="80" y2="230" stroke="url(#woodGrad)" strokeWidth="2" />
            <line x1="120" y1="30" x2="120" y2="230" stroke="url(#woodGrad)" strokeWidth="2" />
            <line x1="160" y1="30" x2="160" y2="230" stroke="url(#woodGrad)" strokeWidth="2" />
            <line x1="200" y1="30" x2="200" y2="230" stroke="url(#woodGrad)" strokeWidth="2" />
            <line x1="240" y1="30" x2="240" y2="230" stroke="url(#woodGrad)" strokeWidth="2" />
            <line x1="280" y1="30" x2="280" y2="230" stroke="url(#woodGrad)" strokeWidth="2" />
          </g>

          {step >= 1 && (
            <text x="160" y="22" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#1f2937">
              {step === 1 ? '假设全部是鸡' : step === 2 ? '每只动物先画2条腿' : step >= 3 ? '把鸡变回兔' : '最终结果'}
            </text>
          )}

          {step >= 1 && (
            <g>
              {Array.from({ length: displayHeads }).map((_, i) => {
                const isRabbitInFinal = i < displayRabbit;
                const showAsRabbit = step >= 4 && isRabbitInFinal;
                const col = Math.floor(i / 5);
                const row = i % 5;
                const xPos = 40 + row * 55;
                const yPos = 70 + col * 70;
                return (
                  <g key={i} transform={`translate(${xPos}, ${yPos})`} filter={showAsRabbit ? 'url(#animalGlow)' : ''}>
                    {showAsRabbit ? <RabbitSVG index={i} /> : <ChickenSVG index={i} />}
                  </g>
                );
              })}
            </g>
          )}

          {step >= 2 && (
            <g>
              <text x="160" y="245" textAnchor="middle" fontSize="12" fill="#374151">
                假设腿数: {smartFormatNumber(assumedLegs)} 条
              </text>
            </g>
          )}

          {step >= 3 && (
            <g>
              <text x="160" y="260" textAnchor="middle" fontSize="12" fill="#ef4444">
                少算了: {smartFormatNumber(legDifference)} 条腿
              </text>
            </g>
          )}

          {step >= 4 && (
            <g>
              <text x="160" y="245" textAnchor="middle" fontSize="12" fill="#22c55e">
                需要把 {smartFormatNumber(rabbit)} 只鸡变回兔
              </text>
            </g>
          )}

          {step >= 5 && (
            <g transform="translate(30, 240)">
              <rect x="0" y="0" width="260" height="25" fill="#f3f4f6" rx="8" />
              <text x="130" y="16" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#1f2937">
                答案：鸡 {smartFormatNumber(chicken)} 只，兔 {smartFormatNumber(rabbit)} 只
              </text>
            </g>
          )}
        </svg>
      </div>

      <div className="flex items-center justify-center gap-2">
        <button onClick={handlePrev} disabled={step === 0} className="px-3 py-1 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm">
          ◀ 上一步
        </button>
        <div className="flex items-center gap-1">
          {[0.5, 1, 2].map(s => (
            <button
              key={s}
              onClick={() => setSpeed(s)}
              className={`px-2 py-1 rounded text-xs transition-colors ${speed === s ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600'}`}
            >
              {s}x
            </button>
          ))}
        </div>
        <button onClick={handleNext} disabled={step === 5} className="px-3 py-1 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm">
          下一步 ▶
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3 p-4 bg-gray-50 rounded-xl">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">动物大小</label>
          <input type="range" min="0.7" max="1.3" step="0.1" value={animalSize} onChange={(e) => setAnimalSize(Number(e.target.value))} className="w-full" />
          <span className="font-mono text-gray-600">{(animalSize * 100).toFixed(0)}%</span>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">鸡的颜色</label>
          <input type="color" value={chickenColor} onChange={(e) => setChickenColor(e.target.value)} className="w-full h-8 rounded cursor-pointer" />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">兔的颜色</label>
          <input type="color" value={rabbitColor} onChange={(e) => setRabbitColor(e.target.value)} className="w-full h-8 rounded cursor-pointer" />
        </div>
      </div>

      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
        <span className="text-sm text-gray-600">🎬 动画效果</span>
        <button onClick={() => setShowAnimation(!showAnimation)} className={`px-4 py-1.5 rounded-lg text-sm transition-colors ${showAnimation ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-600'}`}>
          {showAnimation ? '开启' : '关闭'}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-xl">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">总头数</label>
          <input type="range" min="5" max="50" value={heads} onChange={(e) => onStateChange?.({ heads: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-amber-600">{smartFormatNumber(heads)}</span>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">总腿数</label>
          <input type="range" min={heads * 2 + 2} max={heads * 4} step="2" value={legs} onChange={(e) => onStateChange?.({ legs: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-blue-600">{smartFormatNumber(legs)}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="p-3 bg-amber-50 rounded-lg border border-amber-200">
          <div className="text-xs text-amber-600">鸡的数量</div>
          <div className="font-mono text-xl font-bold text-amber-600">{smartFormatNumber(chicken)}</div>
        </div>
        <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
          <div className="text-xs text-purple-600">兔的数量</div>
          <div className="font-mono text-xl font-bold text-purple-600">{smartFormatNumber(rabbit)}</div>
        </div>
      </div>
    </div>
  );
};

export const MultiplicationVisualization = ({ state, onStateChange }: InteractiveVisualizationProps) => {
  const numA = useMemo(() => state.A ?? 5, [state]);
  const numB = useMemo(() => state.B ?? 4, [state]);
  const product = useMemo(() => numA * numB, [numA, numB]);

  return (
    <div className="space-y-4">
      <div className="text-center mb-4">
        <div className="text-lg font-bold text-gray-800">乘法意义理解</div>
        <div className="text-sm text-gray-500 mt-1">{smartFormatNumber(numA)} × {smartFormatNumber(numB)} 的方格表示</div>
      </div>

      <div className="flex flex-col items-center">
        <div className="inline-grid gap-1 p-4 bg-gray-100 rounded-xl" style={{ gridTemplateColumns: `repeat(${Math.min(numB, 12)}, minmax(0, 1fr))` }}>
          {Array.from({ length: numA }).map((_, i) =>
            Array.from({ length: numB }).map((_, j) => (
              <div
                key={`${i}-${j}`}
                className="w-8 h-8 rounded-sm transition-all duration-200 hover:scale-110"
                style={{
                  background: `linear-gradient(135deg, ${COLORS.primary[400]}, ${COLORS.primary[600]})`,
                  animation: 'scaleIn 0.2s ease-out forwards',
                  animationDelay: `${(i * numB + j) * 0.03}s`,
                  opacity: 0,
                }}
              />
            ))
          )}
        </div>

        <div className="mt-4 text-center">
          <div className="font-mono text-lg">
            <span className="text-gray-600">{smartFormatNumber(numA)}</span>
            <span className="text-gray-400"> × </span>
            <span className="text-gray-600">{smartFormatNumber(numB)}</span>
            <span className="text-gray-400"> = </span>
            <span className="font-bold text-blue-600">{smartFormatNumber(product)}</span>
          </div>
          <div className="text-sm text-gray-500 mt-1">{smartFormatNumber(numA)}行 × {smartFormatNumber(numB)}列 = {smartFormatNumber(product)}个格子</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-xl">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">第一个数 (A)</label>
          <input type="range" min="2" max="12" value={numA} onChange={(e) => onStateChange?.({ A: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-blue-600">{smartFormatNumber(numA)}</span>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">第二个数 (B)</label>
          <input type="range" min="2" max="12" value={numB} onChange={(e) => onStateChange?.({ B: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-green-600">{smartFormatNumber(numB)}</span>
        </div>
      </div>

      <div className="text-center p-3 bg-blue-50 rounded-lg">
        <span className="font-mono font-bold text-blue-600">积 = {smartFormatNumber(numA)} × {smartFormatNumber(numB)} = {smartFormatNumber(product)}</span>
      </div>
    </div>
  );
};

export const TrapezoidAreaVisualization = ({ state, onStateChange }: InteractiveVisualizationProps) => {
  const topBase = useMemo(() => state.topBase ?? 5, [state]);
  const bottomBase = useMemo(() => state.bottomBase ?? 10, [state]);
  const height = useMemo(() => state.height ?? 6, [state]);
  const area = useMemo(() => ((topBase + bottomBase) * height) / 2, [topBase, bottomBase, height]);
  const sumBases = useMemo(() => topBase + bottomBase, [topBase, bottomBase]);
  const parallelogramArea = useMemo(() => sumBases * height, [sumBases, height]);

  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      if (step < 4) {
        setStep(s => s + 1);
      } else {
        setIsPlaying(false);
      }
    }, 2000 / speed);
    return () => clearInterval(interval);
  }, [isPlaying, step, speed]);

  const handleNext = () => {
    if (step < 4) setStep(step + 1);
  };

  const handlePrev = () => {
    if (step > 0) setStep(step - 1);
  };

  const handleReset = () => {
    setStep(0);
    setIsPlaying(false);
  };

  const togglePlay = () => {
    if (step >= 4) {
      setStep(0);
    }
    setIsPlaying(!isPlaying);
  };

  const scale = 8;
  const svgWidth = 420;
  const svgHeight = 220;
  const leftX = 60;
  const bottomY = 160;
  const topY = bottomY - height * scale;
  const topRightX = leftX + topBase * scale;
  const bottomRightX = leftX + bottomBase * scale;

  const steps = [
    { title: '📐 认识梯形', desc: '梯形有两条平行的边：上底和下底', formula: '' },
    { title: '📏 标出各部分', desc: '上底、下底和高', formula: '' },
    { title: '🔄 拼成平行四边形', desc: '两个相同的梯形可以拼成平行四边形', formula: '' },
    { title: '📝 推导公式', desc: '梯形面积是平行四边形面积的一半', formula: `S = (${smartFormatNumber(topBase)} + ${smartFormatNumber(bottomBase)}) × ${smartFormatNumber(height)} ÷ 2` },
    { title: '✅ 计算结果', desc: `面积 = ${smartFormatNumber(area)}`, formula: `S = ${smartFormatNumber(area)}` },
  ];

  return (
    <div className="space-y-4">
      <div className="bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl p-4 text-white shadow-lg">
        <div className="text-center">
          <div className="text-xl font-bold">⬜ 梯形面积学习</div>
          <div className="text-sm opacity-90 mt-1">探索梯形的奥秘！</div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-4 py-3 border-b">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-bold text-gray-800">{steps[step].title}</div>
              <div className="text-sm text-gray-600">{steps[step].desc}</div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={handleReset} className="p-2 rounded-full hover:bg-white/50 transition-colors" title="重置">🔄</button>
              <button onClick={handlePrev} disabled={step === 0} className="p-2 rounded-full hover:bg-white/50 disabled:opacity-30 transition-colors">◀️</button>
              <button onClick={togglePlay} className={`p-2 rounded-full transition-colors ${isPlaying ? 'bg-indigo-500 text-white' : 'hover:bg-white/50'}`}>
                {isPlaying ? '⏸️' : '▶️'}
              </button>
              <button onClick={handleNext} disabled={step >= 4} className="p-2 rounded-full hover:bg-white/50 disabled:opacity-30 transition-colors">▶️▶️</button>
            </div>
          </div>
          <div className="flex gap-1 mt-2">
            {[0, 1, 2, 3, 4].map((s) => (
              <div key={s} className={`flex-1 h-1.5 rounded-full transition-all ${s <= step ? 'bg-indigo-500' : 'bg-gray-200'}`} />
            ))}
          </div>
        </div>

        <div className="p-4">
          <div className="flex flex-col items-center">
            <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-auto">
              <defs>
                <linearGradient id="trapMainGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#8B5CF6" />
                  <stop offset="100%" stopColor="#6D28D9" />
                </linearGradient>
                <linearGradient id="trapCopyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#A78BFA" />
                  <stop offset="100%" stopColor="#7C3AED" />
                </linearGradient>
                <linearGradient id="trapParaGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#3B82F6" />
                  <stop offset="100%" stopColor="#1D4ED8" />
                </linearGradient>
              </defs>

              {step >= 1 && (
                <polygon
                  points={`${leftX},${topY} ${topRightX},${topY} ${bottomRightX},${bottomY} ${leftX},${bottomY}`}
                  fill="url(#trapMainGrad)"
                  stroke="#6D28D9"
                  strokeWidth="2"
                />
              )}

              {step >= 2 && (
                <g>
                  <line x1={leftX} y1={topY} x2={topRightX} y2={topY} stroke="#6B7280" strokeWidth="2" strokeDasharray="4" />
                  <line x1={leftX} y1={bottomY} x2={bottomRightX} y2={bottomY} stroke="#6B7280" strokeWidth="2" strokeDasharray="4" />
                  <line x1={leftX} y1={topY} x2={leftX} y2={bottomY} stroke="#6B7280" strokeWidth="2" strokeDasharray="4" />
                  <text x={leftX + (topRightX - leftX) / 2} y={topY - 12} textAnchor="middle" fontSize="11" fill="#374151">上底 = {smartFormatNumber(topBase)}</text>
                  <text x={leftX + (bottomRightX - leftX) / 2} y={bottomY + 18} textAnchor="middle" fontSize="11" fill="#374151">下底 = {smartFormatNumber(bottomBase)}</text>
                  <text x={leftX - 8} y={topY + (bottomY - topY) / 2} textAnchor="end" fontSize="11" fill="#374151">高 = {smartFormatNumber(height)}</text>
                </g>
              )}

              {step >= 3 && (
                <g>
                  <polygon
                    points={`${bottomRightX},${topY} ${bottomRightX + (bottomRightX - topRightX)},${topY} ${bottomRightX + (bottomRightX - topRightX)},${bottomY} ${topRightX},${bottomY}`}
                    fill="url(#trapCopyGrad)"
                    stroke="#6D28D9"
                    strokeWidth="2"
                    opacity="0.8"
                  />
                  <polygon
                    points={`${leftX},${topY} ${bottomRightX + (bottomRightX - topRightX)},${topY} ${bottomRightX + (bottomRightX - topRightX)},${bottomY} ${leftX},${bottomY}`}
                    fill="url(#trapParaGrad)"
                    stroke="#1D4ED8"
                    strokeWidth="2"
                    opacity="0.2"
                  />
                  <text x={bottomRightX + (bottomRightX - topRightX) / 2} y={topY + 14} textAnchor="middle" fontSize="10" fill="#1D4ED8">平行四边形</text>
                  <text x={bottomRightX + (bottomRightX - topRightX) / 2} y={topY + 28} textAnchor="middle" fontSize="9" fill="#1D4ED8">面积 = {smartFormatNumber(parallelogramArea)}</text>
                </g>
              )}

              {step >= 4 && (
                <g>
                  <rect x="50" y={svgHeight - 40} width={svgWidth - 100} height="32" rx="8" fill="#FEF3C7" />
                  <text x={svgWidth / 2} y={svgHeight - 22} textAnchor="middle" fontSize="12" fill="#92400E">
                    <tspan fill="#8B5CF6" fontWeight="bold">梯形面积</tspan> = (上底 + 下底) × 高 ÷ 2
                  </text>
                </g>
              )}

              {(step === 0 || step === 1) && (
                <text x={leftX + (bottomRightX - leftX) / 2} y={topY + (bottomY - topY) / 2} textAnchor="middle" fontSize="16" fontWeight="bold" fill="white">
                  ?
                </text>
              )}

              {step >= 4 && (
                <text x={leftX + (bottomRightX - leftX) / 2} y={topY + (bottomY - topY) / 2} textAnchor="middle" fontSize="16" fontWeight="bold" fill="white">
                  {smartFormatNumber(area)}
                </text>
              )}
            </svg>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="text-sm font-medium text-gray-600">播放速度</div>
          <div className="flex items-center gap-2">
            <button onClick={() => setSpeed(0.5)} className={`px-2 py-1 rounded text-xs ${speed === 0.5 ? 'bg-indigo-500 text-white' : 'bg-gray-100'}`}>0.5x</button>
            <button onClick={() => setSpeed(1)} className={`px-2 py-1 rounded text-xs ${speed === 1 ? 'bg-indigo-500 text-white' : 'bg-gray-100'}`}>1x</button>
            <button onClick={() => setSpeed(2)} className={`px-2 py-1 rounded text-xs ${speed === 2 ? 'bg-indigo-500 text-white' : 'bg-gray-100'}`}>2x</button>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">📏 上底</label>
            <input type="range" min="2" max="15" value={topBase} onChange={(e) => { onStateChange?.({ topBase: Number(e.target.value) }); handleReset(); }} className="w-full h-2 bg-indigo-200 rounded-full appearance-none cursor-pointer accent-indigo-500" />
            <div className="flex justify-between">
              <span className="text-xs text-gray-500">2</span>
              <span className="font-mono text-lg font-bold text-indigo-600">{smartFormatNumber(topBase)}</span>
              <span className="text-xs text-gray-500">15</span>
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">📐 下底</label>
            <input type="range" min="3" max="20" value={bottomBase} onChange={(e) => { onStateChange?.({ bottomBase: Math.max(Number(e.target.value), topBase + 1) }); handleReset(); }} className="w-full h-2 bg-indigo-200 rounded-full appearance-none cursor-pointer accent-indigo-500" />
            <div className="flex justify-between">
              <span className="text-xs text-gray-500">3</span>
              <span className="font-mono text-lg font-bold text-indigo-600">{smartFormatNumber(bottomBase)}</span>
              <span className="text-xs text-gray-500">20</span>
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">📏 高度</label>
            <input type="range" min="2" max="12" value={height} onChange={(e) => { onStateChange?.({ height: Number(e.target.value) }); handleReset(); }} className="w-full h-2 bg-indigo-200 rounded-full appearance-none cursor-pointer accent-indigo-500" />
            <div className="flex justify-between">
              <span className="text-xs text-gray-500">2</span>
              <span className="font-mono text-lg font-bold text-indigo-600">{smartFormatNumber(height)}</span>
              <span className="text-xs text-gray-500">12</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-4 border border-indigo-200">
        <div className="text-center">
          <div className="text-sm text-gray-600 mb-2">🔍 公式推导过程</div>
          <div className="font-mono text-gray-800 space-y-2">
            <div className="flex items-center justify-center gap-2">
              <span className="text-indigo-500">①</span>
              <span>上底 + 下底</span>
              <span>=</span>
              <span className="font-bold">{smartFormatNumber(topBase)} + {smartFormatNumber(bottomBase)}</span>
              <span>=</span>
              <span className="font-bold text-blue-600">{smartFormatNumber(sumBases)}</span>
            </div>
            <div className="flex items-center justify-center gap-2">
              <span className="text-indigo-500">②</span>
              <span>平行四边形面积</span>
              <span>=</span>
              <span className="font-bold">{smartFormatNumber(sumBases)} × {smartFormatNumber(height)}</span>
              <span>=</span>
              <span className="font-bold text-blue-600">{smartFormatNumber(parallelogramArea)}</span>
            </div>
            <div className="flex items-center justify-center gap-2">
              <span className="text-indigo-500">③</span>
              <span>梯形面积</span>
              <span>=</span>
              <span className="font-bold">平行四边形面积 ÷ 2</span>
              <span>=</span>
              <span className="font-bold text-indigo-600">{smartFormatNumber(parallelogramArea)} ÷ 2</span>
            </div>
            <div className="flex items-center justify-center gap-2">
              <span className="text-indigo-500">④</span>
              <span className="font-bold text-indigo-600 text-xl">面积 = {smartFormatNumber(area)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ParallelogramAreaVisualization = ({ state, onStateChange }: InteractiveVisualizationProps) => {
  const base = useMemo(() => state.base ?? 10, [state]);
  const height = useMemo(() => state.height ?? 6, [state]);
  const area = useMemo(() => base * height, [base, height]);

  const [showAnimation, setShowAnimation] = useState(false);

  const scale = 15;
  const skew = 40;
  const svgWidth = base * scale + 80;
  const svgHeight = height * scale + 60;

  return (
    <div className="space-y-4">
      <div className="text-center mb-4">
        <div className="text-lg font-bold text-gray-800">平行四边形面积</div>
        <div className="text-sm text-gray-500 mt-1">底 = {smartFormatNumber(base)}，高 = {smartFormatNumber(height)}</div>
      </div>

      <div className="flex flex-col items-center">
        <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full max-w-sm h-auto">
          <defs>
            <linearGradient id="paraGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={COLORS.info[400]} />
              <stop offset="100%" stopColor={COLORS.primary[400]} />
            </linearGradient>
            <linearGradient id="rectGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={COLORS.info[400]} />
              <stop offset="100%" stopColor={COLORS.info[600]} />
            </linearGradient>
          </defs>

          {!showAnimation ? (
            <g>
              <polygon
                points={`${skew + 30},20 ${base * scale + skew + 30},20 ${base * scale + 30},${height * scale + 20} 30,${height * scale + 20}`}
                fill="url(#paraGrad)"
                stroke={COLORS.primary[500]}
                strokeWidth="2"
              />
              <line x1="30" y1={height * scale + 20} x2={base * scale + 30} y2={height * scale + 20} stroke="#6b7280" strokeWidth="1" strokeDasharray="4" />
              <line x1={skew + 30} y1="20" x2={skew + 30} y2={height * scale + 20} stroke="#6b7280" strokeWidth="1" strokeDasharray="4" />
              <text x={base * scale / 2 + 30} y={height * scale + 40} textAnchor="middle" fontSize="10" fill="#374151">底: {smartFormatNumber(base)}</text>
              <text x={skew + 15} y={height * scale / 2 + 25} textAnchor="middle" fontSize="10" fill="#374151">高: {smartFormatNumber(height)}</text>
              <text x={base * scale / 2 + skew / 2 + 30} y={height * scale / 2 + 25} textAnchor="middle" fontSize="14" fontWeight="bold" fill="white">{smartFormatNumber(area)}</text>
            </g>
          ) : (
            <g>
              <polygon
                points={`${skew + 30},20 ${base * scale + skew + 30},20 ${base * scale + 30},${height * scale + 20} 30,${height * scale + 20}`}
                fill="url(#paraGrad)"
                stroke={COLORS.primary[500]}
                strokeWidth="2"
              />
              <polygon
                points={`30,20 ${skew + 30},20 ${skew + 30},${height * scale + 20} 30,${height * scale + 20}`}
                fill={COLORS.danger[400]}
                stroke={COLORS.danger[500]}
                strokeWidth="1"
                opacity="0.6"
                style={{ animation: 'fadeHighlight 0.5s ease-out forwards' }}
              />
              <rect
                x={skew + 30}
                y="20"
                width={base * scale}
                height={height * scale}
                fill="url(#rectGrad)"
                stroke={COLORS.info[500]}
                strokeWidth="2"
                opacity="0.8"
                style={{ animation: 'drawRect 0.8s ease-out forwards', opacity: 0 }}
              />
              <text x={skew + 30 + base * scale / 2} y={height * scale / 2 + 25} textAnchor="middle" fontSize="12" fontWeight="bold" fill="white">面积 = {smartFormatNumber(area)}</text>
              <text x={svgWidth / 2} y={height * scale + 45} textAnchor="middle" fontSize="10" fill="#374151">割补法：将左侧三角形移到右侧，变成长方形</text>
            </g>
          )}

          <style>{`
            @keyframes fadeHighlight {
              from { opacity: 0; }
              to { opacity: 0.6; }
            }
            @keyframes drawRect {
              from { opacity: 0; transform: scaleX(0); transformOrigin: left; }
              to { opacity: 0.8; transform: scaleX(1); }
            }
          `}</style>
        </svg>
      </div>

      <button
        onClick={() => setShowAnimation(!showAnimation)}
        className="w-full py-2 bg-cyan-500 text-white rounded-lg font-medium hover:bg-cyan-600 transition-colors"
      >
        {showAnimation ? '隐藏演示' : '查看割补过程'}
      </button>

      <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-xl">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">底</label>
          <input type="range" min="3" max="15" value={base} onChange={(e) => { onStateChange?.({ base: Number(e.target.value) }); setShowAnimation(false); }} className="w-full" />
          <span className="font-mono text-cyan-600">{smartFormatNumber(base)}</span>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">高</label>
          <input type="range" min="2" max="12" value={height} onChange={(e) => { onStateChange?.({ height: Number(e.target.value) }); setShowAnimation(false); }} className="w-full" />
          <span className="font-mono text-cyan-600">{smartFormatNumber(height)}</span>
        </div>
      </div>

      <div className="text-center p-3 bg-cyan-50 rounded-lg">
        <span className="font-mono font-bold text-cyan-600">面积 = {smartFormatNumber(base)} × {smartFormatNumber(height)} = {smartFormatNumber(area)}</span>
      </div>
    </div>
  );
};

export const SquareAreaVisualization = ({ state, onStateChange }: InteractiveVisualizationProps) => {
  const side = useMemo(() => state.side ?? 6, [state]);
  const area = useMemo(() => side * side, [side, side]);
  const perimeter = useMemo(() => side * 4, [side]);

  return (
    <div className="space-y-4">
      <div className="text-center mb-4">
        <div className="text-lg font-bold text-gray-800">正方形面积计算</div>
        <div className="text-sm text-gray-500 mt-1">边长 = {smartFormatNumber(side)}</div>
      </div>

      <div className="flex flex-col items-center">
        <div className="inline-grid gap-1 p-4 bg-gray-100 rounded-xl" style={{ gridTemplateColumns: `repeat(${Math.min(side, 10)}, minmax(0, 1fr))` }}>
          {Array.from({ length: side * side }).map((_, i) => (
            <div
              key={i}
              className="w-8 h-8 rounded-sm transition-all duration-200 hover:scale-110"
              style={{
                background: `linear-gradient(135deg, ${COLORS.primary[400]}, ${COLORS.primary[600]})`,
                animation: 'scaleIn 0.15s ease-out forwards',
                animationDelay: `${i * 0.02}s`,
                opacity: 0,
              }}
            />
          ))}
        </div>

        <div className="mt-4 text-center">
          <div className="font-mono text-lg">
            <span className="text-gray-600">{smartFormatNumber(side)}</span>
            <span className="text-gray-400"> × </span>
            <span className="text-gray-600">{smartFormatNumber(side)}</span>
            <span className="text-gray-400"> = </span>
            <span className="font-bold text-blue-600">{smartFormatNumber(area)}</span>
          </div>
          <div className="text-sm text-gray-500 mt-1">{smartFormatNumber(side)} × {smartFormatNumber(side)} 的方格</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-xl">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">边长</label>
          <input type="range" min="2" max="12" value={side} onChange={(e) => onStateChange?.({ side: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-blue-600">{smartFormatNumber(side)}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
          <div className="text-xs text-blue-600">面积</div>
          <div className="font-mono text-xl font-bold text-blue-600">{smartFormatNumber(area)}</div>
          <div className="text-xs text-blue-500">边长²</div>
        </div>
        <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
          <div className="text-xs text-purple-600">周长</div>
          <div className="font-mono text-xl font-bold text-purple-600">{smartFormatNumber(perimeter)}</div>
          <div className="text-xs text-purple-500">4 × 边长</div>
        </div>
      </div>
    </div>
  );
};

export const NormalizationVisualization = ({ state, onStateChange }: InteractiveVisualizationProps) => {
  const total = useMemo(() => state.total ?? 120, [state]);
  const count = useMemo(() => state.count ?? 4, [state]);
  const newCount = useMemo(() => state.newCount ?? 6, [state]);
  const unit = useMemo(() => total / count, [total, count]);
  const newTotal = useMemo(() => unit * newCount, [unit, newCount]);

  return (
    <div className="space-y-4">
      <div className="text-center mb-4">
        <div className="text-lg font-bold text-gray-800">归一问题</div>
        <div className="text-sm text-gray-500 mt-1">{smartFormatNumber(count)}个物品共{smartFormatNumber(total)}，求{smartFormatNumber(newCount)}个物品是多少</div>
      </div>

      <div className="flex flex-col items-center">
        <svg viewBox="0 0 300 180" className="w-full max-w-sm h-auto">
          <defs>
            <linearGradient id="unitGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={COLORS.primary[400]} />
              <stop offset="100%" stopColor={COLORS.primary[600]} />
            </linearGradient>
            <linearGradient id="newGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={COLORS.secondary[400]} />
              <stop offset="100%" stopColor={COLORS.secondary[600]} />
            </linearGradient>
          </defs>

          <text x="150" y="25" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#1f2937">
            第一步：求单一量
          </text>

          <g transform="translate(30, 40)">
            <rect x="0" y="0" width={240} height="30" fill="#f3f4f6" rx="6" />
            {Array.from({ length: count }).map((_, i) => (
              <g key={i}>
                <rect
                  x={i * (240 / count)}
                  y="0"
                  width={240 / count}
                  height="30"
                  fill="url(#unitGrad)"
                  opacity="0.8"
                  style={{ animation: 'fadeIn 0.3s ease-out forwards', animationDelay: `${i * 0.1}s`, opacity: 0 }}
                />
                <text x={i * (240 / count) + (240 / count) / 2} y="20" textAnchor="middle" fontSize="10" fill="white">{smartFormatNumber(unit)}</text>
              </g>
            ))}
            <text x="120" y="50" textAnchor="middle" fontSize="11" fill="#374151">
              单一量 = {smartFormatNumber(total)} ÷ {smartFormatNumber(count)} = {smartFormatNumber(unit)}
            </text>
          </g>

          <text x="150" y="110" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#1f2937">
            第二步：求新总量
          </text>

          <g transform="translate(30, 125)">
            <rect x="0" y="0" width={240} height="25" fill="#f3f4f6" rx="6" />
            {Array.from({ length: newCount }).map((_, i) => (
              <rect
                key={i}
                x={i * (240 / newCount)}
                y="0"
                width={240 / newCount}
                height="25"
                fill="url(#newGrad)"
                style={{ animation: 'fadeIn 0.3s ease-out forwards', animationDelay: `${i * 0.1 + 0.5}s`, opacity: 0 }}
              />
            ))}
            <text x="120" y="45" textAnchor="middle" fontSize="11" fill="#374151">
              新总量 = {smartFormatNumber(unit)} × {smartFormatNumber(newCount)} = {smartFormatNumber(newTotal)}
            </text>
          </g>

          <style>{`
            @keyframes fadeIn {
              from { opacity: 0; }
              to { opacity: 0.8; }
            }
          `}</style>
        </svg>
      </div>

      <div className="grid grid-cols-3 gap-3 p-4 bg-gray-50 rounded-xl">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">总量</label>
          <input type="range" min="20" max="200" value={total} onChange={(e) => onStateChange?.({ total: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-blue-600">{smartFormatNumber(total)}</span>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">数量</label>
          <input type="range" min="2" max="10" value={count} onChange={(e) => onStateChange?.({ count: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-blue-600">{smartFormatNumber(count)}</span>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">新数量</label>
          <input type="range" min="2" max="15" value={newCount} onChange={(e) => onStateChange?.({ newCount: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-green-600">{smartFormatNumber(newCount)}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
          <div className="text-xs text-blue-600">单一量</div>
          <div className="font-mono text-xl font-bold text-blue-600">{smartFormatNumber(unit)}</div>
        </div>
        <div className="p-3 bg-green-50 rounded-lg border border-green-200">
          <div className="text-xs text-green-600">新总量</div>
          <div className="font-mono text-xl font-bold text-green-600">{smartFormatNumber(newTotal)}</div>
        </div>
      </div>
    </div>
  );
};

export const SummaryVisualization = ({ state, onStateChange }: InteractiveVisualizationProps) => {
  const unit = useMemo(() => state.unit ?? 15, [state]);
  const count = useMemo(() => state.count ?? 8, [state]);
  const newUnit = useMemo(() => state.newUnit ?? 12, [state]);
  const total = useMemo(() => unit * count, [unit, count]);
  const newCount = useMemo(() => Math.floor(total / newUnit), [total, newUnit]);

  return (
    <div className="space-y-4">
      <div className="text-center mb-4">
        <div className="text-lg font-bold text-gray-800">归总问题</div>
        <div className="text-sm text-gray-500 mt-1">每{smartFormatNumber(unit)}个一份，分{smartFormatNumber(count)}份，现每{smartFormatNumber(newUnit)}个一份，能分几份</div>
      </div>

      <div className="flex flex-col items-center">
        <svg viewBox="0 0 300 180" className="w-full max-w-sm h-auto">
          <defs>
            <linearGradient id="totalGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={COLORS.accent[400]} />
              <stop offset="100%" stopColor={COLORS.accent[600]} />
            </linearGradient>
            <linearGradient id="newCountGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={COLORS.info[400]} />
              <stop offset="100%" stopColor={COLORS.info[600]} />
            </linearGradient>
          </defs>

          <text x="150" y="25" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#1f2937">
            第一步：求总量
          </text>

          <g transform="translate(30, 40)">
            {Array.from({ length: count }).map((_, i) => (
              <g key={i} transform={`translate(${i * 28}, 0)`}>
                <rect
                  x="0"
                  y="0"
                  width="24"
                  height="30"
                  fill="url(#totalGrad)"
                  rx="4"
                  style={{ animation: 'scaleIn 0.3s ease-out forwards', animationDelay: `${i * 0.1}s`, opacity: 0 }}
                />
                <text x="12" y="20" textAnchor="middle" fontSize="9" fill="white">{smartFormatNumber(unit)}</text>
              </g>
            ))}
            <text x="120" y="55" textAnchor="middle" fontSize="11" fill="#374151">
              总量 = {smartFormatNumber(unit)} × {smartFormatNumber(count)} = {smartFormatNumber(total)}
            </text>
          </g>

          <text x="150" y="110" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#1f2937">
            第二步：求新数量
          </text>

          <g transform="translate(30, 125)">
            {Array.from({ length: newCount }).map((_, i) => (
              <g key={i} transform={`translate(${i * 32}, 0)`}>
                <rect
                  x="0"
                  y="0"
                  width="28"
                  height="22"
                  fill="url(#newCountGrad)"
                  rx="4"
                  style={{ animation: 'scaleIn 0.3s ease-out forwards', animationDelay: `${i * 0.1 + 0.5}s`, opacity: 0 }}
                />
                <text x="14" y="15" textAnchor="middle" fontSize="9" fill="white">{smartFormatNumber(newUnit)}</text>
              </g>
            ))}
            <text x="120" y="55" textAnchor="middle" fontSize="11" fill="#374151">
              新数量 = {smartFormatNumber(total)} ÷ {smartFormatNumber(newUnit)} = {smartFormatNumber(newCount)}
            </text>
          </g>
        </svg>
      </div>

      <div className="grid grid-cols-3 gap-3 p-4 bg-gray-50 rounded-xl">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">单量</label>
          <input type="range" min="5" max="30" value={unit} onChange={(e) => onStateChange?.({ unit: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-purple-600">{smartFormatNumber(unit)}</span>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">数量</label>
          <input type="range" min="2" max="10" value={count} onChange={(e) => onStateChange?.({ count: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-purple-600">{smartFormatNumber(count)}</span>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">新单量</label>
          <input type="range" min="3" max="25" value={newUnit} onChange={(e) => onStateChange?.({ newUnit: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-cyan-600">{smartFormatNumber(newUnit)}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
          <div className="text-xs text-purple-600">总量</div>
          <div className="font-mono text-xl font-bold text-purple-600">{smartFormatNumber(total)}</div>
        </div>
        <div className="p-3 bg-cyan-50 rounded-lg border border-cyan-200">
          <div className="text-xs text-cyan-600">新数量</div>
          <div className="font-mono text-xl font-bold text-cyan-600">{smartFormatNumber(newCount)}</div>
        </div>
      </div>
    </div>
  );
};

export const AgeVisualization = ({ state, onStateChange }: InteractiveVisualizationProps) => {
  const fatherAge = useMemo(() => state.fatherAge ?? 40, [state]);
  const childAge = useMemo(() => state.childAge ?? 10, [state]);
  const yearsLater = useMemo(() => state.yearsLater ?? 5, [state]);
  const ageDiff = useMemo(() => fatherAge - childAge, [fatherAge, childAge]);
  const futureFatherAge = useMemo(() => fatherAge + yearsLater, [fatherAge, yearsLater]);
  const futureChildAge = useMemo(() => childAge + yearsLater, [childAge, yearsLater]);
  const futureDiff = useMemo(() => futureFatherAge - futureChildAge, [futureFatherAge, futureChildAge]);

  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      if (step < 5) {
        setStep(s => s + 1);
      } else {
        setIsPlaying(false);
      }
    }, 2500 / speed);
    return () => clearInterval(interval);
  }, [isPlaying, step, speed]);

  useEffect(() => {
    setStep(0);
    setIsPlaying(false);
  }, [fatherAge, childAge, yearsLater]);

  const handlePrev = () => setStep(s => Math.max(0, s - 1));
  const handleNext = () => setStep(s => Math.min(5, s + 1));
  const handleReset = () => {
    setStep(0);
    setIsPlaying(false);
  };
  const handlePlayPause = () => setIsPlaying(p => !p);

  const steps = [
    { title: '👨👦 认识年龄', desc: '父亲和孩子现在的年龄', formula: `父亲 = ${smartFormatNumber(fatherAge)}岁，孩子 = ${smartFormatNumber(childAge)}岁` },
    { title: '📏 计算年龄差', desc: '两人年龄相差多少岁', formula: `年龄差 = ${smartFormatNumber(fatherAge)} - ${smartFormatNumber(childAge)} = ${smartFormatNumber(ageDiff)}岁` },
    { title: '⏰ 时间流逝', desc: '每个人都会同时增长年龄', formula: `${smartFormatNumber(yearsLater)}年后，两人都长${smartFormatNumber(yearsLater)}岁` },
    { title: '🔮 未来年龄', desc: '计算未来各自的年龄', formula: `父亲 = ${smartFormatNumber(fatherAge)} + ${smartFormatNumber(yearsLater)} = ${smartFormatNumber(futureFatherAge)}岁，孩子 = ${smartFormatNumber(childAge)} + ${smartFormatNumber(yearsLater)} = ${smartFormatNumber(futureChildAge)}岁` },
    { title: '⚖️ 再次比较', desc: '未来的年龄差是多少', formula: `未来差 = ${smartFormatNumber(futureFatherAge)} - ${smartFormatNumber(futureChildAge)} = ${smartFormatNumber(futureDiff)}岁` },
    { title: '💡 发现规律', desc: '年龄差永远不变！', formula: `${smartFormatNumber(ageDiff)}岁 = ${smartFormatNumber(futureDiff)}岁 ✓` },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-600">👨👦 年龄问题</span>
        <div className="flex items-center gap-2">
          <button onClick={handlePlayPause} className="text-xs px-3 py-1 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition-colors">
            {isPlaying ? '⏸ 暂停' : '▶ 播放'}
          </button>
          <button onClick={handleReset} className="text-xs px-3 py-1 bg-gray-100 text-gray-600 rounded-full hover:bg-gray-200 transition-colors">
            🔄 重置
          </button>
        </div>
      </div>

      <div className="flex items-center justify-center gap-1">
        {steps.map((_, i) => (
          <div
            key={i}
            className={`flex-1 h-2 rounded-full transition-all duration-300 ${i <= step ? 'bg-blue-500' : 'bg-gray-200'}`}
          />
        ))}
      </div>

      <div className="p-4 bg-gradient-to-r from-blue-50 to-amber-50 rounded-xl border border-blue-200">
        <div className="text-lg font-bold text-gray-800">{steps[step].title}</div>
        <div className="text-sm text-gray-600 mt-1">{steps[step].desc}</div>
        {steps[step].formula && (
          <div className="mt-2 p-3 bg-white rounded-lg font-mono text-blue-600 text-sm border border-blue-100">
            {steps[step].formula}
          </div>
        )}
      </div>

      <div className="flex flex-col items-center">
        <svg viewBox="0 0 320 200" className="w-full max-w-sm h-auto">
          <defs>
            <linearGradient id="fatherGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={COLORS.primary[400]} />
              <stop offset="100%" stopColor={COLORS.primary[600]} />
            </linearGradient>
            <linearGradient id="childGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={COLORS.warning[400]} />
              <stop offset="100%" stopColor={COLORS.warning[600]} />
            </linearGradient>
            <linearGradient id="futureFatherGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={COLORS.primary[300]} />
              <stop offset="100%" stopColor={COLORS.primary[500]} />
            </linearGradient>
            <linearGradient id="futureChildGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={COLORS.warning[300]} />
              <stop offset="100%" stopColor={COLORS.warning[500]} />
            </linearGradient>
            <filter id="ageGlow">
              <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>

          <rect x="20" y="10" width="120" height="160" fill="#f8fafc" rx="8" stroke="#e2e8f0" strokeWidth="2" />
          <text x="80" y="28" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#374151">现在</text>

          {step >= 1 && (
            <g transform="translate(40, 40)">
              <rect x="0" y={100 - fatherAge} width="35" height={fatherAge} fill="url(#fatherGrad)" rx="4" filter={step === 1 ? 'url(#ageGlow)' : ''} />
              <text x="17.5" y={100 - fatherAge - 8} textAnchor="middle" fontSize="9" fill="#3b82f6" fontWeight="bold">父亲</text>
              <text x="17.5" y={108} textAnchor="middle" fontSize="10" fill="#374151">{smartFormatNumber(fatherAge)}岁</text>
            </g>
          )}

          {step >= 1 && (
            <g transform="translate(95, 40)">
              <rect x="0" y={100 - childAge} width="35" height={childAge} fill="url(#childGrad)" rx="4" filter={step === 1 ? 'url(#ageGlow)' : ''} />
              <text x="17.5" y={100 - childAge - 8} textAnchor="middle" fontSize="9" fill="#f59e0b" fontWeight="bold">孩子</text>
              <text x="17.5" y={108} textAnchor="middle" fontSize="10" fill="#374151">{smartFormatNumber(childAge)}岁</text>
            </g>
          )}

          {step >= 2 && (
            <g>
              <line x1="75" y1={100 - fatherAge} x2="130" y2={100 - childAge} stroke="#ef4444" strokeWidth="2.5" strokeDasharray="6,4" filter="url(#ageGlow)" />
              <text x="102" y={Math.min(100 - fatherAge, 100 - childAge) - 12} textAnchor="middle" fontSize="11" fill="#ef4444" fontWeight="bold">差 = {smartFormatNumber(ageDiff)}岁</text>
            </g>
          )}

          {step >= 3 && (
            <g>
              <path d="M140 100 L160 100" stroke="#6b7280" strokeWidth="2" markerEnd="url(#arrow)" />
              <text x="150" y="92" textAnchor="middle" fontSize="10" fill="#6b7280">+{smartFormatNumber(yearsLater)}年</text>
            </g>
          )}

          {step >= 3 && (
            <g>
              <rect x="180" y="10" width="120" height="160" fill="#f0fdf4" rx="8" stroke="#bbf7d0" strokeWidth="2" />
              <text x="240" y="28" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#166534">{smartFormatNumber(yearsLater)}年后</text>
            </g>
          )}

          {step >= 4 && (
            <g transform="translate(200, 40)">
              <rect x="0" y={100 - futureFatherAge} width="35" height={futureFatherAge} fill="url(#futureFatherGrad)" rx="4" filter="url(#ageGlow)" />
              <text x="17.5" y={100 - futureFatherAge - 8} textAnchor="middle" fontSize="9" fill="#2563eb" fontWeight="bold">父亲</text>
              <text x="17.5" y={108} textAnchor="middle" fontSize="10" fill="#374151">{smartFormatNumber(futureFatherAge)}岁</text>
            </g>
          )}

          {step >= 4 && (
            <g transform="translate(255, 40)">
              <rect x="0" y={100 - futureChildAge} width="35" height={futureChildAge} fill="url(#futureChildGrad)" rx="4" filter="url(#ageGlow)" />
              <text x="17.5" y={100 - futureChildAge - 8} textAnchor="middle" fontSize="9" fill="#d97706" fontWeight="bold">孩子</text>
              <text x="17.5" y={108} textAnchor="middle" fontSize="10" fill="#374151">{smartFormatNumber(futureChildAge)}岁</text>
            </g>
          )}

          {step >= 5 && (
            <g>
              <line x1="235" y1={100 - futureFatherAge} x2="290" y2={100 - futureChildAge} stroke="#22c55e" strokeWidth="2.5" strokeDasharray="6,4" filter="url(#ageGlow)" />
              <text x="262" y={Math.min(100 - futureFatherAge, 100 - futureChildAge) - 12} textAnchor="middle" fontSize="11" fill="#22c55e" fontWeight="bold">差 = {smartFormatNumber(futureDiff)}岁</text>
            </g>
          )}

          {step >= 5 && (
            <g transform="translate(60, 175)">
              <rect x="0" y="0" width="200" height="20" fill="#fef3c7" rx="4" />
              <text x="100" y="14" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#92400e">
                💡 规律：年龄差永远不变！
              </text>
            </g>
          )}

          <defs>
            <marker id="arrow" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto" markerUnits="strokeWidth">
              <path d="M0,0 L0,6 L9,3 z" fill="#6b7280" />
            </marker>
          </defs>
        </svg>
      </div>

      <div className="flex items-center justify-center gap-2">
        <button onClick={handlePrev} disabled={step === 0} className="px-3 py-1 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm">
          ◀ 上一步
        </button>
        <div className="flex items-center gap-1">
          {[0.5, 1, 2].map(s => (
            <button
              key={s}
              onClick={() => setSpeed(s)}
              className={`px-2 py-1 rounded text-xs transition-colors ${speed === s ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600'}`}
            >
              {s}x
            </button>
          ))}
        </div>
        <button onClick={handleNext} disabled={step === 5} className="px-3 py-1 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm">
          下一步 ▶
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3 p-4 bg-gray-50 rounded-xl">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">父亲年龄</label>
          <input type="range" min="25" max="60" value={fatherAge} onChange={(e) => onStateChange?.({ fatherAge: Math.max(Number(e.target.value), childAge + 15) })} className="w-full" />
          <span className="font-mono text-blue-600">{smartFormatNumber(fatherAge)}</span>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">孩子年龄</label>
          <input type="range" min="2" max="30" value={childAge} onChange={(e) => onStateChange?.({ childAge: Math.min(Number(e.target.value), fatherAge - 15) })} className="w-full" />
          <span className="font-mono text-amber-600">{smartFormatNumber(childAge)}</span>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">过几年</label>
          <input type="range" min="1" max="20" value={yearsLater} onChange={(e) => onStateChange?.({ yearsLater: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-green-600">{smartFormatNumber(yearsLater)}年</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
          <div className="text-xs text-blue-600">年龄差</div>
          <div className="font-mono text-xl font-bold text-blue-600">{smartFormatNumber(ageDiff)}</div>
        </div>
        <div className="p-3 bg-green-50 rounded-lg border border-green-200">
          <div className="text-xs text-green-600">父亲未来年龄</div>
          <div className="font-mono text-xl font-bold text-green-600">{smartFormatNumber(futureFatherAge)}</div>
        </div>
        <div className="p-3 bg-amber-50 rounded-lg border border-amber-200">
          <div className="text-xs text-amber-600">孩子未来年龄</div>
          <div className="font-mono text-xl font-bold text-amber-600">{smartFormatNumber(futureChildAge)}</div>
        </div>
      </div>
    </div>
  );
};

export const FractionVisualization = ({ state, onStateChange }: InteractiveVisualizationProps) => {
  const numeratorA = useMemo(() => state.numeratorA ?? 1, [state]);
  const denominatorA = useMemo(() => state.denominatorA ?? 4, [state]);
  const numeratorB = useMemo(() => state.numeratorB ?? 1, [state]);
  const denominatorB = useMemo(() => state.denominatorB ?? 2, [state]);
  const sumNumerator = useMemo(() => numeratorA * denominatorB + numeratorB * denominatorA, [numeratorA, denominatorA, numeratorB, denominatorB]);
  const sumDenominator = useMemo(() => denominatorA * denominatorB, [denominatorA, denominatorB]);
  const productNumerator = useMemo(() => numeratorA * numeratorB, [numeratorA, numeratorB]);
  const productDenominator = useMemo(() => denominatorA * denominatorB, [denominatorA, denominatorB]);

  return (
    <div className="space-y-4">
      <div className="text-center mb-4">
        <div className="text-lg font-bold text-gray-800">分数运算</div>
        <div className="text-sm text-gray-500 mt-1">{smartFormatNumber(numeratorA)}/{smartFormatNumber(denominatorA)} + {smartFormatNumber(numeratorB)}/{smartFormatNumber(denominatorB)}</div>
      </div>

      <div className="flex flex-col items-center">
        <div className="flex items-center gap-4">
          <svg viewBox="0 0 100 120" className="w-24 h-auto">
            <circle cx="50" cy="50" r="45" fill="#f3f4f6" stroke="#6b7280" strokeWidth="2" />
            {Array.from({ length: denominatorA }).map((_, i) => (
              <path
                key={i}
                d={`M 50 50 L ${50 + 45 * Math.cos(i * 2 * Math.PI / denominatorA)} ${50 + 45 * Math.sin(i * 2 * Math.PI / denominatorA)}`}
                stroke="#6b7280"
                strokeWidth="1"
              />
            ))}
            {Array.from({ length: numeratorA }).map((_, i) => (
              <path
                key={i}
                d={`M 50 50 A 45 45 0 ${i * 2 * Math.PI / denominatorA < Math.PI ? 0 : 1} 1 ${50 + 45 * Math.cos(i * 2 * Math.PI / denominatorA)} ${50 + 45 * Math.sin(i * 2 * Math.PI / denominatorA)}`}
                fill={COLORS.primary[400]}
              />
            ))}
            <text x="50" y="110" textAnchor="middle" fontSize="12" fill="#374151">
              {numeratorA}/{denominatorA}
            </text>
          </svg>

          <div className="text-2xl font-bold text-gray-600">+</div>

          <svg viewBox="0 0 100 120" className="w-24 h-auto">
            <circle cx="50" cy="50" r="45" fill="#f3f4f6" stroke="#6b7280" strokeWidth="2" />
            {Array.from({ length: denominatorB }).map((_, i) => (
              <path
                key={i}
                d={`M 50 50 L ${50 + 45 * Math.cos(i * 2 * Math.PI / denominatorB)} ${50 + 45 * Math.sin(i * 2 * Math.PI / denominatorB)}`}
                stroke="#6b7280"
                strokeWidth="1"
              />
            ))}
            {Array.from({ length: numeratorB }).map((_, i) => (
              <path
                key={i}
                d={`M 50 50 A 45 45 0 ${i * 2 * Math.PI / denominatorB < Math.PI ? 0 : 1} 1 ${50 + 45 * Math.cos(i * 2 * Math.PI / denominatorB)} ${50 + 45 * Math.sin(i * 2 * Math.PI / denominatorB)}`}
                fill={COLORS.secondary[400]}
              />
            ))}
            <text x="50" y="110" textAnchor="middle" fontSize="12" fill="#374151">
              {numeratorB}/{denominatorB}
            </text>
          </svg>

          <div className="text-2xl font-bold text-gray-600">=</div>

          <svg viewBox="0 0 100 120" className="w-24 h-auto">
            <circle cx="50" cy="50" r="45" fill="#f3f4f6" stroke="#6b7280" strokeWidth="2" />
            {Array.from({ length: sumDenominator }).map((_, i) => (
              <path
                key={i}
                d={`M 50 50 L ${50 + 45 * Math.cos(i * 2 * Math.PI / sumDenominator)} ${50 + 45 * Math.sin(i * 2 * Math.PI / sumDenominator)}`}
                stroke="#6b7280"
                strokeWidth="0.5"
              />
            ))}
            {Array.from({ length: Math.min(sumNumerator, sumDenominator) }).map((_, i) => (
              <path
                key={i}
                d={`M 50 50 A 45 45 0 ${i * 2 * Math.PI / sumDenominator < Math.PI ? 0 : 1} 1 ${50 + 45 * Math.cos(i * 2 * Math.PI / sumDenominator)} ${50 + 45 * Math.sin(i * 2 * Math.PI / sumDenominator)}`}
                fill={COLORS.accent[400]}
                opacity={sumNumerator > sumDenominator ? 0.5 : 1}
              />
            ))}
            <text x="50" y="110" textAnchor="middle" fontSize="11" fill="#374151">
              {sumNumerator}/{sumDenominator}
            </text>
          </svg>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3 p-4 bg-gray-50 rounded-xl">
        <div className="space-y-2">
          <label className="text-xs font-medium text-gray-600">分数A分子</label>
          <input type="range" min="1" max="5" value={numeratorA} onChange={(e) => onStateChange?.({ numeratorA: Math.min(Number(e.target.value), denominatorA) })} className="w-full" />
          <span className="font-mono text-blue-600">{smartFormatNumber(numeratorA)}</span>
        </div>
        <div className="space-y-2">
          <label className="text-xs font-medium text-gray-600">分数A分母</label>
          <input type="range" min="2" max="10" value={denominatorA} onChange={(e) => onStateChange?.({ denominatorA: Math.max(Number(e.target.value), numeratorA) })} className="w-full" />
          <span className="font-mono text-blue-600">{smartFormatNumber(denominatorA)}</span>
        </div>
        <div className="space-y-2">
          <label className="text-xs font-medium text-gray-600">分数B分子</label>
          <input type="range" min="1" max="5" value={numeratorB} onChange={(e) => onStateChange?.({ numeratorB: Math.min(Number(e.target.value), denominatorB) })} className="w-full" />
          <span className="font-mono text-green-600">{smartFormatNumber(numeratorB)}</span>
        </div>
        <div className="space-y-2">
          <label className="text-xs font-medium text-gray-600">分数B分母</label>
          <input type="range" min="2" max="10" value={denominatorB} onChange={(e) => onStateChange?.({ denominatorB: Math.max(Number(e.target.value), numeratorB) })} className="w-full" />
          <span className="font-mono text-green-600">{smartFormatNumber(denominatorB)}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
          <div className="text-xs text-purple-600">分数加法</div>
          <div className="font-mono text-lg font-bold text-purple-600">{smartFormatNumber(sumNumerator)}/{smartFormatNumber(sumDenominator)}</div>
        </div>
        <div className="p-3 bg-cyan-50 rounded-lg border border-cyan-200">
          <div className="text-xs text-cyan-600">分数乘法</div>
          <div className="font-mono text-lg font-bold text-cyan-600">{smartFormatNumber(productNumerator)}/{smartFormatNumber(productDenominator)}</div>
        </div>
      </div>
    </div>
  );
};

export const PercentageVisualization = ({ state, onStateChange }: InteractiveVisualizationProps) => {
  const part = useMemo(() => state.part ?? 25, [state]);
  const whole = useMemo(() => state.whole ?? 100, [state]);
  const percent = useMemo(() => (part / whole) * 100, [part, whole]);

  return (
    <div className="space-y-4">
      <div className="text-center mb-4">
        <div className="text-lg font-bold text-gray-800">百分数问题</div>
        <div className="text-sm text-gray-500 mt-1">求{smartFormatNumber(part)}是{smartFormatNumber(whole)}的百分之几</div>
      </div>

      <div className="flex flex-col items-center">
        <svg viewBox="0 0 200 200" className="w-full max-w-sm h-auto">
          <defs>
            <linearGradient id="percentGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={COLORS.info[400]} />
              <stop offset="100%" stopColor={COLORS.info[600]} />
            </linearGradient>
          </defs>

          <circle cx="100" cy="100" r="80" fill="#f3f4f6" stroke="#6b7280" strokeWidth="2" />
          
          <path
            d={`M 100 100 L 100 20 A 80 80 0 0 1 ${100 + 80 * Math.sin(percent * Math.PI / 180)} ${100 - 80 * Math.cos(percent * Math.PI / 180)} Z`}
            fill="url(#percentGrad)"
            style={{ animation: 'growPercent 1s ease-out forwards' }}
          />
          
          <circle cx="100" cy="100" r="50" fill="white" />
          
          <text x="100" y="95" textAnchor="middle" fontSize="24" fontWeight="bold" fill="#06b6d4">
            {percent.toFixed(1)}%
          </text>
          <text x="100" y="118" textAnchor="middle" fontSize="10" fill="#374151">
            {smartFormatNumber(part)} / {smartFormatNumber(whole)}
          </text>

          <style>{`
            @keyframes growPercent {
              from { d: path('M 100 100 L 100 20 A 80 80 0 0 1 100 20 Z'); }
            }
          `}</style>
        </svg>
      </div>

      <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-xl">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">部分量</label>
          <input type="range" min="1" max="100" value={part} onChange={(e) => onStateChange?.({ part: Math.min(Number(e.target.value), whole) })} className="w-full" />
          <span className="font-mono text-cyan-600">{smartFormatNumber(part)}</span>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">总量</label>
          <input type="range" min="10" max="200" value={whole} onChange={(e) => onStateChange?.({ whole: Math.max(Number(e.target.value), part) })} className="w-full" />
          <span className="font-mono text-cyan-600">{smartFormatNumber(whole)}</span>
        </div>
      </div>

      <div className="text-center p-3 bg-cyan-50 rounded-lg">
        <span className="font-mono font-bold text-cyan-600">百分数 = {smartFormatNumber(part)} ÷ {smartFormatNumber(whole)} × 100% = {percent.toFixed(1)}%</span>
      </div>
    </div>
  );
};

export const RatioVisualization = ({ state, onStateChange }: InteractiveVisualizationProps) => {
  const a = useMemo(() => state.a ?? 3, [state]);
  const b = useMemo(() => state.b ?? 6, [state]);
  const c = useMemo(() => state.c ?? 4, [state]);
  const d = useMemo(() => (b * c) / a, [a, b, c]);

  return (
    <div className="space-y-4">
      <div className="text-center mb-4">
        <div className="text-lg font-bold text-gray-800">比例问题</div>
        <div className="text-sm text-gray-500 mt-1">{smartFormatNumber(a)} : {smartFormatNumber(b)} = {smartFormatNumber(c)} : ?</div>
      </div>

      <div className="flex flex-col items-center">
        <svg viewBox="0 0 280 140" className="w-full max-w-sm h-auto">
          <defs>
            <linearGradient id="ratioAGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={COLORS.primary[400]} />
              <stop offset="100%" stopColor={COLORS.primary[600]} />
            </linearGradient>
            <linearGradient id="ratioBGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={COLORS.accent[400]} />
              <stop offset="100%" stopColor={COLORS.accent[600]} />
            </linearGradient>
          </defs>

          <text x="70" y="20" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#1f2937">外项</text>
          <text x="210" y="20" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#1f2937">内项</text>

          <g transform="translate(30, 35)">
            <rect x="0" y={80 - a * 8} width="40" height={a * 8} fill="url(#ratioAGrad)" rx="4" />
            <text x="20" y={85} textAnchor="middle" fontSize="12" fontWeight="bold" fill="#3b82f6">{smartFormatNumber(a)}</text>
          </g>

          <g transform="translate(110, 35)">
            <rect x="0" y={80 - b * 8} width="40" height={b * 8} fill="url(#ratioBGrad)" rx="4" />
            <text x="20" y={85} textAnchor="middle" fontSize="12" fontWeight="bold" fill="#a855f7">{smartFormatNumber(b)}</text>
          </g>

          <g transform="translate(190, 35)">
            <rect x="0" y={80 - c * 8} width="40" height={c * 8} fill="url(#ratioAGrad)" rx="4" />
            <text x="20" y={85} textAnchor="middle" fontSize="12" fontWeight="bold" fill="#3b82f6">{smartFormatNumber(c)}</text>
          </g>

          <g transform="translate(270, 35)">
            <rect x="0" y={80 - d * 8} width="40" height={d * 8} fill="url(#ratioBGrad)" rx="4" />
            <text x="20" y={85} textAnchor="middle" fontSize="12" fontWeight="bold" fill="#a855f7">{smartFormatNumber(d)}</text>
          </g>

          <line x1="50" y1="60" x2="290" y2="60" stroke="#6b7280" strokeWidth="1" strokeDasharray="4" />
          <text x="160" y="55" textAnchor="middle" fontSize="10" fill="#374151">a : b = c : d</text>

          <line x1="50" y1="100" x2="290" y2="100" stroke="#ef4444" strokeWidth="2" strokeDasharray="8,4" />
          <text x="160" y="115" textAnchor="middle" fontSize="11" fill="#ef4444">
            内项积 = 外项积：{smartFormatNumber(b)} × {smartFormatNumber(c)} = {smartFormatNumber(a)} × {smartFormatNumber(d)}
          </text>
        </svg>
      </div>

      <div className="grid grid-cols-3 gap-3 p-4 bg-gray-50 rounded-xl">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">外项 a</label>
          <input type="range" min="1" max="10" value={a} onChange={(e) => onStateChange?.({ a: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-blue-600">{smartFormatNumber(a)}</span>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">内项 b</label>
          <input type="range" min="1" max="15" value={b} onChange={(e) => onStateChange?.({ b: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-purple-600">{smartFormatNumber(b)}</span>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">外项 c</label>
          <input type="range" min="1" max="10" value={c} onChange={(e) => onStateChange?.({ c: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-blue-600">{smartFormatNumber(c)}</span>
        </div>
      </div>

      <div className="text-center p-3 bg-purple-50 rounded-lg">
        <span className="font-mono font-bold text-purple-600">d = (b × c) ÷ a = ({smartFormatNumber(b)} × {smartFormatNumber(c)}) ÷ {smartFormatNumber(a)} = {smartFormatNumber(d)}</span>
      </div>
    </div>
  );
};

export const ProfitLossVisualization = ({ state, onStateChange }: InteractiveVisualizationProps) => {
  const profit = useMemo(() => state.profit ?? 8, [state]);
  const loss = useMemo(() => state.loss ?? 4, [state]);
  const unit = useMemo(() => state.unit ?? 2, [state]);
  const people = useMemo(() => (profit + loss) / unit, [profit, loss, unit]);
  const item = useMemo(() => people * unit + profit, [people, unit, profit]);

  return (
    <div className="space-y-4">
      <div className="text-center mb-4">
        <div className="text-lg font-bold text-gray-800">盈亏问题</div>
        <div className="text-sm text-gray-500 mt-1">每人分{smartFormatNumber(unit)}个，余{smartFormatNumber(profit)}个；每人分{smartFormatNumber(unit + 1)}个，少{smartFormatNumber(loss)}个</div>
      </div>

      <div className="flex flex-col items-center">
        <svg viewBox="0 0 280 160" className="w-full max-w-sm h-auto">
          <defs>
            <linearGradient id="profitGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={COLORS.secondary[400]} />
              <stop offset="100%" stopColor={COLORS.secondary[600]} />
            </linearGradient>
            <linearGradient id="lossGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={COLORS.danger[400]} />
              <stop offset="100%" stopColor={COLORS.danger[600]} />
            </linearGradient>
          </defs>

          <text x="140" y="20" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#1f2937">分配方案对比</text>

          <g transform="translate(30, 40)">
            {Array.from({ length: Math.min(people, 8) }).map((_, i) => (
              <rect
                key={i}
                x={i * 28}
                y="0"
                width="24"
                height={unit * 8}
                fill={COLORS.primary[400]}
                rx="4"
              />
            ))}
            <rect
              x={Math.min(people, 8) * 28 + 10}
              y="0"
              width="24"
              height={profit * 4}
              fill="url(#profitGrad)"
              rx="4"
            />
            <text x={Math.min(people, 8) * 28 + 22} y={profit * 4 + 20} textAnchor="middle" fontSize="10" fill="#22c55e">盈余{smartFormatNumber(profit)}</text>
            <text x="60" y={unit * 8 + 30} textAnchor="middle" fontSize="11" fill="#374151">方案一：每人{smartFormatNumber(unit)}个</text>
          </g>

          <g transform="translate(30, 95)">
            {Array.from({ length: Math.min(people, 8) }).map((_, i) => (
              <rect
                key={i}
                x={i * 28}
                y="0"
                width="24"
                height={(unit + 1) * 8}
                fill={COLORS.accent[400]}
                rx="4"
              />
            ))}
            <rect
              x={Math.min(people, 8) * 28 + 10}
              y="0"
              width="24"
              height={loss * 4}
              fill="url(#lossGrad)"
              rx="4"
            />
            <text x={Math.min(people, 8) * 28 + 22} y={loss * 4 + 20} textAnchor="middle" fontSize="10" fill="#ef4444">缺少{smartFormatNumber(loss)}</text>
            <text x="60" y={(unit + 1) * 8 + 30} textAnchor="middle" fontSize="11" fill="#374151">方案二：每人{smartFormatNumber(unit + 1)}个</text>
          </g>
        </svg>
      </div>

      <div className="grid grid-cols-3 gap-3 p-4 bg-gray-50 rounded-xl">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">盈余</label>
          <input type="range" min="2" max="20" value={profit} onChange={(e) => onStateChange?.({ profit: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-green-600">{smartFormatNumber(profit)}</span>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">亏损</label>
          <input type="range" min="2" max="15" value={loss} onChange={(e) => onStateChange?.({ loss: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-red-600">{smartFormatNumber(loss)}</span>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">分配差</label>
          <input type="range" min="1" max="5" value={unit} onChange={(e) => onStateChange?.({ unit: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-blue-600">{smartFormatNumber(unit)}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
          <div className="text-xs text-blue-600">人数</div>
          <div className="font-mono text-xl font-bold text-blue-600">{smartFormatNumber(people)}</div>
        </div>
        <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
          <div className="text-xs text-purple-600">物品总数</div>
          <div className="font-mono text-xl font-bold text-purple-600">{smartFormatNumber(item)}</div>
        </div>
      </div>
    </div>
  );
};

export const ReductionVisualization = ({ state, onStateChange }: InteractiveVisualizationProps) => {
  const result = useMemo(() => state.result ?? 10, [state]);
  const add = useMemo(() => state.add ?? 2, [state]);
  const subtract = useMemo(() => state.subtract ?? 3, [state]);
  const multiply = useMemo(() => state.multiply ?? 2, [state]);
  const divide = useMemo(() => state.divide ?? 2, [state]);
  const original = useMemo(() => ((result * divide / multiply) - add + subtract), [result, divide, multiply, add, subtract]);

  const steps = useMemo(() => [
    { label: '结果', value: result, color: '#1f2937' },
    { label: '×除', value: result * divide, color: '#06b6d4' },
    { label: '÷乘', value: result * divide / multiply, color: '#f59e0b' },
    { label: '-加', value: (result * divide / multiply) - add, color: '#ef4444' },
    { label: '+减', value: ((result * divide / multiply) - add + subtract), color: '#22c55e' },
  ], [result, divide, multiply, add, subtract]);

  return (
    <div className="space-y-4">
      <div className="text-center mb-4">
        <div className="text-lg font-bold text-gray-800">还原问题</div>
        <div className="text-sm text-gray-500 mt-1">从结果反向推算原数：结果={smartFormatNumber(result)}</div>
      </div>

      <div className="flex flex-col items-center">
        <svg viewBox="0 0 300 140" className="w-full max-w-sm h-auto">
          {steps.map((step, i) => (
            <g key={i} transform={`translate(${30 + i * 54}, 20)`}>
              <circle cx="25" cy="50" r="22" fill={step.color} opacity={0.2} />
              <circle cx="25" cy="50" r="22" stroke={step.color} strokeWidth="2" fill="none" />
              <text x="25" y="47" textAnchor="middle" fontSize="14" fontWeight="bold" fill={step.color}>
                {smartFormatNumber(Math.round(step.value))}
              </text>
              <text x="25" y="75" textAnchor="middle" fontSize="9" fill="#374151">{step.label}</text>
              {i < steps.length - 1 && (
                <path
                  d={`M 47 50 L 61 50`}
                  stroke="#6b7280"
                  strokeWidth="2"
                  markerEnd="url(#arrow)"
                />
              )}
            </g>
          ))}
          
          <defs>
            <marker id="arrow" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
              <polygon points="0 0, 10 3.5, 0 7" fill="#374151" />
            </marker>
          </defs>
        </svg>
      </div>

      <div className="grid grid-cols-5 gap-2 p-4 bg-gray-50 rounded-xl">
        <div className="space-y-1">
          <label className="text-xs font-medium text-gray-600">结果</label>
          <input type="range" min="5" max="50" value={result} onChange={(e) => onStateChange?.({ result: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-gray-600">{smartFormatNumber(result)}</span>
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-gray-600">加</label>
          <input type="range" min="1" max="10" value={add} onChange={(e) => onStateChange?.({ add: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-red-600">{smartFormatNumber(add)}</span>
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-gray-600">减</label>
          <input type="range" min="1" max="10" value={subtract} onChange={(e) => onStateChange?.({ subtract: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-green-600">{smartFormatNumber(subtract)}</span>
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-gray-600">乘</label>
          <input type="range" min="2" max="5" value={multiply} onChange={(e) => onStateChange?.({ multiply: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-amber-600">{smartFormatNumber(multiply)}</span>
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-gray-600">除</label>
          <input type="range" min="2" max="5" value={divide} onChange={(e) => onStateChange?.({ divide: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-cyan-600">{smartFormatNumber(divide)}</span>
        </div>
      </div>

      <div className="text-center p-3 bg-green-50 rounded-lg">
        <span className="font-mono font-bold text-green-600">原数 = (({smartFormatNumber(result)} × {smartFormatNumber(divide)} ÷ {smartFormatNumber(multiply)}) - {smartFormatNumber(add)} + {smartFormatNumber(subtract)}) = {smartFormatNumber(Math.round(original))}</span>
      </div>
    </div>
  );
};

export const ShareVisualization = ({ state, onStateChange }: InteractiveVisualizationProps) => {
  const total = useMemo(() => state.total ?? 24, [state]);
  const share = useMemo(() => state.share ?? 6, [state]);
  const count = useMemo(() => total / share, [total, share]);

  return (
    <div className="space-y-4">
      <div className="text-center mb-4">
        <div className="text-lg font-bold text-gray-800">份数问题</div>
        <div className="text-sm text-gray-500 mt-1">总数{smartFormatNumber(total)}，每份{smartFormatNumber(share)}个，能分几份</div>
      </div>

      <div className="flex flex-col items-center">
        <svg viewBox="0 0 280 120" className="w-full max-w-sm h-auto">
          <defs>
            <linearGradient id="shareGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={COLORS.primary[400]} />
              <stop offset="100%" stopColor={COLORS.primary[600]} />
            </linearGradient>
          </defs>

          <text x="140" y="20" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#1f2937">总数：{smartFormatNumber(total)}</text>

          <g transform="translate(30, 35)">
            {Array.from({ length: count }).map((_, i) => (
              <g key={i} transform={`translate(${i * 50}, 0)`}>
                <rect
                  x="0"
                  y="0"
                  width="40"
                  height="40"
                  fill="#f3f4f6"
                  stroke="#6b7280"
                  strokeWidth="2"
                  rx="6"
                />
                {Array.from({ length: Math.min(share, 6) }).map((_, j) => (
                  <circle
                    key={j}
                    cx={8 + (j % 3) * 12}
                    cy={8 + Math.floor(j / 3) * 12}
                    r="5"
                    fill="url(#shareGrad)"
                  />
                ))}
                <text x="20" y="60" textAnchor="middle" fontSize="10" fill="#374151">第{i + 1}份</text>
              </g>
            ))}
          </g>

          <text x="140" y="100" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#22c55e">
            份数 = {smartFormatNumber(total)} ÷ {smartFormatNumber(share)} = {smartFormatNumber(count)}
          </text>
        </svg>
      </div>

      <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-xl">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">总数</label>
          <input type="range" min="10" max="60" value={total} onChange={(e) => onStateChange?.({ total: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-blue-600">{smartFormatNumber(total)}</span>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">每份数</label>
          <input type="range" min="2" max="12" value={share} onChange={(e) => onStateChange?.({ share: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-green-600">{smartFormatNumber(share)}</span>
        </div>
      </div>

      <div className="text-center p-3 bg-green-50 rounded-lg">
        <span className="font-mono font-bold text-green-600">份数 = {smartFormatNumber(total)} ÷ {smartFormatNumber(share)} = {smartFormatNumber(count)}</span>
      </div>
    </div>
  );
};

export const InclusionExclusionVisualization = ({ state, onStateChange }: InteractiveVisualizationProps) => {
  const setA = useMemo(() => state.setA ?? 15, [state]);
  const setB = useMemo(() => state.setB ?? 12, [state]);
  const overlap = useMemo(() => state.overlap ?? 5, [state]);
  const union = useMemo(() => setA + setB - overlap, [setA, setB, overlap]);

  return (
    <div className="space-y-4">
      <div className="text-center mb-4">
        <div className="text-lg font-bold text-gray-800">容斥原理</div>
        <div className="text-sm text-gray-500 mt-1">集合A={smartFormatNumber(setA)}，集合B={smartFormatNumber(setB)}，交集={smartFormatNumber(overlap)}</div>
      </div>

      <div className="flex flex-col items-center">
        <svg viewBox="0 0 220 140" className="w-full max-w-sm h-auto">
          <defs>
            <linearGradient id="setAGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={COLORS.primary[400]} stopOpacity="0.6" />
              <stop offset="100%" stopColor={COLORS.primary[600]} stopOpacity="0.6" />
            </linearGradient>
            <linearGradient id="setBGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={COLORS.accent[400]} stopOpacity="0.6" />
              <stop offset="100%" stopColor={COLORS.accent[600]} stopOpacity="0.6" />
            </linearGradient>
          </defs>

          <ellipse cx="80" cy="70" rx="55" ry="40" fill="url(#setAGrad)" stroke={COLORS.primary[600]} strokeWidth="2" />
          <ellipse cx="140" cy="70" rx="55" ry="40" fill="url(#setBGrad)" stroke={COLORS.accent[600]} strokeWidth="2" />

          <text x="40" y="70" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#3b82f6">A={smartFormatNumber(setA)}</text>
          <text x="180" y="70" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#a855f7">B={smartFormatNumber(setB)}</text>
          <text x="110" y="70" textAnchor="middle" fontSize="16" fontWeight="bold" fill="#f59e0b">A∩B={smartFormatNumber(overlap)}</text>

          <text x="110" y="125" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#22c55e">
            A∪B = {smartFormatNumber(setA)} + {smartFormatNumber(setB)} - {smartFormatNumber(overlap)} = {smartFormatNumber(union)}
          </text>
        </svg>
      </div>

      <div className="grid grid-cols-3 gap-3 p-4 bg-gray-50 rounded-xl">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">集合A</label>
          <input type="range" min="5" max="30" value={setA} onChange={(e) => onStateChange?.({ setA: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-blue-600">{smartFormatNumber(setA)}</span>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">集合B</label>
          <input type="range" min="5" max="30" value={setB} onChange={(e) => onStateChange?.({ setB: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-purple-600">{smartFormatNumber(setB)}</span>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">交集</label>
          <input type="range" min="0" max="10" value={overlap} onChange={(e) => onStateChange?.({ overlap: Math.min(Number(e.target.value), Math.min(setA, setB)) })} className="w-full" />
          <span className="font-mono text-amber-600">{smartFormatNumber(overlap)}</span>
        </div>
      </div>

      <div className="text-center p-3 bg-green-50 rounded-lg">
        <span className="font-mono font-bold text-green-600">并集 = A + B - A∩B = {smartFormatNumber(setA)} + {smartFormatNumber(setB)} - {smartFormatNumber(overlap)} = {smartFormatNumber(union)}</span>
      </div>
    </div>
  );
};

export const DrawerVisualization = ({ state, onStateChange }: InteractiveVisualizationProps) => {
  const items = useMemo(() => state.items ?? 10, [state]);
  const drawers = useMemo(() => state.drawers ?? 3, [state]);
  const min = useMemo(() => Math.floor(items / drawers), [items, drawers]);
  const max = useMemo(() => min + (items % drawers > 0 ? 1 : 0), [min, items, drawers]);

  return (
    <div className="space-y-4">
      <div className="text-center mb-4">
        <div className="text-lg font-bold text-gray-800">抽屉原理</div>
        <div className="text-sm text-gray-500 mt-1">{smartFormatNumber(items)}个物品放入{smartFormatNumber(drawers)}个抽屉</div>
      </div>

      <div className="flex flex-col items-center">
        <svg viewBox="0 0 280 160" className="w-full max-w-sm h-auto">
          <defs>
            <linearGradient id="drawerGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={COLORS.info[400]} />
              <stop offset="100%" stopColor={COLORS.info[600]} />
            </linearGradient>
          </defs>

          <text x="140" y="20" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#1f2937">物品分配示意</text>

          {Array.from({ length: drawers }).map((_, i) => {
            const inDrawer = i < items % drawers ? max : min;
            return (
              <g key={i} transform={`translate(${40 + i * 55}, 40)`}>
                <rect x="0" y="0" width="45" height="80" fill="#f3f4f6" stroke="#6b7280" strokeWidth="2" rx="4" />
                <rect x="0" y="0" width="45" height="15" fill="#d1d5db" rx="4" />
                
                {Array.from({ length: inDrawer }).map((_, j) => (
                  <circle
                    key={j}
                    cx="22"
                    cy={20 + j * 15}
                    r="6"
                    fill="url(#drawerGrad)"
                  />
                ))}
                
                <text x="22" y="100" textAnchor="middle" fontSize="10" fill="#374151">抽屉{i + 1}</text>
                <text x="22" y="115" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#06b6d4">{smartFormatNumber(inDrawer)}个</text>
              </g>
            );
          })}

          <text x="140" y="145" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#ef4444">
            至少有一个抽屉有 {smartFormatNumber(max)} 个物品
          </text>
        </svg>
      </div>

      <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-xl">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">物品数</label>
          <input type="range" min="5" max="30" value={items} onChange={(e) => onStateChange?.({ items: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-cyan-600">{smartFormatNumber(items)}</span>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">抽屉数</label>
          <input type="range" min="2" max="6" value={drawers} onChange={(e) => onStateChange?.({ drawers: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-cyan-600">{smartFormatNumber(drawers)}</span>
        </div>
      </div>

      <div className="text-center p-3 bg-red-50 rounded-lg">
        <span className="font-mono font-bold text-red-600">至少有一个抽屉 ≥ {smartFormatNumber(max)} 个物品</span>
      </div>
    </div>
  );
};

export const BoatStreamVisualization = ({ state, onStateChange }: InteractiveVisualizationProps) => {
  const boatSpeed = useMemo(() => state.boatSpeed ?? 20, [state]);
  const streamSpeed = useMemo(() => state.streamSpeed ?? 5, [state]);
  const distance = useMemo(() => state.distance ?? 100, [state]);
  const upTime = useMemo(() => distance / (boatSpeed - streamSpeed), [distance, boatSpeed, streamSpeed]);
  const downTime = useMemo(() => distance / (boatSpeed + streamSpeed), [distance, boatSpeed, streamSpeed]);

  return (
    <div className="space-y-4">
      <div className="text-center mb-4">
        <div className="text-lg font-bold text-gray-800">流水行船问题</div>
        <div className="text-sm text-gray-500 mt-1">船速{smartFormatNumber(boatSpeed)}km/h，水流{smartFormatNumber(streamSpeed)}km/h，距离{smartFormatNumber(distance)}km</div>
      </div>

      <div className="flex flex-col items-center">
        <svg viewBox="0 0 280 140" className="w-full max-w-sm h-auto">
          <defs>
            <linearGradient id="waterGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={COLORS.info[300]} />
              <stop offset="100%" stopColor={COLORS.info[500]} />
            </linearGradient>
          </defs>

          <rect x="10" y="30" width="260" height="80" fill="url(#waterGrad)" opacity="0.3" />
          
          {Array.from({ length: 13 }).map((_, i) => (
            <line key={i} x1={10 + i * 20} y1="30" x2={10 + i * 20} y2="110" stroke="#06b6d4" strokeWidth="1" opacity="0.5" />
          ))}

          <g transform="translate(30, 55)">
            <path d="M 0 15 L 25 0 L 50 15 Z" fill={COLORS.primary[500]} />
            <rect x="15" y="15" width="20" height="20" fill={COLORS.primary[600]} />
            <text x="25" y="95" textAnchor="middle" fontSize="10" fill="#3b82f6">顺流</text>
            <text x="25" y="110" textAnchor="middle" fontSize="9" fill="#3b82f6">{smartFormatNumber(boatSpeed + streamSpeed)}km/h</text>
          </g>

          <g transform="translate(180, 55)">
            <path d="M 0 15 L 25 0 L 50 15 Z" fill={COLORS.danger[500]} />
            <rect x="15" y="15" width="20" height="20" fill={COLORS.danger[600]} />
            <text x="25" y="95" textAnchor="middle" fontSize="10" fill="#ef4444">逆流</text>
            <text x="25" y="110" textAnchor="middle" fontSize="9" fill="#ef4444">{smartFormatNumber(boatSpeed - streamSpeed)}km/h</text>
          </g>

          <text x="140" y="20" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#1f2937">距离：{smartFormatNumber(distance)} km</text>
        </svg>
      </div>

      <div className="grid grid-cols-3 gap-3 p-4 bg-gray-50 rounded-xl">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">船速</label>
          <input type="range" min="10" max="50" value={boatSpeed} onChange={(e) => onStateChange?.({ boatSpeed: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-blue-600">{smartFormatNumber(boatSpeed)}</span>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">水速</label>
          <input type="range" min="1" max="15" value={streamSpeed} onChange={(e) => onStateChange?.({ streamSpeed: Math.min(Number(e.target.value), boatSpeed - 1) })} className="w-full" />
          <span className="font-mono text-cyan-600">{smartFormatNumber(streamSpeed)}</span>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">距离</label>
          <input type="range" min="50" max="200" value={distance} onChange={(e) => onStateChange?.({ distance: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-gray-600">{smartFormatNumber(distance)}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
          <div className="text-xs text-blue-600">顺流时间</div>
          <div className="font-mono text-xl font-bold text-blue-600">{upTime.toFixed(1)}小时</div>
        </div>
        <div className="p-3 bg-red-50 rounded-lg border border-red-200">
          <div className="text-xs text-red-600">逆流时间</div>
          <div className="font-mono text-xl font-bold text-red-600">{downTime.toFixed(1)}小时</div>
        </div>
      </div>
    </div>
  );
};

export const ClockVisualization = ({ state, onStateChange }: InteractiveVisualizationProps) => {
  const hour = useMemo(() => state.hour ?? 3, [state]);
  const minute = useMemo(() => state.minute ?? 0, [state]);
  const hourAngle = useMemo(() => (hour % 12) * 30 + minute * 0.5, [hour, minute]);
  const minuteAngle = useMemo(() => minute * 6, [minute]);

  return (
    <div className="space-y-4">
      <div className="text-center mb-4">
        <div className="text-lg font-bold text-gray-800">钟表问题</div>
        <div className="text-sm text-gray-500 mt-1">{smartFormatNumber(hour)}时{smartFormatNumber(minute)}分的时针分针夹角</div>
      </div>

      <div className="flex flex-col items-center">
        <svg viewBox="0 0 200 200" className="w-full max-w-xs h-auto">
          <circle cx="100" cy="100" r="90" fill="white" stroke="#1f2937" strokeWidth="3" />
          
          {Array.from({ length: 12 }).map((_, i) => {
            const angle = (i * 30 - 90) * Math.PI / 180;
            const x1 = 100 + 75 * Math.cos(angle);
            const y1 = 100 + 75 * Math.sin(angle);
            const x2 = 100 + 82 * Math.cos(angle);
            const y2 = 100 + 82 * Math.sin(angle);
            return (
              <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#1f2937" strokeWidth="2" />
            );
          })}

          {Array.from({ length: 60 }).map((_, i) => {
            const angle = (i * 6 - 90) * Math.PI / 180;
            const x1 = 100 + 80 * Math.cos(angle);
            const y1 = 100 + 80 * Math.sin(angle);
            const x2 = 100 + 84 * Math.cos(angle);
            const y2 = 100 + 84 * Math.sin(angle);
            return (
              <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#9ca3af" strokeWidth="1" />
            );
          })}

          <g transform={`rotate(${hourAngle}, 100, 100)`}>
            <line x1="100" y1="100" x2="100" y2="55" stroke="#1f2937" strokeWidth="4" />
          </g>

          <g transform={`rotate(${minuteAngle}, 100, 100)`}>
            <line x1="100" y1="100" x2="100" y2="40" stroke="#ef4444" strokeWidth="2" />
          </g>

          <circle cx="100" cy="100" r="5" fill="#1f2937" />
        </svg>
      </div>

      <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-xl">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">小时</label>
          <input type="range" min="0" max="12" value={hour} onChange={(e) => onStateChange?.({ hour: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-gray-600">{smartFormatNumber(hour)}时</span>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">分钟</label>
          <input type="range" min="0" max="59" value={minute} onChange={(e) => onStateChange?.({ minute: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-gray-600">{smartFormatNumber(minute)}分</span>
        </div>
      </div>

      <div className="text-center p-3 bg-amber-50 rounded-lg">
        <span className="font-mono font-bold text-amber-600">时针角度={hourAngle.toFixed(1)}°，分针角度={minuteAngle.toFixed(1)}°，夹角={Math.abs(hourAngle - minuteAngle).toFixed(1)}°</span>
      </div>
    </div>
  );
};

export const MatrixVisualization = ({ state, onStateChange }: InteractiveVisualizationProps) => {
  const side = useMemo(() => state.side ?? 5, [state]);
  const perimeter = useMemo(() => side * 4 - 4, [side]);
  const total = useMemo(() => side * side, [side]);
  const inner = useMemo(() => (side - 2) * (side - 2), [side]);

  return (
    <div className="space-y-4">
      <div className="text-center mb-4">
        <div className="text-lg font-bold text-gray-800">方阵问题</div>
        <div className="text-sm text-gray-500 mt-1">{smartFormatNumber(side)}×{smartFormatNumber(side)}的实心方阵</div>
      </div>

      <div className="flex flex-col items-center">
        <svg viewBox="0 0 200 200" className="w-full max-w-sm h-auto">
          <defs>
            <linearGradient id="matrixPerimeterGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={COLORS.primary[400]} />
              <stop offset="100%" stopColor={COLORS.primary[600]} />
            </linearGradient>
            <linearGradient id="matrixInnerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={COLORS.accent[300]} />
              <stop offset="100%" stopColor={COLORS.accent[400]} />
            </linearGradient>
          </defs>

          {Array.from({ length: side }).map((_, i) =>
            Array.from({ length: side }).map((_, j) => {
              const isPerimeter = i === 0 || i === side - 1 || j === 0 || j === side - 1;
              return (
                <rect
                  key={`${i}-${j}`}
                  x={20 + j * 30}
                  y={20 + i * 30}
                  width="25"
                  height="25"
                  fill={isPerimeter ? "url(#matrixPerimeterGrad)" : "url(#matrixInnerGrad)"}
                  rx="3"
                  stroke="#1f2937"
                  strokeWidth="1"
                />
              );
            })
          )}

          <text x="100" y="185" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#1f2937">
            {smartFormatNumber(side)} × {smartFormatNumber(side)} 方阵
          </text>
        </svg>
      </div>

      <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-xl">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">边长</label>
          <input type="range" min="3" max="8" value={side} onChange={(e) => onStateChange?.({ side: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-blue-600">{smartFormatNumber(side)}</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
          <div className="text-xs text-blue-600">总人数</div>
          <div className="font-mono text-xl font-bold text-blue-600">{smartFormatNumber(total)}</div>
        </div>
        <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
          <div className="text-xs text-purple-600">最外层</div>
          <div className="font-mono text-xl font-bold text-purple-600">{smartFormatNumber(perimeter)}</div>
        </div>
        <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
          <div className="text-xs text-gray-600">内层人数</div>
          <div className="font-mono text-xl font-bold text-gray-600">{smartFormatNumber(inner)}</div>
        </div>
      </div>
    </div>
  );
};

export const ProjectVisualization = ({ state, onStateChange }: InteractiveVisualizationProps) => {
  const aDays = useMemo(() => state.aDays ?? 10, [state]);
  const bDays = useMemo(() => state.bDays ?? 15, [state]);
  const cDays = useMemo(() => state.cDays ?? 20, [state]);
  
  const aRate = useMemo(() => 1 / aDays, [aDays]);
  const bRate = useMemo(() => 1 / bDays, [bDays]);
  const cRate = useMemo(() => 1 / cDays, [cDays]);
  const totalRate = useMemo(() => aRate + bRate + cRate, [aRate, bRate, cRate]);
  const totalDays = useMemo(() => 1 / totalRate, [totalRate]);

  return (
    <div className="space-y-4">
      <div className="text-center mb-4">
        <div className="text-lg font-bold text-gray-800">工程问题</div>
        <div className="text-sm text-gray-500 mt-1">甲单独做{smartFormatNumber(aDays)}天，乙单独做{smartFormatNumber(bDays)}天，丙单独做{smartFormatNumber(cDays)}天</div>
      </div>

      <div className="flex flex-col items-center">
        <svg viewBox="0 0 280 160" className="w-full max-w-sm h-auto">
          <defs>
            <linearGradient id="projectAGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={COLORS.primary[400]} />
              <stop offset="100%" stopColor={COLORS.primary[600]} />
            </linearGradient>
            <linearGradient id="projectBGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={COLORS.accent[400]} />
              <stop offset="100%" stopColor={COLORS.accent[600]} />
            </linearGradient>
            <linearGradient id="projectCGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={COLORS.info[400]} />
              <stop offset="100%" stopColor={COLORS.info[600]} />
            </linearGradient>
          </defs>

          <text x="140" y="20" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#1f2937">工作效率对比</text>

          <g transform="translate(30, 40)">
            <rect x="0" y={80 - aRate * 400} width="60" height={aRate * 400} fill="url(#projectAGrad)" rx="4" />
            <text x="30" y="95" textAnchor="middle" fontSize="11" fill="#3b82f6">甲</text>
            <text x="30" y="110" textAnchor="middle" fontSize="9" fill="#3b82f6">1/{smartFormatNumber(aDays)}/天</text>
          </g>

          <g transform="translate(110, 40)">
            <rect x="0" y={80 - bRate * 400} width="60" height={bRate * 400} fill="url(#projectBGrad)" rx="4" />
            <text x="30" y="95" textAnchor="middle" fontSize="11" fill="#a855f7">乙</text>
            <text x="30" y="110" textAnchor="middle" fontSize="9" fill="#a855f7">1/{smartFormatNumber(bDays)}/天</text>
          </g>

          <g transform="translate(190, 40)">
            <rect x="0" y={80 - cRate * 400} width="60" height={cRate * 400} fill="url(#projectCGrad)" rx="4" />
            <text x="30" y="95" textAnchor="middle" fontSize="11" fill="#06b6d4">丙</text>
            <text x="30" y="110" textAnchor="middle" fontSize="9" fill="#06b6d4">1/{smartFormatNumber(cDays)}/天</text>
          </g>

          <line x1="30" y1="125" x2="250" y2="125" stroke="#6b7280" strokeWidth="1" />
          <rect x="30" y={125 - totalRate * 200} width="220" height={totalRate * 200} fill="#22c55e" opacity="0.5" rx="4" />
          <text x="140" y="155" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#22c55e">
            合作效率 = 1/{smartFormatNumber(Number(totalDays.toFixed(1)))}/天
          </text>
        </svg>
      </div>

      <div className="grid grid-cols-3 gap-3 p-4 bg-gray-50 rounded-xl">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">甲单独做</label>
          <input type="range" min="5" max="20" value={aDays} onChange={(e) => onStateChange?.({ aDays: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-blue-600">{smartFormatNumber(aDays)}天</span>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">乙单独做</label>
          <input type="range" min="5" max="25" value={bDays} onChange={(e) => onStateChange?.({ bDays: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-purple-600">{smartFormatNumber(bDays)}天</span>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">丙单独做</label>
          <input type="range" min="5" max="30" value={cDays} onChange={(e) => onStateChange?.({ cDays: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-cyan-600">{smartFormatNumber(cDays)}天</span>
        </div>
      </div>

      <div className="text-center p-3 bg-green-50 rounded-lg">
        <span className="font-mono font-bold text-green-600">合作天数 = 1 ÷ (1/{smartFormatNumber(aDays)} + 1/{smartFormatNumber(bDays)} + 1/{smartFormatNumber(cDays)}) = {totalDays.toFixed(1)}天</span>
      </div>
    </div>
  );
};

export const TrainBridgeVisualization = ({ state, onStateChange }: InteractiveVisualizationProps) => {
  const trainLength = useMemo(() => state.trainLength ?? 200, [state]);
  const bridgeLength = useMemo(() => state.bridgeLength ?? 800, [state]);
  const speed = useMemo(() => state.speed ?? 30, [state]);

  const totalDistance = useMemo(() => trainLength + bridgeLength, [trainLength, bridgeLength]);
  const totalTime = useMemo(() => totalDistance / speed, [totalDistance, speed]);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentPosition, setCurrentPosition] = useState(0);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [trainStyle, setTrainStyle] = useState<'hexie' | 'fuxing' | 'tech'>('hexie');

  useEffect(() => {
    let animationId: number;
    let lastTime = 0;

    const animate = (timestamp: number) => {
      if (!isPlaying) return;
      if (!lastTime) lastTime = timestamp;
      const deltaTime = (timestamp - lastTime) / 1000;
      lastTime = timestamp;

      setCurrentPosition(prev => {
        const newPos = prev + speed * deltaTime;
        if (newPos >= totalDistance) {
          setIsPlaying(false);
          return totalDistance;
        }
        return newPos;
      });

      setElapsedTime(prev => prev + deltaTime);
      animationId = requestAnimationFrame(animate);
    };

    if (isPlaying) {
      animationId = requestAnimationFrame(animate);
    }

    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, [isPlaying, speed, totalDistance]);

  useEffect(() => {
    setCurrentPosition(0);
    setElapsedTime(0);
    setIsPlaying(false);
  }, [trainLength, bridgeLength, speed]);

  const handlePlayPause = () => setIsPlaying(p => !p);
  const handleReset = () => {
    setCurrentPosition(0);
    setElapsedTime(0);
    setIsPlaying(false);
  };

  const progress = useMemo(() => (currentPosition / totalDistance) * 100, [currentPosition, totalDistance]);
  const remainingDistance = useMemo(() => totalDistance - currentPosition, [currentPosition, totalDistance]);
  const remainingTime = useMemo(() => totalTime - elapsedTime, [totalTime, elapsedTime]);

  const trainX = useMemo(() => currentPosition * 0.22 - trainLength * 0.22, [currentPosition, trainLength]);
  const scaleFactor = useMemo(() => 0.22, []);

  const trainStyles = {
    hexie: {
      name: '和谐号',
      desc: '经典蓝白配色，流线型设计',
      bodyGrad: 'url(#hexieBodyGrad)',
      frontGrad: 'url(#hexieFrontGrad)',
      stripeGrad: 'url(#hexieStripeGrad)',
      windowColor: '#1e40af',
      windowGlow: '#60a5fa',
      roofColor: '#1e40af',
      stripeColor: '#3b82f6',
    },
    fuxing: {
      name: '复兴号',
      desc: '现代金红配色，科技感设计',
      bodyGrad: 'url(#fuxingBodyGrad)',
      frontGrad: 'url(#fuxingFrontGrad)',
      stripeGrad: 'url(#fuxingStripeGrad)',
      windowColor: '#1f2937',
      windowGlow: '#fbbf24',
      roofColor: '#dc2626',
      stripeColor: '#f59e0b',
    },
    tech: {
      name: '科技号',
      desc: '未来银灰配色，科幻感设计',
      bodyGrad: 'url(#techBodyGrad)',
      frontGrad: 'url(#techFrontGrad)',
      stripeGrad: 'url(#techStripeGrad)',
      windowColor: '#0ea5e9',
      windowGlow: '#22d3ee',
      roofColor: '#334155',
      stripeColor: '#06b6d4',
    },
  };

  const renderTrain = () => {
    const style = trainStyles[trainStyle];
    const carHeight = 26;
    const wheelRadius = 5;
    const totalTrainWidth = trainLength * scaleFactor;
    
    return (
      <g transform={`translate(${trainX}, 86)`}>
        <g filter={isPlaying ? 'url(#smoke)' : ''}>
          <ellipse cx="8" cy="-25" rx="5" ry="3" fill="#a1a1aa" opacity={isPlaying ? 0.4 : 0} />
          <ellipse cx="5" cy="-32" rx="4" ry="3" fill="#a1a1aa" opacity={isPlaying ? 0.3 : 0} />
          <ellipse cx="10" cy="-38" rx="3" ry="2" fill="#a1a1aa" opacity={isPlaying ? 0.2 : 0} />
        </g>
        
        <ellipse cx="0" cy="0" rx="18" ry="13" fill={style.frontGrad} />
        <ellipse cx="0" cy="-5" rx="14" ry="7" fill="#FFFFFF" opacity="0.4" />
        
        <path d="M15,-14 Q20,-8 18,-4 L18,4 Q20,8 15,14 L12,14 L12,-14 Z" fill={style.bodyGrad} />
        
        <rect x="12" y="-14" width={totalTrainWidth - 18} height="28" fill={style.bodyGrad} rx="3" />
        
        <rect x="12" y="-16" width={totalTrainWidth - 18} height="4" fill={style.roofColor} rx="2" />
        
        <rect x="12" y="-4" width={totalTrainWidth - 18} height="3" fill={style.stripeGrad} />
        
        <rect x="-2" y="-10" width="10" height="8" fill={style.windowColor} opacity="0.9" rx="1" />
        <rect x="-1" y="-9" width="6" height="4" fill={style.windowGlow} opacity="0.5" />
        
        <rect x="-3" y="-3" width="6" height="4" fill="#fbbf24" rx="1" />
        
        <rect x="20" y="-9" width="8" height="10" fill={style.windowColor} opacity="0.9" rx="1" />
        <rect x="30" y="-9" width="8" height="10" fill={style.windowColor} opacity="0.9" rx="1" />
        <rect x="40" y="-9" width="8" height="10" fill={style.windowColor} opacity="0.9" rx="1" />
        
        {Array.from({ length: Math.floor((totalTrainWidth - 50) / 20) }).map((_, i) => (
          <g key={i} transform={`translate(${52 + i * 20}, 0)`}>
            <rect x="0" y="-9" width="8" height="10" fill={style.windowColor} opacity="0.9" rx="1" />
            <rect x="1" y="-8" width="6" height="4" fill={style.windowGlow} opacity="0.4" />
          </g>
        ))}
        
        {Array.from({ length: Math.floor(totalTrainWidth / 22) + 1 }).map((_, i) => (
          <g key={i}>
            <ellipse cx={i * 22} cy={carHeight / 2 + wheelRadius + 2} rx="6" ry="wheelRadius" fill="#1f2937" />
            <ellipse cx={i * 22} cy={carHeight / 2 + wheelRadius + 2} rx="3" ry="wheelRadius - 2" fill="#374151" />
            <circle cx={i * 22} cy={carHeight / 2 + wheelRadius + 2} r="1.5" fill="#6b7280" />
          </g>
        ))}
        
        <rect x={totalTrainWidth - 18} y="-10" width="12" height="6" fill="#fbbf24" opacity="0.9" rx="2" />
        
        <rect x="15" y="-13" width={totalTrainWidth - 21} height="1" fill={style.stripeColor} opacity="0.3" />
        <rect x="15" y="12" width={totalTrainWidth - 21} height="1" fill={style.stripeColor} opacity="0.3" />
      </g>
    );
  };

  const renderBridge = () => {
    const bridgeWidth = bridgeLength * scaleFactor;
    const pierCount = Math.min(6, Math.floor(bridgeLength / 150) + 2);
    const pierSpacing = bridgeWidth / (pierCount - 1);
    
    return (
      <g transform="translate(45, 38)">
        <g transform="translate(0, 0)">
          <rect x="0" y="0" width="10" height="62" fill="url(#pierGrad)" rx="2" />
          <rect x="2" y="2" width="6" height="58" fill="#d6d3d1" opacity="0.3" />
          <rect x="-2" y="58" width="14" height="10" fill="#3d3d3d" rx="2" />
        </g>
        
        <g>
          <rect x="0" y="0" width={bridgeWidth} height="10" fill="url(#bridgeDeckGrad)" rx="2" />
          <rect x="2" y="2" width={bridgeWidth - 4} height="6" fill="#94a3b8" opacity="0.3" />
          
          {Array.from({ length: Math.floor(bridgeWidth / 30) }).map((_, i) => (
            <line key={i} x1={i * 30} y1="0" x2={i * 30} y2="10" stroke="#334155" strokeWidth="1" opacity="0.5" />
          ))}
          
          <line x1="0" y1="-10" x2={bridgeWidth} y2="-10" stroke="url(#railGrad)" strokeWidth="3" />
          <line x1="0" y1="-14" x2={bridgeWidth} y2="-14" stroke="url(#railGrad)" strokeWidth="3" />
          {Array.from({ length: Math.floor(bridgeWidth / 15) }).map((_, i) => (
            <g key={i} transform={`translate(${i * 15}, -14)`}>
              <rect x="0" y="0" width="2" height="14" fill="#64748b" />
              <circle cx="1" cy="12" r="2" fill="#475569" />
            </g>
          ))}
          
          <line x1="0" y1="10" x2={bridgeWidth} y2="10" stroke="url(#railGrad)" strokeWidth="3" />
          <line x1="0" y1="14" x2={bridgeWidth} y2="14" stroke="url(#railGrad)" strokeWidth="3" />
        </g>
        
        {Array.from({ length: pierCount }).map((_, i) => {
          const x = i * pierSpacing;
          return (
            <g key={i} transform={`translate(${x}, 10)`}>
              <rect x="-5" y="0" width="10" height="52" fill="url(#pierGrad)" rx="2" />
              <rect x="-3" y="2" width="6" height="48" fill="#d6d3d1" opacity="0.3" />
              {i > 0 && i < pierCount - 1 && (
                <rect x="-4" y="20" width="8" height="4" fill="#57534e" />
              )}
              <rect x="-6" y="50" width="12" height="12" fill="#3d3d3d" rx="2" />
            </g>
          );
        })}
        
        <g transform={`translate(${bridgeWidth - 10}, 0)`}>
          <rect x="0" y="0" width="10" height="62" fill="url(#pierGrad)" rx="2" />
          <rect x="2" y="2" width="6" height="58" fill="#d6d3d1" opacity="0.3" />
          <rect x="-2" y="58" width="14" height="10" fill="#3d3d3d" rx="2" />
        </g>
      </g>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-600">🚂 火车过桥问题</span>
        <div className="flex items-center gap-2">
          <button onClick={handlePlayPause} className="text-xs px-3 py-1 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition-colors">
            {isPlaying ? '⏸ 暂停' : '▶ 播放'}
          </button>
          <button onClick={handleReset} className="text-xs px-3 py-1 bg-gray-100 text-gray-600 rounded-full hover:bg-gray-200 transition-colors">
            🔄 重置
          </button>
        </div>
      </div>

      <div className="p-4 bg-gradient-to-r from-red-50 to-blue-50 rounded-xl border border-red-200">
        <div className="text-lg font-bold text-gray-800">🚂 火车过桥问题</div>
        <div className="text-sm text-gray-600 mt-1">
          一列火车长{smartFormatNumber(trainLength)}米，通过一座长{smartFormatNumber(bridgeLength)}米的桥梁，速度为{smartFormatNumber(speed)}米/秒
        </div>
        <div className="mt-2 p-3 bg-white rounded-lg font-mono text-blue-600 text-sm border border-blue-100">
          总路程 = 火车长 + 桥长 = {smartFormatNumber(trainLength)} + {smartFormatNumber(bridgeLength)} = {smartFormatNumber(totalDistance)}米<br/>
          总时间 = 总路程 ÷ 速度 = {smartFormatNumber(totalDistance)} ÷ {smartFormatNumber(speed)} = {totalTime.toFixed(1)}秒
        </div>
      </div>

      <div className="flex flex-col items-center">
        <svg viewBox="0 0 360 190" className="w-full max-w-sm h-auto">
          <defs>
            <linearGradient id="skyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#4A90D9" />
              <stop offset="40%" stopColor="#7EC8E3" />
              <stop offset="70%" stopColor="#B8E4F0" />
              <stop offset="100%" stopColor="#D4EDF7" />
            </linearGradient>
            <linearGradient id="grassGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#7CB342" />
              <stop offset="50%" stopColor="#558B2F" />
              <stop offset="100%" stopColor="#33691E" />
            </linearGradient>
            <linearGradient id="trackGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#546E7A" />
              <stop offset="50%" stopColor="#37474F" />
              <stop offset="100%" stopColor="#263238" />
            </linearGradient>
            <linearGradient id="hexieBodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="50%" stopColor="#F3F4F6" />
              <stop offset="100%" stopColor="#E5E7EB" />
            </linearGradient>
            <linearGradient id="hexieFrontGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#1e40af" />
              <stop offset="40%" stopColor="#3b82f6" />
              <stop offset="60%" stopColor="#93c5fd" />
              <stop offset="100%" stopColor="#FFFFFF" />
            </linearGradient>
            <linearGradient id="hexieStripeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#1e40af" />
              <stop offset="50%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#1e40af" />
            </linearGradient>
            
            <linearGradient id="fuxingBodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FEF3C7" />
              <stop offset="50%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#FDE68A" />
            </linearGradient>
            <linearGradient id="fuxingFrontGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#dc2626" />
              <stop offset="30%" stopColor="#ef4444" />
              <stop offset="50%" stopColor="#fbbf24" />
              <stop offset="70%" stopColor="#fef3c7" />
              <stop offset="100%" stopColor="#FFFFFF" />
            </linearGradient>
            <linearGradient id="fuxingStripeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#dc2626" />
              <stop offset="40%" stopColor="#fbbf24" />
              <stop offset="60%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#dc2626" />
            </linearGradient>
            
            <linearGradient id="techBodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#94a3b8" />
              <stop offset="30%" stopColor="#cbd5e1" />
              <stop offset="70%" stopColor="#e2e8f0" />
              <stop offset="100%" stopColor="#94a3b8" />
            </linearGradient>
            <linearGradient id="techFrontGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="30%" stopColor="#64748b" />
              <stop offset="50%" stopColor="#06b6d4" />
              <stop offset="70%" stopColor="#22d3ee" />
              <stop offset="100%" stopColor="#e2e8f0" />
            </linearGradient>
            <linearGradient id="techStripeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#06b6d4" />
              <stop offset="50%" stopColor="#22d3ee" />
              <stop offset="100%" stopColor="#06b6d4" />
            </linearGradient>
            <linearGradient id="bridgeDeckGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#607D8B" />
              <stop offset="50%" stopColor="#455A64" />
              <stop offset="100%" stopColor="#37474F" />
            </linearGradient>
            <linearGradient id="pierGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#5D4037" />
              <stop offset="30%" stopColor="#6D4C41" />
              <stop offset="70%" stopColor="#795548" />
              <stop offset="100%" stopColor="#5D4037" />
            </linearGradient>
            <linearGradient id="railGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#78909C" />
              <stop offset="50%" stopColor="#546E7A" />
              <stop offset="100%" stopColor="#37474F" />
            </linearGradient>
            <filter id="smoke">
              <feGaussianBlur stdDeviation="2.5" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
            <filter id="shadow">
              <feDropShadow dx="3" dy="5" stdDeviation="4" floodOpacity="0.25" />
            </filter>
            <filter id="trainShadow">
              <feDropShadow dx="2" dy="6" stdDeviation="3" floodOpacity="0.2" />
            </filter>
          </defs>

          <rect x="0" y="0" width="360" height="125" fill="url(#skyGrad)" />
          
          <circle cx="320" cy="28" r="22" fill="#FFD700" />
          <circle cx="320" cy="28" r="28" fill="#FFA500" opacity="0.25" />
          <circle cx="315" cy="23" r="5" fill="#FFFFFF" opacity="0.8" />
          
          <g transform="translate(5, 25)">
            <ellipse cx="25" cy="35" rx="22" ry="15" fill="#E3F2FD" opacity="0.7" />
            <ellipse cx="55" cy="28" rx="18" ry="12" fill="#E3F2FD" opacity="0.6" />
            <ellipse cx="85" cy="32" rx="20" ry="14" fill="#E3F2FD" opacity="0.5" />
          </g>
          
          <g transform="translate(100, 35)">
            <ellipse cx="30" cy="25" rx="18" ry="12" fill="#E3F2FD" opacity="0.5" />
            <ellipse cx="60" cy="20" rx="15" ry="10" fill="#E3F2FD" opacity="0.4" />
          </g>
          
          <g transform="translate(10, 50)">
            <path d="M0,50 Q15,20 30,40 Q45,5 60,35 Q75,15 90,45 L0,50 Z" fill="#66BB6A" opacity="0.5" />
            <path d="M0,55 Q15,30 30,48 Q45,20 60,42 Q75,25 90,52 L0,55 Z" fill="#4CAF50" opacity="0.6" />
            <rect x="40" y="50" width="6" height="20" fill="#5D4037" />
          </g>
          
          <g transform="translate(280, 55)">
            <path d="M0,40 Q12,15 25,35 Q38,5 50,30 Q62,12 75,40 L0,40 Z" fill="#66BB6A" opacity="0.4" />
            <path d="M0,45 Q12,25 25,42 Q38,15 50,38 Q62,22 75,45 L0,45 Z" fill="#4CAF50" opacity="0.5" />
            <rect x="30" y="42" width="5" height="18" fill="#5D4037" />
          </g>
          
          <rect x="0" y="125" width="360" height="65" fill="url(#grassGrad)" />
          
          <rect x="0" y="140" width="360" height="6" fill="#33691E" />
          
          <g transform="translate(0, 120)">
            <line x1="0" y1="0" x2="360" y2="0" stroke="url(#trackGrad)" strokeWidth="8" />
            <line x1="0" y1="10" x2="360" y2="10" stroke="url(#trackGrad)" strokeWidth="8" />
            {Array.from({ length: 36 }).map((_, i) => (
              <g key={i} transform={`translate(${i * 10}, 0)`}>
                <rect x="0" y="0" width="8" height="10" fill="#5D4037" opacity="0.7" />
                <rect x="1" y="1" width="6" height="8" fill="#795548" />
              </g>
            ))}
          </g>

          <g filter="url(#shadow)">
            {renderBridge()}
          </g>

          <g filter="url(#trainShadow)">
            {renderTrain()}
          </g>

          <text x="25" y="182" textAnchor="middle" fontSize="11" fill="#374151" fontWeight="500">起点</text>
          <text x="210" y="182" textAnchor="middle" fontSize="11" fill="#374151" fontWeight="500">桥梁</text>
          <text x="335" y="182" textAnchor="middle" fontSize="11" fill="#374151" fontWeight="500">终点</text>

          {currentPosition <= trainLength && currentPosition > 0 && (
            <g>
              <line x1={45 + trainX + trainLength * scaleFactor} y1="45" x2={45 + trainX + trainLength * scaleFactor} y2="78" stroke="#DC2626" strokeWidth="2" strokeDasharray="5,3" />
              <rect x={45 + trainX + trainLength * scaleFactor - 18} y="78" width="36" height="18" fill="#3b82f6" rx="5" />
              <text x={45 + trainX + trainLength * scaleFactor} y="91" textAnchor="middle" fontSize="10" fill="white" fontWeight="bold">车头</text>
            </g>
          )}

          {currentPosition >= bridgeLength && currentPosition < totalDistance && (
            <g>
              <line x1={45 + trainX} y1="45" x2={45 + trainX} y2="78" stroke="#16A34A" strokeWidth="2" strokeDasharray="5,3" />
              <rect x={45 + trainX - 18} y="78" width="36" height="18" fill="#16A34A" rx="5" />
              <text x={45 + trainX} y="91" textAnchor="middle" fontSize="10" fill="white" fontWeight="bold">车尾</text>
            </g>
          )}

          {currentPosition >= trainLength && currentPosition <= bridgeLength && (
            <g>
              <rect x="165" y="20" width="38" height="22" fill="#F59E0B" rx="6" />
              <text x="184" y="36" textAnchor="middle" fontSize="11" fill="white" fontWeight="bold">完全在桥上</text>
            </g>
          )}
        </svg>
      </div>

      <div className="flex items-center justify-center gap-3">
        <span className="text-xs text-gray-500">火车样式：</span>
        {Object.entries(trainStyles).map(([key, style]) => (
          <button
            key={key}
            onClick={() => setTrainStyle(key as 'hexie' | 'fuxing' | 'tech')}
            className={`text-xs px-4 py-2 rounded-lg border-2 transition-all duration-200 ${
              trainStyle === key
                ? 'border-blue-500 bg-blue-50 text-blue-600 shadow-md'
                : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
            }`}
            title={style.desc}
          >
            {style.name}
          </button>
        ))}
      </div>

      <div className="w-full bg-gray-200 rounded-full h-2.5">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 h-2.5 rounded-full transition-all duration-100" style={{ width: `${progress}%` }} />
      </div>

      <div className="grid grid-cols-4 gap-3">
        <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
          <div className="text-xs text-blue-600">行驶距离</div>
          <div className="font-mono text-lg font-bold text-blue-600">{smartFormatNumber(Number(currentPosition.toFixed(1)))}m</div>
        </div>
        <div className="p-3 bg-green-50 rounded-lg border border-green-200">
          <div className="text-xs text-green-600">剩余距离</div>
          <div className="font-mono text-lg font-bold text-green-600">{smartFormatNumber(Number(remainingDistance.toFixed(1)))}m</div>
        </div>
        <div className="p-3 bg-amber-50 rounded-lg border border-amber-200">
          <div className="text-xs text-amber-600">已用时间</div>
          <div className="font-mono text-lg font-bold text-amber-600">{smartFormatNumber(Number(elapsedTime.toFixed(1)))}s</div>
        </div>
        <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
          <div className="text-xs text-purple-600">剩余时间</div>
          <div className="font-mono text-lg font-bold text-purple-600">{smartFormatNumber(Number(Math.max(0, remainingTime).toFixed(1)))}s</div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 p-4 bg-gray-50 rounded-xl">
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">火车长度</label>
          <input type="range" min="100" max="500" step="50" value={trainLength} onChange={(e) => onStateChange?.({ trainLength: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-red-600">{smartFormatNumber(trainLength)}米</span>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">桥梁长度</label>
          <input type="range" min="500" max="1500" step="100" value={bridgeLength} onChange={(e) => onStateChange?.({ bridgeLength: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-blue-600">{smartFormatNumber(bridgeLength)}米</span>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">行驶速度</label>
          <input type="range" min="10" max="60" step="5" value={speed} onChange={(e) => onStateChange?.({ speed: Number(e.target.value) })} className="w-full" />
          <span className="font-mono text-green-600">{smartFormatNumber(speed)}米/秒</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
          <div className="text-xs text-gray-600">总路程</div>
          <div className="font-mono text-xl font-bold text-gray-800">{smartFormatNumber(totalDistance)}米</div>
        </div>
        <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
          <div className="text-xs text-gray-600">总时间</div>
          <div className="font-mono text-xl font-bold text-gray-800">{totalTime.toFixed(1)}秒</div>
        </div>
      </div>

      <div className="p-4 bg-blue-50 rounded-xl border border-blue-200">
        <div className="text-sm font-bold text-blue-800 mb-2">💡 解题要点</div>
        <div className="text-xs text-blue-600 space-y-1">
          <p>① 火车完全通过桥梁，需要行驶的总路程 = 火车长度 + 桥梁长度</p>
          <p>② 火车头刚进入桥梁时开始计时</p>
          <p>③ 火车尾完全离开桥梁时结束计时</p>
          <p>④ 根据公式：时间 = 路程 ÷ 速度，计算总时间</p>
        </div>
      </div>
    </div>
  );
};