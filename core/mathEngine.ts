import { juniorDerive, juniorDefMap } from '@/lib/junior-defs';
import { primaryDerive, primaryDefMap } from '@/lib/primary-defs';
export interface MathState {
  [key: string]: number;
}

export interface MathResult {
  state: MathState;
  equations: {
    expression: string;
    value: number;
  }[];
}

/**
 * 精确化数值，移除浮点数计算中的多余小数位
 * 对于整数除法结果保留必要的小数位（最多4位）
 */
export function precise(value: number): number {
  if (Number.isInteger(value)) {
    return value;
  }
  // 限制小数位数为最多4位，避免显示过长的浮点数
  return Number(value.toFixed(4));
}

export function calculateSumDifference(state: { S: number; D: number }): MathResult {
  const A = Math.floor((state.S + state.D) / 2);
  const B = Math.floor((state.S - state.D) / 2);

  return {
    state: { ...state, A, B },
    equations: [
      { expression: '(S + D) ÷ 2', value: A },
      { expression: '(S - D) ÷ 2', value: B },
    ],
  };
}

export function calculateSumMultiple(state: { sum: number; multiple: number }): MathResult {
  const small = Math.floor(state.sum / (state.multiple + 1));
  const large = small * state.multiple;

  return {
    state: { ...state, small, large },
    equations: [
      { expression: 'sum ÷ (multiple + 1)', value: small },
      { expression: 'small × multiple', value: large },
    ],
  };
}

export function calculateDifferenceMultiple(state: { diff: number; multiple: number }): MathResult {
  const small = Math.floor(state.diff / (state.multiple - 1));
  const large = small * state.multiple;

  return {
    state: { ...state, small, large },
    equations: [
      { expression: 'diff ÷ (multiple - 1)', value: small },
      { expression: 'small × multiple', value: large },
    ],
  };
}

export function calculateMultiplication(state: { A: number; B: number }): MathResult {
  const product = state.A * state.B;
  const quotient = state.B !== 0 ? Math.floor(state.A / state.B) : 0;

  return {
    state: { ...state, product, quotient },
    equations: [
      { expression: 'A × B', value: product },
      { expression: 'A ÷ B', value: quotient },
    ],
  };
}

export function calculateDistance(state: { speed: number; time: number }): MathResult {
  const distance = state.speed * state.time;
  const avgSpeed = state.time !== 0 ? Math.floor(distance / state.time) : 0;

  return {
    state: { ...state, distance, avgSpeed },
    equations: [
      { expression: '速度 × 时间', value: distance },
      { expression: '路程 ÷ 时间', value: avgSpeed },
    ],
  };
}

export function calculateMeeting(state: { speedA: number; speedB: number; distance: number }): MathResult {
  const time = state.speedA + state.speedB !== 0 ? Math.floor(state.distance / (state.speedA + state.speedB)) : 0;

  return {
    state: { ...state, time },
    equations: [
      { expression: '路程 ÷ (速度A + 速度B)', value: time },
    ],
  };
}

export function calculateChase(state: { fastSpeed: number; slowSpeed: number; distance: number }): MathResult {
  const time = state.fastSpeed - state.slowSpeed !== 0 ? Math.floor(state.distance / (state.fastSpeed - state.slowSpeed)) : 0;

  return {
    state: { ...state, time },
    equations: [
      { expression: '距离 ÷ (快速度 - 慢速度)', value: time },
    ],
  };
}

export function calculateArea(state: { length: number; width: number }): MathResult {
  const area = state.length * state.width;
  const perimeter = 2 * (state.length + state.width);

  return {
    state: { ...state, area, perimeter },
    equations: [
      { expression: '长 × 宽', value: area },
      { expression: '2 × (长 + 宽)', value: perimeter },
    ],
  };
}

export function calculateTriangleArea(state: { base: number; height: number }): MathResult {
  const area = Math.floor((state.base * state.height) / 2);

  return {
    state: { ...state, area },
    equations: [
      { expression: '底 × 高 ÷ 2', value: area },
    ],
  };
}

