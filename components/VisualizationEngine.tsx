"use client";

import React, { useEffect, useRef, useState, useMemo, useCallback, Suspense } from 'react';
import dynamic from 'next/dynamic';
import { Topic } from '@/lib/topics';
import { MathState } from '@/core/mathEngine';
import { smartFormatNumber, formatSpeed, formatTime, formatDistance } from '@/core/formatter';
import { Problem } from '@/core/generator';

const SumDifferenceVisualization = dynamic(() => import('@/components/TopicVisualizations').then((mod) => ({ default: mod.SumDifferenceVisualization })), { ssr: false });
const SumMultipleVisualization = dynamic(() => import('@/components/TopicVisualizations').then((mod) => ({ default: mod.SumMultipleVisualization })), { ssr: false });
const DifferenceMultipleVisualization = dynamic(() => import('@/components/TopicVisualizations').then((mod) => ({ default: mod.DifferenceMultipleVisualization })), { ssr: false });
const MotionVisualization = dynamic(() => import('@/components/TopicVisualizations').then((mod) => ({ default: mod.MotionVisualization })), { ssr: false });
const MeetingVisualization = dynamic(() => import('@/components/TopicVisualizations').then((mod) => ({ default: mod.MeetingVisualization })), { ssr: false });
const ChasingVisualization = dynamic(() => import('@/components/TopicVisualizations').then((mod) => ({ default: mod.ChasingVisualization })), { ssr: false });
const RectangleAreaVisualization = dynamic(() => import('@/components/TopicVisualizations').then((mod) => ({ default: mod.RectangleAreaVisualization })), { ssr: false });
const TriangleAreaVisualization = dynamic(() => import('@/components/TopicVisualizations').then((mod) => ({ default: mod.TriangleAreaVisualization })), { ssr: false });
const CircleAreaVisualization = dynamic(() => import('@/components/TopicVisualizations').then((mod) => ({ default: mod.CircleAreaVisualization })), { ssr: false });
const RemainderVisualization = dynamic(() => import('@/components/TopicVisualizations').then((mod) => ({ default: mod.RemainderVisualization })), { ssr: false });
const TreePlantingVisualization = dynamic(() => import('@/components/TopicVisualizations').then((mod) => ({ default: mod.TreePlantingVisualization })), { ssr: false });
const AverageVisualization = dynamic(() => import('@/components/TopicVisualizations').then((mod) => ({ default: mod.AverageVisualization })), { ssr: false });
const ChickenRabbitVisualization = dynamic(() => import('@/components/TopicVisualizations').then((mod) => ({ default: mod.ChickenRabbitVisualization })), { ssr: false });
const MultiplicationVisualization = dynamic(() => import('@/components/TopicVisualizations').then((mod) => ({ default: mod.MultiplicationVisualization })), { ssr: false });
const TrapezoidAreaVisualization = dynamic(() => import('@/components/TopicVisualizations').then((mod) => ({ default: mod.TrapezoidAreaVisualization })), { ssr: false });

