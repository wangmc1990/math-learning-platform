'use client';

import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { ZoomableContainer } from './ZoomableContainer';

export interface MathState {
  [key: string]: number;
}

const CUBOID_COLOR = '#3b82f6';
const CUBE_COLOR = '#22c55e';
const CYLINDER_COLOR = '#f59e0b';

function CuboidSVGVisualization({ length, width, height, volume, baseArea, surfaceArea, currentLayer, animationPhase }: {
  length: number;
  width: number;
  height: number;
  volume: number;
  baseArea: number;
  surfaceArea: number;
  currentLayer: number;
  animationPhase: number;
}) {
  const scale = 35;
  const angle = 35;
  const cos = Math.cos(angle * Math.PI / 180);
  const sin = Math.sin(angle * Math.PI / 180);
  
  const cuboidWidth = length * scale;
  const cuboidDepth = width * scale;
  const cuboidHeight = height * scale;
  
  const paddingX = 80;
  const paddingY = 60;
  const formulaBoxHeight = 70;
  const viewBoxWidth = Math.max(cuboidWidth + cuboidDepth + paddingX, 400);
  const viewBoxHeight = Math.max(cuboidHeight + cuboidDepth + paddingY + formulaBoxHeight, 420);
  
  const cx = viewBoxWidth / 2;
  const cy = (viewBoxHeight - formulaBoxHeight) / 2 + cuboidHeight / 2;

  const unitSize = scale;

  return (
    <svg viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`} className="w-full h-auto">
      <defs>
        <linearGradient id="cuboidTopGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#93c5fd" />
          <stop offset="100%" stopColor="#60a5fa" />
        </linearGradient>
        <linearGradient id="cuboidFrontGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#60a5fa" />
          <stop offset="100%" stopColor="#3b82f6" />
        </linearGradient>
        <linearGradient id="cuboidSideGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#1d4ed8" />
        </linearGradient>
        <filter id="cuboidShadow">
          <feDropShadow dx="4" dy="4" stdDeviation="4" floodOpacity="0.2" />
        </filter>
        <marker id="arrow" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
          <polygon points="0 0, 10 3.5, 0 7" fill="#666" />
        </marker>
      </defs>

      <g transform={`translate(${cx}, ${cy})`}>
        {animationPhase >= 1 && (
          <>
            <polygon
              points={`0,${-cuboidHeight} ${cuboidWidth * cos},${-cuboidHeight - cuboidWidth * sin} ${cuboidWidth * cos - cuboidDepth * cos},${-cuboidHeight - cuboidWidth * sin - cuboidDepth * sin} ${-cuboidDepth * cos},${-cuboidHeight - cuboidDepth * sin}`}
              fill="url(#cuboidTopGrad)"
              stroke="#3b82f6"
              strokeWidth="2"
              filter="url(#cuboidShadow)"
              className="transition-opacity duration-800"
            />
            <polygon
              points={`0,${-cuboidHeight} ${cuboidWidth * cos},${-cuboidHeight - cuboidWidth * sin} ${cuboidWidth * cos},${-cuboidWidth * sin} 0,0`}
              fill="url(#cuboidFrontGrad)"
              stroke="#3b82f6"
              strokeWidth="2"
              filter="url(#cuboidShadow)"
              className="transition-opacity duration-800"
            />
            <polygon
              points={`0,${-cuboidHeight} ${-cuboidDepth * cos},${-cuboidHeight - cuboidDepth * sin} ${-cuboidDepth * cos},${-cuboidDepth * sin} 0,0`}
              fill="url(#cuboidSideGrad)"
              stroke="#3b82f6"
              strokeWidth="2"
              filter="url(#cuboidShadow)"
              className="transition-opacity duration-800"
            />
          </>
        )}

        {animationPhase >= 2 && (
          <g className="transition-opacity duration-500">
            {Array.from({ length }).map((_, i) => (
              <line
                key={`h-${i}`}
                x1={i * unitSize * cos}
                y1={-i * unitSize * sin}
                x2={i * unitSize * cos - cuboidDepth * cos}
                y2={-i * unitSize * sin - cuboidDepth * sin}
                stroke="#3b82f6"
                strokeWidth="1"
                strokeDasharray="3,3"
                opacity="0.5"
              />
            ))}
            {Array.from({ length: width }).map((_, i) => (
              <line
                key={`v-${i}`}
                x1={-i * unitSize * cos}
                y1={-i * unitSize * sin}
                x2={cuboidWidth * cos - i * unitSize * cos}
                y2={-cuboidWidth * sin - i * unitSize * sin}
                stroke="#3b82f6"
                strokeWidth="1"
                strokeDasharray="3,3"
                opacity="0.5"
              />
            ))}
            {Array.from({ length: height }).map((_, i) => (
              <line
                key={`z-${i}`}
                x1="0"
                y1={-i * unitSize}
                x2={cuboidWidth * cos}
                y2={-i * unitSize - cuboidWidth * sin}
                stroke="#3b82f6"
                strokeWidth="1"
                strokeDasharray="3,3"
                opacity="0.3"
              />
            ))}
          </g>
        )}

        {animationPhase >= 3 && (
          <>
            <line
              x1={-cuboidWidth * cos / 2}
              y1={cuboidDepth * sin / 2 + 25}
              x2={cuboidWidth * cos / 2}
              y2={-cuboidWidth * sin + cuboidDepth * sin / 2 + 25}
              stroke="#ef4444"
              strokeWidth="2"
              markerEnd="url(#arrow)"
            />
            <text
              x={cuboidWidth * cos / 4}
              y={-cuboidWidth * sin / 2 + cuboidDepth * sin / 2 + 40}
              fill="#ef4444"
              fontSize="12"
              fontWeight="bold"
              textAnchor="middle"
            >
              长 = {length}
            </text>

            <line
              x1={cuboidWidth * cos + 25}
              y1={-cuboidWidth * sin / 2}
              x2={cuboidWidth * cos - cuboidDepth * cos + 25}
              y2={-cuboidWidth * sin / 2 - cuboidDepth * sin}
              stroke="#22c55e"
              strokeWidth="2"
              markerEnd="url(#arrow)"
            />
            <text
              x={cuboidWidth * cos + 45}
              y={-cuboidWidth * sin / 2 - cuboidDepth * sin / 2}
              fill="#22c55e"
              fontSize="12"
              fontWeight="bold"
              textAnchor="middle"
            >
              宽 = {width}
            </text>

            <line
              x1={-25}
              y1="0"
              x2={-25}
              y2={-cuboidHeight}
              stroke="#3b82f6"
              strokeWidth="2"
              markerEnd="url(#arrow)"
            />
            <text
              x={-40}
              y={-cuboidHeight / 2}
              fill="#3b82f6"
              fontSize="12"
              fontWeight="bold"
              textAnchor="middle"
            >
              高 = {height}
            </text>
          </>
        )}

        {animationPhase >= 4 && (
          <g transform={`translate(${cuboidWidth * cos / 2 - cuboidDepth * cos / 2}, ${-cuboidHeight - 50})`}>
            <rect x="-90" y="-30" width="180" height="60" fill="white" rx="10" stroke="#3b82f6" strokeWidth="2" filter="url(#cuboidShadow)" />
            <text x="0" y="-8" fill="#666" fontSize="10" textAnchor="middle">体积 = 底面积 × 高</text>
            <text x="0" y="15" fill="#3b82f6" fontSize="16" fontWeight="bold" textAnchor="middle">
              {length}×{width}×{height} = {volume}
            </text>
          </g>
        )}
      </g>
    </svg>
  );
}

function CubeSVGVisualization({ side, volume, baseArea, surfaceArea, currentLayer, animationPhase }: {
  side: number;
  volume: number;
  baseArea: number;
  surfaceArea: number;
  currentLayer: number;
  animationPhase: number;
}) {
  const scale = 35;
  const angle = 35;
  const cos = Math.cos(angle * Math.PI / 180);
  const sin = Math.sin(angle * Math.PI / 180);
  
  const cubeSize = side * scale;
  
  const paddingX = 80;
  const paddingY = 60;
  const formulaBoxHeight = 70;
  const viewBoxWidth = Math.max(cubeSize * 2 + paddingX, 400);
  const viewBoxHeight = Math.max(cubeSize * 2 + paddingY + formulaBoxHeight, 420);
  
  const cx = viewBoxWidth / 2;
  const cy = (viewBoxHeight - formulaBoxHeight) / 2 + cubeSize / 2;

  const unitSize = scale;

  return (
    <svg viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`} className="w-full h-auto">
      <defs>
        <linearGradient id="cubeTopGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#86efac" />
          <stop offset="100%" stopColor="#4ade80" />
        </linearGradient>
        <linearGradient id="cubeFrontGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#4ade80" />
          <stop offset="100%" stopColor="#22c55e" />
        </linearGradient>
        <linearGradient id="cubeSideGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#22c55e" />
          <stop offset="100%" stopColor="#15803d" />
        </linearGradient>
        <filter id="cubeShadow">
          <feDropShadow dx="4" dy="4" stdDeviation="4" floodOpacity="0.2" />
        </filter>
        <marker id="arrow" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
          <polygon points="0 0, 10 3.5, 0 7" fill="#666" />
        </marker>
      </defs>

      <g transform={`translate(${cx}, ${cy})`}>
        {animationPhase >= 1 && (
          <>
            <polygon
              points={`0,${-cubeSize} ${cubeSize * cos},${-cubeSize - cubeSize * sin} ${cubeSize * cos - cubeSize * cos},${-cubeSize - cubeSize * sin - cubeSize * sin} ${-cubeSize * cos},${-cubeSize - cubeSize * sin}`}
              fill="url(#cubeTopGrad)"
              stroke="#22c55e"
              strokeWidth="2"
              filter="url(#cubeShadow)"
              className="transition-opacity duration-800"
            />
            <polygon
              points={`0,${-cubeSize} ${cubeSize * cos},${-cubeSize - cubeSize * sin} ${cubeSize * cos},${-cubeSize * sin} 0,0`}
              fill="url(#cubeFrontGrad)"
              stroke="#22c55e"
              strokeWidth="2"
              filter="url(#cubeShadow)"
              className="transition-opacity duration-800"
            />
            <polygon
              points={`0,${-cubeSize} ${-cubeSize * cos},${-cubeSize - cubeSize * sin} ${-cubeSize * cos},${-cubeSize * sin} 0,0`}
              fill="url(#cubeSideGrad)"
              stroke="#22c55e"
              strokeWidth="2"
              filter="url(#cubeShadow)"
              className="transition-opacity duration-800"
            />
          </>
        )}

        {animationPhase >= 2 && (
          <g className="transition-opacity duration-500">
            {Array.from({ length: side }).map((_, i) => (
              <line
                key={`h-${i}`}
                x1={i * unitSize * cos}
                y1={-i * unitSize * sin}
                x2={i * unitSize * cos - cubeSize * cos}
                y2={-i * unitSize * sin - cubeSize * sin}
                stroke="#22c55e"
                strokeWidth="1"
                strokeDasharray="3,3"
                opacity="0.5"
              />
            ))}
            {Array.from({ length: side }).map((_, i) => (
              <line
                key={`v-${i}`}
                x1={-i * unitSize * cos}
                y1={-i * unitSize * sin}
                x2={cubeSize * cos - i * unitSize * cos}
                y2={-cubeSize * sin - i * unitSize * sin}
                stroke="#22c55e"
                strokeWidth="1"
                strokeDasharray="3,3"
                opacity="0.5"
              />
            ))}
            {Array.from({ length: side }).map((_, i) => (
              <line
                key={`z-${i}`}
                x1="0"
                y1={-i * unitSize}
                x2={cubeSize * cos}
                y2={-i * unitSize - cubeSize * sin}
                stroke="#22c55e"
                strokeWidth="1"
                strokeDasharray="3,3"
                opacity="0.3"
              />
            ))}
          </g>
        )}

        {animationPhase >= 3 && (
          <>
            <line
              x1={-cubeSize * cos / 2}
              y1={cubeSize * sin / 2 + 25}
              x2={cubeSize * cos / 2}
              y2={-cubeSize * sin + cubeSize * sin / 2 + 25}
              stroke="#22c55e"
              strokeWidth="2"
              markerEnd="url(#arrow)"
            />
            <text
              x={cubeSize * cos / 4}
              y={-cubeSize * sin / 2 + cubeSize * sin / 2 + 40}
              fill="#22c55e"
              fontSize="12"
              fontWeight="bold"
              textAnchor="middle"
            >
              边长 = {side}
            </text>

            <line
              x1={cubeSize * cos + 25}
              y1={-cubeSize * sin / 2}
              x2={cubeSize * cos - cubeSize * cos + 25}
              y2={-cubeSize * sin / 2 - cubeSize * sin}
              stroke="#22c55e"
              strokeWidth="2"
              markerEnd="url(#arrow)"
            />
            <text
              x={cubeSize * cos + 45}
              y={-cubeSize * sin / 2 - cubeSize * sin / 2}
              fill="#22c55e"
              fontSize="12"
              fontWeight="bold"
              textAnchor="middle"
            >
              边长 = {side}
            </text>

            <line
              x1={-25}
              y1="0"
              x2={-25}
              y2={-cubeSize}
              stroke="#22c55e"
              strokeWidth="2"
              markerEnd="url(#arrow)"
            />
            <text
              x={-40}
              y={-cubeSize / 2}
              fill="#22c55e"
              fontSize="12"
              fontWeight="bold"
              textAnchor="middle"
            >
              边长 = {side}
            </text>
          </>
        )}

        {animationPhase >= 4 && (
          <g transform={`translate(${cubeSize * cos / 2 - cubeSize * cos / 2}, ${-cubeSize - 50})`}>
            <rect x="-90" y="-30" width="180" height="60" fill="white" rx="10" stroke="#22c55e" strokeWidth="2" filter="url(#cubeShadow)" />
            <text x="0" y="-8" fill="#666" fontSize="10" textAnchor="middle">体积 = 边长³</text>
            <text x="0" y="15" fill="#22c55e" fontSize="16" fontWeight="bold" textAnchor="middle">
              {side} × {side} × {side} = {volume}
            </text>
          </g>
        )}
      </g>
    </svg>
  );
}

