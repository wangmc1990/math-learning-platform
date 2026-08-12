'use client';

import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { MathState } from '@/core/mathEngine';
import { VisualizationContainer } from './VisualizationContainer';

// ==================== 和差问题 ====================
export const SumDifferenceVisualization = React.memo(({ state }: { state: MathState }) => {
  const S = useMemo(() => state.S ?? 100, [state]);
  const D = useMemo(() => state.D ?? 20, [state]);
  const A = useMemo(() => Math.round((S + D) / 2), [S, D]);
  const B = useMemo(() => Math.round((S - D) / 2), [S, D]);
  
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 1200),
      setTimeout(() => setPhase(2), 3000),
      setTimeout(() => setPhase(3), 5000),
      setTimeout(() => setPhase(4), 7000),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  const resetAnimation = useCallback(() => {
    setPhase(0);
    setTimeout(() => setPhase(1), 500);
    setTimeout(() => setPhase(2), 1500);
    setTimeout(() => setPhase(3), 2500);
    setTimeout(() => setPhase(4), 3500);
  }, []);

  const maxBarWidth = 320;
  const barA = (A / S) * maxBarWidth;
  const barB = (B / S) * maxBarWidth;

  return (
    <VisualizationContainer
      title="和差问题"
      icon="📊"
      description="已知两数之和与差，求这两个数"
      mainColor="#3b82f6"
      gradientColors={['#eff6ff', '#dbeafe']}
      animationPhase={phase}
      onReset={resetAnimation}
      stats={[
        { label: '大数A', value: A, color: '#3b82f6', bgColor: '#eff6ff', borderColor: '#bfdbfe' },
        { label: '小数B', value: B, color: '#f59e0b', bgColor: '#fffbeb', borderColor: '#fde68a' },
        { label: '两数之和', value: S, color: '#22c55e', bgColor: '#f0fdf4', borderColor: '#bbf7d0' },
      ]}
      formulaSteps={[
        { step: 1, title: '理解问题', description: '两个数的和为S，差为D，求这两个数' },
        { step: 2, title: '计算大数', description: '和加差再除以2，得到大数', formula: `大数 = (${S} + ${D}) / 2 = ${A}` },
        { step: 3, title: '计算小数', description: '和减差再除以2，得到小数', formula: `小数 = (${S} - ${D}) / 2 = ${B}` },
        { step: 4, title: '验证结果', description: `${A} + ${B} = ${S}，${A} - ${B} = ${D}，计算正确！` },
      ]}
      helpContent={{
        title: '和差问题帮助',
        sections: [
          { heading: '问题描述', content: '已知两个数的和与差，求这两个数。例如：两数之和为100，两数之差为20，求这两个数。' },
          { heading: '解题方法', content: '大数 = (和 + 差) ÷ 2，小数 = (和 - 差) ÷ 2。可以想象把小数补齐到和大数一样，总共需要加上差值，这样两个大数的和就是原来的和加上差值。' },
        ],
      }}
    >
      <svg viewBox="0 0 400 400" className="w-full h-auto">
        <defs>
          <linearGradient id="sdA" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#60a5fa" />
          </linearGradient>
          <linearGradient id="sdB" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#fbbf24" />
          </linearGradient>
          <filter id="sdShadow">
            <feDropShadow dx="0" dy="3" stdDeviation="4" floodOpacity="0.15" />
          </filter>
        </defs>

        <g transform="translate(40, 40)">
          <rect x="0" y="0" width={maxBarWidth} height="3" fill="#e5e7eb" rx="2" />
          <rect x="0" y="15" width={phase >= 1 ? barA : 0} height="35" rx="4" fill="url(#sdA)" filter="url(#sdShadow)" className="transition-all duration-1200" />
          <rect x={phase >= 1 ? barA : 0} y="15" width={phase >= 1 ? barB : 0} height="35" rx="4" fill="url(#sdB)" filter="url(#sdShadow)" className="transition-all duration-1200" />
          <text x={maxBarWidth / 2} y="-5" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#1e40af">和 = {S}</text>
        </g>

        <g transform="translate(40, 100)">
          <rect x="0" y="0" width={maxBarWidth} height="3" fill="#e5e7eb" rx="2" />
          <rect x="0" y="15" width={phase >= 2 ? barA : 0} height="25" rx="4" fill="url(#sdA)" className="transition-all duration-1200" />
          <rect x="0" y="15" width={phase >= 2 ? barB : 0} height="25" rx="4" fill="url(#sdB)" className="transition-all duration-1200" />
          {phase >= 3 && (
            <g>
              <rect x={barB} y="15" width={phase >= 3 ? (barA - barB) : 0} height="25" fill="#ef4444" opacity="0.3" rx="4" className="transition-all duration-1000" />
              <text x={barB + (barA - barB) / 2} y="32" textAnchor="middle" fontSize="9" fill="#dc2626" fontWeight="bold">差 = {D}</text>
            </g>
          )}
        </g>

        {phase >= 4 && (
          <g className="transition-opacity duration-1000">
            <rect x="20" y="180" width="360" height="80" fill="white" rx="8" stroke="#3b82f6" strokeWidth="2" filter="url(#sdShadow)" />
            <text x="200" y="210" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#3b82f6">A = ({S} + {D}) / 2 = {A}</text>
            <text x="200" y="235" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#f59e0b">B = ({S} - {D}) / 2 = {B}</text>
          </g>
        )}
      </svg>
    </VisualizationContainer>
  );
});

// ==================== 差倍问题 ====================
export const DifferenceMultipleVisualization = React.memo(({ state }: { state: MathState }) => {
  const diff = useMemo(() => state.diff ?? 40, [state]);
  const multiple = useMemo(() => state.multiple ?? 3, [state]);
  const small = useMemo(() => Math.round(diff / (multiple - 1)), [diff, multiple]);
  const large = useMemo(() => small * multiple, [small, multiple]);
  
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 1200),
      setTimeout(() => setPhase(2), 2500),
      setTimeout(() => setPhase(3), 4000),
      setTimeout(() => setPhase(4), 6000),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  const resetAnimation = useCallback(() => {
    setPhase(0);
    setTimeout(() => setPhase(1), 500);
    setTimeout(() => setPhase(2), 1200);
    setTimeout(() => setPhase(3), 2000);
    setTimeout(() => setPhase(4), 3000);
  }, []);

  const unitWidth = 50;

  return (
    <VisualizationContainer
      title="差倍问题"
      icon="📈"
      description="已知两数之差与倍数关系，求这两个数"
      mainColor="#ef4444"
      gradientColors={['#fef2f2', '#fee2e2']}
      animationPhase={phase}
      onReset={resetAnimation}
      stats={[
        { label: '小数', value: small, color: '#a855f7', bgColor: '#faf5ff', borderColor: '#e9d5ff' },
        { label: '大数', value: large, color: '#ef4444', bgColor: '#fef2f2', borderColor: '#fee2e2' },
        { label: '两数之差', value: diff, color: '#f59e0b', bgColor: '#fffbeb', borderColor: '#fde68a' },
      ]}
      formulaSteps={[
        { step: 1, title: '理解问题', description: `大数是小数的${multiple}倍，两数之差为${diff}` },
        { step: 2, title: '确定份数', description: `大数比小数多${multiple - 1}份，这${multiple - 1}份就是差值` },
        { step: 3, title: '计算小数', description: '差除以多出来的份数等于1份的数量', formula: `小数 = ${diff} / (${multiple} - 1) = ${small}` },
        { step: 4, title: '计算大数', description: '小数乘以倍数得到大数', formula: `大数 = ${small} * ${multiple} = ${large}` },
      ]}
      helpContent={{
        title: '差倍问题帮助',
        sections: [
          { heading: '问题描述', content: '已知两个数的差，以及它们之间的倍数关系，求这两个数。例如：两数之差为40，大数是小数的3倍，求这两个数。' },
          { heading: '解题方法', content: '把小数看作1份，大数就是倍数份，大数比小数多(倍数-1)份。用差除以多出来的份数得到1份的量，就是小数；小数乘以倍数就是大数。' },
        ],
      }}
    >
      <svg viewBox="0 0 400 400" className="w-full h-auto">
        <defs>
          <linearGradient id="dmSmall" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#a855f7" />
            <stop offset="100%" stopColor="#c084fc" />
          </linearGradient>
          <linearGradient id="dmLarge" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ef4444" />
            <stop offset="100%" stopColor="#f87171" />
          </linearGradient>
          <filter id="dmShadow">
            <feDropShadow dx="0" dy="3" stdDeviation="4" floodOpacity="0.15" />
          </filter>
        </defs>

        <g transform="translate(20, 40)">
          {Array.from({ length: multiple }).map((_, i) => (
            <rect key={i} x={i * (unitWidth + 3)} y="0" width={unitWidth} height="40" rx="4" fill={i === 0 ? 'url(#dmSmall)' : 'url(#dmLarge)'} filter="url(#dmShadow)" className="transition-all duration-1000" style={{ opacity: phase >= 1 ? 1 : 0, transitionDelay: `${i * 150}ms` }} />
          ))}
          <text x={multiple * (unitWidth + 3) / 2} y="60" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#b91c1c">大数 ({multiple}份)</text>
        </g>

        <g transform="translate(20, 110)">
          <rect x="0" y="0" width={unitWidth} height="30" rx="4" fill="url(#dmSmall)" className={`transition-all duration-1000 ${phase >= 1 ? 'opacity-100' : 'opacity-0'}`} />
          <text x={unitWidth / 2} y="50" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#7e22ce">小数 (1份)</text>
        </g>

        {phase >= 2 && (
          <g className="transition-all duration-1000">
            <rect x={unitWidth + 6} y="110" width={(multiple - 1) * (unitWidth + 3) - 6} height="30" fill="#ef4444" opacity="0.3" rx="4" />
            <text x={unitWidth + ((multiple - 1) * (unitWidth + 3)) / 2} y="130" textAnchor="middle" fontSize="10" fill="#dc2626" fontWeight="bold">差 = {diff}</text>
            <path d={`M${unitWidth + 3} 110 L${unitWidth + 3} 40`} stroke="#ef4444" strokeWidth="2" strokeDasharray="5,3" />
            <path d={`M${multiple * (unitWidth + 3)} 110 L${multiple * (unitWidth + 3)} 40`} stroke="#ef4444" strokeWidth="2" strokeDasharray="5,3" />
          </g>
        )}

        {phase >= 4 && (
          <g className="transition-opacity duration-1000">
            <rect x="20" y="180" width="360" height="80" fill="white" rx="8" stroke="#ef4444" strokeWidth="2" filter="url(#dmShadow)" />
            <text x="200" y="210" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#a855f7">小数 = {diff} / ({multiple} - 1) = {small}</text>
            <text x="200" y="235" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#ef4444">大数 = {small} * {multiple} = {large}</text>
          </g>
        )}
      </svg>
    </VisualizationContainer>
  );
});