export function calculateTrapezoidArea(state: { topBase: number; bottomBase: number; height: number }): MathResult {
  const area = Math.floor(((state.topBase + state.bottomBase) * state.height) / 2);

  return {
    state: { ...state, area },
    equations: [
      { expression: '(上底 + 下底) × 高 ÷ 2', value: area },
    ],
  };
}

export function calculateVolume(state: { length: number; width: number; height: number }): MathResult {
  const volume = state.length * state.width * state.height;
  const surface = 2 * (state.length * state.width + state.length * state.height + state.width * state.height);

  return {
    state: { ...state, volume, surface },
    equations: [
      { expression: '长 × 宽 × 高', value: volume },
      { expression: '2 × (长×宽 + 长×高 + 宽×高)', value: surface },
    ],
  };
}

export function calculateAverage(state: { sum: number; count: number }): MathResult {
  const average = state.count !== 0 ? Math.floor(state.sum / state.count) : 0;

  return {
    state: { ...state, average },
    equations: [
      { expression: '总数 ÷ 个数', value: average },
    ],
  };
}

export function calculateNormalization(state: { total: number; count: number; newCount: number }): MathResult {
  const unit = state.count !== 0 ? Math.floor(state.total / state.count) : 0;
  const newTotal = unit * state.newCount;

  return {
    state: { ...state, unit, newTotal },
    equations: [
      { expression: '总量 ÷ 数量', value: unit },
      { expression: '单一量 × 新数量', value: newTotal },
    ],
  };
}

export function calculateSummary(state: { unit: number; count: number; newUnit: number }): MathResult {
  const total = state.unit * state.count;
  const newCount = state.newUnit !== 0 ? Math.floor(total / state.newUnit) : 0;

  return {
    state: { ...state, total, newCount },
    equations: [
      { expression: '单一量 × 数量', value: total },
      { expression: '总量 ÷ 新单一量', value: newCount },
    ],
  };
}

export function calculateChickenRabbit(state: { heads: number; legs: number }): MathResult {
  const rabbit = Math.floor((state.legs - 2 * state.heads) / 2);
  const chicken = Math.floor(state.heads - rabbit);

  return {
    state: { ...state, chicken, rabbit },
    equations: [
      { expression: '兔 = (腿数 - 2×头数) ÷ 2', value: rabbit },
      { expression: '鸡 = 头数 - 兔', value: chicken },
    ],
  };
}

export function calculateAge(state: { fatherAge: number; childAge: number; yearsLater: number }): MathResult {
  const diff = state.fatherAge - state.childAge;
  const futureFatherAge = state.fatherAge + state.yearsLater;
  const futureChildAge = state.childAge + state.yearsLater;

  return {
    state: { ...state, diff, futureFatherAge, futureChildAge },
    equations: [
      { expression: '年龄差', value: diff },
      { expression: '父亲未来年龄', value: futureFatherAge },
      { expression: '孩子未来年龄', value: futureChildAge },
    ],
  };
}

export function calculateTreePlanting(state: { length: number; interval: number }): MathResult {
  const gapCount = state.interval !== 0 ? Math.floor(state.length / state.interval) : 0;
  const treesBoth = gapCount + 1;
  const treesOne = gapCount;
  const treesClosed = gapCount;

  return {
    state: { ...state, gapCount, treesBoth, treesOne, treesClosed },
    equations: [
      { expression: '两端都栽', value: treesBoth },
      { expression: '一端栽', value: treesOne },
      { expression: '封闭图形', value: treesClosed },
    ],
  };
}

export function calculateFraction(state: { numeratorA: number; denominatorA: number; numeratorB: number; denominatorB: number }): MathResult {
  const sumNumerator = state.numeratorA * state.denominatorB + state.numeratorB * state.denominatorA;
  const sumDenominator = state.denominatorA * state.denominatorB;
  const productNumerator = state.numeratorA * state.numeratorB;
  const productDenominator = state.denominatorA * state.denominatorB;

  return {
    state: { ...state, sumNumerator, sumDenominator, productNumerator, productDenominator },
    equations: [
      { expression: '分数加法结果', value: precise(sumNumerator / sumDenominator) },
      { expression: '分数乘法结果', value: precise(productNumerator / productDenominator) },
    ],
  };
}

