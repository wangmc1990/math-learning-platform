'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';

interface ZoomableContainerProps {
  children: React.ReactNode;
  mainColor?: string;
}

export const ZoomableContainer = React.memo(({ children, mainColor = '#3b82f6' }: ZoomableContainerProps) => {
  const [viewState, setViewState] = useState({ scale: 1, offsetX: 0, offsetY: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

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
    
    setViewState({ scale: newScale, offsetX: newOffsetX, offsetY: newOffsetY });
  }, [viewState.scale, viewState.offsetX, viewState.offsetY]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button') || (e.target as HTMLElement).closest('input') || (e.target as HTMLElement).tagName === 'svg') return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - viewState.offsetX, y: e.clientY - viewState.offsetY });
  }, [viewState.offsetX, viewState.offsetY]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging) return;
    setViewState(prev => ({
      ...prev,
      offsetX: e.clientX - dragStart.x,
      offsetY: e.clientY - dragStart.y,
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
    setViewState({ scale: newScale, offsetX: newOffsetX, offsetY: newOffsetY });
  }, [viewState]);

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
    setViewState({ scale: newScale, offsetX: newOffsetX, offsetY: newOffsetY });
  }, [viewState]);

  const transformStyle = {
    transform: `translate(${viewState.offsetX}px, ${viewState.offsetY}px) scale(${viewState.scale})`,
    transformOrigin: '0 0',
    transition: isDragging ? 'none' : 'transform 0.1s ease-out',
  };

  return (
    <div 
      ref={containerRef}
      className="w-full bg-white/30 rounded-xl overflow-hidden relative border"
      style={{ borderColor: `${mainColor}33`, minHeight: '300px' }}
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
    >
      <div 
        className="w-full flex items-center justify-center min-h-[300px]"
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
  );
});

export default ZoomableContainer;