const SquareAreaVisualization = dynamic(() => import('@/components/TopicVisualizations').then((mod) => ({ default: mod.SquareAreaVisualization })), { ssr: false });
const NormalizationVisualization = dynamic(() => import('@/components/TopicVisualizations').then((mod) => ({ default: mod.NormalizationVisualization })), { ssr: false });
const SummaryVisualization = dynamic(() => import('@/components/TopicVisualizations').then((mod) => ({ default: mod.SummaryVisualization })), { ssr: false });
const AgeVisualization = dynamic(() => import('@/components/TopicVisualizations').then((mod) => ({ default: mod.AgeVisualization })), { ssr: false });
const FractionVisualization = dynamic(() => import('@/components/TopicVisualizations').then((mod) => ({ default: mod.FractionVisualization })), { ssr: false });
const PercentageVisualization = dynamic(() => import('@/components/TopicVisualizations').then((mod) => ({ default: mod.PercentageVisualization })), { ssr: false });
const RatioVisualization = dynamic(() => import('@/components/TopicVisualizations').then((mod) => ({ default: mod.RatioVisualization })), { ssr: false });
const ProfitLossVisualization = dynamic(() => import('@/components/TopicVisualizations').then((mod) => ({ default: mod.ProfitLossVisualization })), { ssr: false });
const ReductionVisualization = dynamic(() => import('@/components/TopicVisualizations').then((mod) => ({ default: mod.ReductionVisualization })), { ssr: false });
const ShareVisualization = dynamic(() => import('@/components/TopicVisualizations').then((mod) => ({ default: mod.ShareVisualization })), { ssr: false });
const InclusionExclusionVisualization = dynamic(() => import('@/components/TopicVisualizations').then((mod) => ({ default: mod.InclusionExclusionVisualization })), { ssr: false });
const DrawerVisualization = dynamic(() => import('@/components/TopicVisualizations').then((mod) => ({ default: mod.DrawerVisualization })), { ssr: false });
const BoatStreamVisualization = dynamic(() => import('@/components/TopicVisualizations').then((mod) => ({ default: mod.BoatStreamVisualization })), { ssr: false });
const ClockVisualization = dynamic(() => import('@/components/TopicVisualizations').then((mod) => ({ default: mod.ClockVisualization })), { ssr: false });
const MatrixVisualization = dynamic(() => import('@/components/TopicVisualizations').then((mod) => ({ default: mod.MatrixVisualization })), { ssr: false });
const ProjectVisualization = dynamic(() => import('@/components/TopicVisualizations').then((mod) => ({ default: mod.ProjectVisualization })), { ssr: false });
const TrainBridgeVisualization = dynamic(() => import('@/components/EnhancedVisualizations').then((mod) => ({ default: mod.TrainBridgeVisualization })), { ssr: false });
const ParallelogramAreaVisualization = dynamic(() => import('@/components/EnhancedVisualizations').then((mod) => ({ default: mod.ParallelogramAreaVisualization })), { ssr: false });
const CombinedShapeVisualization = dynamic(() => import('@/components/EnhancedVisualizations').then((mod) => ({ default: mod.CombinedShapeVisualization })), { ssr: false });

const Cuboid3DVisualization = dynamic(() => import('@/components/Volume3DVisualizations').then((mod) => ({ default: mod.Cuboid3DVisualization })), { ssr: false });
const Cube3DVisualization = dynamic(() => import('@/components/Volume3DVisualizations').then((mod) => ({ default: mod.Cube3DVisualization })), { ssr: false });
const Cylinder3DVisualization = dynamic(() => import('@/components/Volume3DVisualizations').then((mod) => ({ default: mod.Cylinder3DVisualization })), { ssr: false });

interface VisualizationEngineProps {
  topic: Topic;
  state: MathState;
  onStateChange?: (updates: Partial<MathState>) => void;
  problem?: Problem | null;
}

const variableLabels: Record<string, string> = {
  A: '数 A',
  B: '数 B',
  S: '和',
  D: '差',
  sum: '和',
  multiple: '倍数',
  diff: '差',
  small: '小数',
  large: '大数',
  product: '积',
  quotient: '商',
  speed: '速度',
  time: '时间',
  distance: '距离',
  avgSpeed: '平均速度',
  speedA: '速度 A',
  speedB: '速度 B',
  fastSpeed: '快车速度',
  slowSpeed: '慢车速度',
  length: '长度',
  width: '宽度',
  height: '高度',
  base: '底边',
  topBase: '上底',
  bottomBase: '下底',
  area: '面积',
  perimeter: '周长',
  volume: '体积',
  surface: '表面积',
  count: '个数',
  total: '总数',
  unit: '单量',
  average: '平均数',
  newCount: '新数量',
  newUnit: '新单量',
  newTotal: '新总量',
  heads: '头数',
  legs: '腿数',
  chicken: '鸡',
  rabbit: '兔',
  fatherAge: '父亲年龄',
  childAge: '孩子年龄',
  yearsLater: '过几年',
  futureFatherAge: '父亲未来年龄',
  futureChildAge: '孩子未来年龄',
  interval: '间距',
  gapCount: '间隔数',
  treesBoth: '两端都栽',
  treesOne: '一端栽',
  treesClosed: '封闭图形',
  numeratorA: '分子A',
  denominatorA: '分母A',
  numeratorB: '分子B',
  denominatorB: '分母B',
  sumNumerator: '和分子',
  sumDenominator: '和分母',
  productNumerator: '积分子',
  productDenominator: '积分母',
  part: '部分量',
  whole: '总量',
  percent: '百分数',
  a: '外项a',
  b: '内项b',
  c: '内项c',
  d: '外项d',
  dividend: '被除数',
  divisor: '除数',
};