export function calculatePercentage(state: { part: number; whole: number }): MathResult {
  const percent = state.whole !== 0 ? Math.floor((state.part / state.whole) * 100) : 0;

  return {
    state: { ...state, percent },
    equations: [
      { expression: '部分 ÷ 整体 × 100%', value: percent },
    ],
  };
}

export function calculateRatio(state: { a: number; b: number; c: number }): MathResult {
  const d = state.a !== 0 ? Math.floor((state.b * state.c) / state.a) : 0;

  return {
    state: { ...state, d },
    equations: [
      { expression: 'd = (b × c) ÷ a', value: d },
    ],
  };
}

export function calculateRemainder(state: { dividend: number; divisor: number }): MathResult {
  const quotient = Math.floor(state.dividend / state.divisor);
  const remainder = state.dividend % state.divisor;

  return {
    state: { ...state, quotient, remainder },
    equations: [
      { expression: '商', value: quotient },
      { expression: '余数', value: remainder },
    ],
  };
}

export function calculateSquare(state: { side: number }): MathResult {
  const area = state.side * state.side;
  const perimeter = 4 * state.side;

  return {
    state: { ...state, area, perimeter },
    equations: [
      { expression: '面积 = 边长 × 边长', value: area },
      { expression: '周长 = 4 × 边长', value: perimeter },
    ],
  };
}

export function calculateParallelogram(state: { base: number; height: number }): MathResult {
  const area = state.base * state.height;

  return {
    state: { ...state, area },
    equations: [
      { expression: '面积 = 底 × 高', value: area },
    ],
  };
}

export function calculateCircle(state: { radius: number }): MathResult {
  const diameter = 2 * state.radius;
  const circumference = Math.floor(2 * Math.PI * state.radius);
  const area = Math.floor(Math.PI * state.radius * state.radius);

  return {
    state: { ...state, diameter, circumference, area },
    equations: [
      { expression: '直径 = 2 × 半径', value: diameter },
      { expression: '周长 = 2π × 半径', value: circumference },
      { expression: '面积 = π × 半径²', value: area },
    ],
  };
}

export function calculateCube(state: { side: number }): MathResult {
  const volume = state.side * state.side * state.side;
  const surface = 6 * state.side * state.side;

  return {
    state: { ...state, volume, surface },
    equations: [
      { expression: '体积 = 边长 × 边长 × 边长', value: volume },
      { expression: '表面积 = 6 × 边长²', value: surface },
    ],
  };
}

export function calculateCombinedShape(state: { length: number; width: number; squareSide: number }): MathResult {
  const rectangleArea = state.length * state.width;
  const squareArea = state.squareSide * state.squareSide;
  const area = rectangleArea + squareArea;

  return {
    state: { ...state, area },
    equations: [
      { expression: '长方形面积 = 长 × 宽', value: rectangleArea },
      { expression: '正方形面积 = 边长 × 边长', value: squareArea },
      { expression: '组合图形面积', value: area },
    ],
  };
}

export function calculateCylinder(state: { radius: number; height: number }): MathResult {
  const baseArea = Math.floor(Math.PI * state.radius * state.radius);
  const volume = Math.floor(baseArea * state.height);
  const surface = Math.floor(2 * Math.PI * state.radius * state.radius + 2 * Math.PI * state.radius * state.height);

  return {
    state: { ...state, volume, surface },
    equations: [
      { expression: '底面积 = π × 半径²', value: baseArea },
      { expression: '体积 = 底面积 × 高', value: volume },
      { expression: '表面积', value: surface },
    ],
  };
}

export function calculateProfitLoss(state: { profit: number; loss: number; unit: number }): MathResult {
  const diff = 1;
  const people = Math.floor((state.profit + state.loss) / diff);
  const item = people * state.unit + state.profit;

  return {
    state: { ...state, people, item },
    equations: [
      { expression: '人数 = (盈 + 亏) ÷ 两次分配差', value: people },
      { expression: '物品数 = 人数 × 每人分 + 盈', value: item },
    ],
  };
}