// ==================== 鸡兔同笼问题 ====================
export const ChickenRabbitVisualization = React.memo(({ state }: { state: MathState }) => {
  const heads = useMemo(() => state.heads ?? 30, [state]);
  const legs = useMemo(() => state.legs ?? 100, [state]);
  const chicken = useMemo(() => Math.max(0, Math.round((4 * heads - legs) / 2)), [heads, legs]);
  const rabbit = useMemo(() => Math.max(0, heads - chicken), [heads, chicken]);
  
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 1200),
      setTimeout(() => setPhase(2), 3000),
      setTimeout(() => setPhase(3), 5000),
      setTimeout(() => setPhase(4), 7000),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  const resetAnimation = useCallback(() => {
    setPhase(0);
    setTimeout(() => setPhase(1), 500);
    setTimeout(() => setPhase(2), 1500);
    setTimeout(() => setPhase(3), 2500);
    setTimeout(() => setPhase(4), 3500);
  }, []);

  const maxDisplay = 8;

  return (
    <VisualizationContainer
      title="鸡兔同笼问题"
      icon="🐔"
      description="已知头数和脚数，求鸡和兔的数量"
      mainColor="#f59e0b"
      gradientColors={['#fffbeb', '#fef3c7']}
      animationPhase={phase}
      onReset={resetAnimation}
      stats={[
        { label: '鸡的数量', value: chicken, unit: '(2条腿)', color: '#f59e0b', bgColor: '#fffbeb', borderColor: '#fde68a' },
        { label: '兔的数量', value: rabbit, unit: '(4条腿)', color: '#a855f7', bgColor: '#faf5ff', borderColor: '#e9d5ff' },
        { label: '总脚数', value: legs, color: '#22c55e', bgColor: '#f0fdf4', borderColor: '#bbf7d0' },
      ]}
      formulaSteps={[
        { step: 1, title: '假设全是鸡', description: `如果${heads}个头都是鸡，会有${heads * 2}条腿` },
        { step: 2, title: '计算腿数差', description: `实际多了${legs - heads * 2}条腿，这是兔子多出来的` },
        { step: 3, title: '计算兔子', description: '每只兔子比鸡多2条腿', formula: `兔子 = (${legs} - ${heads}×2) / 2 = ${rabbit}` },
        { step: 4, title: '计算鸡', description: '总头数减去兔子就是鸡的数量', formula: `鸡 = ${heads} - ${rabbit} = ${chicken}` },
      ]}
      helpContent={{
        title: '鸡兔同笼问题帮助',
        sections: [
          { heading: '问题描述', content: '笼子里有鸡和兔，已知总头数和总脚数，求鸡和兔各有多少只。例如：30个头，100条腿，求鸡兔数量。' },
          { heading: '解题方法', content: '假设法：假设全是鸡，算出总腿数；用实际腿数减去假设腿数，得到多出来的腿数；每只兔子比鸡多2条腿，所以多出来的腿数除以2就是兔子数量。' },
        ],
      }}
    >
      <svg viewBox="0 0 400 400" className="w-full h-auto">
        <defs>
          <filter id="crShadow">
            <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.15" />
          </filter>
        </defs>

        <rect x="20" y="80" width="360" height="120" fill="#fef3c7" rx="8" stroke="#fcd34d" strokeWidth="2" />
        
        <g transform="translate(40, 90)">
          {Array.from({ length: Math.min(chicken, maxDisplay) }).map((_, i) => (
            <g key={i} className="transition-all duration-700" style={{ opacity: phase >= 2 ? 1 : 0, transform: phase >= 2 ? 'scale(1)' : 'scale(0)', transformOrigin: 'center', transitionDelay: `${i * 100}ms` }}>
              <circle cx={i * 40 + 20} cy="25" r="12" fill="#f59e0b" filter="url(#crShadow)" />
              <circle cx={i * 40 + 16} cy="22" r="2" fill="#1f2937" />
              <circle cx={i * 40 + 24} cy="22" r="2" fill="#1f2937" />
              <path d={`M${i * 40 + 18} 28 Q${i * 40 + 20} 30 ${i * 40 + 22} 28`} stroke="#1f2937" strokeWidth="1.5" fill="none" />
              <line x1={i * 40 + 12} y1="35" x2={i * 40 + 8} y2="42" stroke="#f59e0b" strokeWidth="2" />
              <line x1={i * 40 + 28} y1="35" x2={i * 40 + 32} y2="42" stroke="#f59e0b" strokeWidth="2" />
            </g>
          ))}
          {chicken > maxDisplay && (
            <g className="transition-opacity duration-700" style={{ opacity: phase >= 2 ? 1 : 0 }}>
              <rect x={maxDisplay * 40} y="15" width="30" height="20" fill="#fde68a" rx="4" stroke="#d97706" strokeWidth="1" />
              <text x={maxDisplay * 40 + 15} y="28" textAnchor="middle" fontSize="10" fill="#d97706" fontWeight="bold">+{chicken - maxDisplay}</text>
            </g>
          )}
        </g>

        <g transform="translate(40, 140)">
          {Array.from({ length: Math.min(rabbit, maxDisplay) }).map((_, i) => (
            <g key={i} className="transition-all duration-700" style={{ opacity: phase >= 3 ? 1 : 0, transform: phase >= 3 ? 'scale(1)' : 'scale(0)', transformOrigin: 'center', transitionDelay: `${i * 100}ms` }}>
              <ellipse cx={i * 40 + 20} cy="20" rx="12" ry="10" fill="#a855f7" filter="url(#crShadow)" />
              <circle cx={i * 40 + 20} cy="8" r="8" fill="#a855f7" />
              <ellipse cx={i * 40 + 14} cy="2" rx="2" ry="5" fill="#a855f7" />
              <ellipse cx={i * 40 + 26} cy="2" rx="2" ry="5" fill="#a855f7" />
              <circle cx={i * 40 + 17} cy="6" r="1.5" fill="#1f2937" />
              <circle cx={i * 40 + 23} cy="6" r="1.5" fill="#1f2937" />
              <line x1={i * 40 + 10} y1="28" x2={i * 40 + 6} y2="35" stroke="#a855f7" strokeWidth="2" />
              <line x1={i * 40 + 30} y1="28" x2={i * 40 + 34} y2="35" stroke="#a855f7" strokeWidth="2" />
              <line x1={i * 40 + 14} y1="30" x2={i * 40 + 10} y2="38" stroke="#a855f7" strokeWidth="2" />
              <line x1={i * 40 + 26} y1="30" x2={i * 40 + 30} y2="38" stroke="#a855f7" strokeWidth="2" />
            </g>
          ))}
          {rabbit > maxDisplay && (
            <g className="transition-opacity duration-700" style={{ opacity: phase >= 3 ? 1 : 0 }}>
              <rect x={maxDisplay * 40} y="10" width="30" height="20" fill="#e9d5ff" rx="4" stroke="#9333ea" strokeWidth="1" />
              <text x={maxDisplay * 40 + 15} y="23" textAnchor="middle" fontSize="10" fill="#9333ea" fontWeight="bold">+{rabbit - maxDisplay}</text>
            </g>
          )}
        </g>

        {phase >= 4 && (
          <g className="transition-opacity duration-1000">
            <rect x="20" y="220" width="360" height="50" fill="white" rx="8" stroke="#f59e0b" strokeWidth="2" filter="url(#crShadow)" />
            <text x="200" y="245" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#f59e0b">兔子 = ({legs} - {heads}×2) / 2 = {rabbit}</text>
            <text x="200" y="265" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#a855f7">鸡 = {heads} - {rabbit} = {chicken}</text>
          </g>
        )}
      </svg>
    </VisualizationContainer>
  );
});

// ==================== 长方形面积 ====================
export const RectangleAreaVisualization = React.memo(({ state }: { state: MathState }) => {
  const length = useMemo(() => state.length ?? 8, [state]);
  const width = useMemo(() => state.width ?? 5, [state]);
  const area = useMemo(() => length * width, [length, width]);
  const perimeter = useMemo(() => 2 * (length + width), [length, width]);
  
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 1200),
      setTimeout(() => setPhase(2), 3000),
      setTimeout(() => setPhase(3), 5000),
      setTimeout(() => setPhase(4), 7000),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  const resetAnimation = useCallback(() => {
    setPhase(0);
    setTimeout(() => setPhase(1), 500);
    setTimeout(() => setPhase(2), 1500);
    setTimeout(() => setPhase(3), 2500);
    setTimeout(() => setPhase(4), 3500);
  }, []);

  const cellSize = 25;
  const rectWidth = length * cellSize;
  const rectHeight = width * cellSize;
  const offsetX = (400 - rectWidth) / 2;
  const offsetY = (400 - rectHeight) / 2;

  return (
    <VisualizationContainer
      title="长方形面积"
      icon="📐"
      description="计算长方形的面积和周长"
      mainColor="#3b82f6"
      gradientColors={['#eff6ff', '#dbeafe']}
      animationPhase={phase}
      onReset={resetAnimation}
      stats={[
        { label: '面积', value: area, unit: '平方单位', color: '#3b82f6', bgColor: '#eff6ff', borderColor: '#bfdbfe' },
        { label: '周长', value: perimeter, unit: '单位', color: '#f59e0b', bgColor: '#fffbeb', borderColor: '#fde68a' },
        { label: '长', value: length, color: '#22c55e', bgColor: '#f0fdf4', borderColor: '#bbf7d0' },
      ]}
      formulaSteps={[
        { step: 1, title: '认识长方形', description: '长方形有两条长边和两条短边，四个角都是直角' },
        { step: 2, title: '数格子', description: `每行有${length}个小方格，共有${width}行` },
        { step: 3, title: '面积公式', description: '面积 = 长 × 宽', formula: `面积 = ${length} × ${width} = ${area}` },
        { step: 4, title: '周长公式', description: '周长 = 2 × (长 + 宽)', formula: `周长 = 2×(${length}+${width}) = ${perimeter}` },
      ]}
      helpContent={{
        title: '长方形面积帮助',
        sections: [
          { heading: '问题描述', content: '已知长方形的长和宽，计算其面积和周长。例如：长8厘米，宽5厘米，求面积和周长。' },
          { heading: '解题方法', content: '面积是长方形里面能容纳多少个1×1的小方格，所以用长乘以宽。周长是四条边的总长度，所以用2乘以(长+宽)。' },
        ],
      }}
    >
      <svg viewBox="0 0 400 400" className="w-full h-auto">
        <defs>
          <linearGradient id="rectGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#60a5fa" />
            <stop offset="100%" stopColor="#3b82f6" />
          </linearGradient>
          <filter id="rectShadow">
            <feDropShadow dx="2" dy="2" stdDeviation="3" floodOpacity="0.15" />
          </filter>
        </defs>

        <g transform={`translate(${offsetX}, ${offsetY})`}>
          {phase >= 1 && (
            <rect x="0" y="0" width={rectWidth} height={rectHeight} fill="url(#rectGrad)" rx="4" stroke="#3b82f6" strokeWidth="2" filter="url(#rectShadow)" className="transition-all duration-1000" />
          )}

          {phase >= 2 && (
            <g>
              {Array.from({ length: width }).map((_, row) =>
                Array.from({ length: length }).map((_, col) => (
                  <rect key={`${row}-${col}`} x={col * cellSize} y={row * cellSize} width={cellSize - 1} height={cellSize - 1} fill="rgba(255,255,255,0.3)" className="transition-all duration-1000" style={{ transitionDelay: `${(row * length + col) * 30}ms` }} />
                ))
              )}
            </g>
          )}

          {phase >= 3 && (
            <>
              <line x1="-10" y1="0" x2="-10" y2={rectHeight} stroke="#ef4444" strokeWidth="2" />
              <text x="-15" y={rectHeight / 2} fill="#ef4444" fontSize="10" fontWeight="bold" textAnchor="middle" transform={`rotate(-90, -15, ${rectHeight / 2})`}>宽={width}</text>
              <line x1="0" y1={rectHeight + 10} x2={rectWidth} y2={rectHeight + 10} stroke="#22c55e" strokeWidth="2" />
              <text x={rectWidth / 2} y={rectHeight + 25} fill="#22c55e" fontSize="10" fontWeight="bold" textAnchor="middle">长={length}</text>
            </>
          )}

          {phase >= 4 && (
            <g>
              <rect x="-20" y={rectHeight + 40} width={rectWidth + 40} height="40" fill="white" rx="6" stroke="#3b82f6" strokeWidth="2" />
              <text x={rectWidth / 2} y={rectHeight + 60} textAnchor="middle" fontSize="11" fontWeight="bold" fill="#3b82f6">面积 = {length} × {width} = {area}</text>
              <text x={rectWidth / 2} y={rectHeight + 78} textAnchor="middle" fontSize="10" fontWeight="bold" fill="#f59e0b">周长 = 2×({length}+{width}) = {perimeter}</text>
            </g>
          )}
        </g>
      </svg>
    </VisualizationContainer>
  );
});

// ==================== 正方形面积 ====================
export const SquareAreaVisualization = React.memo(({ state }: { state: MathState }) => {
  const side = useMemo(() => state.side ?? 6, [state]);
  const area = useMemo(() => side * side, [side]);
  const perimeter = useMemo(() => 4 * side, [side]);
  
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 1200),
      setTimeout(() => setPhase(2), 3000),
      setTimeout(() => setPhase(3), 5000),
      setTimeout(() => setPhase(4), 7000),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  const resetAnimation = useCallback(() => {
    setPhase(0);
    setTimeout(() => setPhase(1), 500);
    setTimeout(() => setPhase(2), 1500);
    setTimeout(() => setPhase(3), 2500);
    setTimeout(() => setPhase(4), 3500);
  }, []);

  const cellSize = 28;
  const squareSize = side * cellSize;
  const offset = (400 - squareSize) / 2;

  return (
    <VisualizationContainer
      title="正方形面积"
      icon="⬜"
      description="计算正方形的面积和周长"
      mainColor="#22c55e"
      gradientColors={['#f0fdf4', '#dcfce7']}
      animationPhase={phase}
      onReset={resetAnimation}
      stats={[
        { label: '面积', value: area, unit: '平方单位', color: '#22c55e', bgColor: '#f0fdf4', borderColor: '#bbf7d0' },
        { label: '周长', value: perimeter, unit: '单位', color: '#f59e0b', bgColor: '#fffbeb', borderColor: '#fde68a' },
        { label: '边长', value: side, color: '#a855f7', bgColor: '#faf5ff', borderColor: '#e9d5ff' },
      ]}
      formulaSteps={[
        { step: 1, title: '认识正方形', description: '正方形四条边都相等，四个角都是直角' },
        { step: 2, title: '数格子', description: `每行有${side}个小方格，共有${side}行` },
        { step: 3, title: '面积公式', description: '面积 = 边长 × 边长', formula: `面积 = ${side} × ${side} = ${area}` },
        { step: 4, title: '周长公式', description: '周长 = 4 × 边长', formula: `周长 = 4 × ${side} = ${perimeter}` },
      ]}
      helpContent={{
        title: '正方形面积帮助',
        sections: [
          { heading: '问题描述', content: '已知正方形的边长，计算其面积和周长。例如：边长6厘米，求面积和周长。' },
          { heading: '解题方法', content: '正方形是特殊的长方形，四条边都相等。面积是边长的平方，周长是边长的4倍。' },
        ],
      }}
    >
      <svg viewBox="0 0 400 400" className="w-full h-auto">
        <defs>
          <linearGradient id="squareGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4ade80" />
            <stop offset="100%" stopColor="#22c55e" />
          </linearGradient>
          <filter id="squareShadow">
            <feDropShadow dx="2" dy="2" stdDeviation="3" floodOpacity="0.15" />
          </filter>
        </defs>

        <g transform={`translate(${offset}, ${offset - 60})`}>
          {phase >= 1 && (
            <rect x="0" y="0" width={squareSize} height={squareSize} fill="url(#squareGrad)" rx="4" stroke="#22c55e" strokeWidth="2" filter="url(#squareShadow)" className="transition-all duration-1000" />
          )}

          {phase >= 2 && (
            <g>
              {Array.from({ length: side }).map((_, row) =>
                Array.from({ length: side }).map((_, col) => (
                  <rect key={`${row}-${col}`} x={col * cellSize} y={row * cellSize} width={cellSize - 1} height={cellSize - 1} fill="rgba(255,255,255,0.3)" className="transition-all duration-1000" style={{ transitionDelay: `${(row * side + col) * 30}ms` }} />
                ))
              )}
            </g>
          )}

          {phase >= 3 && (
            <>
              <line x1="-10" y1="0" x2="-10" y2={squareSize} stroke="#a855f7" strokeWidth="2" />
              <text x="-15" y={squareSize / 2} fill="#a855f7" fontSize="10" fontWeight="bold" textAnchor="middle" transform={`rotate(-90, -15, ${squareSize / 2})`}>边长={side}</text>
              <line x1="0" y1={squareSize + 10} x2={squareSize} y2={squareSize + 10} stroke="#a855f7" strokeWidth="2" />
              <text x={squareSize / 2} y={squareSize + 25} fill="#a855f7" fontSize="10" fontWeight="bold" textAnchor="middle">边长={side}</text>
            </>
          )}

          {phase >= 4 && (
            <g>
              <rect x="-20" y={squareSize + 40} width={squareSize + 40} height="40" fill="white" rx="6" stroke="#22c55e" strokeWidth="2" />
              <text x={squareSize / 2} y={squareSize + 60} textAnchor="middle" fontSize="11" fontWeight="bold" fill="#22c55e">面积 = {side} × {side} = {area}</text>
              <text x={squareSize / 2} y={squareSize + 78} textAnchor="middle" fontSize="10" fontWeight="bold" fill="#f59e0b">周长 = 4 × {side} = {perimeter}</text>
            </g>
          )}
        </g>
      </svg>
    </VisualizationContainer>
  );
});

