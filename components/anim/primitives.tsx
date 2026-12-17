'use client';

import React from 'react';

/** 语义色（全部取自 app/globals.css 的 CSS 变量） */
export const P = {
  primary: 'var(--anim-primary)',
  primarySoft: 'var(--anim-primary-soft)',
  amber: 'var(--anim-amber)',
  amberSoft: 'var(--anim-amber-soft)',
  green: 'var(--anim-green)',
  greenSoft: 'var(--anim-green-soft)',
  red: 'var(--anim-red)',
  redSoft: 'var(--anim-red-soft)',
  ink: 'var(--anim-ink)',
  muted: 'var(--anim-muted)',
  canvas: 'var(--anim-canvas)',
  grid: 'var(--anim-grid)',
  line: 'var(--anim-line)',
  white: '#ffffff',
} as const;

export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** 某元素在第 at 步（0 起）开始出现的透明度：0→1 */
export const appear = (step: number, at: number, progress: number) => {
  if (step > at) return 1;
  if (step < at) return 0;
  return progress;
};

/** 只对当前步（及以后）生效的高亮系数 */
export const focus = (step: number, at: number, progress: number) => appear(step, at, progress);

export function fmt(v: number | undefined | null): string {
  if (v === undefined || v === null || Number.isNaN(v)) return '0';
  if (Number.isInteger(v)) return String(v);
  const r = Math.round(v * 100) / 100;
  return String(r);
}

type TxtProps = {
  x: number;
  y: number;
  children: React.ReactNode;
  size?: number;
  weight?: number;
  fill?: string;
  anchor?: 'start' | 'middle' | 'end';
  opacity?: number;
};

/** 统一文本：等宽数字、默认主文字色 */
export function Txt({ x, y, children, size = 20, weight = 600, fill = P.ink, anchor = 'middle', opacity }: TxtProps) {
  return (
    <text
      x={x}
      y={y}
      fontSize={size}
      fontWeight={weight}
      fill={fill}
      textAnchor={anchor}
      opacity={opacity}
      style={{ fontVariantNumeric: 'tabular-nums' }}
    >
      {children}
    </text>
  );
}

/** 横向尺寸标注：两端短竖线 + 横线 + 居中标签（y 为横线纵坐标） */
export function HBracket({
  x1,
  x2,
  y,
  label,
  color = P.muted,
  size = 18,
  above = true,
  opacity = 1,
}: {
  x1: number;
  x2: number;
  y: number;
  label?: string;
  color?: string;
  size?: number;
  above?: boolean;
  opacity?: number;
}) {
  const a = Math.min(x1, x2);
  const b = Math.max(x1, x2);
  const mid = (a + b) / 2;
  return (
    <g opacity={opacity}>
      <path
        d={`M${a} ${y - 6} L${a} ${y + 6} M${a} ${y} L${b} ${y} M${b} ${y - 6} L${b} ${y + 6}`}
        stroke={color}
        strokeWidth={2}
        fill="none"
        strokeLinecap="round"
      />
      {label ? (
        <text
          x={mid}
          y={above ? y - 9 : y + size + 3}
          fontSize={size}
          fontWeight={600}
          fill={color}
          textAnchor="middle"
          style={{ fontVariantNumeric: 'tabular-nums' }}
        >
          {label}
        </text>
      ) : null}
    </g>
  );
}

/** 竖向尺寸标注 */
export function VBracket({
  x,
  y1,
  y2,
  label,
  color = P.muted,
  size = 18,
  side = 'left',
}: {
  x: number;
  y1: number;
  y2: number;
  label?: string;
  color?: string;
  size?: number;
  side?: 'left' | 'right';
}) {
  const a = Math.min(y1, y2);
  const b = Math.max(y1, y2);
  const mid = (a + b) / 2;
  return (
    <g>
      <path
        d={`M${x - 6} ${a} L${x + 6} ${a} M${x} ${a} L${x} ${b} M${x - 6} ${b} L${x + 6} ${b}`}
        stroke={color}
        strokeWidth={2}
        fill="none"
        strokeLinecap="round"
      />
      {label ? (
        <text
          x={side === 'left' ? x - 10 : x + 10}
          y={mid + size / 3}
          fontSize={size}
          fontWeight={600}
          fill={color}
          textAnchor={side === 'left' ? 'end' : 'start'}
          style={{ fontVariantNumeric: 'tabular-nums' }}
        >
          {label}
        </text>
      ) : null}
    </g>
  );
}

