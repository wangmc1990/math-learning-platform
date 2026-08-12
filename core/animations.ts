/**
 * 动画工具函数
 * 提供统一的动画效果和配置
 */

import gsap from 'gsap';

// 动画配置常量
export const ANIMATION_CONFIG = {
  // 进度动画
  progressDuration: 800,
  // 滑块交互
  sliderDuration: 150,
  // 状态变化过渡
  transitionDuration: 300,
  // 数值变化
  valueChangeDuration: 400,
  // 卡片入场
  cardEnterDuration: 500,
  // 强调动画
  emphasisDuration: 600,
};

/**
 * 进度动画 - 加载状态
 */
export function animateProgress(
  element: HTMLElement | null,
  progress: number,
  duration: number = ANIMATION_CONFIG.progressDuration
) {
  if (!element) return;
  
  gsap.to(element, {
    width: `${progress}%`,
    duration: duration / 1000,
    ease: 'power2.out',
  });
}

/**
 * 数值变化动画 - 数字滚动效果
 */
export function animateNumber(
  element: HTMLElement | null,
  newValue: number,
  duration: number = ANIMATION_CONFIG.valueChangeDuration
) {
  if (!element) return;
  
  const currentValue = parseFloat(element.textContent || '0');
  
  gsap.to({ value: currentValue }, {
    value: newValue,
    duration: duration / 1000,
    ease: 'power2.out',
    onUpdate: function(this: { value: number }) {
      element.textContent = this.value.toFixed(3);
    },
  });
}

/**
 * 卡片入场动画 - 淡入+缩放
 */
export function animateCardEnter(
  element: HTMLElement | null,
  index: number = 0,
  stagger: number = 0.1
) {
  if (!element) return;
  
  gsap.from(element, {
    opacity: 0,
    scale: 0.9,
    y: 20,
    duration: ANIMATION_CONFIG.cardEnterDuration / 1000,
    delay: index * stagger,
    ease: 'power2.out',
  });
}

/**
 * 状态变化过渡动画 - 平滑过渡
 */
export function animateTransition(
  element: HTMLElement | null,
  properties: Record<string, unknown>,
  duration: number = ANIMATION_CONFIG.transitionDuration
) {
  if (!element) return;
  
  gsap.to(element, {
    ...properties,
    duration: duration / 1000,
    ease: 'power2.out',
  });
}

/**
 * 强调动画 - 脉冲效果
 */
export function animateEmphasis(element: HTMLElement | null) {
  if (!element) return;
  
  gsap.from(element, {
    scale: 1.1,
    opacity: 0.7,
    duration: ANIMATION_CONFIG.emphasisDuration / 1000,
    ease: 'elastic.out(1, 0.5)',
  });
}

/**
 * 滑块拖动动画 - 即时反馈
 */
export function animateSliderThumb(element: HTMLElement | null, value: number, maxValue: number) {
  if (!element) return;
  
  const percentage = (value / maxValue) * 100;
  
  gsap.to(element, {
    left: `${percentage}%`,
    duration: ANIMATION_CONFIG.sliderDuration / 1000,
    ease: 'power2.out',
  });
}

/**
 * 颜色过渡动画
 */
export function animateColor(
  element: HTMLElement | null,
  fromColor: string,
  toColor: string,
  duration: number = ANIMATION_CONFIG.transitionDuration
) {
  if (!element) return;
  
  gsap.to(element, {
    backgroundColor: toColor,
    duration: duration / 1000,
    ease: 'power2.out',
  });
}

/**
 * 条形图增长动画
 */
export function animateBarGrowth(
  element: HTMLElement | null,
  targetWidth: number | string,
  duration: number = ANIMATION_CONFIG.valueChangeDuration
) {
  if (!element) return;
  
  gsap.to(element, {
    width: targetWidth,
    duration: duration / 1000,
    ease: 'power2.out',
  });
}

/**
 * 元素闪烁动画 - 用于错误提示或成功反馈
 */
export function animateFlash(element: HTMLElement | null, color: string = '#10B981') {
  if (!element) return;
  
  gsap.fromTo(element,
    { backgroundColor: color, opacity: 0.8 },
    {
      backgroundColor: 'transparent',
      opacity: 1,
      duration: 0.5,
      ease: 'power2.out',
    }
  );
}

/**
 * 路径动画 - 用于连接线或轨迹
 */
export function animatePath(element: SVGPathElement | null) {
  if (!element) return;
  
  const length = element.getTotalLength();
  
  gsap.fromTo(element,
    { strokeDasharray: length, strokeDashoffset: length },
    {
      strokeDashoffset: 0,
      duration: 1,
      ease: 'power2.out',
    }
  );
}