// ==================== 三角形面积 ====================
export const TriangleAreaVisualization = React.memo(({ state }: { state: MathState }) => {
  const base = useMemo(() => state.base ?? 8, [state]);
  const height = useMemo(() => state.height ?? 6, [state]);
  const area = useMemo(() => Math.round((base * height) / 2), [base, height]);
  
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 1200),
      setTimeout(() => setPhase(2), 3000),
      setTimeout(() => setPhase(3), 5000),
      setTimeout(() => setPhase(4), 7000),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  const resetAnimation = useCallback(() => {
    setPhase(0);
    setTimeout(() => setPhase(1), 500);
    setTimeout(() => setPhase(2), 1500);
    setTimeout(() => setPhase(3), 2500);
    setTimeout(() => setPhase(4), 3500);
  }, []);

  const scale = 30;
  const triBase = base * scale;
  const triHeight = height * scale;
  
  const paddingX = 60;
  const paddingY = 80;
  const formulaBoxHeight = 60;
  const viewBoxWidth = Math.max(triBase + paddingX, 400);
  const viewBoxHeight = Math.max(triHeight + paddingY + formulaBoxHeight, 350);
  const cx = viewBoxWidth / 2;
  const cy = (viewBoxHeight - formulaBoxHeight) / 2;

  return (
    <VisualizationContainer
      title="三角形面积"
      icon="▲"
      description="根据底和高计算三角形面积"
      mainColor="#ef4444"
      gradientColors={['#fef2f2', '#fee2e2']}
      animationPhase={phase}
      onReset={resetAnimation}
      stats={[
        { label: '面积', value: area, unit: '平方单位', color: '#ef4444', bgColor: '#fef2f2', borderColor: '#fee2e2' },
        { label: '底', value: base, color: '#3b82f6', bgColor: '#eff6ff', borderColor: '#bfdbfe' },
        { label: '高', value: height, color: '#22c55e', bgColor: '#f0fdf4', borderColor: '#bbf7d0' },
      ]}
      formulaSteps={[
        { step: 1, title: '认识三角形', description: '三角形有三条边和三个角，底和高必须垂直' },
        { step: 2, title: '与长方形比较', description: `三角形面积是${base}×${height}长方形的一半` },
        { step: 3, title: '面积公式', description: '面积 = (底 × 高) / 2', formula: `面积 = (${base} × ${height}) / 2 = ${area}` },
        { step: 4, title: '直观证明', description: '两个完全一样的三角形可以拼成一个长方形' },
      ]}
      helpContent={{
        title: '三角形面积帮助',
        sections: [
          { heading: '问题描述', content: '已知三角形的底和高，计算其面积。例如：底8厘米，高6厘米，求面积。' },
          { heading: '解题方法', content: '三角形的面积是等底等高长方形面积的一半。想象两个完全一样的三角形可以拼成一个长方形，所以面积公式是(底×高)/2。' },
        ],
      }}
    >
      <svg viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`} className="w-full h-auto">
        <defs>
          <linearGradient id="triGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f87171" />
            <stop offset="100%" stopColor="#ef4444" />
          </linearGradient>
          <filter id="triShadow">
            <feDropShadow dx="2" dy="2" stdDeviation="3" floodOpacity="0.15" />
          </filter>
        </defs>

        <g transform={`translate(${cx}, ${cy})`}>
          {phase >= 1 && (
            <polygon points={`${-triBase/2},${triHeight/2} ${triBase/2},${triHeight/2} 0,${-triHeight/2}`} fill="url(#triGrad)" stroke="#ef4444" strokeWidth="2" filter="url(#triShadow)" className="transition-all duration-1000" />
          )}

          {phase >= 2 && (
            <g className="transition-opacity duration-1000">
              <rect x={-triBase/2} y={-triHeight/2} width={triBase} height={triHeight} fill="rgba(59,130,246,0.1)" stroke="#3b82f6" strokeWidth="1" strokeDasharray="4,4" />
            </g>
          )}

          {phase >= 3 && (
            <>
              <line x1={-triBase/2 - 15} y1={triHeight/2} x2={triBase/2 + 15} y2={triHeight/2} stroke="#3b82f6" strokeWidth="2" />
              <text x="0" y={triHeight/2 + 25} fill="#3b82f6" fontSize="10" fontWeight="bold" textAnchor="middle">底 = {base}</text>
              <line x1="0" y1={-triHeight/2 - 10} x2="0" y2={triHeight/2 + 10} stroke="#22c55e" strokeWidth="2" />
              <text x="-20" y="0" fill="#22c55e" fontSize="10" fontWeight="bold" textAnchor="middle">高 = {height}</text>
            </>
          )}

          {phase >= 4 && (
            <g className="transition-opacity duration-1000">
              <rect x={-triBase/2 - 30} y={triHeight/2 + 40} width={triBase + 60} height="40" fill="white" rx="6" stroke="#ef4444" strokeWidth="2" />
              <text x="0" y={triHeight/2 + 65} textAnchor="middle" fontSize="11" fontWeight="bold" fill="#ef4444">面积 = ({base} × {height}) / 2 = {area}</text>
            </g>
          )}
        </g>
      </svg>
    </VisualizationContainer>
  );
});

// ==================== 圆形面积 ====================
export const CircleAreaVisualization = React.memo(({ state }: { state: MathState }) => {
  const radius = useMemo(() => state.radius ?? 5, [state]);
  const area = useMemo(() => Math.round(Math.PI * radius * radius), [radius]);
  const circumference = useMemo(() => Math.round(2 * Math.PI * radius), [radius]);
  
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 1200),
      setTimeout(() => setPhase(2), 3000),
      setTimeout(() => setPhase(3), 5000),
      setTimeout(() => setPhase(4), 7000),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  const resetAnimation = useCallback(() => {
    setPhase(0);
    setTimeout(() => setPhase(1), 500);
    setTimeout(() => setPhase(2), 1500);
    setTimeout(() => setPhase(3), 2500);
    setTimeout(() => setPhase(4), 3500);
  }, []);

  const scale = 25;
  const r = radius * scale;
  
  const paddingX = 60;
  const paddingY = 40;
  const formulaBoxHeight = 80;
  const viewBoxWidth = Math.max(r * 2 + paddingX, 400);
  const viewBoxHeight = Math.max(r * 2 + paddingY + formulaBoxHeight, 350);
  const cx = viewBoxWidth / 2;
  const cy = (viewBoxHeight - formulaBoxHeight) / 2;

  return (
    <VisualizationContainer
      title="圆形面积"
      icon="⚪"
      description="计算圆形的面积和周长"
      mainColor="#a855f7"
      gradientColors={['#faf5ff', '#f3e8ff']}
      animationPhase={phase}
      onReset={resetAnimation}
      stats={[
        { label: '面积', value: area, unit: '平方单位', color: '#a855f7', bgColor: '#faf5ff', borderColor: '#e9d5ff' },
        { label: '周长', value: circumference, unit: '单位', color: '#f59e0b', bgColor: '#fffbeb', borderColor: '#fde68a' },
        { label: '半径', value: radius, color: '#22c55e', bgColor: '#f0fdf4', borderColor: '#bbf7d0' },
      ]}
      formulaSteps={[
        { step: 1, title: '认识圆形', description: '圆形有一个中心点，半径是从圆心到边缘的距离' },
        { step: 2, title: '半径与直径', description: '直径是半径的2倍，直径 = 2 × 半径' },
        { step: 3, title: '面积公式', description: '面积 = π × 半径²（π约等于3.14）', formula: `面积 = π × ${radius}² ≈ ${area}` },
        { step: 4, title: '周长公式', description: '周长 = 2 × π × 半径', formula: `周长 = 2π${radius} ≈ ${circumference}` },
      ]}
      helpContent={{
        title: '圆形面积帮助',
        sections: [
          { heading: '问题描述', content: '已知圆形的半径，计算其面积和周长。例如：半径5厘米，求面积和周长。' },
          { heading: '解题方法', content: '圆周率π约等于3.14。面积公式是π乘以半径的平方，周长公式是2乘以π乘以半径。' },
        ],
      }}
    >
      <svg viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`} className="w-full h-auto">
        <defs>
          <linearGradient id="circleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#c084fc" />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>
          <filter id="circleShadow">
            <feDropShadow dx="2" dy="2" stdDeviation="3" floodOpacity="0.15" />
          </filter>
        </defs>

        <g transform={`translate(${cx}, ${cy})`}>
          {phase >= 1 && (
            <circle cx="0" cy="0" r={r} fill="url(#circleGrad)" stroke="#a855f7" strokeWidth="2" filter="url(#circleShadow)" className="transition-all duration-1000" />
          )}

          {phase >= 2 && (
            <g className="transition-opacity duration-1000">
              <circle cx="0" cy="0" r="3" fill="#a855f7" />
              <line x1="0" y1="0" x2={r} y2="0" stroke="#3b82f6" strokeWidth="2" />
              <text x={r/2} y="-10" fill="#3b82f6" fontSize="10" fontWeight="bold">r={radius}</text>
            </g>
          )}

          {phase >= 3 && (
            <g className="transition-opacity duration-1000">
              <line x1={-r - 10} y1="0" x2={r + 10} y2="0" stroke="#ef4444" strokeWidth="2" strokeDasharray="4,4" />
              <text x="0" y="-r - 20" fill="#ef4444" fontSize="10" fontWeight="bold" textAnchor="middle">直径 = {radius * 2}</text>
            </g>
          )}

          {phase >= 4 && (
            <g className="transition-opacity duration-1000">
              <rect x={-r - 20} y={r + 20} width={r * 2 + 40} height="40" fill="white" rx="6" stroke="#a855f7" strokeWidth="2" />
              <text x="0" y={r + 45} textAnchor="middle" fontSize="11" fontWeight="bold" fill="#a855f7">面积 = π × {radius}² ≈ {area}</text>
              <text x="0" y={r + 62} textAnchor="middle" fontSize="10" fontWeight="bold" fill="#f59e0b">周长 = 2π{r} ≈ {circumference}</text>
            </g>
          )}
        </g>
      </svg>
    </VisualizationContainer>
  );
});

