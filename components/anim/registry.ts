import type { StoryboardSpec } from './types';
import { sumDifference } from './specs/sum-difference';
import { sumMultiple } from './specs/sum-multiple';
import { differenceMultiple } from './specs/difference-multiple';
import { chickenRabbit } from './specs/chicken-rabbit';
import { meeting } from './specs/meeting';
import { chase } from './specs/chase';
import { treePlanting } from './specs/tree-planting';
import { area } from './specs/area';
import { multiplication } from './specs/multiplication';
import { distance } from './specs/distance';
import { triangleArea } from './specs/triangle-area';
import { trapezoidArea } from './specs/trapezoid-area';
import { volume } from './specs/volume';
import { average } from './specs/average';
import { normalization } from './specs/normalization';
import { summary } from './specs/summary';
import { age } from './specs/age';
import { fraction } from './specs/fraction';
import { percentage } from './specs/percentage';
import { ratio } from './specs/ratio';
import { remainder } from './specs/remainder';
import { square } from './specs/square';
import { parallelogram } from './specs/parallelogram';
import { circle } from './specs/circle';
import { cube } from './specs/cube';
import { combinedShape } from './specs/combined-shape';
import { cylinder } from './specs/cylinder';
import { profitLoss } from './specs/profit-loss';
import { reduction } from './specs/reduction';
import { share } from './specs/share';
import { inclusionExclusion } from './specs/inclusion-exclusion';
import { drawer } from './specs/drawer';
import { boatStream } from './specs/boat-stream';
import { trainBridge } from './specs/train-bridge';
import { clock } from './specs/clock';
import { matrix } from './specs/matrix';
import { project } from './specs/project';
import { p1Specs } from './junior/p1-7a';
import { p2Specs } from './junior/p2-7b';
import { p3Specs } from './junior/p3-8a';
import { p4Specs } from './junior/p4-8b';
import { p5Specs } from './junior/p5-9a';
import { p6Specs } from './junior/p6-9b';
import { p7Specs } from './junior/p7-extra1';
import { p8Specs } from './junior/p8-extra2';
import { p9Specs } from './junior/p9-extra3';
import { p10Specs } from './junior/p10-extra4';
import { p11Specs } from './junior/p11-extra5';
import { pr0Specs } from './primary/p0';
import { pr1Specs } from './primary/p1';
import { pr2Specs } from './primary/p2';

/**
 * 分步演示（Storyboard）注册表：topic.id → spec。
 * 37 个母题全部迁入（P2 完成 2026-12-17）：每个母题只有这一份实现。
 * 新增一个母题：在 specs/<id>.tsx 导出 spec，然后在此登记即可。
 */
export const storyboardRegistry: Record<string, StoryboardSpec> = {
  // 和差倍 / 行程 / 植树等高频母题（P1 样板 8 个）
  'sum-difference': sumDifference,
  'sum-multiple': sumMultiple,
  'difference-multiple': differenceMultiple,
  'chicken-rabbit': chickenRabbit,
  meeting,
  chase,
  'tree-planting': treePlanting,
  area,
  // P2：其余 29 个母题
  multiplication,
  distance,
  'triangle-area': triangleArea,
  'trapezoid-area': trapezoidArea,
  volume,
  average,
  normalization,
  summary,
  age,
  fraction,
  percentage,
  ratio,
  remainder,
  square,
  parallelogram,
  circle,
  cube,
  'combined-shape': combinedShape,
  cylinder,
  'profit-loss': profitLoss,
  reduction,
  share,
  'inclusion-exclusion': inclusionExclusion,
  drawer,
  'boat-stream': boatStream,
  'train-bridge': trainBridge,
  clock,
  matrix,
  project,
  ...p1Specs,
  ...p2Specs,
  ...p3Specs,
  ...p4Specs,
  ...p5Specs,
  ...p6Specs,
  ...p7Specs,
  ...p8Specs,
  ...p9Specs,
  ...p10Specs,
  ...p11Specs,
  ...pr0Specs,
  ...pr1Specs,
  ...pr2Specs,
};

/** 已迁移的母题 id（用于测试与验收） */
export const STORYBOARD_IDS = Object.keys(storyboardRegistry);