function CylinderSVGVisualization({ radius, height, volume, baseArea, surfaceArea, currentSlice, animationPhase }: {
  radius: number;
  height: number;
  volume: number;
  baseArea: number;
  surfaceArea: number;
  currentSlice: number;
  animationPhase: number;
}) {
  const scale = 30;
  const cylinderRadius = radius * scale;
  const cylinderHeight = height * scale;
  const angle = 30;
  const cos = Math.cos(angle * Math.PI / 180);
  
  const paddingX = 80;
  const paddingY = 60;
  const formulaBoxHeight = 70;
  const viewBoxWidth = Math.max(cylinderRadius * 2 + paddingX, 400);
  const viewBoxHeight = Math.max(cylinderHeight + cylinderRadius + paddingY + formulaBoxHeight, 420);
  
  const cx = viewBoxWidth / 2;
  const cy = (viewBoxHeight - formulaBoxHeight) / 2 + cylinderHeight / 2;

  const slices = useMemo(() => {
    const result = [];
    const sliceHeight = cylinderHeight / height;
    for (let i = 0; i < height; i++) {
      result.push({
        y: -cylinderHeight / 2 + i * sliceHeight + sliceHeight / 2,
        isVisible: i < currentSlice,
        delay: i * 200,
        key: `${i}`
      });
    }
    return result;
  }, [height, cylinderHeight, currentSlice]);

  return (
    <svg viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`} className="w-full h-auto">
      <defs>
        <linearGradient id="cylinderBodyGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#fcd34d" />
          <stop offset="30%" stopColor="#fbbf24" />
          <stop offset="70%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
        <linearGradient id="cylinderTopGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="100%" stopColor="#fcd34d" />
        </linearGradient>
        <filter id="cylinderShadow">
          <feDropShadow dx="4" dy="4" stdDeviation="4" floodOpacity="0.2" />
        </filter>
        <marker id="arrow" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
          <polygon points="0 0, 10 3.5, 0 7" fill="#666" />
        </marker>
        <clipPath id="cylinderClip">
          <rect
            x={-cylinderRadius - 2}
            y={-cylinderHeight / 2 - 2}
            width={cylinderRadius * 2 + 4}
            height={cylinderHeight + 4}
          />
        </clipPath>
      </defs>

      <g transform={`translate(${cx}, ${cy})`}>
        {animationPhase >= 1 && (
          <>
            <ellipse
              cx="0"
              cy={cylinderHeight / 2}
              rx={cylinderRadius}
              ry={cylinderRadius * cos}
              fill="#d97706"
              stroke="#f59e0b"
              strokeWidth="2"
              filter="url(#cylinderShadow)"
              className="transition-opacity duration-800"
            />
            
            <g clipPath="url(#cylinderClip)">
              <rect
                x={-cylinderRadius}
                y={-cylinderHeight / 2}
                width={cylinderRadius * 2}
                height={cylinderHeight}
                fill="url(#cylinderBodyGrad)"
                stroke="#f59e0b"
                strokeWidth="2"
                className="transition-opacity duration-800"
              />
              
              {animationPhase >= 2 && slices.map(slice => {
                const alpha = 0.4 + (slice.y + cylinderHeight / 2) / cylinderHeight * 0.3;
                return (
                  <line
                    key={slice.key}
                    x1={-cylinderRadius}
                    y1={slice.y}
                    x2={cylinderRadius}
                    y2={slice.y}
                    stroke={`rgba(255, 255, 255, ${slice.isVisible ? alpha : 0})`}
                    strokeWidth="1"
                    style={{
                      transition: `opacity 0.4s ease-out ${slice.delay}ms`
                    }}
                  />
                );
              })}
            </g>
            
            <ellipse
              cx="0"
              cy={-cylinderHeight / 2}
              rx={cylinderRadius}
              ry={cylinderRadius * cos}
              fill="url(#cylinderTopGrad)"
              stroke="#f59e0b"
              strokeWidth="2"
              filter="url(#cylinderShadow)"
              className="transition-opacity duration-800"
            />
          </>
        )}

        {animationPhase >= 2 && (
          <g className="transition-opacity duration-500">
            {Array.from({ length: radius * 2 }).map((_, i) => {
              const r = (i + 1) * scale / 2;
              return (
                <ellipse
                  key={`ring-${i}`}
                  cx="0"
                  cy={-cylinderHeight / 2}
                  rx={r}
                  ry={r * cos}
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="1"
                  strokeDasharray="4,4"
                  opacity="0.3"
                />
              );
            })}
            {Array.from({ length: height }).map((_, i) => {
              const y = -cylinderHeight / 2 + (i + 1) * cylinderHeight / height;
              return (
                <line
                  key={`h-line-${i}`}
                  x1={-cylinderRadius}
                  y1={y}
                  x2={cylinderRadius}
                  y2={y}
                  stroke="#f59e0b"
                  strokeWidth="1"
                  strokeDasharray="4,4"
                  opacity="0.3"
                />
              );
            })}
          </g>
        )}

        {animationPhase >= 3 && (
          <>
            <line
              x1="0"
              y1={cylinderHeight / 2 + 25}
              x2={cylinderRadius}
              y2={cylinderHeight / 2 + 25}
              stroke="#ef4444"
              strokeWidth="2"
              markerEnd="url(#arrow)"
            />
            <text
              x={cylinderRadius / 2}
              y={cylinderHeight / 2 + 40}
              fill="#ef4444"
              fontSize="12"
              fontWeight="bold"
              textAnchor="middle"
            >
              r = {radius}
            </text>

            <line
              x1={cylinderRadius + 25}
              y1={-cylinderHeight / 2}
              x2={cylinderRadius + 25}
              y2={cylinderHeight / 2}
              stroke="#3b82f6"
              strokeWidth="2"
              markerEnd="url(#arrow)"
            />
            <text
              x={cylinderRadius + 45}
              y="0"
              fill="#3b82f6"
              fontSize="12"
              fontWeight="bold"
              textAnchor="middle"
            >
              高 = {height}
            </text>
          </>
        )}

        {animationPhase >= 4 && (
          <g transform={`translate(0, ${-cylinderHeight / 2 - 50})`}>
            <rect x="-90" y="-30" width="180" height="60" fill="white" rx="10" stroke="#f59e0b" strokeWidth="2" filter="url(#cylinderShadow)" />
            <text x="0" y="-8" fill="#666" fontSize="10" textAnchor="middle">体积 = 底面积 × 高</text>
            <text x="0" y="15" fill="#f59e0b" fontSize="16" fontWeight="bold" textAnchor="middle">
              π × {radius}² × {height} ≈ {volume}
            </text>
          </g>
        )}
      </g>
    </svg>
  );
}

type AnimationPhase = 0 | 1 | 2 | 3 | 4;

export const Cuboid3DVisualization = React.memo(({ state }: { state: MathState }) => {
  const length = useMemo(() => state.length ?? 4, [state]);
  const width = useMemo(() => state.width ?? 3, [state]);
  const height = useMemo(() => state.height ?? 3, [state]);
  const volume = useMemo(() => length * width * height, [length, width, height]);
  const baseArea = useMemo(() => length * width, [length, width]);
  const surfaceArea = useMemo(() => 2 * (length * width + length * height + width * height), [length, width, height]);
  
  const [currentLayer, setCurrentLayer] = useState(0);
  const [animationPhase, setAnimationPhase] = useState<AnimationPhase>(0);

  const resetAnimation = useCallback(() => {
    setCurrentLayer(0);
    setAnimationPhase(0);
    
    const timer1 = setTimeout(() => setAnimationPhase(1), 600);
    const timer2 = setTimeout(() => setAnimationPhase(2), 1500);
    const timer3 = setTimeout(() => {
      let layer = 0;
      const interval = setInterval(() => {
        layer++;
        setCurrentLayer(layer);
        if (layer >= height) {
          clearInterval(interval);
          setTimeout(() => setAnimationPhase(3), 800);
          setTimeout(() => setAnimationPhase(4), 1500);
        }
      }, 500);
      return () => clearInterval(interval);
    }, 2200);
    
    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [height]);

  useEffect(() => {
    const cleanup = resetAnimation();
    return cleanup;
  }, [resetAnimation]);

  useEffect(() => {
    setCurrentLayer(0);
    setAnimationPhase(0);
    const timer = setTimeout(() => resetAnimation(), 300);
    return () => clearTimeout(timer);
  }, [length, width, height, resetAnimation]);

  return (
    <div className="space-y-4">
      <div className="bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 rounded-2xl p-5 border-2 border-blue-200 shadow-sm">
        <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
          <div>
            <div className="text-base font-bold text-blue-700 flex items-center gap-2">
              📦 长方体体积
            </div>
            <div className="text-xs text-blue-500 mt-1">🔄 点击重新播放按钮查看动画</div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={resetAnimation}
              className="px-4 py-2 rounded-full text-xs font-bold bg-white text-blue-600 border border-blue-200 transition-all shadow-sm hover:bg-blue-50"
            >
              🔁 重新播放
            </button>
          </div>
        </div>
        
        <ZoomableContainer mainColor="#3b82f6">
          <CuboidSVGVisualization
            length={length}
            width={width}
            height={height}
            volume={volume}
            baseArea={baseArea}
            surfaceArea={surfaceArea}
            currentLayer={currentLayer}
            animationPhase={animationPhase}
          />
        </ZoomableContainer>
      </div>
      
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-blue-50 rounded-xl p-4 border-2 border-blue-200">
          <div className="text-xs text-blue-500 font-medium">📏 底面积</div>
          <div className="text-xl font-bold text-blue-700">{baseArea}</div>
          <div className="text-xs text-gray-400 mt-1">{length} × {width}</div>
        </div>
        <div className="bg-indigo-50 rounded-xl p-4 border-2 border-indigo-200">
          <div className="text-xs text-indigo-500 font-medium">📦 体积</div>
          <div className="text-xl font-bold text-indigo-700">{volume}</div>
          <div className="text-xs text-gray-400 mt-1">{length} × {width} × {height}</div>
        </div>
        <div className="bg-purple-50 rounded-xl p-4 border-2 border-purple-200">
          <div className="text-xs text-purple-500 font-medium">🎨 表面积</div>
          <div className="text-xl font-bold text-purple-700">{surfaceArea}</div>
          <div className="text-xs text-gray-400 mt-1">2×(长×宽+长×高+宽×高)</div>
        </div>
      </div>
      
      <div className="bg-white rounded-xl p-4 border-2 border-blue-200">
        <div className="text-xs text-blue-500 mb-3 font-bold">🧠 体积公式推导</div>
        <div className="space-y-3">
          <div className={`p-3 rounded-lg border-2 transition-all ${
            animationPhase >= 1 ? 'bg-blue-50 border-blue-400' : 'bg-gray-50 border-gray-200'
          }`}>
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-blue-500 text-white text-sm font-bold flex items-center justify-center shadow-md">1</span>
              <div>
                <div className="text-sm font-medium text-gray-700">认识长方体</div>
                <div className="text-xs text-gray-500">长方体有三个维度：长、宽、高</div>
              </div>
            </div>
          </div>
          <div className={`p-3 rounded-lg border-2 transition-all ${
            animationPhase >= 2 ? 'bg-blue-50 border-blue-400' : 'bg-gray-50 border-gray-200'
          }`}>
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-blue-500 text-white text-sm font-bold flex items-center justify-center shadow-md">2</span>
              <div>
                <div className="text-sm font-medium text-gray-700">计算底面积</div>
                <div className="text-xs text-blue-600 font-bold">底面积 = 长 × 宽 = {length} × {width} = {baseArea}</div>
              </div>
            </div>
          </div>
          <div className={`p-3 rounded-lg border-2 transition-all ${
            animationPhase >= 3 ? 'bg-blue-50 border-blue-400' : 'bg-gray-50 border-gray-200'
          }`}>
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-blue-500 text-white text-sm font-bold flex items-center justify-center shadow-md">3</span>
              <div>
                <div className="text-sm font-medium text-gray-700">堆叠小方块</div>
                <div className="text-xs text-blue-600 font-bold">共有 {height} 层，每层 {baseArea} 个小方块</div>
              </div>
            </div>
          </div>
          <div className={`p-3 rounded-lg border-2 transition-all ${
            animationPhase >= 4 ? 'bg-blue-50 border-blue-400' : 'bg-gray-50 border-gray-200'
          }`}>
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-blue-500 text-white text-sm font-bold flex items-center justify-center shadow-md">4</span>
              <div>
                <div className="text-sm font-medium text-gray-700">计算体积</div>
                <div className="text-xs text-blue-600 font-bold">体积 = 底面积 × 高 = {baseArea} × {height} = {volume}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

export const Cube3DVisualization = React.memo(({ state }: { state: MathState }) => {
  const side = useMemo(() => state.side ?? 4, [state]);
  const volume = useMemo(() => Math.pow(side, 3), [side]);
  const surfaceArea = useMemo(() => 6 * Math.pow(side, 2), [side]);
  const baseArea = useMemo(() => side * side, [side]);
  
  const [currentLayer, setCurrentLayer] = useState(0);
  const [animationPhase, setAnimationPhase] = useState<AnimationPhase>(0);

  const resetAnimation = useCallback(() => {
    setCurrentLayer(0);
    setAnimationPhase(0);
    
    const timer1 = setTimeout(() => setAnimationPhase(1), 600);
    const timer2 = setTimeout(() => setAnimationPhase(2), 1500);
    const timer3 = setTimeout(() => {
      let layer = 0;
      const interval = setInterval(() => {
        layer++;
        setCurrentLayer(layer);
        if (layer >= side) {
          clearInterval(interval);
          setTimeout(() => setAnimationPhase(3), 800);
          setTimeout(() => setAnimationPhase(4), 1500);
        }
      }, 450);
      return () => clearInterval(interval);
    }, 2200);
    
    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [side]);

  useEffect(() => {
    const cleanup = resetAnimation();
    return cleanup;
  }, [resetAnimation]);

  useEffect(() => {
    setCurrentLayer(0);
    setAnimationPhase(0);
    const timer = setTimeout(() => resetAnimation(), 300);
    return () => clearTimeout(timer);
  }, [side, resetAnimation]);

  return (
    <div className="space-y-4">
      <div className="bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 rounded-2xl p-5 border-2 border-green-200 shadow-sm">
        <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
          <div>
            <div className="text-base font-bold text-green-700 flex items-center gap-2">
              🎲 正方体体积
            </div>
            <div className="text-xs text-green-500 mt-1">🔄 点击重新播放按钮查看动画</div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={resetAnimation}
              className="px-4 py-2 rounded-full text-xs font-bold bg-white text-green-600 border border-green-200 transition-all shadow-sm hover:bg-green-50"
            >
              🔁 重新播放
            </button>
          </div>
        </div>
        
        <ZoomableContainer mainColor="#22c55e">
          <CubeSVGVisualization
            side={side}
            volume={volume}
            baseArea={baseArea}
            surfaceArea={surfaceArea}
            currentLayer={currentLayer}
            animationPhase={animationPhase}
          />
        </ZoomableContainer>
      </div>
      
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-green-50 rounded-xl p-4 border-2 border-green-200">
          <div className="text-xs text-green-500 font-medium">📏 底面积</div>
          <div className="text-xl font-bold text-green-700">{baseArea}</div>
          <div className="text-xs text-gray-400 mt-1">{side} × {side}</div>
        </div>
        <div className="bg-emerald-50 rounded-xl p-4 border-2 border-emerald-200">
          <div className="text-xs text-emerald-500 font-medium">📦 体积</div>
          <div className="text-xl font-bold text-emerald-700">{volume}</div>
          <div className="text-xs text-gray-400 mt-1">{side} × {side} × {side}</div>
        </div>
        <div className="bg-teal-50 rounded-xl p-4 border-2 border-teal-200">
          <div className="text-xs text-teal-500 font-medium">🎨 表面积</div>
          <div className="text-xl font-bold text-teal-700">{surfaceArea}</div>
          <div className="text-xs text-gray-400 mt-1">6 × 边长²</div>
        </div>
      </div>
      
      <div className="bg-white rounded-xl p-4 border-2 border-green-200">
        <div className="text-xs text-green-500 mb-3 font-bold">🧠 体积公式推导</div>
        <div className="space-y-3">
          <div className={`p-3 rounded-lg border-2 transition-all ${
            animationPhase >= 1 ? 'bg-green-50 border-green-400' : 'bg-gray-50 border-gray-200'
          }`}>
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-green-500 text-white text-sm font-bold flex items-center justify-center shadow-md">1</span>
              <div>
                <div className="text-sm font-medium text-gray-700">认识正方体</div>
                <div className="text-xs text-gray-500">正方体是特殊的长方体，长=宽=高</div>
              </div>
            </div>
          </div>
          <div className={`p-3 rounded-lg border-2 transition-all ${
            animationPhase >= 2 ? 'bg-green-50 border-green-400' : 'bg-gray-50 border-gray-200'
          }`}>
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-green-500 text-white text-sm font-bold flex items-center justify-center shadow-md">2</span>
              <div>
                <div className="text-sm font-medium text-gray-700">计算底面积</div>
                <div className="text-xs text-green-600 font-bold">底面积 = 边长 × 边长 = {side} × {side} = {baseArea}</div>
              </div>
            </div>
          </div>
          <div className={`p-3 rounded-lg border-2 transition-all ${
            animationPhase >= 3 ? 'bg-green-50 border-green-400' : 'bg-gray-50 border-gray-200'
          }`}>
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-green-500 text-white text-sm font-bold flex items-center justify-center shadow-md">3</span>
              <div>
                <div className="text-sm font-medium text-gray-700">堆叠小方块</div>
                <div className="text-xs text-green-600 font-bold">共有 {side} 层，每层 {baseArea} 个小方块</div>
              </div>
            </div>
          </div>
          <div className={`p-3 rounded-lg border-2 transition-all ${
            animationPhase >= 4 ? 'bg-green-50 border-green-400' : 'bg-gray-50 border-gray-200'
          }`}>
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-green-500 text-white text-sm font-bold flex items-center justify-center shadow-md">4</span>
              <div>
                <div className="text-sm font-medium text-gray-700">计算体积</div>
                <div className="text-xs text-green-600 font-bold">体积 = 边长³ = {side} × {side} × {side} = {volume}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

export const Cylinder3DVisualization = React.memo(({ state }: { state: MathState }) => {
  const radius = useMemo(() => state.radius ?? 3, [state]);
  const height = useMemo(() => state.height ?? 6, [state]);
  const baseArea = useMemo(() => Math.floor(Math.PI * Math.pow(radius, 2)), [radius]);
  const volume = useMemo(() => baseArea * height, [baseArea, height]);
  const surfaceArea = useMemo(() => 2 * baseArea + Math.floor(2 * Math.PI * radius * height), [baseArea, radius, height]);
  
  const [currentSlice, setCurrentSlice] = useState(0);
  const [animationPhase, setAnimationPhase] = useState<AnimationPhase>(0);

  const resetAnimation = useCallback(() => {
    setCurrentSlice(0);
    setAnimationPhase(0);
    
    const timer1 = setTimeout(() => setAnimationPhase(1), 600);
    const timer2 = setTimeout(() => setAnimationPhase(2), 1500);
    const timer3 = setTimeout(() => {
      let slice = 0;
      const interval = setInterval(() => {
        slice++;
        setCurrentSlice(slice);
        if (slice >= height) {
          clearInterval(interval);
          setTimeout(() => setAnimationPhase(3), 800);
          setTimeout(() => setAnimationPhase(4), 1500);
        }
      }, 400);
      return () => clearInterval(interval);
    }, 2200);
    
    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [height]);

  useEffect(() => {
    const cleanup = resetAnimation();
    return cleanup;
  }, [resetAnimation]);

  useEffect(() => {
    setCurrentSlice(0);
    setAnimationPhase(0);
    const timer = setTimeout(() => resetAnimation(), 300);
    return () => clearTimeout(timer);
  }, [radius, height, resetAnimation]);

  return (
    <div className="space-y-4">
      <div className="bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 rounded-2xl p-5 border-2 border-orange-200 shadow-sm">
        <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
          <div>
            <div className="text-base font-bold text-orange-700 flex items-center gap-2">
              🥫 圆柱体体积
            </div>
            <div className="text-xs text-orange-500 mt-1">🔄 点击重新播放按钮查看动画</div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={resetAnimation}
              className="px-4 py-2 rounded-full text-xs font-bold bg-white text-orange-600 border border-orange-200 transition-all shadow-sm hover:bg-orange-50"
            >
              🔁 重新播放
            </button>
          </div>
        </div>
        
        <ZoomableContainer mainColor="#f59e0b">
          <CylinderSVGVisualization
            radius={radius}
            height={height}
            volume={volume}
            baseArea={baseArea}
            surfaceArea={surfaceArea}
            currentSlice={currentSlice}
            animationPhase={animationPhase}
          />
        </ZoomableContainer>
      </div>
      
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-orange-50 rounded-xl p-4 border-2 border-orange-200">
          <div className="text-xs text-orange-500 font-medium">🔵 底面积</div>
          <div className="text-xl font-bold text-orange-700">{baseArea}</div>
          <div className="text-xs text-gray-400 mt-1">π × {radius}² ≈ {baseArea}</div>
        </div>
        <div className="bg-amber-50 rounded-xl p-4 border-2 border-amber-200">
          <div className="text-xs text-amber-500 font-medium">📦 体积</div>
          <div className="text-xl font-bold text-amber-700">{volume}</div>
          <div className="text-xs text-gray-400 mt-1">{baseArea} × {height}</div>
        </div>
        <div className="bg-yellow-50 rounded-xl p-4 border-2 border-yellow-200">
          <div className="text-xs text-yellow-500 font-medium">🎨 表面积</div>
          <div className="text-xl font-bold text-yellow-700">{surfaceArea}</div>
          <div className="text-xs text-gray-400 mt-1">2πr² + 2πrh</div>
        </div>
      </div>
      
      <div className="bg-white rounded-xl p-4 border-2 border-orange-200">
        <div className="text-xs text-orange-500 mb-3 font-bold">🧠 体积公式推导</div>
        <div className="space-y-3">
          <div className={`p-3 rounded-lg border-2 transition-all ${
            animationPhase >= 1 ? 'bg-orange-50 border-orange-400' : 'bg-gray-50 border-gray-200'
          }`}>
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-orange-500 text-white text-sm font-bold flex items-center justify-center shadow-md">1</span>
              <div>
                <div className="text-sm font-medium text-gray-700">认识圆柱体</div>
                <div className="text-xs text-gray-500">圆柱体由两个圆形底面和一个曲面侧面组成</div>
              </div>
            </div>
          </div>
          <div className={`p-3 rounded-lg border-2 transition-all ${
            animationPhase >= 2 ? 'bg-orange-50 border-orange-400' : 'bg-gray-50 border-gray-200'
          }`}>
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-orange-500 text-white text-sm font-bold flex items-center justify-center shadow-md">2</span>
              <div>
                <div className="text-sm font-medium text-gray-700">计算底面积</div>
                <div className="text-xs text-orange-600 font-bold">底面积 = πr² = π × {radius}² ≈ {baseArea}</div>
              </div>
            </div>
          </div>
          <div className={`p-3 rounded-lg border-2 transition-all ${
            animationPhase >= 3 ? 'bg-orange-50 border-orange-400' : 'bg-gray-50 border-gray-200'
          }`}>
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-orange-500 text-white text-sm font-bold flex items-center justify-center shadow-md">3</span>
              <div>
                <div className="text-sm font-medium text-gray-700">堆叠圆片</div>
                <div className="text-xs text-orange-600 font-bold">共有 {height} 层圆片，每层面积 {baseArea}</div>
              </div>
            </div>
          </div>
          <div className={`p-3 rounded-lg border-2 transition-all ${
            animationPhase >= 4 ? 'bg-orange-50 border-orange-400' : 'bg-gray-50 border-gray-200'
          }`}>
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-orange-500 text-white text-sm font-bold flex items-center justify-center shadow-md">4</span>
              <div>
                <div className="text-sm font-medium text-gray-700">计算体积</div>
                <div className="text-xs text-orange-600 font-bold">体积 = 底面积 × 高 = {baseArea} × {height} = {volume}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});
