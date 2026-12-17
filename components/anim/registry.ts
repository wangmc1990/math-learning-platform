import type { StoryboardSpec } from './types';
import { sumDifference } from './specs/sum-difference';
import { sumMultiple } from './specs/sum-multiple';
import { differenceMultiple } from './specs/difference-multiple';
import { chickenRabbit } from './specs/chicken-rabbit';
import { meeting } from './specs/meeting';
import { chase } from './specs/chase';
import { treePlanting } from './specs/tree-planting';
import { area } from './specs/area';

/**
 * 分步演示（Storyboard）注册表：topic.id → spec。
 * 目前已迁移 8 个高频母题（P1 样板）；其余母题在 P2 逐个迁入后加入这里。
 * 新增一个母题：在 specs/<id>.tsx 导出 spec，然后在此登记即可。
 */
export const storyboardRegistry: Record<string, StoryboardSpec> = {
  'sum-difference': sumDifference,
  'sum-multiple': sumMultiple,
  'difference-multiple': differenceMultiple,
  'chicken-rabbit': chickenRabbit,
  meeting,
  chase,
  'tree-planting': treePlanting,
  area,
};

/** 第一批迁移的 8 个高频母题 id（用于测试与验收） */
export const STORYBOARD_IDS = Object.keys(storyboardRegistry);
