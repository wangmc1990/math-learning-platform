'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';

interface StatItem {
  label: string;
  value: number;
  unit?: string;
  color: string;
  bgColor: string;
  borderColor: string;
}

interface FormulaStep {
  step: number;
  title: string;
  description: string;
  formula?: string;
}

interface HelpContent {
  title: string;
  sections: {
    heading: string;
    content: string;
  }[];
}

interface VisualizationContainerProps {
  title: string;
  icon: string;
  description: string;
  mainColor: string;
  gradientColors: [string, string];
  children: React.ReactNode;
  stats?: StatItem[];
  formulaSteps?: FormulaStep[];
  animationPhase?: number;
  onReset?: () => void;
  helpContent?: HelpContent;
  viewBox?: { x: number; y: number; width: number; height: number };
}

export const VisualizationContainer = React.memo(({
  title,
  icon,
  description,
  mainColor,
  gradientColors,
  children,
  stats,
  formulaSteps,
  animationPhase = 0,
  onReset,
  helpContent,
}: VisualizationContainerProps) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [isFormulaExpanded, setIsFormulaExpanded] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [viewState, setViewState] = useState({ scale: 1, offsetX: 0, offsetY: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const clampToBounds = useCallback((offsetX: number, offsetY: number, scale: number) => {
    if (!containerRef.current) return { offsetX, offsetY };
    
    const containerRect = containerRef.current.getBoundingClientRect();
    const contentElement = containerRef.current.firstElementChild;
    if (!contentElement) return { offsetX, offsetY };
    
    const contentWidth = contentElement.scrollWidth * scale;
    const contentHeight = contentElement.scrollHeight * scale;
    const containerWidth = containerRect.width;
    const containerHeight = containerRect.height;
    
    const maxOffsetX = Math.max(0, containerWidth - contentWidth);
    const maxOffsetY = Math.max(0, containerHeight - contentHeight);
    const minOffsetX = Math.min(0, containerWidth - contentWidth);
    const minOffsetY = Math.min(0, containerHeight - contentHeight);
    
    return {
      offsetX: Math.max(minOffsetX, Math.min(maxOffsetX, offsetX)),
      offsetY: Math.max(minOffsetY, Math.min(maxOffsetY, offsetY)),
    };
  }, []);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    if (!containerRef.current) return;
    
    const rect = containerRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    const newScale = Math.min(Math.max(viewState.scale * delta, 0.3), 3);
    
    const scaleFactor = newScale / viewState.scale;
    const newOffsetX = mouseX - (mouseX - viewState.offsetX) * scaleFactor;
    const newOffsetY = mouseY - (mouseY - viewState.offsetY) * scaleFactor;
    
    const clamped = clampToBounds(newOffsetX, newOffsetY, newScale);
    setViewState({ scale: newScale, offsetX: clamped.offsetX, offsetY: clamped.offsetY });
  }, [viewState.scale, viewState.offsetX, viewState.offsetY, clampToBounds]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button') || (e.target as HTMLElement).closest('input')) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - viewState.offsetX, y: e.clientY - viewState.offsetY });
  }, [viewState.offsetX, viewState.offsetY]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging || !containerRef.current) return;
    
    const containerRect = containerRef.current.getBoundingClientRect();
    const contentElement = containerRef.current.firstElementChild;
    if (!contentElement) return;
    
    const contentRect = contentElement.getBoundingClientRect();
    const contentWidth = contentRect.width;
    const contentHeight = contentRect.height;
    const containerWidth = containerRect.width;
    const containerHeight = containerRect.height;
    
    const newOffsetX = e.clientX - dragStart.x;
    const newOffsetY = e.clientY - dragStart.y;
    
    const maxOffsetX = Math.max(0, containerWidth - contentWidth);
    const maxOffsetY = Math.max(0, containerHeight - contentHeight);
    const minOffsetX = Math.min(0, containerWidth - contentWidth);
    const minOffsetY = Math.min(0, containerHeight - contentHeight);
    
    const clampedOffsetX = Math.max(minOffsetX, Math.min(maxOffsetX, newOffsetX));
    const clampedOffsetY = Math.max(minOffsetY, Math.min(maxOffsetY, newOffsetY));
    
    setViewState(prev => ({
      ...prev,
      offsetX: clampedOffsetX,
      offsetY: clampedOffsetY,
    }));
  }, [isDragging, dragStart]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  const resetView = useCallback(() => {
    setViewState({ scale: 1, offsetX: 0, offsetY: 0 });
  }, []);

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  const handleZoomIn = useCallback(() => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const delta = 1.25;
    const newScale = Math.min(viewState.scale * delta, 3);
    const scaleFactor = newScale / viewState.scale;
    const newOffsetX = centerX - (centerX - viewState.offsetX) * scaleFactor;
    const newOffsetY = centerY - (centerY - viewState.offsetY) * scaleFactor;
    const clamped = clampToBounds(newOffsetX, newOffsetY, newScale);
    setViewState({ scale: newScale, offsetX: clamped.offsetX, offsetY: clamped.offsetY });
  }, [viewState, clampToBounds]);

  const handleZoomOut = useCallback(() => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const delta = 0.8;
    const newScale = Math.max(viewState.scale * delta, 0.3);
    const scaleFactor = newScale / viewState.scale;
    const newOffsetX = centerX - (centerX - viewState.offsetX) * scaleFactor;
    const newOffsetY = centerY - (centerY - viewState.offsetY) * scaleFactor;
    const clamped = clampToBounds(newOffsetX, newOffsetY, newScale);
    setViewState({ scale: newScale, offsetX: clamped.offsetX, offsetY: clamped.offsetY });
  }, [viewState, clampToBounds]);

  const transformStyle = {
    transform: `translate(${viewState.offsetX}px, ${viewState.offsetY}px) scale(${viewState.scale})`,
    transformOrigin: '0 0',
    transition: isDragging ? 'none' : 'transform 0.1s ease-out',
  };

  return (
    <div className="space-y-4">
      <div 
        className="rounded-2xl p-5 border-2 shadow-sm transition-all duration-300 hover:shadow-md"
        style={{ 
          background: `linear-gradient(135deg, ${gradientColors[0]}, ${gradientColors[1]})`,
          borderColor: `${mainColor}33`,
        }}
      >
        <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
          <div>
            <div className="text-base font-bold flex items-center gap-2" style={{ color: mainColor }}>
              <span className="text-xl">{icon}</span> {title}
            </div>
            <div className="text-xs mt-1" style={{ color: `${mainColor}aa` }}>
              💡 {description}
            </div>
          </div>
          <div className="flex gap-2">
            {helpContent && (
              <button
                onClick={() => setShowHelp(true)}
                className="w-8 h-8 rounded-full bg-white/80 flex items-center justify-center transition-all hover:bg-white shadow-sm"
                title="帮助"
              >
                <svg className="w-4 h-4" style={{ color: mainColor }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </button>
            )}
            {onReset && (
              <button
                onClick={onReset}
                className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all hover:shadow-md"
                style={{ backgroundColor: mainColor, color: 'white' }}
              >
                🔄 重新播放
              </button>
            )}
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="w-8 h-8 rounded-full bg-white/80 flex items-center justify-center transition-all hover:bg-white shadow-sm"
            >
              <svg className="w-4 h-4 transition-transform duration-300" style={{ color: mainColor }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={isExpanded ? "M5 15l7-7 7 7" : "M19 9l-7 7-7-7"} />
              </svg>
            </button>
          </div>
        </div>
        
        {isExpanded && (
          <div 
            ref={containerRef}
            className="w-full min-h-[200px] bg-white/30 rounded-xl overflow-visible relative border border-white/40"
            onWheel={handleWheel}
            onMouseDown={handleMouseDown}
          >
            <div 
              className="w-full h-full"
              style={transformStyle}
            >
              {children}
            </div>
            
            <div className="absolute bottom-2 right-2 flex gap-1 z-10">
              <button
                onClick={handleZoomOut}
                className="w-7 h-7 rounded-lg bg-white/90 flex items-center justify-center text-xs font-bold shadow-sm hover:bg-white transition-colors"
                style={{ color: mainColor }}
                title="缩小"
              >
                −
              </button>
              <span className="w-12 h-7 rounded-lg bg-white/90 flex items-center justify-center text-xs font-bold shadow-sm" style={{ color: mainColor }}>
                {Math.round(viewState.scale * 100)}%
              </span>
              <button
                onClick={handleZoomIn}
                className="w-7 h-7 rounded-lg bg-white/90 flex items-center justify-center text-xs font-bold shadow-sm hover:bg-white transition-colors"
                style={{ color: mainColor }}
                title="放大"
              >
                +
              </button>
              <button
                onClick={resetView}
                className="w-7 h-7 rounded-lg bg-white/90 flex items-center justify-center shadow-sm hover:bg-white transition-colors"
                title="重置视图"
              >
                <svg className="w-3.5 h-3.5" style={{ color: mainColor }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </button>
            </div>
            
            <div className="absolute top-2 left-2 px-2 py-1 rounded-lg bg-white/90 text-xs text-gray-500 shadow-sm z-10">
              🖱️ 滚轮缩放 · 拖拽平移
            </div>
          </div>
        )}
      </div>
      
      {stats && stats.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {stats.map((stat, index) => (
            <div 
              key={index}
              className="rounded-xl p-4 border-2 transition-all duration-300"
              style={{ 
                backgroundColor: stat.bgColor,
                borderColor: stat.borderColor,
                opacity: animationPhase >= 2 ? 1 : 0.5,
                transform: animationPhase >= 2 ? 'translateY(0)' : 'translateY(10px)',
                transitionDelay: `${index * 100}ms`,
              }}
            >
              <div className="text-xs font-medium mb-1" style={{ color: stat.color }}>{stat.label}</div>
              <div className="text-xl font-bold" style={{ color: stat.color }}>
                {stat.value}
                {stat.unit && <span className="text-sm font-normal ml-1">{stat.unit}</span>}
              </div>
            </div>
          ))}
        </div>
      )}
      
      {formulaSteps && formulaSteps.length > 0 && (
        <div className="bg-white rounded-xl p-4 border-2" style={{ borderColor: `${mainColor}33` }}>
          <button
            onClick={() => setIsFormulaExpanded(!isFormulaExpanded)}
            className="w-full flex items-center justify-between text-xs font-bold transition-all hover:bg-gray-50 rounded-lg p-2 -m-2"
            style={{ color: mainColor }}
          >
            <div className="flex items-center gap-2">
              <span>🧠</span>
              <span>公式推导</span>
              <span className="text-gray-400 text-xs">({formulaSteps.length}步)</span>
            </div>
            <svg 
              className={`w-4 h-4 transition-transform duration-300 ${isFormulaExpanded ? 'rotate-180' : ''}`} 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          
          {isFormulaExpanded && (
            <div className="mt-4 space-y-3">
              {formulaSteps.map((item, index) => (
                <div 
                  key={index}
                  className="p-3 rounded-lg border-2 transition-all duration-300"
                  style={{ 
                    backgroundColor: animationPhase >= item.step ? `${mainColor}08` : '#f9fafb',
                    borderColor: animationPhase >= item.step ? `${mainColor}66` : '#e5e7eb',
                    opacity: animationPhase >= item.step - 1 ? 1 : 0.4,
                    transform: animationPhase >= item.step - 1 ? 'translateX(0)' : 'translateX(-10px)',
                    transitionDelay: `${(item.step - 1) * 150}ms`,
                  }}
                >
                  <div className="flex items-start gap-3">
                    <span 
                      className="w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center shrink-0"
                      style={{ 
                        backgroundColor: animationPhase >= item.step ? mainColor : '#9ca3af',
                        color: '#fff',
                      }}
                    >
                      {item.step}
                    </span>
                    <div>
                      <div className="text-sm font-medium text-gray-700">{item.title}</div>
                      <div className="text-xs text-gray-500 mt-0.5">{item.description}</div>
                      {item.formula && (
                        <div className="text-xs font-bold mt-1" style={{ color: mainColor }}>
                          {item.formula}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      
      {showHelp && helpContent && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowHelp(false)}>
          <div 
            className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[80vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center p-4 border-b" style={{ backgroundColor: gradientColors[0] }}>
              <div className="flex items-center gap-2">
                <span className="text-xl">❓</span>
                <h3 className="font-bold" style={{ color: mainColor }}>{helpContent.title}</h3>
              </div>
              <button
                onClick={() => setShowHelp(false)}
                className="w-8 h-8 rounded-full bg-white/80 flex items-center justify-center hover:bg-white transition-colors"
              >
                <svg className="w-4 h-4" style={{ color: mainColor }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-4 overflow-y-auto max-h-[calc(80vh-80px)] space-y-4">
              {helpContent.sections.map((section, index) => (
                <div key={index}>
                  <h4 className="font-bold text-sm mb-2" style={{ color: mainColor }}>
                    {section.heading}
                  </h4>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    {section.content}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

export default VisualizationContainer;