export function calculateReduction(state: { result: number; add: number; subtract: number; multiply: number; divide: number }): MathResult {
  const original = Math.floor((state.result * state.divide) / state.multiply) - state.add + state.subtract;

  return {
    state: { ...state, original },
    equations: [
      { expression: '原数 = (结果 × 除 ÷ 乘) - 加 + 减', value: original },
    ],
  };
}

export function calculateShare(state: { total: number; share: number }): MathResult {
  const count = Math.floor(state.total / state.share);

  return {
    state: { ...state, count },
    equations: [
      { expression: '份数 = 总数 ÷ 每份数', value: count },
    ],
  };
}

export function calculateInclusionExclusion(state: { setA: number; setB: number; both: number }): MathResult {
  const total = state.setA + state.setB - state.both;

  return {
    state: { ...state, total },
    equations: [
      { expression: '总人数 = A + B - 既A又B', value: total },
    ],
  };
}

export function calculateDrawer(state: { objects: number; drawers: number }): MathResult {
  const minimum = Math.floor(state.objects / state.drawers);
  const finalMinimum = state.objects % state.drawers === 0 ? minimum : minimum + 1;

  return {
    state: { ...state, minimum: finalMinimum },
    equations: [
      { expression: '至少数', value: finalMinimum },
    ],
  };
}

export function calculateBoatStream(state: { boatSpeed: number; streamSpeed: number; distance: number }): MathResult {
  const downSpeed = state.boatSpeed + state.streamSpeed;
  const upSpeed = Math.max(1, state.boatSpeed - state.streamSpeed);
  const downTime = Math.floor(state.distance / downSpeed);
  const upTime = Math.floor(state.distance / upSpeed);

  return {
    state: { ...state, downTime, upTime },
    equations: [
      { expression: '顺流速度 = 船速 + 水流速度', value: downSpeed },
      { expression: '逆流速度 = 船速 - 水流速度', value: upSpeed },
      { expression: '顺流时间', value: downTime },
      { expression: '逆流时间', value: upTime },
    ],
  };
}

export function calculateClock(state: { hour: number; minute: number }): MathResult {
  const hourAngle = Math.floor((state.hour + state.minute / 60) * 30);
  const minuteAngle = state.minute * 6;
  const angle = Math.abs(hourAngle - minuteAngle);
  const finalAngle = angle > 180 ? 360 - angle : angle;

  return {
    state: { ...state, angle: finalAngle },
    equations: [
      { expression: '时针角度', value: hourAngle },
      { expression: '分针角度', value: minuteAngle },
      { expression: '夹角', value: finalAngle },
    ],
  };
}

export function calculateMatrix(state: { side: number }): MathResult {
  const total = state.side * state.side;
  const layerCount = Math.floor((state.side + 1) / 2);
  const outerCount = (state.side - 1) * 4;

  return {
    state: { ...state, total, layerCount, outerCount },
    equations: [
      { expression: '总人数 = 边长 × 边长', value: total },
      { expression: '外层人数 = (边长 - 1) × 4', value: outerCount },
      { expression: '层数', value: layerCount },
    ],
  };
}

export function calculateProject(state: { timeA: number; timeB: number }): MathResult {
  const togetherTime = Math.floor((state.timeA * state.timeB) / (state.timeA + state.timeB));

  return {
    state: { ...state, togetherTime },
    equations: [
      { expression: '合作时间 = (甲时间 × 乙时间) ÷ (甲时间 + 乙时间)', value: togetherTime },
    ],
  };
}

export function calculateTrainBridge(state: { speed: number; trainLength: number; bridgeLength: number }): MathResult {
  const totalDistance = state.trainLength + state.bridgeLength;
  const crossTime = Math.floor(totalDistance / state.speed);
  const onBridgeDistance = Math.max(0, state.bridgeLength - state.trainLength);
  const onBridgeTime = Math.floor(onBridgeDistance / state.speed);

  return {
    state: { ...state, totalDistance, crossTime, onBridgeTime },
    equations: [
      { expression: '完全过桥距离 = 车长 + 桥长', value: totalDistance },
      { expression: '完全过桥时间', value: crossTime },
      { expression: '完全在桥上距离 = 桥长 - 车长', value: onBridgeDistance },
      { expression: '完全在桥上时间', value: onBridgeTime },
    ],
  };
}