const getLabel = (varName: string) => variableLabels[varName] || varName;

const COLORS = {
  primary: {
    50: '#eff6ff',
    100: '#dbeafe',
    200: '#bfdbfe',
    300: '#93c5fd',
    400: '#60a5fa',
    500: '#3b82f6',
    600: '#2563eb',
    700: '#1d4ed8',
    800: '#1e40af',
    900: '#1e3a8a',
  },
  secondary: {
    50: '#f0fdf4',
    100: '#dcfce7',
    200: '#bbf7d0',
    300: '#86efac',
    400: '#4ade80',
    500: '#22c55e',
    600: '#16a34a',
    700: '#15803d',
    800: '#166534',
    900: '#14532d',
  },
  accent: {
    50: '#faf5ff',
    100: '#f3e8ff',
    200: '#e9d5ff',
    300: '#d8b4fe',
    400: '#c084fc',
    500: '#a855f7',
    600: '#9333ea',
    700: '#7e22ce',
    800: '#6b21a8',
    900: '#581c87',
  },
  info: {
    50: '#ecfeff',
    100: '#cffafe',
    200: '#a5f3fc',
    300: '#67e8f9',
    400: '#22d3ee',
    500: '#06b6d4',
    600: '#0891b2',
    700: '#0e7490',
    800: '#155e75',
    900: '#164e63',
  },
  warning: {
    50: '#fffbeb',
    100: '#fef3c7',
    200: '#fde68a',
    300: '#fcd34d',
    400: '#fbbf24',
    500: '#f59e0b',
    600: '#d97706',
    700: '#b45309',
    800: '#92400e',
    900: '#78350f',
  },
};

const variableMaxValues: Record<string, number> = {
  A: 100,
  B: 100,
  S: 200,
  D: 100,
  sum: 200,
  multiple: 10,
  diff: 100,
  small: 100,
  large: 200,
  product: 1000,
  quotient: 100,
  speed: 120,
  time: 24,
  distance: 200,
  avgSpeed: 120,
  speedA: 120,
  speedB: 120,
  fastSpeed: 120,
  slowSpeed: 120,
  length: 50,
  width: 50,
  height: 50,
  base: 50,
  topBase: 50,
  bottomBase: 50,
  area: 1000,
  perimeter: 200,
  volume: 1000,
  surface: 1000,
  count: 50,
  total: 500,
  unit: 100,
  average: 100,
  newCount: 50,
  newUnit: 100,
  newTotal: 1000,
  heads: 100,
  legs: 400,
  chicken: 100,
  rabbit: 100,
  fatherAge: 100,
  childAge: 50,
  yearsLater: 50,
  interval: 50,
  trees: 100,
  numeratorA: 10,
  denominatorA: 20,
  numeratorB: 10,
  denominatorB: 20,
  result: 100,
  part: 500,
  whole: 1000,
  percent: 100,
  a: 100,
  b: 100,
  c: 100,
  d: 100,
  dividend: 1000,
  divisor: 100,
};