// ==================== 和倍问题 ====================
export const SumMultipleVisualization = React.memo(({ state }: { state: MathState }) => {
  const sum = useMemo(() => state.sum ?? 120, [state]);
  const multiple = useMemo(() => state.multiple ?? 3, [state]);
  const small = useMemo(() => Math.round(sum / (multiple + 1)), [sum, multiple]);
  const large = useMemo(() => small * multiple, [small, multiple]);
  
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 1200),
      setTimeout(() => setPhase(2), 2500),
      setTimeout(() => setPhase(3), 4000),
      setTimeout(() => setPhase(4), 6000),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  const resetAnimation = useCallback(() => {
    setPhase(0);
    setTimeout(() => setPhase(1), 500);
    setTimeout(() => setPhase(2), 1200);
    setTimeout(() => setPhase(3), 2000);
    setTimeout(() => setPhase(4), 3000);
  }, []);

  const unitWidth = 50;

  return (
    <VisualizationContainer
      title="和倍问题"
      icon="🔢"
      description="已知两数之和与倍数关系，求这两个数"
      mainColor="#22c55e"
      gradientColors={['#f0fdf4', '#dcfce7']}
      animationPhase={phase}
      onReset={resetAnimation}
      stats={[
        { label: '小数', value: small, color: '#22c55e', bgColor: '#f0fdf4', borderColor: '#bbf7d0' },
        { label: '大数', value: large, color: '#f59e0b', bgColor: '#fffbeb', borderColor: '#fde68a' },
        { label: '倍数', value: multiple, color: '#a855f7', bgColor: '#faf5ff', borderColor: '#e9d5ff' },
      ]}
      formulaSteps={[
        { step: 1, title: '理解问题', description: `大数是小数的${multiple}倍，两数之和为${sum}` },
        { step: 2, title: '确定份数', description: `小数占1份，大数占${multiple}份，总共${multiple + 1}份` },
        { step: 3, title: '计算小数', description: '和除以总份数等于1份的数量', formula: `小数 = ${sum} / (${multiple} + 1) = ${small}` },
        { step: 4, title: '计算大数', description: '小数乘以倍数得到大数', formula: `大数 = ${small} * ${multiple} = ${large}` },
      ]}
      helpContent={{
        title: '和倍问题帮助',
        sections: [
          { heading: '问题描述', content: '已知两个数的和，以及它们之间的倍数关系，求这两个数。例如：两数之和为120，大数是小数的3倍，求这两个数。' },
          { heading: '解题方法', content: '把小数看作1份，大数就是倍数份，总共是(倍数+1)份。用和除以总份数得到1份的量，就是小数；小数乘以倍数就是大数。' },
        ],
      }}
    >
      <svg viewBox="0 0 400 400" className="w-full h-auto">
        <defs>
          <linearGradient id="smSmall" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#22c55e" />
            <stop offset="100%" stopColor="#4ade80" />
          </linearGradient>
          <linearGradient id="smLarge" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#fbbf24" />
          </linearGradient>
          <filter id="smShadow">
            <feDropShadow dx="0" dy="3" stdDeviation="4" floodOpacity="0.15" />
          </filter>
        </defs>

        <g transform="translate(20, 80)">
          {Array.from({ length: multiple + 1 }).map((_, i) => (
            <g key={i}>
              <rect x={i * (unitWidth + 5)} y="0" width={unitWidth} height={i === 0 ? 60 : 45} rx="4" fill={i === 0 ? 'url(#smSmall)' : 'url(#smLarge)'} filter="url(#smShadow)" className="transition-all duration-1000" style={{ opacity: phase >= 1 && i <= phase ? 1 : 0, transform: phase >= 1 && i <= phase ? 'scaleY(1)' : 'scaleY(0)', transformOrigin: 'bottom', transitionDelay: `${i * 200}ms` }} />
              {i === 0 && <text x={i * (unitWidth + 5) + unitWidth / 2} y="-8" textAnchor="middle" fontSize="10" fill="#166534" fontWeight="bold">小数</text>}
              {i > 0 && <text x={i * (unitWidth + 5) + unitWidth / 2} y="-8" textAnchor="middle" fontSize="10" fill="#b45309">份{i}</text>}
            </g>
          ))}
          
          {phase >= 2 && (
            <g className="transition-opacity duration-1000">
              <path d="M-5 75 L-5 -15 M-5 -15 L-15 -15" stroke="#9ca3af" strokeWidth="2" fill="none" />
              <path d={`M${(multiple + 1) * (unitWidth + 5) - 5} 75 L${(multiple + 1) * (unitWidth + 5) - 5} -15 M${(multiple + 1) * (unitWidth + 5) - 5} -15 L${(multiple + 1) * (unitWidth + 5) + 5} -15`} stroke="#9ca3af" strokeWidth="2" fill="none" />
              <text x={(multiple + 1) * (unitWidth + 5) / 2} y="-30" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#166534">和 = {sum} ({multiple + 1}份)</text>
            </g>
          )}
        </g>

        {phase >= 4 && (
          <g className="transition-opacity duration-1000">
            <rect x="20" y="180" width="360" height="80" fill="white" rx="8" stroke="#22c55e" strokeWidth="2" filter="url(#smShadow)" />
            <text x="200" y="210" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#22c55e">小数 = {sum} / ({multiple} + 1) = {small}</text>
            <text x="200" y="235" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#f59e0b">大数 = {small} * {multiple} = {large}</text>
          </g>
        )}
      </svg>
    </VisualizationContainer>
  );
});

// ==================== 相遇问题 ====================
export const MeetingProblemVisualization = React.memo(({ state }: { state: MathState }) => {
  const distance = useMemo(() => state.distance ?? 300, [state]);
  const speedA = useMemo(() => state.speedA ?? 30, [state]);
  const speedB = useMemo(() => state.speedB ?? 20, [state]);
  const meetingTime = useMemo(() => Math.round(distance / (speedA + speedB)), [distance, speedA, speedB]);
  const meetingPointA = useMemo(() => speedA * meetingTime, [speedA, meetingTime]);
  
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 1200),
      setTimeout(() => setPhase(2), 3000),
      setTimeout(() => setPhase(3), 5000),
      setTimeout(() => setPhase(4), 7000),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  const resetAnimation = useCallback(() => {
    setPhase(0);
    setTimeout(() => setPhase(1), 500);
    setTimeout(() => setPhase(2), 1500);
    setTimeout(() => setPhase(3), 2500);
    setTimeout(() => setPhase(4), 3500);
  }, []);

  const viewBoxWidth = 400;
  const viewBoxHeight = 280;
  const paddingLeft = 40;
  const paddingRight = 40;
  const availableWidth = viewBoxWidth - paddingLeft - paddingRight;
  const maxDistance = 500;
  const minRoadLength = 120;
  const scale = availableWidth / maxDistance;
  const calculatedRoadLength = distance * scale;
  const roadLength = Math.max(calculatedRoadLength, minRoadLength);
  const displayScale = roadLength / distance;
  const carX = phase >= 2 ? meetingPointA * displayScale : 0;
  const car2X = phase >= 2 ? roadLength - (speedB * meetingTime * displayScale) : roadLength;

  return (
    <VisualizationContainer
      title="相遇问题"
      icon="🚗"
      description="两车相向而行，计算相遇时间"
      mainColor="#3b82f6"
      gradientColors={['#eff6ff', '#dbeafe']}
      animationPhase={phase}
      onReset={resetAnimation}
      stats={[
        { label: '相遇时间', value: meetingTime, unit: '小时', color: '#3b82f6', bgColor: '#eff6ff', borderColor: '#bfdbfe' },
        { label: '甲车行驶', value: meetingPointA, unit: '千米', color: '#22c55e', bgColor: '#f0fdf4', borderColor: '#bbf7d0' },
        { label: '乙车行驶', value: distance - meetingPointA, unit: '千米', color: '#f59e0b', bgColor: '#fffbeb', borderColor: '#fde68a' },
      ]}
      formulaSteps={[
        { step: 1, title: '理解问题', description: `甲车从A地出发，乙车从B地出发，两地相距${distance}千米` },
        { step: 2, title: '速度相加', description: '两车相向而行，速度相加', formula: `速度和 = ${speedA} + ${speedB} = ${speedA + speedB} 千米/小时` },
        { step: 3, title: '相遇时间', description: '路程除以速度和', formula: `相遇时间 = ${distance} / (${speedA} + ${speedB}) = ${meetingTime}小时` },
        { step: 4, title: '相遇位置', description: '甲车行驶距离 = 甲车速度 × 相遇时间', formula: `甲车行驶 = ${speedA} × ${meetingTime} = ${meetingPointA}千米` },
      ]}
      helpContent={{
        title: '相遇问题帮助',
        sections: [
          { heading: '问题描述', content: '甲乙两车从两地相向而行，已知两地距离和两车速度，求相遇时间和相遇位置。例如：两地相距300千米，甲车速度30千米/小时，乙车速度20千米/小时。' },
          { heading: '解题方法', content: '相遇问题的关键是速度和。两车相向而行，每小时靠近的距离是两车速度之和。用总路程除以速度和得到相遇时间。' },
        ],
      }}
    >
      <svg viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`} className="w-full h-full">
        <defs>
          <filter id="carShadow">
            <feDropShadow dx="0" dy="3" stdDeviation="3" floodOpacity="0.15" />
          </filter>
        </defs>

        <g transform={`translate(${paddingLeft}, ${viewBoxHeight / 2 - 30})`}>
          <rect x="0" y="20" width={roadLength} height="8" fill="#e5e7eb" rx="4" />
          <rect x="0" y="24" width={roadLength} height="4" fill="#d1d5db" rx="2" />
          
          {Array.from({ length: Math.min(10, Math.floor(distance / 50)) }).map((_, i) => (
            <rect key={i} x={(i + 1) * (roadLength / (Math.min(10, Math.floor(distance / 50)) + 1))} y="22" width="4" height="6" fill="#9ca3af" rx="1" />
          ))}

          <g transform={`translate(${carX}, -15)`} className="transition-all duration-1000">
            <rect x="0" y="0" width="35" height="18" fill="#22c55e" rx="3" filter="url(#carShadow)" />
            <circle cx="8" cy="18" r="6" fill="#1f2937" />
            <circle cx="27" cy="18" r="6" fill="#1f2937" />
            <rect x="25" y="3" width="8" height="6" fill="#6ee7b7" />
            {phase >= 3 && <text x="17" y="38" textAnchor="middle" fontSize="9" fill="#22c55e" fontWeight="bold">{speedA}千米/小时</text>}
          </g>

          <g transform={`translate(${car2X - 35}, -15)`} className="transition-all duration-1000">
            <rect x="0" y="0" width="35" height="18" fill="#f59e0b" rx="3" filter="url(#carShadow)" />
            <circle cx="8" cy="18" r="6" fill="#1f2937" />
            <circle cx="27" cy="18" r="6" fill="#1f2937" />
            <rect x="2" y="3" width="8" height="6" fill="#fcd34d" />
            {phase >= 3 && <text x="17" y="-8" textAnchor="middle" fontSize="9" fill="#f59e0b" fontWeight="bold">{speedB}千米/小时</text>}
          </g>

          {phase >= 1 && (
            <>
              <rect x="-5" y="0" width="15" height="40" fill="#9ca3af" rx="2" />
              <text x="2" y="55" fontSize="10" fontWeight="bold" fill="#6b7280">A地</text>
              <rect x={roadLength - 10} y="0" width="15" height="40" fill="#9ca3af" rx="2" />
              <text x={roadLength - 3} y="55" fontSize="10" fontWeight="bold" fill="#6b7280">B地</text>
            </>
          )}

          {phase >= 4 && (
            <g className="transition-opacity duration-1000">
              <circle cx={meetingPointA * displayScale} cy="24" r="8" fill="#ef4444" opacity="0.8" />
              <text x={meetingPointA * displayScale} y="65" textAnchor="middle" fontSize="9" fill="#ef4444" fontWeight="bold">相遇点</text>
            </g>
          )}
        </g>

        {phase >= 4 && (
          <g className="transition-opacity duration-1000">
            <rect x="20" y={viewBoxHeight - 60} width={viewBoxWidth - 40} height="45" fill="white" rx="8" stroke="#3b82f6" strokeWidth="2" filter="url(#carShadow)" />
            <text x={viewBoxWidth / 2} y={viewBoxHeight - 38} textAnchor="middle" fontSize="10" fontWeight="bold" fill="#3b82f6">相遇时间 = {distance} / ({speedA} + {speedB}) = {meetingTime}小时</text>
            <text x={viewBoxWidth / 2} y={viewBoxHeight - 22} textAnchor="middle" fontSize="9" fontWeight="bold" fill="#22c55e">甲车行驶 = {speedA} × {meetingTime} = {meetingPointA}千米</text>
          </g>
        )}
      </svg>
    </VisualizationContainer>
  );
});

// ==================== 追及问题 ====================
export const ChasingProblemVisualization = React.memo(({ state }: { state: MathState }) => {
  const distance = useMemo(() => state.distance ?? 100, [state]);
  const speedA = useMemo(() => state.speedA ?? 50, [state]);
  const speedB = useMemo(() => state.speedB ?? 30, [state]);
  const chaseTime = useMemo(() => Math.round(distance / (speedA - speedB)), [distance, speedA, speedB]);
  const chaseDistance = useMemo(() => speedA * chaseTime, [speedA, chaseTime]);
  
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 1200),
      setTimeout(() => setPhase(2), 3000),
      setTimeout(() => setPhase(3), 5000),
      setTimeout(() => setPhase(4), 7000),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  const resetAnimation = useCallback(() => {
    setPhase(0);
    setTimeout(() => setPhase(1), 500);
    setTimeout(() => setPhase(2), 1500);
    setTimeout(() => setPhase(3), 2500);
    setTimeout(() => setPhase(4), 3500);
  }, []);

  const viewBoxWidth = 400;
  const viewBoxHeight = 280;
  const paddingLeft = 40;
  const paddingRight = 40;
  const maxChaseDistance = 2000;
  const availableWidth = viewBoxWidth - paddingLeft - paddingRight;
  const scale = availableWidth / maxChaseDistance;
  const roadLength = Math.min(chaseDistance * scale + 80, availableWidth);

  return (
    <VisualizationContainer
      title="追及问题"
      icon="🏎️"
      description="快车追慢车，计算追及时间"
      mainColor="#ef4444"
      gradientColors={['#fef2f2', '#fee2e2']}
      animationPhase={phase}
      onReset={resetAnimation}
      stats={[
        { label: '追及时间', value: chaseTime, unit: '小时', color: '#ef4444', bgColor: '#fef2f2', borderColor: '#fee2e2' },
        { label: '追及距离', value: chaseDistance, unit: '千米', color: '#3b82f6', bgColor: '#eff6ff', borderColor: '#bfdbfe' },
        { label: '速度差', value: speedA - speedB, unit: '千米/小时', color: '#f59e0b', bgColor: '#fffbeb', borderColor: '#fde68a' },
      ]}
      formulaSteps={[
        { step: 1, title: '理解问题', description: `慢车在前，快车在后，初始距离${distance}千米` },
        { step: 2, title: '速度相减', description: '快车追慢车，速度相减', formula: `速度差 = ${speedA} - ${speedB} = ${speedA - speedB} 千米/小时` },
        { step: 3, title: '追及时间', description: '距离除以速度差', formula: `追及时间 = ${distance} / (${speedA} - ${speedB}) = ${chaseTime}小时` },
        { step: 4, title: '追及距离', description: '快车行驶距离 = 快车速度 × 追及时间', formula: `快车行驶 = ${speedA} × ${chaseTime} = ${chaseDistance}千米` },
      ]}
      helpContent={{
        title: '追及问题帮助',
        sections: [
          { heading: '问题描述', content: '快车在慢车后面，已知初始距离和两车速度，求快车追上慢车所需的时间和行驶距离。例如：初始距离100千米，快车速度50千米/小时，慢车速度30千米/小时。' },
          { heading: '解题方法', content: '追及问题的关键是速度差。快车每小时比慢车多行驶的距离就是速度差。用初始距离除以速度差得到追及时间。' },
        ],
      }}
    >
      <svg viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`} className="w-full h-full">
        <defs>
          <filter id="chaseShadow">
            <feDropShadow dx="0" dy="3" stdDeviation="3" floodOpacity="0.15" />
          </filter>
        </defs>

        <g transform={`translate(${paddingLeft}, ${viewBoxHeight / 2 - 30})`}>
          <rect x="0" y="20" width={roadLength} height="8" fill="#e5e7eb" rx="4" />
          <rect x="0" y="24" width={roadLength} height="4" fill="#d1d5db" rx="2" />

          {phase >= 1 && (
            <g>
              <rect x="50" y="0" width="35" height="18" fill="#22c55e" rx="3" filter="url(#chaseShadow)" />
              <circle cx="58" cy="18" r="6" fill="#1f2937" />
              <circle cx="77" cy="18" r="6" fill="#1f2937" />
              <text x="67" y="-8" textAnchor="middle" fontSize="9" fill="#22c55e" fontWeight="bold">慢车</text>
            </g>
          )}

          {phase >= 2 && (
            <g>
              <rect x="0" y="-5" width="40" height="20" fill="#ef4444" rx="3" filter="url(#chaseShadow)" />
              <circle cx="10" cy="20" r="7" fill="#1f2937" />
              <circle cx="30" cy="20" r="7" fill="#1f2937" />
              <polygon points="40,10 50,14 40,18" fill="#fca5a5" />
              <text x="20" y="-18" textAnchor="middle" fontSize="9" fill="#ef4444" fontWeight="bold">快车</text>
            </g>
          )}

          {phase >= 3 && (
            <g className="transition-all duration-1000">
              <rect x={chaseDistance * scale - 40} y="-5" width="40" height="20" fill="#ef4444" rx="3" filter="url(#chaseShadow)" />
              <circle cx={chaseDistance * scale - 30} cy="20" r="7" fill="#1f2937" />
              <circle cx={chaseDistance * scale - 10} cy="20" r="7" fill="#1f2937" />
              <polygon points={chaseDistance * scale + 0 + ',10 ' + (chaseDistance * scale + 10) + ',14 ' + (chaseDistance * scale + 0) + ',18'} fill="#fca5a5" />
              
              <rect x={chaseDistance * scale - 40} y="0" width="35" height="18" fill="#22c55e" rx="3" filter="url(#chaseShadow)" />
              <circle cx={chaseDistance * scale - 32} cy="18" r="6" fill="#1f2937" />
              <circle cx={chaseDistance * scale - 13} cy="18" r="6" fill="#1f2937" />
            </g>
          )}

          {phase >= 4 && (
            <g className="transition-opacity duration-1000">
              <circle cx={chaseDistance * scale - 20} cy="24" r="8" fill="#f59e0b" opacity="0.8" />
              <text x={chaseDistance * scale - 20} y="55" textAnchor="middle" fontSize="9" fill="#f59e0b" fontWeight="bold">追上点</text>
            </g>
          )}
        </g>

        {phase >= 4 && (
          <g className="transition-opacity duration-1000">
            <rect x="20" y={viewBoxHeight - 60} width={viewBoxWidth - 40} height="40" fill="white" rx="8" stroke="#ef4444" strokeWidth="2" filter="url(#chaseShadow)" />
            <text x={viewBoxWidth / 2} y={viewBoxHeight - 35} textAnchor="middle" fontSize="11" fontWeight="bold" fill="#ef4444">追及时间 = {distance} / ({speedA} - {speedB}) = {chaseTime}小时</text>
            <text x={viewBoxWidth / 2} y={viewBoxHeight - 18} textAnchor="middle" fontSize="10" fontWeight="bold" fill="#3b82f6">快车行驶 = {speedA} × {chaseTime} = {chaseDistance}千米</text>
          </g>
        )}
      </svg>
    </VisualizationContainer>
  );
});