export const mathOperations: Record<string, (state: MathState) => MathResult> = {
  'sum-difference': (state) => calculateSumDifference(state as { S: number; D: number }),
  'sum-multiple': (state) => calculateSumMultiple(state as { sum: number; multiple: number }),
  'difference-multiple': (state) => calculateDifferenceMultiple(state as { diff: number; multiple: number }),
  'multiplication': (state) => calculateMultiplication(state as { A: number; B: number }),
  'distance': (state) => calculateDistance(state as { speed: number; time: number }),
  'meeting': (state) => calculateMeeting(state as { speedA: number; speedB: number; distance: number }),
  'chase': (state) => calculateChase(state as { fastSpeed: number; slowSpeed: number; distance: number }),
  'area': (state) => calculateArea(state as { length: number; width: number }),
  'triangle-area': (state) => calculateTriangleArea(state as { base: number; height: number }),
  'trapezoid-area': (state) => calculateTrapezoidArea(state as { topBase: number; bottomBase: number; height: number }),
  'volume': (state) => calculateVolume(state as { length: number; width: number; height: number }),
  'average': (state) => calculateAverage(state as { sum: number; count: number }),
  'normalization': (state) => calculateNormalization(state as { total: number; count: number; newCount: number }),
  'summary': (state) => calculateSummary(state as { unit: number; count: number; newUnit: number }),
  'chicken-rabbit': (state) => calculateChickenRabbit(state as { heads: number; legs: number }),
  'age': (state) => calculateAge(state as { fatherAge: number; childAge: number; yearsLater: number }),
  'tree-planting': (state) => calculateTreePlanting(state as { length: number; interval: number }),
  'fraction': (state) => calculateFraction(state as { numeratorA: number; denominatorA: number; numeratorB: number; denominatorB: number }),
  'percentage': (state) => calculatePercentage(state as { part: number; whole: number }),
  'ratio': (state) => calculateRatio(state as { a: number; b: number; c: number }),
  'remainder': (state) => calculateRemainder(state as { dividend: number; divisor: number }),
  'square': (state) => calculateSquare(state as { side: number }),
  'parallelogram': (state) => calculateParallelogram(state as { base: number; height: number }),
  'circle': (state) => calculateCircle(state as { radius: number }),
  'cube': (state) => calculateCube(state as { side: number }),
  'combined-shape': (state) => calculateCombinedShape(state as { length: number; width: number; squareSide: number }),
  'cylinder': (state) => calculateCylinder(state as { radius: number; height: number }),
  'profit-loss': (state) => calculateProfitLoss(state as { profit: number; loss: number; unit: number }),
  'reduction': (state) => calculateReduction(state as { result: number; add: number; subtract: number; multiply: number; divide: number }),
  'share': (state) => calculateShare(state as { total: number; share: number }),
  'inclusion-exclusion': (state) => calculateInclusionExclusion(state as { setA: number; setB: number; both: number }),
  'drawer': (state) => calculateDrawer(state as { objects: number; drawers: number }),
  'boat-stream': (state) => calculateBoatStream(state as { boatSpeed: number; streamSpeed: number; distance: number }),
  'clock': (state) => calculateClock(state as { hour: number; minute: number }),
  'matrix': (state) => calculateMatrix(state as { side: number }),
  'project': (state) => calculateProject(state as { timeA: number; timeB: number }),
  'train-bridge': (state) => calculateTrainBridge(state as { speed: number; trainLength: number; bridgeLength: number }),
};

export function evaluateTopic(topicId: string, state: MathState): MathResult {
  const operation = mathOperations[topicId];
  if (!operation) {
    const jd = juniorDerive(topicId, state);
    if (juniorDefMap[topicId]) {
      return { state: { ...state, ...jd }, equations: [] };
    }
    if (primaryDefMap[topicId]) {
      return { state: { ...state, ...primaryDerive(topicId, state) }, equations: [] };
    }
    throw new Error(`Unknown topic: ${topicId}`);
  }
  return operation(state);
}