const InteractiveControls = ({ 
  topic, 
  state, 
  onStateChange 
}: { 
  topic: Topic; 
  state: MathState; 
  onStateChange: (updates: Partial<MathState>) => void; 
}) => {
  const [activeSlider, setActiveSlider] = useState<string | null>(null);
  const [inputValues, setInputValues] = useState<Record<string, string>>({});
  const sliderRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const rafRef = useRef<number | null>(null);

  const handleSliderChange = useCallback((variable: string, value: number) => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
    }
    
    rafRef.current = requestAnimationFrame(() => {
      onStateChange({ [variable]: value });
      setInputValues(prev => ({ ...prev, [variable]: String(value) }));
    });
  }, [onStateChange]);

  const handleSliderStart = useCallback((variable: string) => {
    setActiveSlider(variable);
  }, []);

  const handleSliderEnd = useCallback(() => {
    setActiveSlider(null);
  }, []);

  const handleInputChange = useCallback((variable: string, value: string) => {
    setInputValues(prev => ({ ...prev, [variable]: value }));
    const numValue = parseInt(value, 10);
    const maxValue = variableMaxValues[variable] || 100;
    
    if (!isNaN(numValue) && numValue >= 1 && numValue <= maxValue) {
      onStateChange({ [variable]: numValue });
    } else if (value === '') {
      onStateChange({ [variable]: 1 });
    }
  }, [onStateChange]);

  const handleInputBlur = useCallback((variable: string) => {
    const value = inputValues[variable];
    const numValue = parseInt(value, 10);
    const maxValue = variableMaxValues[variable] || 100;
    
    if (isNaN(numValue) || numValue < 1) {
      const correctValue = 1;
      setInputValues(prev => ({ ...prev, [variable]: String(correctValue) }));
      onStateChange({ [variable]: correctValue });
    } else if (numValue > maxValue) {
      const correctValue = maxValue;
      setInputValues(prev => ({ ...prev, [variable]: String(correctValue) }));
      onStateChange({ [variable]: correctValue });
    }
  }, [inputValues, onStateChange]);

  const inputVariables = topic.interaction.inputs;

  const getLabel = (varName: string) => variableLabels[varName] || varName;
  const getMaxValue = (varName: string) => variableMaxValues[varName] || 100;

  if (inputVariables.length === 0) return null;

  return (
    <div className="mt-6 pt-6 border-t border-gray-100">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center">
          <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
        <h3 className="text-sm font-semibold text-gray-700">参数调节</h3>
        <span className="text-xs text-gray-400 ml-auto">拖动滑块调整数值</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {inputVariables.map((varName, index) => {
          const value = state[varName] ?? 20;
          const maxValue = getMaxValue(varName);
          const percentage = ((value - 1) / (maxValue - 1)) * 100;
          const isActive = activeSlider === varName;

          return (
            <div 
              key={varName} 
              className={`space-y-2 transition-all duration-75 ${isActive ? 'scale-[1.02]' : ''}`}
              style={{
                animationDelay: `${index * 0.08}s`,
              }}
            >
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-gray-600">
                  {getLabel(varName)}
                </label>
                <input
                  type="number"
                  min="1"
                  max={maxValue}
                  value={inputValues[varName] || String(value)}
                  onChange={(e) => handleInputChange(varName, e.target.value)}
                  onBlur={(e) => {
                    handleInputBlur(varName);
                    handleSliderEnd();
                  }}
                  onFocus={() => setActiveSlider(varName)}
                  className={`w-14 px-2 py-1 text-center font-mono text-base font-bold rounded-lg border-2 transition-all duration-75 ${
                    isActive 
                      ? 'border-primary-500 bg-primary-50 text-primary-600' 
                      : 'border-gray-200 bg-gray-50 text-gray-700 focus:border-primary-400 focus:outline-none'
                  }`}
                />
              </div>
              
              <div className="relative h-6 flex items-center select-none">
                <div className="absolute inset-y-0 left-0 right-0 flex items-center">
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden shadow-inner">
                    <div 
                      className="h-full bg-gradient-to-r from-primary-400 via-primary-500 to-primary-600 rounded-full transition-all duration-50"
                      style={{ 
                        width: `${percentage}%`,
                        boxShadow: isActive ? '0 0 10px rgba(59, 130, 246, 0.5)' : '0 0 4px rgba(59, 130, 246, 0.3)',
                      }}
                    />
                  </div>
                </div>
                
                <input
                  ref={(el) => { sliderRefs.current[varName] = el; }}
                  type="range"
                  min="1"
                  max={maxValue}
                  value={value}
                  onChange={(e) => handleSliderChange(varName, Number(e.target.value))}
                  onMouseDown={() => handleSliderStart(varName)}
                  onMouseUp={handleSliderEnd}
                  onMouseLeave={handleSliderEnd}
                  onTouchStart={() => handleSliderStart(varName)}
                  onTouchEnd={handleSliderEnd}
                  className="absolute inset-0 w-full opacity-0 cursor-pointer z-10"
                />
                
                <div 
                  className={`absolute w-5 h-5 bg-white rounded-full border-2 border-primary-500 shadow-md transform -translate-y-1/2 transition-all duration-50 ${
                    isActive ? 'scale-125 shadow-lg' : 'hover:scale-110'
                  }`}
                  style={{ 
                    left: `calc(${percentage}% - 10px)`,
                    top: '50%',
                  }}
                >
                  <div className="absolute inset-1 bg-primary-500 rounded-full" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-1 h-1 bg-white rounded-full opacity-70" />
                  </div>
                </div>
              </div>
              
              <div className="flex justify-between text-xs text-gray-400">
                <span>1</span>
                <span>{maxValue}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const AnimatedNumber = ({ value, className = '', style }: { value: number; className?: string; style?: React.CSSProperties }) => {
  const [displayValue, setDisplayValue] = useState(value);
  
  useEffect(() => {
    const duration = 300;
    const steps = 10;
    const increment = (value - displayValue) / steps;
    let currentStep = 0;
    
    const timer = setInterval(() => {
      currentStep++;
      setDisplayValue(prev => {
        const newValue = prev + increment;
        if (currentStep >= steps) return value;
        return newValue;
      });
      
      if (currentStep >= steps) {
        clearInterval(timer);
      }
    }, duration / steps);
    
    return () => clearInterval(timer);
  }, [value, displayValue]);
  
  return <span className={className} style={style}>{smartFormatNumber(displayValue)}</span>;
};

const StatCard = ({ 
  title, 
  value, 
  unit = '', 
  icon, 
  color = 'primary', 
  animate = true 
}: { 
  title: string; 
  value: number; 
  unit?: string;
  icon: React.ReactNode;
  color?: 'primary' | 'secondary' | 'accent' | 'info' | 'warning';
  animate?: boolean;
}) => {
  const colorMap = {
    primary: { bg: COLORS.primary[50], border: COLORS.primary[200], text: COLORS.primary[600], iconBg: COLORS.primary[100] },
    secondary: { bg: COLORS.secondary[50], border: COLORS.secondary[200], text: COLORS.secondary[600], iconBg: COLORS.secondary[100] },
    accent: { bg: COLORS.accent[50], border: COLORS.accent[200], text: COLORS.accent[600], iconBg: COLORS.accent[100] },
    info: { bg: COLORS.info[50], border: COLORS.info[200], text: COLORS.info[600], iconBg: COLORS.info[100] },
    warning: { bg: COLORS.warning[50], border: COLORS.warning[200], text: COLORS.warning[600], iconBg: COLORS.warning[100] },
  };
  
  const colors = colorMap[color];
  
  return (
    <div 
      className="rounded-xl p-4 border transition-all duration-500 hover:shadow-md"
      style={{ backgroundColor: colors.bg, borderColor: colors.border }}
    >
      <div className="flex items-center gap-2 mb-1">
        <div 
          className="w-7 h-7 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: colors.iconBg }}
        >
          <span style={{ color: colors.text }}>{icon}</span>
        </div>
        <span className="text-xs font-medium" style={{ color: colors.text }}>{title}</span>
      </div>
      <div className="flex items-baseline gap-1">
        {animate ? (
          <AnimatedNumber value={value} className="font-mono text-xl font-bold" style={{ color: colors.text }} />
        ) : (
          <span className="font-mono text-xl font-bold" style={{ color: colors.text }}>{smartFormatNumber(value)}</span>
        )}
        {unit && <span className="text-sm text-gray-500">{unit}</span>}
      </div>
    </div>
  );
};

const BarChart = React.memo(({ data }: { data: Array<{ label: string; value: number }> }) => {
  const maxValue = useMemo(() => Math.max(...data.map(d => d.value), 1), [data]);
  
  return (
    <div className="space-y-4">
      {data.map((item, index) => {
        const percentage = (item.value / maxValue) * 100;
        
        return (
          <div
            key={item.label}
            className="space-y-2"
            style={{ 
              animation: 'slideUp 0.4s ease-out forwards',
              animationDelay: `${index * 0.1}s`,
              opacity: 0,
              transform: 'translateY(10px)',
            }}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">{item.label}</span>
              <span className="font-mono text-sm font-semibold" style={{ color: COLORS.primary[600] }}>
                {smartFormatNumber(item.value)}
              </span>
            </div>
            <div className="h-10 bg-gray-100 rounded-xl overflow-hidden relative">
              <div
                className="h-full rounded-xl flex items-center justify-end pr-3 transition-all duration-500 ease-out"
                style={{ 
                  width: `${percentage}%`,
                  background: `linear-gradient(90deg, ${COLORS.primary[400]}, ${COLORS.primary[600]})`,
                  boxShadow: '0 2px 8px rgba(59, 130, 246, 0.3)',
                }}
              >
                <span className="text-white text-xs font-bold whitespace-nowrap">
                  {smartFormatNumber(item.value)}
                </span>
              </div>
              <div 
                className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent pointer-events-none"
              />
            </div>
          </div>
        );
      })}
    </div>
  );
});

const GridChart = React.memo(({ rows, cols }: { rows: number; cols: number }) => {
  const cells = useMemo(() => {
    const result = [];
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        result.push(`${i}-${j}`);
      }
    }
    return result;
  }, [rows, cols]);
  
  return (
    <div className="flex flex-col items-center">
      <div 
        className="inline-grid gap-1 p-4 bg-gray-50 rounded-xl"
        style={{ 
          gridTemplateColumns: `repeat(${Math.min(cols, 10)}, minmax(0, 1fr))`,
        }}
      >
        {cells.map((cell, i) => (
          <div 
            key={cell}
            className="w-5 h-5 sm:w-6 sm:h-6 rounded-sm cursor-pointer transition-all duration-500 hover:scale-110 hover:shadow-md"
            style={{
              background: `linear-gradient(135deg, ${COLORS.primary[400]}, ${COLORS.primary[600]})`,
              animation: 'scaleIn 0.3s ease-out forwards',
              animationDelay: `${i * 0.015}s`,
              opacity: 0,
              transform: 'scale(0)',
            }}
          />
        ))}
      </div>
      <div className="mt-4 text-center text-sm">
        <div className="font-mono text-gray-700">
          {smartFormatNumber(rows)} × {smartFormatNumber(cols)} = <span className="font-bold" style={{ color: COLORS.primary[600] }}>{smartFormatNumber(rows * cols)}</span>
        </div>
      </div>
    </div>
  );
});



const DefaultVisualization = React.memo(({ topic, state }: { topic: Topic; state: MathState }) => {
  const vars = useMemo(() => topic.model.variables.slice(0, 4), [topic]);
  
  return (
    <div className="space-y-6">
      <div className="text-center text-gray-500">
        <div className="text-4xl mb-2">📊</div>
        <p className="text-sm">数学模型可视化</p>
      </div>

      <div className="space-y-2">
        {vars.map((varName, index) => (
          <div 
            key={varName} 
            className="flex items-center justify-between p-3 bg-gray-50 rounded-lg transition-all duration-500 hover:bg-gray-100"
            style={{ 
              animation: 'slideUp 0.4s ease-out forwards',
              animationDelay: `${index * 0.1}s`,
              opacity: 0,
              transform: 'translateY(10px)',
            }}
          >
            <span className="font-mono text-gray-600">{getLabel(varName)}</span>
            <span className="font-mono font-semibold" style={{ color: COLORS.primary[600] }}>{smartFormatNumber(state[varName])}</span>
          </div>
        ))}
      </div>

      <div className="border-t border-gray-200 pt-4">
        {topic.model.equations.map((eq, i) => (
          <div key={i} className="text-center font-mono text-sm text-gray-600 py-1">
            {eq}
          </div>
        ))}
      </div>
    </div>
  );
});

export const VisualizationEngine = React.memo(function VisualizationEngine({ topic, state, onStateChange, problem }: VisualizationEngineProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAnimating, setIsAnimating] = useState(false);
  const prevStateRef = useRef(state);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 400);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (prevStateRef.current !== state) {
      setIsAnimating(true);
      const timer = setTimeout(() => {
        setIsAnimating(false);
      }, 300);
      prevStateRef.current = state;
      return () => clearTimeout(timer);
    }
  }, [state]);

  const renderVisualization = useCallback(() => {
    switch (topic.id) {
      case 'sum-difference':
        return <SumDifferenceVisualization state={state} problem={problem} onStateChange={onStateChange} />;
      case 'sum-multiple':
        return <SumMultipleVisualization state={state} onStateChange={onStateChange} />;
      case 'difference-multiple':
        return <DifferenceMultipleVisualization state={state} onStateChange={onStateChange} />;
      case 'distance':
        return <MotionVisualization state={state} onStateChange={onStateChange} />;
      case 'meeting':
        return <MeetingVisualization state={state} onStateChange={onStateChange} />;
      case 'chase':
        return <ChasingVisualization state={state} onStateChange={onStateChange} />;
      case 'train-bridge':
        return <TrainBridgeVisualization state={state} />;
      case 'combined-shape':
        return <CombinedShapeVisualization state={state} />;
      case 'area':
        return <RectangleAreaVisualization state={state} onStateChange={onStateChange} />;
      case 'triangle-area':
        return <TriangleAreaVisualization state={state} onStateChange={onStateChange} />;
      case 'circle':
        return <CircleAreaVisualization state={state} onStateChange={onStateChange} />;
      case 'remainder':
        return <RemainderVisualization state={state} onStateChange={onStateChange} />;
      case 'tree-planting':
        return <TreePlantingVisualization state={state} onStateChange={onStateChange} />;
      case 'average':
        return <AverageVisualization state={state} onStateChange={onStateChange} />;
      case 'chicken-rabbit':
        return <ChickenRabbitVisualization state={state} onStateChange={onStateChange} />;
      case 'multiplication':
        return <MultiplicationVisualization state={state} onStateChange={onStateChange} />;
      case 'trapezoid-area':
        return <TrapezoidAreaVisualization state={state} onStateChange={onStateChange} />;
      case 'parallelogram-area':
        return <ParallelogramAreaVisualization state={state} />;
      case 'square-area':
        return <SquareAreaVisualization state={state} onStateChange={onStateChange} />;
      case 'normalization':
        return <NormalizationVisualization state={state} onStateChange={onStateChange} />;
      case 'summary':
        return <SummaryVisualization state={state} onStateChange={onStateChange} />;
      case 'age':
        return <AgeVisualization state={state} onStateChange={onStateChange} />;
      case 'fraction':
        return <FractionVisualization state={state} onStateChange={onStateChange} />;
      case 'percentage':
        return <PercentageVisualization state={state} onStateChange={onStateChange} />;
      case 'ratio':
        return <RatioVisualization state={state} onStateChange={onStateChange} />;
      case 'profit-loss':
        return <ProfitLossVisualization state={state} onStateChange={onStateChange} />;
      case 'reduction':
        return <ReductionVisualization state={state} onStateChange={onStateChange} />;
      case 'share':
        return <ShareVisualization state={state} onStateChange={onStateChange} />;
      case 'inclusion-exclusion':
        return <InclusionExclusionVisualization state={state} onStateChange={onStateChange} />;
      case 'drawer':
        return <DrawerVisualization state={state} onStateChange={onStateChange} />;
      case 'boat-stream':
        return <BoatStreamVisualization state={state} onStateChange={onStateChange} />;
      case 'clock':
        return <ClockVisualization state={state} onStateChange={onStateChange} />;
      case 'matrix':
        return <MatrixVisualization state={state} onStateChange={onStateChange} />;
      case 'project':
        return <ProjectVisualization state={state} onStateChange={onStateChange} />;
      case 'volume':
        return <Cuboid3DVisualization state={state} />;
      case 'cube':
        return <Cube3DVisualization state={state} />;
      case 'cylinder':
        return <Cylinder3DVisualization state={state} />;
      default:
        return <DefaultVisualization topic={topic} state={state} />;
    }
  }, [topic, state, problem, onStateChange]);

  return (
    <div 
      ref={containerRef} 
      className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 relative transition-all duration-500 ease-out flex flex-col"
    >
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-lg" style={{ backgroundColor: COLORS.info[100] }}>
          <svg className="w-4 h-4" style={{ color: COLORS.info[600] }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        </div>
        <h2 className="text-lg font-semibold text-gray-800">可视化模型</h2>
      </div>

      <div className="relative min-h-[200px]">
        {isLoading ? (
          <div className="absolute inset-0 bg-white/95 flex flex-col items-center justify-center z-10 rounded-xl">
            <div className="relative w-16 h-16 mb-4">
              <div className="absolute inset-0 border-4 border-blue-200 rounded-full" style={{ animation: 'spin 1.2s linear infinite' }} />
              <div className="absolute inset-0 border-4 border-transparent border-t-blue-500 rounded-full" style={{ animation: 'spin 0.8s linear infinite' }} />
              <div className="absolute inset-3 bg-white rounded-full flex items-center justify-center shadow-sm">
                <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
            </div>
            <div className="text-sm text-gray-500" style={{ animation: 'fadeIn 0.5s ease-out' }}>加载模型中...</div>
          </div>
        ) : null}
        
        <Suspense fallback={
          <div className="absolute inset-0 bg-white/95 flex flex-col items-center justify-center z-10 rounded-xl">
            <div className="relative w-16 h-16 mb-4">
              <div className="absolute inset-0 border-4 border-blue-200 rounded-full" style={{ animation: 'spin 1.2s linear infinite' }} />
              <div className="absolute inset-0 border-4 border-transparent border-t-blue-500 rounded-full" style={{ animation: 'spin 0.8s linear infinite' }} />
              <div className="absolute inset-3 bg-white rounded-full flex items-center justify-center shadow-sm">
                <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
            </div>
            <div className="text-sm text-gray-500" style={{ animation: 'fadeIn 0.5s ease-out' }}>加载模型中...</div>
          </div>
        }>
          <div 
            className={`transition-all duration-500 ease-out ${isLoading ? 'opacity-0 scale-95' : 'opacity-100 scale-100'} ${isAnimating ? 'animate-pulse-light' : ''}`}
          >
            {renderVisualization()}
          </div>
        </Suspense>
      </div>

      {onStateChange && <InteractiveControls topic={topic} state={state} onStateChange={onStateChange} />}
      
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(5px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulseLight {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.85; }
        }
        .animate-pulse-light {
          animation: pulseLight 0.3s ease-out;
        }
      `}</style>
    </div>
  );
});