// ==================== 火车过桥问题 ====================
export const TrainBridgeVisualization = React.memo(({ state }: { state: MathState }) => {
  const trainLength = useMemo(() => state.trainLength ?? 120, [state]);
  const bridgeLength = useMemo(() => state.bridgeLength ?? 280, [state]);
  
  const viewBoxWidth = 500;
  const viewBoxHeight = 280;
  const paddingLeft = 60;
  const paddingRight = 60;
  const scale = (viewBoxWidth - paddingLeft - paddingRight) / (bridgeLength + trainLength * 1.5);
  
  const bridgeX = paddingLeft;
  const bridgeWidth = bridgeLength * scale;
  const trainWidth = trainLength * scale;
  
  const minOffset = -trainWidth;
  const maxOffset = bridgeWidth + trainWidth;
  
  const [trainOffset, setTrainOffset] = useState(-trainWidth);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [startOffset, setStartOffset] = useState(0);

  const trainHeadX = bridgeX + trainOffset;
  const trainTailX = trainHeadX - trainWidth;
  
  const traveledDistance = Math.max(0, trainHeadX - bridgeX);
  const distanceToTailLeave = Math.max(0, (bridgeX + bridgeWidth) - trainTailX);
  const isOnBridge = trainHeadX >= bridgeX && trainTailX <= bridgeX + bridgeWidth;
  const isCompletelyOnBridge = trainTailX >= bridgeX && trainHeadX <= bridgeX + bridgeWidth;
  const isLeavingBridge = trainTailX >= bridgeX && trainTailX <= bridgeX + bridgeWidth;

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setStartX(e.clientX);
    setStartOffset(trainOffset);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const deltaX = e.clientX - startX;
    const sensitivity = 2;
    let newOffset = startOffset + deltaX * sensitivity;
    newOffset = Math.max(minOffset, Math.min(maxOffset, newOffset));
    setTrainOffset(newOffset);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
  };

  const handleReset = () => {
    setTrainOffset(-trainWidth);
  };

  const renderTrain = () => {
    return (
      <g 
        className="cursor-grab" 
        style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
        onMouseDown={handleMouseDown}
      >
        <g transform={`translate(${trainOffset}, 0)`}>
          <rect x="0" y="-18" width={trainWidth} height="36" fill="#E53935" rx="4" />
          
          <rect x="0" y="-18" width={trainWidth} height="6" fill="#EF5350" rx="2" />
          
          <rect x="0" y="-22" width={trainWidth} height="4" fill="#FFEB3B" opacity="0.8" />
          
          <rect x={trainWidth - 30} y="-20" width="25" height="8" fill="#455A64" rx="2" />
          <rect x={trainWidth - 28} y="-18" width="21" height="4" fill="#81D4FA" opacity="0.6" />
          
          {Array.from({ length: Math.max(3, Math.floor((trainWidth - 40) / 25)) }).map((_, i) => (
            <g key={i}>
              <rect x={10 + i * 25} y="-14" width="15" height="8" fill="#455A64" opacity="0.7" rx="1" />
              <rect x={12 + i * 25} y="-13" width="11" height="4" fill="#81D4FA" opacity="0.5" />
            </g>
          ))}
          
          {Array.from({ length: Math.max(4, Math.floor(trainWidth / 20)) }).map((_, i) => (
            <g key={i}>
              <circle cx={i * 20 + 10} cy="18" r="8" fill="#455A64" />
              <circle cx={i * 20 + 10} cy="18" r="5" fill="#607D8B" />
              <circle cx={i * 20 + 10} cy="18" r="2" fill="#FFEB3B" />
            </g>
          ))}
          
          <rect x={trainWidth - 15} y="-14" width="10" height="6" fill="#FFEB3B" rx="2" />
          
          <g transform="translate(0, -25)">
            <ellipse cx="-5" cy="0" rx="4" ry="6" fill="#5D4037" opacity="0.6">
              <animate attributeName="opacity" values="0.6;0.3;0.6" dur="0.5s" repeatCount="indefinite" />
            </ellipse>
            <ellipse cx="0" cy="-2" rx="3" ry="5" fill="#5D4037" opacity="0.5">
              <animate attributeName="opacity" values="0.5;0.2;0.5" dur="0.4s" repeatCount="indefinite" />
            </ellipse>
            <ellipse cx="5" cy="0" rx="3" ry="4" fill="#5D4037" opacity="0.4">
              <animate attributeName="opacity" values="0.4;0.2;0.4" dur="0.6s" repeatCount="indefinite" />
            </ellipse>
          </g>
        </g>
      </g>
    );
  };

  const renderBridge = () => {
    return (
      <g>
        <ellipse cx={bridgeX} cy="70" rx="25" ry="15" fill="#9E9E9E" />
        <ellipse cx={bridgeX + bridgeWidth} cy="70" rx="25" ry="15" fill="#9E9E9E" />
        
        <rect x={bridgeX - 8} y="35" width="16" height="40" fill="#757575" rx="2" />
        <rect x={bridgeX + bridgeWidth - 8} y="35" width="16" height="40" fill="#757575" rx="2" />
        
        <rect x={bridgeX} y="30" width={bridgeWidth} height="15" fill="#BDBDBD" rx="2" />
        
        <rect x={bridgeX} y="25" width={bridgeWidth} height="6" fill="#E0E0E0" />
        
        {Array.from({ length: Math.max(3, Math.floor(bridgeWidth / 40)) }).map((_, i) => (
          <rect 
            key={i} 
            x={bridgeX + i * (bridgeWidth / Math.max(3, Math.floor(bridgeWidth / 40)))} 
            y="22" 
            width="6" 
            height="8" 
            fill="#757575" 
            rx="1"
          />
        ))}
        
        <rect x={bridgeX - 3} y="28" width="3" height="17" fill="#FF9800" />
        <rect x={bridgeX + bridgeWidth} y="28" width="3" height="17" fill="#FF9800" />
        
        <rect x={bridgeX} y="45" width={bridgeWidth} height="8" fill="#616161" />
        
        {Array.from({ length: Math.floor(bridgeWidth / 30) }).map((_, i) => (
          <rect 
            key={i} 
            x={bridgeX + 15 + i * 30} 
            y="45" 
            width="10" 
            height="8" 
            fill="#424242" 
          />
        ))}
      </g>
    );
  };

  const renderTrack = () => {
    return (
      <g>
        <line x1="0" y1="50" x2={viewBoxWidth} y2="50" stroke="#455A64" strokeWidth="4" />
        <line x1="0" y1="56" x2={viewBoxWidth} y2="56" stroke="#455A64" strokeWidth="4" />
        
        {Array.from({ length: Math.floor(viewBoxWidth / 20) }).map((_, i) => (
          <rect key={i} x={i * 20} y="48" width="16" height="10" fill="#795548" opacity="0.6" />
        ))}
      </g>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between bg-white p-3 rounded-xl border border-gray-200">
        <span className="text-lg font-bold text-gray-800">🚂 火车过桥大挑战</span>
        <span className="text-sm px-3 py-1 bg-blue-100 text-blue-600 rounded-full font-medium">准备阶段</span>
      </div>

      <div className="bg-white/90 p-3 rounded-xl border border-gray-200">
        <div className="flex items-center justify-center gap-4">
          <div className="text-center">
            <div className="text-xs text-gray-500">🚂 车长</div>
            <div className="font-bold text-red-500 text-lg">{trainLength}米</div>
          </div>
          <div className="w-px h-10 bg-gray-200" />
          <div className="text-center">
            <div className="text-xs text-gray-500">🌉 桥长</div>
            <div className="font-bold text-blue-500 text-lg">{bridgeLength}米</div>
          </div>
          <div className="w-px h-10 bg-gray-200" />
          <div className="text-center">
            <div className="text-xs text-gray-500">📏 行驶路程</div>
            <div className="font-bold text-green-500 text-lg">{Math.round(traveledDistance / scale)}米</div>
          </div>
        </div>
      </div>

      <div className="flex justify-center" onMouseMove={handleMouseMove} onMouseUp={handleMouseUp} onMouseLeave={handleMouseLeave}>
        <svg viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`} className="w-full max-w-md h-auto">
          <defs>
            <linearGradient id="skyGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#E3F2FD" />
              <stop offset="50%" stopColor="#BBDEFB" />
              <stop offset="100%" stopColor="#90CAF9" />
            </linearGradient>
            <linearGradient id="groundGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#C8E6C9" />
              <stop offset="100%" stopColor="#A5D6A7" />
            </linearGradient>
            <filter id="trainShadow">
              <feDropShadow dx="0" dy="3" stdDeviation="3" floodOpacity="0.2" />
            </filter>
          </defs>

          <rect x="0" y="0" width={viewBoxWidth} height="120" fill="url(#skyGradient)" />
          
          <circle cx={viewBoxWidth - 70} cy="35" r="20" fill="#FFD54F" />
          <circle cx={viewBoxWidth - 70} cy="35" r="26" fill="#FFB74D" opacity="0.3" />
          <circle cx={viewBoxWidth - 73} cy="31" r="5" fill="#FFFFFF" opacity="0.8" />
          
          <g transform="translate(30, 40)">
            <ellipse cx="25" cy="15" rx="20" ry="12" fill="#FFFFFF" opacity="0.85" />
            <ellipse cx="50" cy="12" rx="15" ry="10" fill="#FFFFFF" opacity="0.7" />
            <ellipse cx="75" cy="14" rx="18" ry="11" fill="#FFFFFF" opacity="0.75" />
          </g>
          
          <g transform="translate(250, 50)">
            <ellipse cx="20" cy="10" rx="15" ry="8" fill="#FFFFFF" opacity="0.7" />
            <ellipse cx="40" cy="8" rx="12" ry="7" fill="#FFFFFF" opacity="0.5" />
          </g>

          <rect x="0" y="120" width={viewBoxWidth} height="160" fill="url(#groundGradient)" />
          
          <rect x="0" y="240" width={viewBoxWidth} height="40" fill="#388E3C" />

          {renderTrack()}

          {renderBridge()}

          <g transform={`translate(${bridgeX}, 32)`} filter="url(#trainShadow)">
            {renderTrain()}
          </g>

          <line x1={bridgeX} y1="20" x2={bridgeX} y2="48" stroke="#E53935" strokeWidth="2" strokeDasharray="4,2" />
          <rect x={bridgeX - 20} y="8" width="40" height="10" fill="#E53935" rx="3" />
          <text x={bridgeX} y="15" textAnchor="middle" fontSize="7" fill="white" fontWeight="bold">起点</text>

          <line x1={bridgeX + bridgeWidth} y1="20" x2={bridgeX + bridgeWidth} y2="48" stroke="#43A047" strokeWidth="2" strokeDasharray="4,2" />
          <rect x={bridgeX + bridgeWidth - 20} y="8" width="40" height="10" fill="#43A047" rx="3" />
          <text x={bridgeX + bridgeWidth} y="15" textAnchor="middle" fontSize="7" fill="white" fontWeight="bold">桥尾</text>

          <g>
            <line x1={bridgeX} y1="5" x2={trainHeadX} y2="5" stroke="#FF9800" strokeWidth="2" />
            <line x1={trainHeadX} y1="5" x2={trainHeadX} y2="20" stroke="#FF9800" strokeWidth="2" />
            <rect x={bridgeX + (trainHeadX - bridgeX) / 2 - 35} y="-15" width="70" height="12" fill="#FF9800" rx="4" />
            <text x={bridgeX + (trainHeadX - bridgeX) / 2} y="-6" textAnchor="middle" fontSize="8" fill="white" fontWeight="bold">行驶路程</text>
            
            <line x1={trainTailX} y1="18" x2={trainTailX} y2="48" stroke="#9C27B0" strokeWidth="2" strokeDasharray="4,2" />
            <rect x={trainTailX - 40} y="35" width="80" height="10" fill="#9C27B0" rx="3" />
            <text x={trainTailX} y="42" textAnchor="middle" fontSize="7" fill="white" fontWeight="bold">车尾</text>
          </g>

          {distanceToTailLeave > 0 && distanceToTailLeave < bridgeWidth + trainWidth && (
            <g>
              <line x1={trainTailX} y1="5" x2={bridgeX + bridgeWidth} y2="5" stroke="#9C27B0" strokeWidth="2" strokeDasharray="4,2" />
              <rect x={trainTailX + (bridgeX + bridgeWidth - trainTailX) / 2 - 45} y="-15" width="90" height="12" fill="#9C27B0" rx="4" />
              <text x={trainTailX + (bridgeX + bridgeWidth - trainTailX) / 2} y="-6" textAnchor="middle" fontSize="8" fill="white" fontWeight="bold">到车尾离桥的距离</text>
            </g>
          )}

          {isOnBridge && !isCompletelyOnBridge && (
            <g>
              <rect x={viewBoxWidth / 2 - 60} y="100" width="120" height="20" fill="#FF9800" opacity="0.9" rx="6" />
              <text x={viewBoxWidth / 2} y="114" textAnchor="middle" fontSize="10" fill="white" fontWeight="bold">火车正在上桥</text>
            </g>
          )}

          {isCompletelyOnBridge && (
            <g>
              <rect x={viewBoxWidth / 2 - 60} y="100" width="120" height="20" fill="#43A047" opacity="0.9" rx="6" />
              <text x={viewBoxWidth / 2} y="114" textAnchor="middle" fontSize="10" fill="white" fontWeight="bold">火车完全在桥上</text>
            </g>
          )}

          {isLeavingBridge && !isCompletelyOnBridge && (
            <g>
              <rect x={viewBoxWidth / 2 - 60} y="100" width="120" height="20" fill="#9C27B0" opacity="0.9" rx="6" />
              <text x={viewBoxWidth / 2} y="114" textAnchor="middle" fontSize="10" fill="white" fontWeight="bold">火车正在离桥</text>
            </g>
          )}

          {trainTailX > bridgeX + bridgeWidth && (
            <g>
              <rect x={viewBoxWidth / 2 - 70} y="95" width="140" height="25" fill="#1976D2" opacity="0.9" rx="8" />
              <text x={viewBoxWidth / 2} y="112" textAnchor="middle" fontSize="11" fill="white" fontWeight="bold">🎉 挑战成功！火车完全过桥</text>
            </g>
          )}
        </svg>
      </div>

      <div className="flex justify-center">
        <button onClick={handleReset} className="px-6 py-2 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 transition-colors shadow-md">
          🔄 重置挑战
        </button>
      </div>

      <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-lg">💡</span>
          <span className="font-bold text-blue-700">知识点：</span>
        </div>
        <div className="text-sm text-gray-600">
          <p className="mb-2">火车完全过桥是指从<span className="font-bold text-red-500">车头头上桥</span>到<span className="font-bold text-purple-500">车尾离桥</span>的过程。</p>
          <p className="font-medium text-gray-800">关键公式：</p>
          <p className="text-blue-600 font-bold">完全过桥路程 = 火车长 + 桥长 = {trainLength} + {bridgeLength} = {trainLength + bridgeLength}米</p>
        </div>
      </div>
    </div>
  );
});

// ==================== 植树问题 ====================
export const TreePlantingVisualization = React.memo(({ state }: { state: MathState }) => {
  const length = useMemo(() => state.length ?? 100, [state]);
  const interval = useMemo(() => state.interval ?? 10, [state]);
  const gapCount = useMemo(() => Math.round(length / interval), [length, interval]);
  const treesBoth = useMemo(() => gapCount + 1, [gapCount]);
  const treesOne = useMemo(() => gapCount, [gapCount]);
  const treesNone = useMemo(() => gapCount - 1, [gapCount]);
  const treesClosed = useMemo(() => gapCount, [gapCount]);

  const [phase, setPhase] = useState(0);
  const [mode, setMode] = useState<'both' | 'one' | 'none' | 'closed'>('both');

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 800),
      setTimeout(() => setPhase(2), 2000),
      setTimeout(() => setPhase(3), 3500),
      setTimeout(() => setPhase(4), 5000),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  const resetAnimation = useCallback(() => {
    setPhase(0);
    setTimeout(() => setPhase(1), 500);
    setTimeout(() => setPhase(2), 1200);
    setTimeout(() => setPhase(3), 2200);
    setTimeout(() => setPhase(4), 3200);
  }, []);

  const viewBoxWidth = 400;
  const viewBoxHeight = 320;
  const padding = 40;
  const availableWidth = viewBoxWidth - padding * 2;
  const maxLength = 200;
  const scale = availableWidth / maxLength;
  const roadLength = Math.min(length * scale, availableWidth);

  const getTreePositions = (mode: 'both' | 'one' | 'none' | 'closed') => {
    const positions: number[] = [];
    const startX = padding;
    const endX = padding + roadLength;
    
    if (mode === 'closed') {
      const radius = roadLength / (2 * Math.PI);
      const centerX = viewBoxWidth / 2;
      const centerY = 180;
      for (let i = 0; i < gapCount; i++) {
        const angle = (i / gapCount) * 2 * Math.PI - Math.PI / 2;
        positions.push(centerX + radius * Math.cos(angle), centerY + radius * Math.sin(angle));
      }
      return { positions, type: 'circle', radius, centerX, centerY };
    }
    
    for (let i = 0; i < gapCount + 1; i++) {
      positions.push(startX + (endX - startX) * (i / gapCount));
    }
    
    if (mode === 'none') return { positions: positions.slice(1, -1), type: 'line' };
    if (mode === 'one') return { positions: positions.slice(0, -1), type: 'line' };
    return { positions, type: 'line' };
  };

  const treeData = getTreePositions(mode);

  return (
    <VisualizationContainer
      title="植树问题"
      icon="🌳"
      description="直线和封闭图形的植树规律"
      mainColor="#22c55e"
      gradientColors={['#f0fdf4', '#dcfce7']}
      animationPhase={phase}
      onReset={resetAnimation}
      stats={[
        { label: '路线长度', value: length, unit: '米', color: '#3b82f6', bgColor: '#eff6ff', borderColor: '#bfdbfe' },
        { label: '间隔距离', value: interval, unit: '米', color: '#f59e0b', bgColor: '#fffbeb', borderColor: '#fde68a' },
        { label: '间隔数', value: gapCount, color: '#a855f7', bgColor: '#f5f3ff', borderColor: '#ddd6fe' },
        { label: mode === 'both' ? '两端都栽' : mode === 'one' ? '只种一端' : mode === 'none' ? '两端都不栽' : '封闭图形', value: mode === 'both' ? treesBoth : mode === 'one' ? treesOne : mode === 'none' ? treesNone : treesClosed, unit: '棵', color: '#22c55e', bgColor: '#f0fdf4', borderColor: '#bbf7d0' },
      ]}
      formulaSteps={[
        { step: 1, title: '计算间隔数', description: '总长度除以间隔距离', formula: `间隔数 = ${length} ÷ ${interval} = ${gapCount}` },
        { step: 2, title: '两端都栽', description: '棵数 = 间隔数 + 1', formula: `棵数 = ${gapCount} + 1 = ${treesBoth}` },
        { step: 3, title: '只种一端', description: '棵数 = 间隔数', formula: `棵数 = ${gapCount} = ${treesOne}` },
        { step: 4, title: '两端都不栽', description: '棵数 = 间隔数 - 1', formula: `棵数 = ${gapCount} - 1 = ${treesNone}` },
        { step: 5, title: '封闭图形', description: '棵数 = 间隔数', formula: `棵数 = ${gapCount} = ${treesClosed}` },
      ]}
      helpContent={{
        title: '植树问题帮助',
        sections: [
          { heading: '问题描述', content: '在一条路线上植树，已知路线长度和两棵树之间的间隔，求需要种多少棵树。有三种情况：两端都栽、只种一端、两端都不栽。还有一种特殊情况是在封闭图形上植树。' },
          { heading: '解题方法', content: '关键是理解间隔数和棵数的关系。可以想象把路线分成若干段，每段就是一个间隔。两端都栽时，树比间隔多1棵；只种一端或封闭图形时，树和间隔数量相等；两端都不栽时，树比间隔少1棵。' },
        ],
      }}
    >
      <svg viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`} className="w-full h-full">
        <defs>
          <filter id="treeShadow">
            <feDropShadow dx="0" dy="3" stdDeviation="3" floodOpacity="0.15" />
          </filter>
          <linearGradient id="grassGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#86efac" />
            <stop offset="100%" stopColor="#22c55e" />
          </linearGradient>
        </defs>

        <rect x="0" y="0" width={viewBoxWidth} height={viewBoxHeight} fill="white" />

        <g className="flex justify-center gap-2 mb-2">
          {(['both', 'one', 'none', 'closed'] as const).map((m) => (
            <button
              key={m}
              onClick={() => { setMode(m); setPhase(0); setTimeout(() => setPhase(1), 300); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                mode === m 
                  ? 'bg-green-500 text-white shadow-md' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {m === 'both' ? '两端都栽' : m === 'one' ? '只种一端' : m === 'none' ? '两端不栽' : '封闭图形'}
            </button>
          ))}
        </g>

        {mode !== 'closed' ? (
          <g>
            <rect x={padding - 5} y={viewBoxHeight - 60} width={roadLength + 10} height="15" fill="url(#grassGradient)" rx="4" />
            
            <rect x={padding} y={viewBoxHeight - 55} width={roadLength} height="6" fill="#654321" rx="2" />
            
            {Array.from({ length: gapCount }).map((_, i) => (
              <g key={i} className="transition-opacity duration-500" style={{ opacity: phase >= 1 ? 1 : 0 }}>
                <line 
                  x1={padding + (roadLength / gapCount) * i} 
                  y1={viewBoxHeight - 55} 
                  x2={padding + (roadLength / gapCount) * i} 
                  y2={viewBoxHeight - 35} 
                  stroke="#9ca3af" 
                  strokeWidth="1" 
                  strokeDasharray="4" 
                />
                <text 
                  x={padding + (roadLength / gapCount) * (i + 0.5)} 
                  y={viewBoxHeight - 25} 
                  textAnchor="middle" 
                  fontSize="9" 
                  fill="#6b7280"
                >
                  {interval}m
                </text>
              </g>
            ))}

            {treeData.type === 'line' && Array.isArray(treeData.positions) && treeData.positions.map((x, i) => {
              const appearPhase = phase >= 2 ? Math.min((i / treeData.positions.length) * 2 + 2, 4) : 0;
              const isVisible = phase >= 2 && appearPhase <= phase;
              const scale = phase >= 2 && appearPhase <= phase ? 1 : 0;
              return (
                <g 
                  key={i} 
                  className="transition-all duration-300"
                  style={{ 
                    opacity: isVisible ? 1 : 0,
                    transform: `scale(${scale})`,
                    transformOrigin: `${x}px ${viewBoxHeight - 60}px`
                  }}
                >
                  <ellipse cx={x} cy={viewBoxHeight - 45} rx="8" ry="5" fill="#86efac" filter="url(#treeShadow)" />
                  <rect x={x - 2} y={viewBoxHeight - 55} width="4" height="12" fill="#8B4513" />
                  <circle cx={x - 3} cy={viewBoxHeight - 52} r="6" fill="#22c55e" />
                  <circle cx={x + 3} cy={viewBoxHeight - 50} r="5" fill="#16a34a" />
                  <circle cx={x} cy={viewBoxHeight - 48} r="5" fill="#22c55e" />
                  <circle cx={x - 2} cy={viewBoxHeight - 45} r="4" fill="#4ade80" />
                </g>
              );
            })}

            <circle cx={padding} cy={viewBoxHeight - 67} r="6" fill="#ef4444" opacity={mode === 'both' || mode === 'none' ? 1 : 0.3} />
            <text x={padding} y={viewBoxHeight - 78} textAnchor="middle" fontSize="10" fill="#ef4444" fontWeight="bold">起点</text>
            
            <circle cx={padding + roadLength} cy={viewBoxHeight - 67} r="6" fill="#ef4444" opacity={mode === 'both' || mode === 'none' ? 1 : 0.3} />
            <text x={padding + roadLength} y={viewBoxHeight - 78} textAnchor="middle" fontSize="10" fill="#ef4444" fontWeight="bold">终点</text>
          </g>
        ) : (
          <g>
            <circle 
              cx={viewBoxWidth / 2} 
              cy={180} 
              r={treeData.radius!} 
              fill="none" 
              stroke="#654321" 
              strokeWidth="6" 
            />
            <circle 
              cx={viewBoxWidth / 2} 
              cy={180} 
              r={treeData.radius! + 8} 
              fill="none" 
              stroke="url(#grassGradient)" 
              strokeWidth="10" 
            />

            {Array.from({ length: gapCount }).map((_, i) => {
              const angle = (i / gapCount) * 2 * Math.PI - Math.PI / 2;
              const lineX = (viewBoxWidth / 2) + (treeData.radius! - 20) * Math.cos(angle);
              const lineY = 180 + (treeData.radius! - 20) * Math.sin(angle);
              return (
                <g key={i} className="transition-opacity duration-500" style={{ opacity: phase >= 1 ? 1 : 0 }}>
                  <line 
                    x1={(viewBoxWidth / 2) + treeData.radius! * Math.cos(angle)} 
                    y1={180 + treeData.radius! * Math.sin(angle)} 
                    x2={lineX} 
                    y2={lineY} 
                    stroke="#9ca3af" 
                    strokeWidth="1" 
                    strokeDasharray="4" 
                  />
                </g>
              );
            })}

            {treeData.type === 'circle' && Array.isArray(treeData.positions) && treeData.positions.filter((_, i) => i % 2 === 0).map((_, i) => {
              const x = treeData.positions[i * 2];
              const y = treeData.positions[i * 2 + 1];
              const appearPhase = phase >= 2 ? Math.min((i / (treeData.positions.length / 2)) * 2 + 2, 4) : 0;
              const isVisible = phase >= 2 && appearPhase <= phase;
              const scale = phase >= 2 && appearPhase <= phase ? 1 : 0;
              return (
                <g 
                  key={i} 
                  className="transition-all duration-300"
                  style={{ 
                    opacity: isVisible ? 1 : 0,
                    transform: `scale(${scale})`,
                    transformOrigin: `${x}px ${y}px`
                  }}
                >
                  <ellipse cx={x} cy={y + 12} rx="8" ry="5" fill="#86efac" filter="url(#treeShadow)" />
                  <rect x={x - 2} y={y - 3} width="4" height="15" fill="#8B4513" />
                  <circle cx={x - 3} cy={y} r="6" fill="#22c55e" />
                  <circle cx={x + 3} cy={y + 2} r="5" fill="#16a34a" />
                  <circle cx={x} cy={y + 4} r="5" fill="#22c55e" />
                  <circle cx={x - 2} cy={y + 7} r="4" fill="#4ade80" />
                </g>
              );
            })}
          </g>
        )}

        {phase >= 4 && (
          <g className="transition-opacity duration-1000">
            <rect x={padding} y={20} width={viewBoxWidth - padding * 2} height="40" fill="white" rx="8" stroke="#22c55e" strokeWidth="2" filter="url(#treeShadow)" />
            <text 
              x={viewBoxWidth / 2} 
              y={40} 
              textAnchor="middle" 
              fontSize="12" 
              fontWeight="bold" 
              fill="#22c55e"
            >
              {mode === 'both' ? '两端都栽' : mode === 'one' ? '只种一端' : mode === 'none' ? '两端都不栽' : '封闭图形'}
            </text>
            <text 
              x={viewBoxWidth / 2} 
              y={58} 
              textAnchor="middle" 
              fontSize="11" 
              fill="#374151"
            >
              棵数 = {mode === 'both' ? '间隔数 + 1' : mode === 'one' || mode === 'closed' ? '间隔数' : '间隔数 - 1'} = {mode === 'both' ? treesBoth : mode === 'one' ? treesOne : mode === 'none' ? treesNone : treesClosed}棵
            </text>
          </g>
        )}
      </svg>
    </VisualizationContainer>
  );
});

// ==================== 平行四边形面积 ====================
export const ParallelogramAreaVisualization = React.memo(({ state }: { state: MathState }) => {
  const base = useMemo(() => state.base ?? 8, [state]);
  const height = useMemo(() => state.height ?? 5, [state]);
  const area = useMemo(() => base * height, [base, height]);
  
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 1500),
      setTimeout(() => setPhase(2), 3500),
      setTimeout(() => setPhase(3), 5500),
      setTimeout(() => setPhase(4), 7500),
      setTimeout(() => setPhase(5), 9500),
      setTimeout(() => setPhase(6), 11500),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  const resetAnimation = useCallback(() => {
    setPhase(0);
    setTimeout(() => setPhase(1), 500);
    setTimeout(() => setPhase(2), 1500);
    setTimeout(() => setPhase(3), 2500);
    setTimeout(() => setPhase(4), 3500);
    setTimeout(() => setPhase(5), 4500);
    setTimeout(() => setPhase(6), 5500);
  }, []);

  const scale = 35;
  const skewX = 30;
  const pBase = base * scale;
  const pHeight = height * scale;
  
  const viewBoxWidth = 420;
  const viewBoxHeight = 320;
  const cx = viewBoxWidth / 2;
  const cy = viewBoxHeight / 2;

  const points = {
    tl: { x: -pBase / 2 - skewX, y: -pHeight / 2 },
    tr: { x: pBase / 2 - skewX, y: -pHeight / 2 },
    br: { x: pBase / 2 + skewX, y: pHeight / 2 },
    bl: { x: -pBase / 2 + skewX, y: pHeight / 2 },
  };

  return (
    <VisualizationContainer
      title="平行四边形面积"
      icon="▱"
      description="将平行四边形转化为矩形来计算面积"
      mainColor="#06b6d4"
      gradientColors={['#ecfeff', '#cffafe']}
      animationPhase={phase}
      onReset={resetAnimation}
      stats={[
        { label: '面积', value: area, unit: '平方单位', color: '#06b6d4', bgColor: '#ecfeff', borderColor: '#a5f3fc' },
        { label: '底', value: base, color: '#3b82f6', bgColor: '#eff6ff', borderColor: '#bfdbfe' },
        { label: '高', value: height, color: '#22c55e', bgColor: '#f0fdf4', borderColor: '#bbf7d0' },
      ]}
      formulaSteps={[
        { step: 1, title: '认识平行四边形', description: '平行四边形有两组对边分别平行且相等' },
        { step: 2, title: '作高', description: '从一个顶点向对边作垂线，这条垂线就是高' },
        { step: 3, title: '剪三角形', description: '沿高剪下一个直角三角形' },
        { step: 4, title: '平移拼接', description: '将剪下的三角形平移到另一侧' },
        { step: 5, title: '转化为矩形', description: '拼成长方形，长=底，宽=高' },
        { step: 6, title: '面积公式', description: '面积 = 底 × 高', formula: `面积 = ${base} × ${height} = ${area}` },
      ]}
      helpContent={{
        title: '平行四边形面积帮助',
        sections: [
          { heading: '问题描述', content: '已知平行四边形的底和高，计算其面积。例如：底8厘米，高5厘米，求面积。' },
          { heading: '解题方法', content: '通过割补法将平行四边形转化为长方形。沿着高剪下一个直角三角形，平移到另一侧，就拼成了一个长方形。长方形的长等于平行四边形的底，宽等于平行四边形的高，所以面积=底×高。' },
        ],
      }}
    >
      <svg viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`} className="w-full h-auto">
        <defs>
          <linearGradient id="paraGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#06b6d4" />
          </linearGradient>
          <linearGradient id="rectGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
          <linearGradient id="triGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f87171" />
            <stop offset="100%" stopColor="#ef4444" />
          </linearGradient>
          <filter id="paraShadow">
            <feDropShadow dx="2" dy="2" stdDeviation="3" floodOpacity="0.15" />
          </filter>
        </defs>

        <g transform={`translate(${cx}, ${cy})`}>
          {phase >= 1 && (
            <g className="transition-all duration-1000">
              <polygon 
                points={`${points.tl.x},${points.tl.y} ${points.tr.x},${points.tr.y} ${points.br.x},${points.br.y} ${points.bl.x},${points.bl.y}`} 
                fill="url(#paraGrad)" 
                stroke="#06b6d4" 
                strokeWidth="2" 
                filter="url(#paraShadow)"
              />
              
              <circle cx={points.br.x} cy={points.br.y} r="5" fill="#06b6d4" />
              <circle cx={points.bl.x} cy={points.bl.y} r="5" fill="#06b6d4" />
              <circle cx={points.tl.x} cy={points.tl.y} r="5" fill="#06b6d4" />
              <circle cx={points.tr.x} cy={points.tr.y} r="5" fill="#06b6d4" />
            </g>
          )}

          {phase >= 2 && (
            <g className="transition-all duration-1000">
              <line x1={points.tr.x} y1={points.tr.y} x2={points.tr.x + skewX * 2} y2={points.br.y} stroke="#22c55e" strokeWidth="2" strokeDasharray="4,2" />
              <line x1={points.tr.x} y1={points.tr.y} x2={points.tr.x} y2={points.br.y} stroke="#ef4444" strokeWidth="3" />
              <polygon points={`${points.tr.x},${points.tr.y} ${points.tr.x},${points.br.y} ${points.tr.x + 8},${points.br.y}`} fill="#ef4444" />
              
              <rect x={points.tr.x + 5} y={points.tr.y + (points.br.y - points.tr.y) / 2 - 15} width="40" height="14" fill="#ef4444" rx="4" />
              <text x={points.tr.x + 25} y={points.tr.y + (points.br.y - points.tr.y) / 2} textAnchor="middle" fontSize="9" fill="white" fontWeight="bold">高={height}</text>

              <line x1={points.bl.x - 10} y1={points.bl.y} x2={points.br.x + 10} y2={points.br.y} stroke="#3b82f6" strokeWidth="2" />
              <text x="0" y={points.br.y + 25} textAnchor="middle" fontSize="11" fontWeight="bold" fill="#3b82f6">底 = {base}</text>
            </g>
          )}

          {phase >= 3 && (
            <g className="transition-all duration-1000">
              <polygon 
                points={`${points.tl.x},${points.tl.y} ${points.tr.x},${points.tr.y} ${points.tr.x},${points.br.y} ${points.bl.x},${points.bl.y}`} 
                fill="url(#triGrad)" 
                stroke="#ef4444" 
                strokeWidth="2"
                className="opacity-70"
              />
              
              <line x1={points.tr.x} y1={points.tl.y} x2={points.tr.x} y2={points.br.y} stroke="#ef4444" strokeWidth="3" strokeDasharray="8,4" />
              
              <circle cx={points.tl.x} cy={points.tl.y} r="6" fill="#ef4444" opacity="0.3">
                <animate attributeName="r" values="6;10;6" dur="1s" repeatCount="3" />
              </circle>
              <circle cx={points.tr.x} cy={points.tr.y} r="6" fill="#ef4444" opacity="0.3">
                <animate attributeName="r" values="6;10;6" dur="1s" repeatCount="3" />
              </circle>
              <circle cx={points.tr.x} cy={points.br.y} r="6" fill="#ef4444" opacity="0.3">
                <animate attributeName="r" values="6;10;6" dur="1s" repeatCount="3" />
              </circle>
            </g>
          )}

          {phase >= 4 && (
            <g className="transition-all duration-1000">
              <polygon 
                points={`${points.tr.x},${points.tr.y} ${points.tr.x},${points.br.y} ${points.br.x},${points.br.y} ${points.bl.x},${points.bl.y}`} 
                fill="url(#paraGrad)" 
                stroke="#06b6d4" 
                strokeWidth="2"
              />
              
              <g style={{ transform: `translate(${pBase + skewX * 2}px, 0)` }}>
                <polygon 
                  points={`${points.tl.x},${points.tl.y} ${points.tr.x},${points.tr.y} ${points.tr.x},${points.br.y}`} 
                  fill="url(#triGrad)" 
                  stroke="#ef4444" 
                  strokeWidth="2"
                />
              </g>
            </g>
          )}

          {phase >= 5 && (
            <g className="transition-all duration-1000">
              <rect 
                x={-pBase / 2} 
                y={-pHeight / 2} 
                width={pBase} 
                height={pHeight} 
                fill="url(#rectGrad)" 
                stroke="#f59e0b" 
                strokeWidth="2" 
                filter="url(#paraShadow)"
              />
              
              <line x1={-pBase / 2 - 10} y1={pHeight / 2} x2={pBase / 2 + 10} y2={pHeight / 2} stroke="#3b82f6" strokeWidth="2" />
              <text x="0" y={pHeight / 2 + 25} textAnchor="middle" fontSize="11" fontWeight="bold" fill="#3b82f6">长 = {base}（=底）</text>

              <line x1={pBase / 2} y1={-pHeight / 2 - 10} x2={pBase / 2} y2={pHeight / 2 + 10} stroke="#22c55e" strokeWidth="2" />
              <text x={pBase / 2 + 25} y="0" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#22c55e">宽 = {height}（=高）</text>
            </g>
          )}

          {phase >= 6 && (
            <g className="transition-all duration-1000">
              <rect x={-pBase / 2 - 20} y={pHeight / 2 + 35} width={pBase + 40} height="50" fill="white" rx="8" stroke="#06b6d4" strokeWidth="2" filter="url(#paraShadow)" />
              <text x="0" y={pHeight / 2 + 58} textAnchor="middle" fontSize="12" fontWeight="bold" fill="#06b6d4">平行四边形面积 = 底 × 高</text>
              <text x="0" y={pHeight / 2 + 78} textAnchor="middle" fontSize="11" fontWeight="bold" fill="#374151">{base} × {height} = {area}（平方单位）</text>
            </g>
          )}
        </g>
      </svg>
    </VisualizationContainer>
  );
});

// ==================== 组合图形面积 ====================
export const CombinedShapeVisualization = React.memo(({ state }: { state: MathState }) => {
  const length = useMemo(() => state.length ?? 10, [state]);
  const width = useMemo(() => state.width ?? 6, [state]);
  const squareSide = useMemo(() => state.squareSide ?? 4, [state]);
  
  const rectArea = length * width;
  const squareArea = squareSide * squareSide;
  const totalArea = rectArea + squareArea;
  
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 1500),
      setTimeout(() => setPhase(2), 3500),
      setTimeout(() => setPhase(3), 5500),
      setTimeout(() => setPhase(4), 7500),
      setTimeout(() => setPhase(5), 9500),
      setTimeout(() => setPhase(6), 11500),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  const resetAnimation = useCallback(() => {
    setPhase(0);
    setTimeout(() => setPhase(1), 500);
    setTimeout(() => setPhase(2), 1500);
    setTimeout(() => setPhase(3), 2500);
    setTimeout(() => setPhase(4), 3500);
    setTimeout(() => setPhase(5), 4500);
    setTimeout(() => setPhase(6), 5500);
  }, []);

  const scale = 28;
  const viewBoxWidth = 440;
  const viewBoxHeight = 320;
  const cx = viewBoxWidth / 2;
  const cy = viewBoxHeight / 2;

  return (
    <VisualizationContainer
      title="组合图形面积"
      icon="🔷"
      description="将组合图形分解为基本图形来计算面积"
      mainColor="#a855f7"
      gradientColors={['#faf5ff', '#f3e8ff']}
      animationPhase={phase}
      onReset={resetAnimation}
      stats={[
        { label: '总面积', value: totalArea, unit: '平方单位', color: '#a855f7', bgColor: '#faf5ff', borderColor: '#e9d5ff' },
        { label: '长方形面积', value: rectArea, unit: '平方单位', color: '#3b82f6', bgColor: '#eff6ff', borderColor: '#bfdbfe' },
        { label: '正方形面积', value: squareArea, unit: '平方单位', color: '#f59e0b', bgColor: '#fffbeb', borderColor: '#fde68a' },
      ]}
      formulaSteps={[
        { step: 1, title: '认识组合图形', description: '由长方形和正方形组合而成的图形' },
        { step: 2, title: '分解图形', description: '将组合图形分成基本图形（长方形和正方形）' },
        { step: 3, title: '标注尺寸', description: '标注每个基本图形的关键尺寸' },
        { step: 4, title: '计算各部分面积', description: '分别计算长方形和正方形的面积' },
        { step: 5, title: '求和', description: '将各部分面积相加得到总面积' },
        { step: 6, title: '最终结果', description: '组合图形面积 = 长方形面积 + 正方形面积', formula: `${rectArea} + ${squareArea} = ${totalArea}` },
      ]}
      helpContent={{
        title: '组合图形面积帮助',
        sections: [
          { heading: '问题描述', content: '已知一个由长方形和正方形组合而成的图形，计算其总面积。例如：长方形长10宽6，正方形边长4，求组合图形的总面积。' },
          { heading: '解题方法', content: '采用割补法和分解法。先将组合图形分解成我们熟悉的基本图形（如长方形、正方形、三角形等），然后分别计算每个基本图形的面积，最后将它们加起来就是组合图形的总面积。' },
        ],
      }}
    >
      <svg viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`} className="w-full h-auto">
        <defs>
          <linearGradient id="combRectGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#60a5fa" />
            <stop offset="100%" stopColor="#3b82f6" />
          </linearGradient>
          <linearGradient id="combSquareGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fcd34d" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
          <filter id="combShadow">
            <feDropShadow dx="2" dy="2" stdDeviation="3" floodOpacity="0.15" />
          </filter>
        </defs>

        <g transform={`translate(${cx}, ${cy})`}>
          {phase >= 1 && (
            <g className="transition-all duration-1000">
              <rect 
                x={-length * scale / 2} 
                y={-width * scale / 2} 
                width={length * scale} 
                height={width * scale} 
                fill="url(#combRectGrad)" 
                stroke="#3b82f6" 
                strokeWidth="2" 
                filter="url(#combShadow)"
              />
              
              <rect 
                x={length * scale / 2 - squareSide * scale} 
                y={-width * scale / 2} 
                width={squareSide * scale} 
                height={squareSide * scale} 
                fill="url(#combSquareGrad)" 
                stroke="#f59e0b" 
                strokeWidth="2"
              />
            </g>
          )}

          {phase >= 2 && (
            <g className="transition-all duration-1000">
              <line 
                x1={length * scale / 2 - squareSide * scale} 
                y1={-width * scale / 2 - 10} 
                x2={length * scale / 2 - squareSide * scale} 
                y2={width * scale / 2 + 10} 
                stroke="#ef4444" 
                strokeWidth="3" 
                strokeDasharray="8,4"
              />
              
              <rect x={length * scale / 2 - squareSide * scale - 30} y={-width * scale / 2 - 25} width="60" height="16" fill="#ef4444" rx="6" />
              <text x={length * scale / 2 - squareSide * scale} y={-width * scale / 2 - 12} textAnchor="middle" fontSize="10" fill="white" fontWeight="bold">分割线</text>
            </g>
          )}

          {phase >= 3 && (
            <g className="transition-all duration-1000">
              <line x1={-length * scale / 2 - 10} y1={width * scale / 2} x2={length * scale / 2 - squareSide * scale + 10} y2={width * scale / 2} stroke="#3b82f6" strokeWidth="2" />
              <text x={-squareSide * scale / 2} y={width * scale / 2 + 25} textAnchor="middle" fontSize="10" fontWeight="bold" fill="#3b82f6">长={length}</text>
              
              <line x1={length * scale / 2 - squareSide * scale} y1={-width * scale / 2 - 10} x2={length * scale / 2 - squareSide * scale} y2={width * scale / 2 + 10} stroke="#3b82f6" strokeWidth="2" />
              <text x={length * scale / 2 - squareSide * scale - 20} y="0" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#3b82f6">宽={width}</text>

              <line x1={length * scale / 2 - squareSide * scale} y1={width * scale / 2 + 10} x2={length * scale / 2 + 10} y2={width * scale / 2 + 10} stroke="#f59e0b" strokeWidth="2" />
              <text x={length * scale / 2 - squareSide * scale / 2} y={width * scale / 2 + 30} textAnchor="middle" fontSize="10" fontWeight="bold" fill="#f59e0b">边长={squareSide}</text>

              <line x1={length * scale / 2 + 10} y1={-width * scale / 2} x2={length * scale / 2 + 10} y2={-width * scale / 2 + squareSide * scale} stroke="#f59e0b" strokeWidth="2" />
              <text x={length * scale / 2 + 25} y={-width * scale / 2 + squareSide * scale / 2} textAnchor="middle" fontSize="10" fontWeight="bold" fill="#f59e0b">边长={squareSide}</text>
            </g>
          )}

          {phase >= 4 && (
            <g className="transition-all duration-1000">
              <rect 
                x={-length * scale / 2 - 15} 
                y={-width * scale / 2 - 50} 
                width={120} 
                height="35" 
                fill="#3b82f6" 
                rx="6"
                opacity="0.9"
              />
              <text x={-length * scale / 2 + 45} y={-width * scale / 2 - 32} textAnchor="middle" fontSize="10" fill="white" fontWeight="bold">长方形面积</text>
              <text x={-length * scale / 2 + 45} y={-width * scale / 2 - 18} textAnchor="middle" fontSize="11" fill="white" fontWeight="bold">{length} × {width} = {rectArea}</text>

              <rect 
                x={length * scale / 2 - squareSide * scale - 10} 
                y={width * scale / 2 + 5} 
                width={100} 
                height="30" 
                fill="#f59e0b" 
                rx="6"
                opacity="0.9"
              />
              <text x={length * scale / 2 - squareSide * scale + 40} y={width * scale / 2 + 24} textAnchor="middle" fontSize="10" fill="white" fontWeight="bold">正方形面积</text>
              <text x={length * scale / 2 - squareSide * scale + 40} y={width * scale / 2 + 38} textAnchor="middle" fontSize="11" fill="white" fontWeight="bold">{squareSide} × {squareSide} = {squareArea}</text>
            </g>
          )}

          {phase >= 5 && (
            <g className="transition-all duration-1000">
              <line x1={-length * scale / 2 + 120} y1={-width * scale / 2 - 35} x2={-length * scale / 2 + 180} y2={-width * scale / 2 - 35} stroke="#ef4444" strokeWidth="3" />
              <text x={-length * scale / 2 + 150} y={-width * scale / 2 - 28} textAnchor="middle" fontSize="14" fontWeight="bold" fill="#ef4444">+</text>
              
              <line x1={-length * scale / 2 + 180} y1={-width * scale / 2 - 35} x2={-length * scale / 2 + 230} y2={-width * scale / 2 - 35} stroke="#ef4444" strokeWidth="3" />
              <text x={-length * scale / 2 + 205} y={-width * scale / 2 - 28} textAnchor="middle" fontSize="14" fontWeight="bold" fill="#ef4444">=</text>

              <circle cx={-length * scale / 2 + 120} cy={-width * scale / 2 - 35} r="6" fill="#ef4444">
                <animate attributeName="r" values="6;10;6" dur="0.8s" repeatCount="3" />
              </circle>
              <circle cx={-length * scale / 2 + 230} cy={-width * scale / 2 - 35} r="6" fill="#ef4444">
                <animate attributeName="r" values="6;10;6" dur="0.8s" repeatCount="3" />
              </circle>
            </g>
          )}

          {phase >= 6 && (
            <g className="transition-all duration-1000">
              <rect x={-length * scale / 2 - 30} y={width * scale / 2 + 50} width={length * scale + 60} height="50" fill="white" rx="10" stroke="#a855f7" strokeWidth="3" filter="url(#combShadow)" />
              <text x="0" y={width * scale / 2 + 75} textAnchor="middle" fontSize="13" fontWeight="bold" fill="#a855f7">组合图形面积 = 长方形面积 + 正方形面积</text>
              <text x="0" y={width * scale / 2 + 95} textAnchor="middle" fontSize="12" fontWeight="bold" fill="#374151">{rectArea} + {squareArea} = {totalArea}（平方单位）</text>
            </g>
          )}
        </g>
      </svg>
    </VisualizationContainer>
  );
});