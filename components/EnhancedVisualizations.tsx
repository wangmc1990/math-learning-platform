'use client';

import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { MathState } from '@/core/mathEngine';
import { VisualizationContainer } from './VisualizationContainer';

// ==================== 和差问题 ====================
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