/** 带标签的圆角矩形条 */
export function Bar({
  x,
  y,
  w,
  h,
  fill,
  stroke,
  label,
  labelColor = P.ink,
  labelSize = 20,
  opacity = 1,
  rx = 8,
  dash,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  fill: string;
  stroke?: string;
  label?: string;
  labelColor?: string;
  labelSize?: number;
  opacity?: number;
  rx?: number;
  dash?: string;
}) {
  const width = Math.max(0, w);
  return (
    <g opacity={opacity}>
      <rect
        x={x}
        y={y}
        width={width}
        height={h}
        rx={rx}
        fill={fill}
        stroke={stroke || 'none'}
        strokeWidth={stroke ? 2 : 0}
        strokeDasharray={dash}
      />
      {label && width > 0 ? (
        <text
          x={x + width / 2}
          y={y + h / 2 + labelSize / 3}
          fontSize={labelSize}
          fontWeight={700}
          fill={labelColor}
          textAnchor="middle"
          style={{ fontVariantNumeric: 'tabular-nums' }}
        >
          {label}
        </text>
      ) : null}
    </g>
  );
}

/** 水平箭头（从 x1 指向 x2） */
export function HArrow({ x1, x2, y, color = P.muted, width = 3, opacity = 1 }: { x1: number; x2: number; y: number; color?: string; width?: number; opacity?: number }) {
  const dir = x2 >= x1 ? 1 : -1;
  const head = 8;
  return (
    <g opacity={opacity}>
      <line x1={x1} y1={y} x2={x2 - dir * head} y2={y} stroke={color} strokeWidth={width} strokeLinecap="round" />
      <path d={`M${x2} ${y} L${x2 - dir * head} ${y - head * 0.6} L${x2 - dir * head} ${y + head * 0.6} Z`} fill={color} />
    </g>
  );
}

/** 统一“树”图标（植树问题）：x 为树干中心，groundY 为地面线 */
export function TreeIcon({ x, groundY, scale = 1, opacity = 1 }: { x: number; groundY: number; scale?: number; opacity?: number }) {
  const s = scale;
  return (
    <g transform={`translate(${x} ${groundY}) scale(${s})`} opacity={opacity}>
      <rect x={-2.5} y={-16} width={5} height={16} rx={2} fill="#92400E" />
      <circle cx={0} cy={-24} r={11} fill={P.green} />
      <circle cx={-7} cy={-18} r={7} fill={P.green} opacity={0.85} />
      <circle cx={7} cy={-18} r={7} fill={P.green} opacity={0.85} />
    </g>
  );
}

/** 统一“小车”图标（行程问题）：x 为车身中心，y 为车轮底所在基线 */
export function CarIcon({
  x,
  y,
  color = P.primary,
  label,
  facing = 'right',
  opacity = 1,
}: {
  x: number;
  y: number;
  color?: string;
  label?: string;
  facing?: 'left' | 'right';
  opacity?: number;
}) {
  const flip = facing === 'left' ? -1 : 1;
  return (
    <g opacity={opacity}>
      <g transform={'translate(' + x + ' ' + y + ') scale(' + flip + ' 1)'}>
        <rect x={-22} y={-22} width={44} height={17} rx={6} fill={color} />
        <path d="M-10 -22 L-6 -31 L8 -31 L12 -22 Z" fill={color} opacity={0.85} />
        <circle cx={-12} cy={-3} r={5} fill={P.ink} />
        <circle cx={12} cy={-3} r={5} fill={P.ink} />
      </g>
      {label ? (
        <text x={x} y={y - 11} fontSize={14} fontWeight={700} fill="#ffffff" textAnchor="middle">
          {label}
        </text>
      ) : null}
    </g>
  );
}

/** 虚线参考线 */
export function DashLine({ x1, y1, x2, y2, color = P.line, opacity = 1, dash = '5 5' }: { x1: number; y1: number; x2: number; y2: number; color?: string; opacity?: number; dash?: string }) {
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={2} strokeDasharray={dash} opacity={opacity} />;
}
