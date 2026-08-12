'use client';

import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { MathState } from '@/core/mathEngine';
import { Problem } from '@/core/generator';

type AnimationPhase = 'showBoth' | 'showSum' | 'showDiff' | 'calculateBig' | 'calculateSmall' | 'verify';

interface StudentAnswer {
  bigNum: number | null;
  smallNum: number | null;
}

export const SumDifferenceTeaching = React.memo(({ state, problem }: { state: MathState; problem?: Problem | null }) => {
  const [animationPhase, setAnimationPhase] = useState<AnimationPhase>('showBoth');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [studentAnswer, setStudentAnswer] = useState<StudentAnswer>({ bigNum: null, smallNum: null });
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error' | 'hint' | null; message: string }>({ type: null, message: '' });
  const [showCompleteAnimation, setShowCompleteAnimation] = useState(false);

  const phases: AnimationPhase[] = ['showBoth', 'showSum', 'showDiff', 'calculateBig', 'calculateSmall', 'verify'];
  const currentPhaseIndex = phases.indexOf(animationPhase);
  const isLastPhase = currentPhaseIndex === phases.length - 1;

  const S = useMemo(() => {
    if (problem && problem.variables.S !== undefined) {
      return problem.variables.S;
    }
    return state.S ?? 20;
  }, [problem, state.S]);

  const D = useMemo(() => {
    if (problem && problem.variables.D !== undefined) {
      return problem.variables.D;
    }
    return state.D ?? 4;
  }, [problem, state.D]);

  const bigNum = useMemo(() => Math.round((S + D) / 2), [S, D]);
  const smallNum = useMemo(() => Math.round((S - D) / 2), [S, D]);

  const currentScenario = useMemo(() => {
    if (problem && problem.question) {
      return problem.question;
    }
    return `两个数的和是${S}，差是${D}，求这两个数分别是多少？`;
  }, [problem, S, D]);

  const maxValue = useMemo(() => Math.max(S, bigNum * 2, 100), [S, bigNum]);

  useEffect(() => {
    if (problem) {
      setAnimationPhase('showBoth');
      setIsTransitioning(false);
      setStudentAnswer({ bigNum: null, smallNum: null });
      setFeedback({ type: null, message: '' });
    }
  }, [problem]);

  const handleNextStep = useCallback(() => {
    if (isTransitioning) return;
    if (isLastPhase) return;
    
    setIsTransitioning(true);
    
    setTimeout(() => {
      const nextPhaseIndex = currentPhaseIndex + 1;
      setAnimationPhase(phases[nextPhaseIndex]);
      setIsTransitioning(false);
    }, 300);
  }, [isTransitioning, isLastPhase, currentPhaseIndex, phases]);

  const handleResetAnimation = useCallback(() => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setTimeout(() => {
      setAnimationPhase('showBoth');
      setIsTransitioning(false);
    }, 300);
  }, [isTransitioning]);

  const handleAnswerSubmit = useCallback(() => {
    const isBigCorrect = studentAnswer.bigNum === bigNum;
    const isSmallCorrect = studentAnswer.smallNum === smallNum;

    if (isBigCorrect && isSmallCorrect) {
      setFeedback({ type: 'success', message: '🎉 太棒了！回答完全正确！' });
      setShowCompleteAnimation(true);
      setTimeout(() => setShowCompleteAnimation(false), 2000);
    } else if (!studentAnswer.bigNum && !studentAnswer.smallNum) {
      setFeedback({ type: 'hint', message: '💡 请先输入你的答案哦！' });
    } else if (studentAnswer.bigNum && studentAnswer.smallNum) {
      const sumCheck = studentAnswer.bigNum + studentAnswer.smallNum;
      const diffCheck = studentAnswer.bigNum - studentAnswer.smallNum;
      let msg = '';
      if (sumCheck !== S) msg += `两数之和应该是${S}，你算的是${sumCheck}。`;
      if (diffCheck !== D) msg += `两数之差应该是${D}，你算的是${diffCheck}。`;
      setFeedback({ type: 'error', message: `❌ 有点小错误：${msg}` });
    } else {
      setFeedback({ type: 'hint', message: '💡 请把两个答案都填完整哦！' });
    }
  }, [studentAnswer, bigNum, smallNum, S, D]);

  const handleResetPractice = useCallback(() => {
    setStudentAnswer({ bigNum: null, smallNum: null });
    setFeedback({ type: null, message: '' });
  }, []);

  const getPhaseInfo = (phase: AnimationPhase) => {
    const info: Record<AnimationPhase, { title: string; description: string; formula: string }> = {
      showBoth: {
        title: '认识两个数',
        description: `大数 ${bigNum} 和小数 ${smallNum} 是我们要求的两个数`,
        formula: '',
      },
      showSum: {
        title: '两数之和',
        description: `两个数合起来一共有 ${S} 个`,
        formula: `${bigNum} + ${smallNum} = ${S}`,
      },
      showDiff: {
        title: '两数之差',
        description: `大数比小数多 ${D} 个`,
        formula: `${bigNum} - ${smallNum} = ${D}`,
      },
      calculateBig: {
        title: '计算大数',
        description: `把小数补齐到和大数一样，就有了两个大数`,
        formula: `大数 = (${S} + ${D}) ÷ 2 = ${bigNum}`,
      },
      calculateSmall: {
        title: '计算小数',
        description: `从总数里去掉差值，就有了两个小数`,
        formula: `小数 = (${S} - ${D}) ÷ 2 = ${smallNum}`,
      },
      verify: {
        title: '验证结果',
        description: `计算正确！${bigNum} + ${smallNum} = ${S}，${bigNum} - ${smallNum} = ${D}`,
        formula: '',
      },
    };
    return info[phase];
  };

  const barWidth = 500;
  const barHeight = 60;
  const gap = 20;
  const padding = 60;
  const svgWidth = barWidth + padding * 2;
  const svgHeight = 300;

  const getBarScale = useCallback((value: number) => {
    return (value / maxValue) * barWidth;
  }, [maxValue]);

  return (
    <div className="space-y-6">
      <div 
        className="rounded-2xl p-6 border-2 shadow-sm transition-all duration-300"
        style={{ 
          background: 'linear-gradient(135deg, #eff6ff, #dbeafe)',
          borderColor: '#3b82f633',
        }}
      >
        <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
          <div>
            <div className="text-base font-bold flex items-center gap-2" style={{ color: '#3b82f6' }}>
              <span className="text-xl">📊</span> 和差问题动态图解
            </div>
            <div className="text-xs mt-1 text-blue-600/70">
              💡 通过动态条形图直观理解和差关系
            </div>
          </div>
          <div className="flex gap-2">
            {!isLastPhase && (
              <button
                onClick={handleNextStep}
                disabled={isTransitioning}
                className="px-4 py-2 rounded-lg text-xs font-medium transition-all hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ backgroundColor: '#3b82f6', color: 'white' }}
              >
                ➡️ 下一步
              </button>
            )}
            <button
              onClick={handleResetAnimation}
              disabled={isTransitioning}
              className="px-4 py-2 rounded-lg text-xs font-medium transition-all hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ backgroundColor: '#6b7280', color: 'white' }}
            >
              🔄 重新开始
            </button>
          </div>
        </div>

        <div className="bg-white/80 rounded-xl p-4 mb-6">
          <div className="text-xs text-gray-500 mb-2">📖 当前题目</div>
          <div className="text-sm font-medium text-gray-800">{currentScenario}</div>
          <div className="flex gap-4 mt-3 text-xs">
            <span className="px-2 py-1 rounded-full" style={{ backgroundColor: '#22c55e15', color: '#22c55e' }}>
              总和 = {S}
            </span>
            <span className="px-2 py-1 rounded-full" style={{ backgroundColor: '#ef444415', color: '#ef4444' }}>
              差值 = {D}
            </span>
          </div>
        </div>

        <div className={`bg-white/90 rounded-xl p-4 mb-6 border border-blue-100 transition-all duration-300 ${isTransitioning ? 'opacity-50' : ''}`}>
          <div className="flex items-center gap-2 mb-3">
            {phases.map((phase, index) => {
              const isActive = animationPhase === phase;
              const isCompleted = phases.indexOf(animationPhase) > index;
              return (
                <React.Fragment key={phase}>
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                      isActive ? 'scale-110' : ''
                    }`}
                    style={{
                      backgroundColor: isActive ? '#3b82f6' : (isCompleted ? '#22c55e' : '#e5e7eb'),
                      color: isActive || isCompleted ? 'white' : '#6b7280',
                      boxShadow: isActive ? '0 0 0 2px #3b82f6' : undefined,
                    }}
                  >
                    {isCompleted ? '✓' : index + 1}
                  </div>
                  {index < phases.length - 1 && (
                    <div 
                      className={`w-6 h-0.5 transition-all duration-500 ${
                        phases.indexOf(animationPhase) > index ? 'bg-green-500' : 'bg-gray-200'
                      }`} 
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>
          <div className="text-center">
            <div className="text-base font-bold mb-2 transition-all duration-300" style={{ color: '#3b82f6' }}>
              {getPhaseInfo(animationPhase).title}
            </div>
            <div className="text-sm text-gray-600 mb-1">{getPhaseInfo(animationPhase).description}</div>
            {getPhaseInfo(animationPhase).formula && (
              <div className="text-sm font-mono font-bold animate-fade-in" style={{ color: '#1f2937' }}>
                {getPhaseInfo(animationPhase).formula}
              </div>
            )}
          </div>
        </div>

        <svg 
          viewBox={`0 0 ${svgWidth} ${svgHeight}`} 
          className={`w-full h-auto transition-all duration-300 ${isTransitioning ? 'opacity-0 scale-95' : 'opacity-100 scale-100'}`}
          style={{ minHeight: '250px' }}
        >
          <defs>
            <linearGradient id="bigGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="100%" stopColor="#dc2626" />
            </linearGradient>
            <linearGradient id="smallGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#22c55e" />
              <stop offset="100%" stopColor="#16a34a" />
            </linearGradient>
            <linearGradient id="sumGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#2563eb" />
            </linearGradient>
            <linearGradient id="diffGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
            <filter id="shadow">
              <feDropShadow dx="0" dy="4" stdDeviation="4" floodOpacity="0.15" />
            </filter>
          </defs>

          {(animationPhase === 'showBoth' || animationPhase === 'showSum' || animationPhase === 'showDiff') && (
            <g transform={`translate(${padding}, ${60})`}>
              <rect
                x="0"
                y="0"
                width={getBarScale(bigNum)}
                height={barHeight}
                rx="8"
                fill="url(#bigGradient)"
                filter="url(#shadow)"
                className="transition-all duration-700 ease-out"
                style={{ 
                  opacity: animationPhase === 'showBoth' || animationPhase === 'showSum' || animationPhase === 'showDiff' ? 1 : 0,
                  transition: 'all 0.7s cubic-bezier(0.4, 0, 0.2, 1)'
                }}
              />
              <text
                x={getBarScale(bigNum) / 2}
                y={barHeight / 2 + 5}
                textAnchor="middle"
                fill="white"
                fontSize="16"
                fontWeight="bold"
                className="transition-all duration-1000"
              >
                大数 = {bigNum}
              </text>
              <text
                x={getBarScale(bigNum) / 2}
                y={barHeight + 25}
                textAnchor="middle"
                fill="#6b7280"
                fontSize="12"
              >
                🔴 大数
              </text>

              {animationPhase === 'showDiff' && (
                <g>
                  <rect
                    x={getBarScale(smallNum)}
                    y="0"
                    width={getBarScale(D)}
                    height={barHeight}
                    rx="8"
                    fill="url(#diffGradient)"
                    filter="url(#glow)"
                    opacity="0.6"
                    className="transition-all duration-1000"
                  >
                    <animate attributeName="opacity" values="0;0.6;0" dur="2s" repeatCount="indefinite" />
                  </rect>
                  <text
                    x={getBarScale(smallNum) + getBarScale(D) / 2}
                    y={barHeight / 2 + 5}
                    textAnchor="middle"
                    fill="white"
                    fontSize="14"
                    fontWeight="bold"
                  >
                    差 = {D}
                  </text>
                </g>
              )}
            </g>
          )}

          {(animationPhase === 'showBoth' || animationPhase === 'showSum' || animationPhase === 'showDiff') && (
            <g transform={`translate(${padding}, ${150})`}>
              <rect
                x="0"
                y="0"
                width={getBarScale(smallNum)}
                height={barHeight}
                rx="8"
                fill="url(#smallGradient)"
                filter="url(#shadow)"
                className="transition-all duration-700 ease-out"
                style={{ 
                  opacity: animationPhase === 'showBoth' || animationPhase === 'showSum' || animationPhase === 'showDiff' ? 1 : 0,
                  transition: 'all 0.7s cubic-bezier(0.4, 0, 0.2, 1)'
                }}
              />
              <text
                x={getBarScale(smallNum) / 2}
                y={barHeight / 2 + 5}
                textAnchor="middle"
                fill="white"
                fontSize="16"
                fontWeight="bold"
                className="transition-all duration-1000"
              >
                小数 = {smallNum}
              </text>
              <text
                x={getBarScale(smallNum) / 2}
                y={barHeight + 25}
                textAnchor="middle"
                fill="#6b7280"
                fontSize="12"
              >
                🟢 小数
              </text>
            </g>
          )}

          {animationPhase === 'showSum' && (
            <g transform={`translate(${padding}, ${230})`}>
              <rect
                x="0"
                y="0"
                width={getBarScale(S)}
                height={barHeight * 0.6}
                rx="6"
                fill="url(#sumGradient)"
                filter="url(#shadow)"
                className="transition-all duration-700 ease-out"
                style={{ transition: 'all 0.7s cubic-bezier(0.4, 0, 0.2, 1)' }}
              />
              <text
                x={getBarScale(S) / 2}
                y={(barHeight * 0.6) / 2 + 4}
                textAnchor="middle"
                fill="white"
                fontSize="14"
                fontWeight="bold"
              >
                和 = {bigNum} + {smallNum} = {S}
              </text>
            </g>
          )}

          {(animationPhase === 'calculateBig' || animationPhase === 'verify') && (
            <g transform={`translate(${padding}, ${80})`}>
              <text x="0" y="-15" fill="#6b7280" fontSize="12">补齐后（两个大数）：</text>
              <rect
                x="0"
                y="0"
                width={getBarScale(bigNum)}
                height={barHeight}
                rx="8"
                fill="url(#bigGradient)"
                filter="url(#shadow)"
                className="transition-all duration-700"
                style={{ transition: 'all 0.7s cubic-bezier(0.4, 0, 0.2, 1)' }}
              />
              <text
                x={getBarScale(bigNum) / 2}
                y={barHeight / 2 + 5}
                textAnchor="middle"
                fill="white"
                fontSize="16"
                fontWeight="bold"
              >
                大数 = {bigNum}
              </text>
              
              <rect
                x={getBarScale(bigNum)}
                y="0"
                width={getBarScale(bigNum)}
                height={barHeight}
                rx="8"
                fill="url(#bigGradient)"
                filter="url(#shadow)"
                className="transition-all duration-700"
                style={{ 
                  opacity: animationPhase === 'calculateBig' ? 0.7 : 1,
                  transition: 'all 0.7s cubic-bezier(0.4, 0, 0.2, 1)'
                }}
              />
              <text
                x={getBarScale(bigNum) + getBarScale(bigNum) / 2}
                y={barHeight / 2 + 5}
                textAnchor="middle"
                fill="white"
                fontSize="16"
                fontWeight="bold"
              >
                大数 = {bigNum}
              </text>
              
              <text
                x={getBarScale(bigNum)}
                y={barHeight + 20}
                textAnchor="middle"
                fill="#3b82f6"
                fontSize="14"
                fontWeight="bold"
              >
                S + D = {S + D}
              </text>
            </g>
          )}

          {(animationPhase === 'calculateSmall' || animationPhase === 'verify') && (
            <g transform={`translate(${padding}, ${180})`}>
              <text x="0" y="-15" fill="#6b7280" fontSize="12">去掉差值后（两个小数）：</text>
              <rect
                x="0"
                y="0"
                width={getBarScale(smallNum)}
                height={barHeight}
                rx="8"
                fill="url(#smallGradient)"
                filter="url(#shadow)"
                className="transition-all duration-700"
                style={{ transition: 'all 0.7s cubic-bezier(0.4, 0, 0.2, 1)' }}
              />
              <text
                x={getBarScale(smallNum) / 2}
                y={barHeight / 2 + 5}
                textAnchor="middle"
                fill="white"
                fontSize="16"
                fontWeight="bold"
              >
                小数 = {smallNum}
              </text>
              
              <rect
                x={getBarScale(smallNum)}
                y="0"
                width={getBarScale(smallNum)}
                height={barHeight}
                rx="8"
                fill="url(#smallGradient)"
                filter="url(#shadow)"
                className="transition-all duration-700"
                style={{ 
                  opacity: animationPhase === 'calculateSmall' ? 0.7 : 1,
                  transition: 'all 0.7s cubic-bezier(0.4, 0, 0.2, 1)'
                }}
              />
              <text
                x={getBarScale(smallNum) + getBarScale(smallNum) / 2}
                y={barHeight / 2 + 5}
                textAnchor="middle"
                fill="white"
                fontSize="16"
                fontWeight="bold"
              >
                小数 = {smallNum}
              </text>
              
              <text
                x={getBarScale(smallNum)}
                y={barHeight + 20}
                textAnchor="middle"
                fill="#3b82f6"
                fontSize="14"
                fontWeight="bold"
              >
                S - D = {S - D}
              </text>
            </g>
          )}

          {animationPhase === 'verify' && (
            <g transform={`translate(${padding}, ${260})`}>
              <rect
                x="0"
                y="0"
                width={svgWidth - padding * 2}
                height={30}
                rx="6"
                fill="#dcfce7"
                opacity="0.8"
                style={{ transition: 'all 0.7s cubic-bezier(0.4, 0, 0.2, 1)' }}
              />
              <text
                x={(svgWidth - padding * 2) / 2}
                y="20"
                textAnchor="middle"
                fill="#166534"
                fontSize="14"
                fontWeight="bold"
              >
                ✅ 验证成功！{bigNum} + {smallNum} = {S}，{bigNum} - {smallNum} = {D}
              </text>
            </g>
          )}

          <line
            x1={padding}
            y1={280}
            x2={padding + barWidth}
            y2={280}
            stroke="#e5e7eb"
            strokeWidth="1"
            strokeDasharray="4"
          />
          <text
            x={padding}
            y={295}
            fill="#9ca3af"
            fontSize="10"
          >
            0
          </text>
          <text
            x={padding + barWidth}
            y={295}
            fill="#9ca3af"
            fontSize="10"
            textAnchor="end"
          >
            {maxValue}
          </text>
        </svg>

        <div className="flex flex-wrap justify-center gap-8 mt-4">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded" style={{ backgroundColor: '#ef4444' }} />
            <span className="text-xs text-gray-600">大数</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded" style={{ backgroundColor: '#22c55e' }} />
            <span className="text-xs text-gray-600">小数</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded" style={{ backgroundColor: '#3b82f6' }} />
            <span className="text-xs text-gray-600">和</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded" style={{ backgroundColor: '#f59e0b' }} />
            <span className="text-xs text-gray-600">差</span>
          </div>
        </div>
      </div>

      <div 
        className={`bg-white rounded-xl p-6 border-2 transition-all duration-300 ${
          showCompleteAnimation ? 'border-green-400 shadow-lg shadow-green-100' : 'border-gray-100'
        }`}
      >
        <div className="text-center mb-6">
          <div className="text-3xl mb-2">✏️</div>
          <div className="text-lg font-bold text-gray-700">你来试试</div>
          <div className="text-sm text-gray-500 mt-1">根据题目中的"和"与"差"，算出大数和小数</div>
        </div>
        
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2">
              🔴 大数 = (和 + 差) ÷ 2
            </label>
            <input
              type="number"
              value={studentAnswer.bigNum ?? ''}
              onChange={(e) => setStudentAnswer(prev => ({ ...prev, bigNum: e.target.value ? parseInt(e.target.value) : null }))}
              className="w-full px-4 py-3 rounded-xl border-2 text-center text-xl font-bold transition-all"
              style={{
                borderColor: studentAnswer.bigNum === bigNum && studentAnswer.bigNum ? '#22c55e' : '#e5e7eb',
                color: studentAnswer.bigNum === bigNum && studentAnswer.bigNum ? '#22c55e' : '#374151',
              }}
              placeholder="?"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2">
              🟢 小数 = (和 - 差) ÷ 2
            </label>
            <input
              type="number"
              value={studentAnswer.smallNum ?? ''}
              onChange={(e) => setStudentAnswer(prev => ({ ...prev, smallNum: e.target.value ? parseInt(e.target.value) : null }))}
              className="w-full px-4 py-3 rounded-xl border-2 text-center text-xl font-bold transition-all"
              style={{
                borderColor: studentAnswer.smallNum === smallNum && studentAnswer.smallNum ? '#22c55e' : '#e5e7eb',
                color: studentAnswer.smallNum === smallNum && studentAnswer.smallNum ? '#22c55e' : '#374151',
              }}
              placeholder="?"
            />
          </div>
        </div>

        {feedback.type && (
          <div 
            className={`mb-4 p-3 rounded-lg text-center text-sm font-medium transition-all duration-300 ${
              feedback.type === 'success' ? 'bg-green-100 text-green-700' :
              feedback.type === 'error' ? 'bg-red-100 text-red-700' :
              'bg-yellow-100 text-yellow-700'
            }`}
          >
            {feedback.message}
          </div>
        )}

        <div className="flex gap-3">
          <button
            onClick={handleResetPractice}
            className="flex-1 px-4 py-3 rounded-xl text-sm font-bold bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
          >
            重置
          </button>
          <button
            onClick={handleAnswerSubmit}
            className="flex-1 px-4 py-3 rounded-xl text-sm font-bold transition-all hover:shadow-md"
            style={{ backgroundColor: '#3b82f6', color: 'white' }}
          >
            提交答案
          </button>
        </div>
      </div>
    </div>
  );
});

export default SumDifferenceTeaching;