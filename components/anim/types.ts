import type { ComponentType } from 'react';
import type { MathState } from '@/core/mathEngine';

/** 一步演示：1 个视觉焦点 + 1 句旁白 + 最多 1 行公式 */
export interface Scene {
  id: string;
  caption: string;
  formula?: string;
  durationMs: number;
}

/** 分步演示组件的入参：state 为页面计算后的完整状态（输入 + 派生量） */
export interface StoryboardProps {
  state: MathState;
  /** 当前步（0 起） */
  step: number;
  /** 进入当前步的缓动进度 0..1（reduced-motion 时恒为 1） */
  progress: number;
  /** 可选：交互式母题直接改参数（如拖动顶点 P / 滑动图形），未传时退化为只读演示 */
  onStateChange?: (updates: Partial<MathState>) => void;
}

export type StoryboardComponent = ComponentType<StoryboardProps>;

export interface StoryboardSpec {
  /** 舞台标题栏里的母题名 */
  title: string;
  icon: string;
  subtitle: string;
  /** 根据当前参数生成步骤文案（数字与参数同源） */
  buildScenes: (state: MathState) => Scene[];
  Component: StoryboardComponent;
  /** 参数组合不合法时返回提示文案（滑块互不约束） */
  getIssue?: (state: MathState) => string | null;
}

export const VIEW_W = 520;
export const VIEW_H = 360;
