import { juniorDefMap } from '@/lib/junior-defs';
import { primaryDefMap } from '@/lib/primary-defs';
import { topics } from '@/lib/topics';
import { MathState, precise } from './mathEngine';
import { smartFormatNumber } from './formatter';

export interface Problem {
  id: string;
  topicId: string;
  question: string;
  variables: MathState;
  answer: MathState;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface Explanation {
  steps: string[];
  summary: string;
}

export interface MistakeAnalysis {
  errorType: string;
  explanation: string;
  correction: string;
  similarProblems: Problem[];
}

function generateRandomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function generateProblem(topicId: string): Problem {
  const topic = topics.find((t) => t.id === topicId);
  if (!topic) {
    throw new Error(`Topic ${topicId} not found`);
  }

  const variables: MathState = {};
  const answer: MathState = {};
  let question = '';

  const jdef = juniorDefMap[topicId];
  if (jdef) {
    const g = jdef.gen();
    const vars = { ...g.variables };
    const ans: MathState = {};
    const der = jdef.derive(vars);
    jdef.answerKeys.forEach((k) => { if (typeof der[k] === 'number') ans[k] = der[k]; });
    return {
      id: `problem-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      topicId,
      question: g.question,
      variables: vars,
      answer: ans,
      difficulty: 'easy',
    };
  }

  const pdef = primaryDefMap[topicId];
  if (pdef) {
    const g = pdef.gen();
    const vars = { ...g.variables };
    const ans: MathState = {};
    const der = pdef.derive(vars);
    pdef.answerKeys.forEach((k) => { if (typeof der[k] === 'number' && Number.isFinite(der[k])) ans[k] = der[k]; });
    return {
      id: `problem-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      topicId,
      question: g.question,
      variables: vars,
      answer: ans,
      difficulty: 'easy',
    };
  }

  switch (topicId) {
    case 'sum-difference': {
      const A = generateRandomInt(20, 100);
      const B = generateRandomInt(10, A - 10);
      const S = A + B;
      const D = A - B;
      variables.S = S;
      variables.D = D;
      answer.A = A;
      answer.B = B;
      question = `已知两个数的和是 ${S}，差是 ${D}。求这两个数分别是多少？`;
      break;
    }
    case 'sum-multiple': {
      const small = generateRandomInt(10, 30);
      const multiple = generateRandomInt(2, 5);
      const large = small * multiple;
      const sum = small + large;
      variables.sum = sum;
      variables.multiple = multiple;
      answer.small = small;
      answer.large = large;
      question = `甲乙两数的和是 ${sum}，甲数是乙数的 ${multiple} 倍。求甲乙两数各是多少？`;
      break;
    }
    case 'difference-multiple': {
      const small = generateRandomInt(10, 20);
      const multiple = generateRandomInt(2, 5);
      const diff = small * (multiple - 1);
      const large = small * multiple;
      variables.diff = diff;
      variables.multiple = multiple;
      answer.small = small;
      answer.large = large;
      question = `甲数比乙数多 ${diff}，甲数是乙数的 ${multiple} 倍。求乙数是多少？`;
      break;
    }
    case 'multiplication': {
      const A = generateRandomInt(1, 20);
      const B = generateRandomInt(1, 20);
      variables.A = A;
      variables.B = B;
      answer.product = A * B;
      answer.quotient = B !== 0 ? Math.floor(A / B) : 0;
      question = `小明有 ${A} 盒铅笔，每盒有 ${B} 支。小明一共有多少支铅笔？`;
      break;
    }
    case 'distance': {
      const speed = generateRandomInt(30, 80);
      const time = generateRandomInt(1, 5);
      variables.speed = speed;
      variables.time = time;
      answer.distance = speed * time;
      question = `一辆汽车以每小时 ${speed} 公里的速度行驶，行驶了 ${time} 小时。汽车行驶了多少公里？`;
      break;
    }
    case 'meeting': {
      const speedA = generateRandomInt(30, 60);
      const speedB = generateRandomInt(30, 60);
      const time = generateRandomInt(1, 5);
      const distance = (speedA + speedB) * time;
      variables.distance = distance;
      variables.speedA = speedA;
      variables.speedB = speedB;
      answer.time = time;
      question = `甲乙两地相距 ${distance} 公里，A车从甲出发每小时行 ${speedA} 公里，B车从乙出发每小时行 ${speedB} 公里，两车同时相向而行，几小时后相遇？`;
      break;
    }
    case 'chase': {
      const slowSpeed = generateRandomInt(30, 60);
      const fastSpeed = generateRandomInt(slowSpeed + 10, 100);
      const time = generateRandomInt(1, 5);
      const distance = (fastSpeed - slowSpeed) * time;
      variables.fastSpeed = fastSpeed;
      variables.slowSpeed = slowSpeed;
      variables.distance = distance;
      answer.time = time;
      question = `慢车在前以每小时 ${slowSpeed} 公里行驶，快车在后以每小时 ${fastSpeed} 公里追赶，两车相距 ${distance} 公里。几小时后快车追上慢车？`;
      break;
    }
    case 'area': {
      const length = generateRandomInt(5, 30);
      const width = generateRandomInt(5, 20);
      variables.length = length;
      variables.width = width;
      answer.area = precise(length * width);
      answer.perimeter = precise(2 * (length + width));
      question = `一个长方形的长是 ${length} 米，宽是 ${width} 米。这个长方形的面积是多少平方米？`;
      break;
    }
    case 'triangle-area': {
      const base = generateRandomInt(5, 20);
      const height = generateRandomInt(5, 15);
      const area = Math.floor((base * height) / 2);
      variables.base = base;
      variables.height = height;
      answer.area = area;
      question = `一个三角形的底是 ${base} 厘米，高是 ${height} 厘米。这个三角形的面积是多少平方厘米？`;
      break;
    }
    case 'trapezoid-area': {
      const topBase = generateRandomInt(5, 15);
      const bottomBase = generateRandomInt(10, 25);
      const height = generateRandomInt(4, 10);
      const area = Math.floor(((topBase + bottomBase) * height) / 2);
      variables.topBase = topBase;
      variables.bottomBase = bottomBase;
      variables.height = height;
      answer.area = area;
      question = `一个梯形的上底是 ${topBase} 米，下底是 ${bottomBase} 米，高是 ${height} 米。梯形的面积是多少平方米？`;
      break;
    }
    case 'volume': {
      const length = generateRandomInt(5, 20);
      const width = generateRandomInt(5, 15);
      const height = generateRandomInt(3, 10);
      variables.length = length;
      variables.width = width;
      variables.height = height;
      answer.volume = precise(length * width * height);
      answer.surface = precise(2 * (length * width + length * height + width * height));
      question = `一个长方体的长 ${length} 厘米，宽 ${width} 厘米，高 ${height} 厘米。它的体积是多少立方厘米？`;
      break;
    }
    case 'average': {
      const count = generateRandomInt(4, 10);
      const average = generateRandomInt(60, 100);
      const sum = count * average;
      variables.sum = sum;
      variables.count = count;
      answer.average = average;
      question = `小明期末考试语文、数学等 ${count} 科目的总分是 ${sum} 分。小明的平均成绩是多少分？`;
      break;
    }
    case 'normalization': {
      const count = generateRandomInt(5, 10);
      const unit = generateRandomInt(5, 20);
      const newCount = generateRandomInt(8, 15);
      const total = count * unit;
      const newTotal = unit * newCount;
      variables.total = total;
      variables.count = count;
      variables.newCount = newCount;
      answer.unit = unit;
      answer.newTotal = newTotal;
      question = `买 ${count} 支笔需要 ${total} 元。照这样计算，买 ${newCount} 支笔需要多少钱？`;
      break;
    }
    case 'summary': {
      const unit = generateRandomInt(10, 50);
      const count = generateRandomInt(5, 10);
      const total = unit * count;
      const newCount = generateRandomInt(2, Math.floor(total / 10));
      const newUnit = Math.floor(total / newCount);
      variables.unit = unit;
      variables.count = count;
      variables.newUnit = newUnit;
      answer.total = total;
      answer.newCount = newCount;
      question = `每个袋子装 ${unit} 千克大米，装 ${count} 袋。如果改用每个装 ${newUnit} 千克的袋子，需要多少个袋子？`;
      break;
    }
    case 'chicken-rabbit': {
      const rabbit = generateRandomInt(5, 25);
      const chicken = generateRandomInt(5, 30);
      const heads = rabbit + chicken;
      const legs = 4 * rabbit + 2 * chicken;
      variables.heads = heads;
      variables.legs = legs;
      answer.rabbit = rabbit;
      answer.chicken = chicken;
      question = `笼子里有鸡和兔共 ${heads} 个头，${legs} 条腿。鸡和兔各有多少只？`;
      break;
    }
    case 'age': {
      const fatherAge = generateRandomInt(30, 45);
      const childAge = generateRandomInt(5, 15);
      const yearsLater = generateRandomInt(5, 20);
      variables.fatherAge = fatherAge;
      variables.childAge = childAge;
      variables.yearsLater = yearsLater;
      answer.diff = precise(fatherAge - childAge);
      answer.futureFatherAge = precise(fatherAge + yearsLater);
      answer.futureChildAge = precise(childAge + yearsLater);
      question = `爸爸今年 ${fatherAge} 岁，儿子今年 ${childAge} 岁。${yearsLater} 年后爸爸比儿子大多少岁？`;
      break;
    }
    case 'tree-planting': {
      const interval = generateRandomInt(5, 20);
      const gapCount = generateRandomInt(10, 40);
      const length = interval * gapCount;
      variables.length = length;
      variables.interval = interval;
      answer.gapCount = gapCount;
      answer.treesBoth = gapCount + 1;
      answer.treesOne = gapCount;
      question = `在一条长 ${length} 米的公路一侧植树，每隔 ${interval} 米栽一棵，两端都栽，一共要栽多少棵树？`;
      break;
    }
    case 'fraction': {
      const numeratorA = generateRandomInt(1, 5);
      const denominatorA = generateRandomInt(2, 10);
      const numeratorB = generateRandomInt(1, 5);
      const denominatorB = generateRandomInt(2, 10);
      variables.numeratorA = numeratorA;
      variables.denominatorA = denominatorA;
      variables.numeratorB = numeratorB;
      variables.denominatorB = denominatorB;
      answer.sumNumerator = precise(numeratorA * denominatorB + numeratorB * denominatorA);
      answer.sumDenominator = precise(denominatorA * denominatorB);
      answer.productNumerator = precise(numeratorA * numeratorB);
      answer.productDenominator = precise(denominatorA * denominatorB);
      question = `计算：${numeratorA}/${denominatorA} + ${numeratorB}/${denominatorB} = ?`;
      break;
    }
    case 'percentage': {
      const whole = generateRandomInt(100, 500);
      const percent = generateRandomInt(10, 90);
      const part = Math.floor((whole * percent) / 100);
      variables.part = part;
      variables.whole = whole;
      answer.percent = percent;
      question = `小明有 ${whole} 元零花钱，花了 ${part} 元。花掉的钱占总零花钱的百分之几？`;
      break;
    }
    case 'ratio': {
      const a = generateRandomInt(2, 20);
      const b = generateRandomInt(2, 20);
      const c = generateRandomInt(2, 20);
      const d = Math.floor((b * c) / a);
      variables.a = a;
      variables.b = b;
      variables.c = c;
      answer.d = d;
      question = `已知比例 a:b = c:d，其中 a=${a}，b=${b}，c=${c}。求 d 的值。`;
      break;
    }
    case 'remainder': {
      const dividend = generateRandomInt(10, 100);
      const divisor = generateRandomInt(2, 10);
      variables.dividend = dividend;
      variables.divisor = divisor;
      answer.quotient = Math.floor(dividend / divisor);
      answer.remainder = dividend % divisor;
      question = `计算：${dividend} ÷ ${divisor}，商是多少？余数是多少？`;
      break;
    }
    case 'square': {
      const side = generateRandomInt(5, 20);
      const area = side * side;
      const perimeter = 4 * side;
      variables.side = side;
      answer.area = area;
      answer.perimeter = perimeter;
      question = `一个正方形的边长是 ${side} 米。它的面积是多少平方米？周长是多少米？`;
      break;
    }
    case 'parallelogram': {
      const base = generateRandomInt(5, 20);
      const height = generateRandomInt(4, 15);
      const area = base * height;
      variables.base = base;
      variables.height = height;
      answer.area = area;
      question = `一个平行四边形的底是 ${base} 厘米，高是 ${height} 厘米。它的面积是多少平方厘米？`;
      break;
    }
    case 'circle': {
      const radius = generateRandomInt(5, 15);
      const diameter = 2 * radius;
      const circumference = Math.floor(2 * Math.PI * radius);
      const area = Math.floor(Math.PI * radius * radius);
      variables.radius = radius;
      answer.diameter = diameter;
      answer.circumference = circumference;
      answer.area = area;
      question = `一个圆的半径是 ${radius} 厘米。它的直径是多少厘米？周长和面积各是多少？`;
      break;
    }
    case 'cube': {
      const side = generateRandomInt(3, 10);
      const volume = side * side * side;
      const surface = 6 * side * side;
      variables.side = side;
      answer.volume = volume;
      answer.surface = surface;
      question = `一个正方体的棱长是 ${side} 厘米。它的体积是多少立方厘米？表面积是多少平方厘米？`;
      break;
    }
    case 'combined-shape': {
      const length = generateRandomInt(10, 25);
      const width = generateRandomInt(5, 15);
      const squareSide = generateRandomInt(3, 8);
      const rectangleArea = length * width;
      const squareArea = squareSide * squareSide;
      const area = rectangleArea + squareArea;
      variables.length = length;
      variables.width = width;
      variables.squareSide = squareSide;
      answer.area = area;
      question = `一个组合图形由一个长 ${length} 米、宽 ${width} 米的长方形和一个边长 ${squareSide} 米的正方形组成。这个组合图形的总面积是多少平方米？`;
      break;
    }
    case 'cylinder': {
      const radius = generateRandomInt(3, 10);
      const height = generateRandomInt(5, 20);
      const baseArea = Math.floor(Math.PI * radius * radius);
      const volume = Math.floor(baseArea * height);
      const surface = Math.floor(2 * Math.PI * radius * radius + 2 * Math.PI * radius * height);
      variables.radius = radius;
      variables.height = height;
      answer.volume = volume;
      answer.surface = surface;
      question = `一个圆柱体的底面半径是 ${radius} 厘米，高是 ${height} 厘米。它的体积是多少立方厘米？表面积是多少平方厘米？`;
      break;
    }
    case 'profit-loss': {
      const people = generateRandomInt(10, 30);
      const unit = generateRandomInt(5, 15);
      const profit = generateRandomInt(1, people - 1);
      const item = people * unit + profit;
      const loss = people - profit;
      const newUnit = unit + 1;
      variables.people = people;
      variables.unit = unit;
      variables.profit = profit;
      variables.loss = loss;
      answer.item = item;
      question = `老师给学生分糖果，如果每人分 ${unit} 颗，还剩 ${profit} 颗；如果每人分 ${newUnit} 颗，还差 ${loss} 颗。一共有多少颗糖果？`;
      break;
    }
    case 'reduction': {
      const original = generateRandomInt(10, 50);
      const add = generateRandomInt(5, 20);
      const subtract = generateRandomInt(1, 10);
      const multiply = generateRandomInt(2, 5);
      const divide = generateRandomInt(2, 5);
      const result = Math.floor(((original + add - subtract) * multiply) / divide);
      variables.result = result;
      variables.add = add;
      variables.subtract = subtract;
      variables.multiply = multiply;
      variables.divide = divide;
      answer.original = original;
      question = `一个数加上 ${add}，减去 ${subtract}，乘以 ${multiply}，再除以 ${divide}，结果是 ${result}。这个数原来是多少？`;
      break;
    }
    case 'share': {
      const total = generateRandomInt(50, 200);
      const share = generateRandomInt(5, 20);
      const count = Math.floor(total / share);
      variables.total = total;
      variables.share = share;
      answer.count = count;
      question = `把 ${total} 个苹果平均分给一些小朋友，每人分 ${share} 个。可以分给多少个小朋友？`;
      break;
    }
    case 'inclusion-exclusion': {
      const setA = generateRandomInt(20, 50);
      const setB = generateRandomInt(20, 50);
      const both = generateRandomInt(5, Math.min(setA, setB));
      const total = setA + setB - both;
      variables.setA = setA;
      variables.setB = setB;
      variables.both = both;
      answer.total = total;
      question = `全班有 ${total} 人，会游泳的有 ${setA} 人，会骑车的有 ${setB} 人，两种都会的有 ${both} 人。请问两种都不会的有多少人？`;
      break;
    }
    case 'drawer': {
      const drawers = generateRandomInt(3, 10);
      const minimum = generateRandomInt(2, 5);
      const objects = (minimum - 1) * drawers + 1;
      variables.drawers = drawers;
      variables.objects = objects;
      answer.minimum = minimum;
      question = `把 ${objects} 个苹果放进 ${drawers} 个抽屉里，不管怎么放，总有一个抽屉里至少有几个苹果？`;
      break;
    }
    case 'boat-stream': {
      const boatSpeed = generateRandomInt(20, 50);
      const streamSpeed = generateRandomInt(5, 15);
      const time = generateRandomInt(2, 5);
      const downSpeed = boatSpeed + streamSpeed;
      const upSpeed = boatSpeed - streamSpeed;
      const distance = downSpeed * time;
      const upTime = Math.floor(distance / upSpeed);
      variables.boatSpeed = boatSpeed;
      variables.streamSpeed = streamSpeed;
      variables.distance = distance;
      answer.downTime = time;
      answer.upTime = upTime;
      question = `一艘船在静水中的速度是每小时 ${boatSpeed} 公里，水流速度是每小时 ${streamSpeed} 公里。这艘船顺流航行 ${distance} 公里需要几小时？逆流返回需要几小时？`;
      break;
    }
    case 'clock': {
      const hour = generateRandomInt(1, 12);
      const minute = generateRandomInt(0, 59);
      const hourAngle = Math.floor((hour + minute / 60) * 30);
      const minuteAngle = minute * 6;
      const angle = Math.abs(hourAngle - minuteAngle);
      const finalAngle = angle > 180 ? 360 - angle : angle;
      variables.hour = hour;
      variables.minute = minute;
      answer.angle = finalAngle;
      question = `${hour}点${minute === 0 ? '' : minute}分时，时针和分针之间的夹角是多少度？`;
      break;
    }
    case 'matrix': {
      const side = generateRandomInt(5, 15);
      const total = side * side;
      const layerCount = (side + 1) / 2;
      const outerCount = (side - 1) * 4;
      variables.side = side;
      answer.total = total;
      answer.layerCount = Math.floor(layerCount);
      answer.outerCount = outerCount;
      question = `一个正方形方阵，最外层每边站 ${side} 人。这个方阵一共有多少人？最外层有多少人？`;
      break;
    }
    case 'project': {
      const timeA = generateRandomInt(3, 10);
      const timeB = generateRandomInt(3, 10);
      const togetherTime = Math.floor((timeA * timeB) / (timeA + timeB));
      variables.timeA = timeA;
      variables.timeB = timeB;
      answer.togetherTime = togetherTime;
      question = `一项工程，甲队单独做需要 ${timeA} 天完成，乙队单独做需要 ${timeB} 天完成。两队合作需要多少天完成？`;
      break;
    }
    case 'train-bridge': {
      const speed = generateRandomInt(30, 90);
      const crossTime = generateRandomInt(20, 60);
      const onBridgeTime = generateRandomInt(10, crossTime - 5);
      const totalDistance = speed * crossTime;
      const bridgeMinusTrain = speed * onBridgeTime;
      const bridgeLength = Math.floor((totalDistance + bridgeMinusTrain) / 2);
      const trainLength = totalDistance - bridgeLength;
      variables.speed = speed;
      variables.trainLength = trainLength;
      variables.bridgeLength = bridgeLength;
      answer.crossTime = crossTime;
      answer.onBridgeTime = onBridgeTime;
      question = `一列火车长 ${trainLength} 米，以每小时 ${speed} 公里的速度通过一座长 ${bridgeLength} 米的大桥。火车完全过桥需要多少秒？火车完全在桥上的时间是多少秒？`;
      break;
    }
    default: {
      topic.interaction.inputs.forEach((input) => {
        variables[input] = generateRandomInt(1, 50);
      });
      question = `请计算 ${topic.name} 相关问题。`;
    }
  }

  return {
    id: `problem-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    topicId,
    question,
    variables,
    answer,
    difficulty: 'easy',
  };
}

export function explainStep(state: MathState, topicId: string): Explanation {
  const topic = topics.find((t) => t.id === topicId);
  if (!topic) {
    throw new Error(`Topic ${topicId} not found`);
  }

  const steps: string[] = [];
  let summary = '';

  const jd = juniorDefMap[topicId];
  if (jd) {
    const der = jd.derive(state);
    steps.push(jd.problem(state));
    jd.answerKeys.forEach((k) => {
      const v = der[k];
      if (typeof v === 'number') steps.push(`${jd.answerLabels[k] || k} = ${smartFormatNumber(v)}`);
    });
    jd.equations.forEach((e) => steps.push(e));
    const ansText = jd.answerKeys.map((k) => `${jd.answerLabels[k] || k} ${smartFormatNumber(der[k])}`).join('，');
    summary = `${jd.name}：${ansText}。`;
    return { steps, summary };
  }

  const pjd = primaryDefMap[topicId];
  if (pjd) {
    const der = { ...state, ...pjd.derive(state) };
    steps.push(pjd.problem(state));
    pjd.answerKeys.forEach((k) => {
      const v = der[k];
      if (typeof v === 'number' && Number.isFinite(v)) steps.push(`${pjd.answerLabels[k] || k} = ${smartFormatNumber(v)}`);
    });
    pjd.equations.forEach((e) => steps.push(e));
    const ansText = pjd.answerKeys.map((k) => `${pjd.answerLabels[k] || k} ${smartFormatNumber(der[k])}`).join('，');
    summary = `${pjd.name}：${ansText}。`;
    return { steps, summary };
  }

  switch (topicId) {
    case 'sum-difference': {
      const S = state.S as number;
      const D = state.D as number;
      const A = precise((S + D) / 2);
      const B = precise((S - D) / 2);
      steps.push(`已知两数之和 S = ${S}，两数之差 D = ${D}`);
      steps.push(`较大数 = (和 + 差) ÷ 2 = (${S} + ${D}) ÷ 2 = ${smartFormatNumber(A)}`);
      steps.push(`较小数 = (和 - 差) ÷ 2 = (${S} - ${D}) ÷ 2 = ${smartFormatNumber(B)}`);
      summary = `和差问题：和为 ${S}，差为 ${D}，两数分别是 ${smartFormatNumber(A)} 和 ${smartFormatNumber(B)}。`;
      break;
    }
    case 'sum-multiple': {
      const sum = state.sum as number;
      const multiple = state.multiple as number;
      const small = precise(sum / (multiple + 1));
      const large = precise(small * multiple);
      steps.push(`已知两数之和 = ${sum}，大数是小数的 ${multiple} 倍`);
      steps.push(`小数 = 和 ÷ (倍数 + 1) = ${sum} ÷ (${multiple} + 1) = ${smartFormatNumber(small)}`);
      steps.push(`大数 = 小数 × 倍数 = ${smartFormatNumber(small)} × ${multiple} = ${smartFormatNumber(large)}`);
      summary = `和倍问题：小数是 ${smartFormatNumber(small)}，大数是 ${smartFormatNumber(large)}。`;
      break;
    }
    case 'difference-multiple': {
      const diff = state.diff as number;
      const multiple = state.multiple as number;
      const small = precise(diff / (multiple - 1));
      const large = precise(small * multiple);
      steps.push(`已知两数之差 = ${diff}，大数是小数的 ${multiple} 倍`);
      steps.push(`小数 = 差 ÷ (倍数 - 1) = ${diff} ÷ (${multiple} - 1) = ${smartFormatNumber(small)}`);
      steps.push(`大数 = 小数 × 倍数 = ${smartFormatNumber(small)} × ${multiple} = ${smartFormatNumber(large)}`);
      summary = `差倍问题：小数是 ${smartFormatNumber(small)}，大数是 ${smartFormatNumber(large)}。`;
      break;
    }
    case 'multiplication': {
      const A = state.A as number;
      const B = state.B as number;
      const product = precise(A * B);
      steps.push(`我们有两个因数：A = ${A}，B = ${B}`);
      steps.push(`乘法运算：${A} × ${B} = ${smartFormatNumber(product)}`);
      summary = `${A} 乘以 ${B} 的结果是 ${smartFormatNumber(product)}。`;
      break;
    }
    case 'distance': {
      const speed = state.speed as number;
      const time = state.time as number;
      const distance = precise(speed * time);
      steps.push(`已知速度 = ${speed} 公里/小时，时间 = ${time} 小时`);
      steps.push(`根据公式：路程 = 速度 × 时间`);
      steps.push(`计算：${speed} × ${time} = ${smartFormatNumber(distance)} 公里`);
      summary = `汽车以 ${speed} 公里/小时行驶 ${time} 小时，总路程是 ${smartFormatNumber(distance)} 公里。`;
      break;
    }
    case 'meeting': {
      const distance = state.distance as number;
      const speedA = state.speedA as number;
      const speedB = state.speedB as number;
      const time = precise(distance / (speedA + speedB));
      steps.push(`已知两地距离 = ${distance} 公里`);
      steps.push(`A车速度 = ${speedA} km/h，B车速度 = ${speedB} km/h`);
      steps.push(`相遇时间 = 距离 ÷ (速度A + 速度B) = ${distance} ÷ (${speedA} + ${speedB}) = ${smartFormatNumber(time)} 小时`);
      summary = `两车相向而行，${smartFormatNumber(time)} 小时后相遇。`;
      break;
    }
    case 'chase': {
      const dist = state.distance as number;
      const fast = state.fastSpeed as number;
      const slow = state.slowSpeed as number;
      const time = precise(dist / (fast - slow));
      steps.push(`已知两车距离 = ${dist} 公里`);
      steps.push(`快车速度 = ${fast} km/h，慢车速度 = ${slow} km/h`);
      steps.push(`追及时间 = 距离 ÷ (快车速度 - 慢车速度) = ${dist} ÷ (${fast} - ${slow}) = ${smartFormatNumber(time)} 小时`);
      summary = `快车需要 ${smartFormatNumber(time)} 小时追上慢车。`;
      break;
    }
    case 'area': {
      const length = state.length as number;
      const width = state.width as number;
      const area = precise(length * width);
      const perimeter = precise(2 * (length + width));
      steps.push(`长方形的长 = ${length} 米，宽 = ${width} 米`);
      steps.push(`面积公式：面积 = 长 × 宽 = ${length} × ${width} = ${smartFormatNumber(area)} 平方米`);
      steps.push(`周长公式：周长 = 2 × (长 + 宽) = 2 × (${length} + ${width}) = ${smartFormatNumber(perimeter)} 米`);
      summary = `长方形面积是 ${smartFormatNumber(area)} 平方米，周长是 ${smartFormatNumber(perimeter)} 米。`;
      break;
    }
    case 'triangle-area': {
      const base = state.base as number;
      const height = state.height as number;
      const area = precise((base * height) / 2);
      steps.push(`三角形的底 = ${base}，高 = ${height}`);
      steps.push(`面积公式：面积 = 底 × 高 ÷ 2 = ${base} × ${height} ÷ 2 = ${smartFormatNumber(area)}`);
      summary = `三角形面积是 ${smartFormatNumber(area)}。`;
      break;
    }
    case 'trapezoid-area': {
      const top = state.topBase as number;
      const bottom = state.bottomBase as number;
      const h = state.height as number;
      const area = precise(((top + bottom) * h) / 2);
      steps.push(`梯形上底 = ${top}，下底 = ${bottom}，高 = ${h}`);
      steps.push(`面积公式：面积 = (上底 + 下底) × 高 ÷ 2 = (${top} + ${bottom}) × ${h} ÷ 2 = ${smartFormatNumber(area)}`);
      summary = `梯形面积是 ${smartFormatNumber(area)}。`;
      break;
    }
    case 'volume': {
      const l = state.length as number;
      const w = state.width as number;
      const h = state.height as number;
      const volume = precise(l * w * h);
      steps.push(`长方体长 = ${l}，宽 = ${w}，高 = ${h}`);
      steps.push(`体积公式：体积 = 长 × 宽 × 高 = ${l} × ${w} × ${h} = ${smartFormatNumber(volume)}`);
      summary = `长方体体积是 ${smartFormatNumber(volume)}。`;
      break;
    }
    case 'average': {
      const sum = state.sum as number;
      const count = state.count as number;
      const avg = precise(sum / count);
      steps.push(`已知总数 = ${sum}，个数 = ${count}`);
      steps.push(`平均数 = 总数 ÷ 个数 = ${sum} ÷ ${count} = ${smartFormatNumber(avg)}`);
      summary = `平均数是 ${smartFormatNumber(avg)}。`;
      break;
    }
    case 'normalization': {
      const total = state.total as number;
      const count = state.count as number;
      const newCount = state.newCount as number;
      const unit = precise(total / count);
      const newTotal = precise(unit * newCount);
      steps.push(`已知 ${count} 个物品总价 ${total} 元`);
      steps.push(`先算单量：${total} ÷ ${count} = ${smartFormatNumber(unit)} 元/个`);
      steps.push(`再算 ${newCount} 个的总价：${smartFormatNumber(unit)} × ${newCount} = ${smartFormatNumber(newTotal)} 元`);
      summary = `归一问题：单价 ${smartFormatNumber(unit)} 元，${newCount} 个需要 ${smartFormatNumber(newTotal)} 元。`;
      break;
    }
    case 'summary': {
      const unit = state.unit as number;
      const count = state.count as number;
      const newUnit = state.newUnit as number;
      const total = precise(unit * count);
      const newCount = precise(total / newUnit);
      steps.push(`已知每袋装 ${unit} 千克，装 ${count} 袋`);
      steps.push(`先算总量：${unit} × ${count} = ${smartFormatNumber(total)} 千克`);
      steps.push(`再算新袋数：${smartFormatNumber(total)} ÷ ${newUnit} = ${smartFormatNumber(newCount)} 袋`);
      summary = `归总问题：总量 ${smartFormatNumber(total)} 千克，需 ${smartFormatNumber(newCount)} 个新袋子。`;
      break;
    }
    case 'chicken-rabbit': {
      const heads = state.heads as number;
      const legs = state.legs as number;
      const rabbit = precise((legs - 2 * heads) / 2);
      const chicken = precise(heads - rabbit);
      steps.push(`假设全是鸡：应有 ${2 * heads} 条腿`);
      steps.push(`实际多了 ${legs - 2 * heads} 条腿`);
      steps.push(`每只兔比鸡多 2 条腿，所以兔子 = ${smartFormatNumber(rabbit)} 只`);
      steps.push(`鸡 = 总头数 - 兔子 = ${heads} - ${smartFormatNumber(rabbit)} = ${smartFormatNumber(chicken)} 只`);
      summary = `鸡兔同笼：鸡有 ${smartFormatNumber(chicken)} 只，兔有 ${smartFormatNumber(rabbit)} 只。`;
      break;
    }
    case 'age': {
      const father = state.fatherAge as number;
      const child = state.childAge as number;
      const diff = precise(father - child);
      steps.push(`爸爸今年 ${father} 岁，儿子今年 ${child} 岁`);
      steps.push(`年龄差 = ${father} - ${child} = ${smartFormatNumber(diff)} 岁`);
      steps.push(`年龄差永远不变，不管过多少年都是 ${smartFormatNumber(diff)} 岁`);
      summary = `年龄差是 ${smartFormatNumber(diff)} 岁，永远不变。`;
      break;
    }
    case 'tree-planting': {
      const length = state.length as number;
      const interval = state.interval as number;
      const gaps = precise(length / interval);
      const treesBoth = precise(gaps + 1);
      const treesOne = precise(gaps);
      steps.push(`路线长 ${length} 米，间隔 ${interval} 米`);
      steps.push(`间隔数 = ${length} ÷ ${interval} = ${smartFormatNumber(gaps)} 个`);
      steps.push(`两端都栽：棵数 = 间隔数 + 1 = ${smartFormatNumber(treesBoth)} 棵`);
      steps.push(`一端栽：棵数 = 间隔数 = ${smartFormatNumber(treesOne)} 棵`);
      summary = `植树问题：两端都栽需要 ${smartFormatNumber(treesBoth)} 棵，一端栽需要 ${smartFormatNumber(treesOne)} 棵。`;
      break;
    }
    case 'fraction': {
      const na = state.numeratorA as number;
      const da = state.denominatorA as number;
      const nb = state.numeratorB as number;
      const db = state.denominatorB as number;
      const sumNum = precise(na * db + nb * da);
      const sumDen = precise(da * db);
      steps.push(`分数相加：${na}/${da} + ${nb}/${db}`);
      steps.push(`通分：公分母 = ${da} × ${db} = ${smartFormatNumber(sumDen)}`);
      steps.push(`分子 = ${na}×${db} + ${nb}×${da} = ${na * db} + ${nb * da} = ${smartFormatNumber(sumNum)}`);
      steps.push(`结果 = ${smartFormatNumber(sumNum)}/${smartFormatNumber(sumDen)}`);
      summary = `分数加法结果是 ${smartFormatNumber(sumNum)}/${smartFormatNumber(sumDen)}。`;
      break;
    }
    case 'percentage': {
      const part = state.part as number;
      const whole = state.whole as number;
      const percent = precise((part / whole) * 100);
      steps.push(`部分量 = ${part}，总量 = ${whole}`);
      steps.push(`百分比 = (部分量 ÷ 总量) × 100% = (${part} ÷ ${whole}) × 100% = ${smartFormatNumber(percent)}%`);
      summary = `占比是 ${smartFormatNumber(percent)}%。`;
      break;
    }
    case 'ratio': {
      const a = state.a as number;
      const b = state.b as number;
      const c = state.c as number;
      const d = precise((b * c) / a);
      steps.push(`比例 a:b = c:d，内项之积等于外项之积`);
      steps.push(`所以 a × d = b × c`);
      steps.push(`d = (b × c) ÷ a = (${b} × ${c}) ÷ ${a} = ${smartFormatNumber(d)}`);
      summary = `比例的第四项 d = ${smartFormatNumber(d)}。`;
      break;
    }
    case 'remainder': {
      const dividend = state.dividend as number;
      const divisor = state.divisor as number;
      const quotient = Math.floor(dividend / divisor);
      const remainder = dividend % divisor;
      steps.push(`计算 ${dividend} ÷ ${divisor}`);
      steps.push(`商 = ${quotient}，余数 = ${remainder}`);
      steps.push(`验证：${divisor} × ${quotient} + ${remainder} = ${dividend}`);
      summary = `除法结果：商 ${quotient}，余数 ${remainder}。`;
      break;
    }
    case 'square': {
      const side = state.side as number;
      const area = side * side;
      const perimeter = 4 * side;
      steps.push(`正方形边长 = ${side} 米`);
      steps.push(`面积 = 边长 × 边长 = ${side} × ${side} = ${area} 平方米`);
      steps.push(`周长 = 4 × 边长 = 4 × ${side} = ${perimeter} 米`);
      summary = `正方形面积 ${area} 平方米，周长 ${perimeter} 米。`;
      break;
    }
    case 'parallelogram': {
      const base = state.base as number;
      const height = state.height as number;
      const area = base * height;
      steps.push(`平行四边形底 = ${base} 厘米，高 = ${height} 厘米`);
      steps.push(`面积 = 底 × 高 = ${base} × ${height} = ${area} 平方厘米`);
      summary = `平行四边形面积 ${area} 平方厘米。`;
      break;
    }
    case 'circle': {
      const radius = state.radius as number;
      const diameter = 2 * radius;
      const circumference = Math.floor(2 * Math.PI * radius);
      const area = Math.floor(Math.PI * radius * radius);
      steps.push(`圆的半径 = ${radius} 厘米`);
      steps.push(`直径 = 2 × 半径 = 2 × ${radius} = ${diameter} 厘米`);
      steps.push(`周长 = 2π × 半径 ≈ 2 × 3.14 × ${radius} = ${circumference} 厘米`);
      steps.push(`面积 = π × 半径² ≈ 3.14 × ${radius} × ${radius} = ${area} 平方厘米`);
      summary = `圆的直径 ${diameter} 厘米，周长 ${circumference} 厘米，面积 ${area} 平方厘米。`;
      break;
    }
    case 'cube': {
      const side = state.side as number;
      const volume = side * side * side;
      const surface = 6 * side * side;
      steps.push(`正方体棱长 = ${side} 厘米`);
      steps.push(`体积 = 边长 × 边长 × 边长 = ${side} × ${side} × ${side} = ${volume} 立方厘米`);
      steps.push(`表面积 = 6 × 边长² = 6 × ${side} × ${side} = ${surface} 平方厘米`);
      summary = `正方体体积 ${volume} 立方厘米，表面积 ${surface} 平方厘米。`;
      break;
    }
    case 'combined-shape': {
      const length = state.length as number;
      const width = state.width as number;
      const squareSide = state.squareSide as number;
      const rectangleArea = length * width;
      const squareArea = squareSide * squareSide;
      const area = rectangleArea + squareArea;
      steps.push(`长方形长 ${length} 米，宽 ${width} 米`);
      steps.push(`正方形边长 ${squareSide} 米`);
      steps.push(`长方形面积 = ${length} × ${width} = ${rectangleArea} 平方米`);
      steps.push(`正方形面积 = ${squareSide} × ${squareSide} = ${squareArea} 平方米`);
      steps.push(`组合图形面积 = ${rectangleArea} + ${squareArea} = ${area} 平方米`);
      summary = `组合图形总面积 ${area} 平方米。`;
      break;
    }
    case 'cylinder': {
      const radius = state.radius as number;
      const height = state.height as number;
      const baseArea = Math.floor(Math.PI * radius * radius);
      const volume = Math.floor(baseArea * height);
      const surface = Math.floor(2 * Math.PI * radius * radius + 2 * Math.PI * radius * height);
      steps.push(`圆柱底面半径 = ${radius} 厘米，高 = ${height} 厘米`);
      steps.push(`底面积 = π × 半径² ≈ 3.14 × ${radius} × ${radius} = ${baseArea} 平方厘米`);
      steps.push(`体积 = 底面积 × 高 = ${baseArea} × ${height} = ${volume} 立方厘米`);
      summary = `圆柱体积 ${volume} 立方厘米，表面积 ${surface} 平方厘米。`;
      break;
    }
    case 'profit-loss': {
      const profit = state.profit as number;
      const loss = state.loss as number;
      const unit = state.unit as number;
      const people = Math.floor((profit + loss) / 1);
      const item = people * unit + profit;
      steps.push(`每人分 ${unit} 颗剩 ${profit} 颗，每人分 ${unit + 1} 颗差 ${loss} 颗`);
      steps.push(`人数 = (盈 + 亏) ÷ 两次分配差 = (${profit} + ${loss}) ÷ 1 = ${people} 人`);
      steps.push(`物品数 = 人数 × 每人分 + 盈 = ${people} × ${unit} + ${profit} = ${item} 颗`);
      summary = `盈亏问题：共 ${people} 人，${item} 颗糖果。`;
      break;
    }
    case 'reduction': {
      const result = state.result as number;
      const add = state.add as number;
      const subtract = state.subtract as number;
      const multiply = state.multiply as number;
      const divide = state.divide as number;
      const original = Math.floor((result * divide) / multiply) - add + subtract;
      steps.push(`从结果 ${result} 开始反向推算`);
      steps.push(`先乘以 ${divide}：${result} × ${divide} = ${result * divide}`);
      steps.push(`再除以 ${multiply}：${result * divide} ÷ ${multiply} = ${Math.floor((result * divide) / multiply)}`);
      steps.push(`减去 ${add}：${Math.floor((result * divide) / multiply)} - ${add} = ${Math.floor((result * divide) / multiply) - add}`);
      steps.push(`加上 ${subtract}：${Math.floor((result * divide) / multiply) - add} + ${subtract} = ${original}`);
      summary = `还原问题：原来的数是 ${original}。`;
      break;
    }
    case 'share': {
      const total = state.total as number;
      const share = state.share as number;
      const count = Math.floor(total / share);
      steps.push(`总数 = ${total} 个，每份 = ${share} 个`);
      steps.push(`份数 = 总数 ÷ 每份数 = ${total} ÷ ${share} = ${count} 份`);
      summary = `可以分给 ${count} 个小朋友。`;
      break;
    }
    case 'inclusion-exclusion': {
      const setA = state.setA as number;
      const setB = state.setB as number;
      const both = state.both as number;
      const total = setA + setB - both;
      steps.push(`会游泳的 ${setA} 人，会骑车的 ${setB} 人`);
      steps.push(`两种都会的 ${both} 人`);
      steps.push(`至少会一种的人数 = ${setA} + ${setB} - ${both} = ${total} 人`);
      summary = `容斥原理：至少会一种的有 ${total} 人。`;
      break;
    }
    case 'drawer': {
      const objects = state.objects as number;
      const drawers = state.drawers as number;
      const minimum = Math.floor(objects / drawers);
      const finalMinimum = objects % drawers === 0 ? minimum : minimum + 1;
      steps.push(`${objects} 个苹果放进 ${drawers} 个抽屉`);
      steps.push(`平均每个抽屉放 ${minimum} 个，还剩 ${objects % drawers} 个`);
      steps.push(`至少有一个抽屉要放 ${finalMinimum} 个`);
      summary = `抽屉原理：总有一个抽屉至少有 ${finalMinimum} 个苹果。`;
      break;
    }
    case 'boat-stream': {
      const boatSpeed = state.boatSpeed as number;
      const streamSpeed = state.streamSpeed as number;
      const distance = state.distance as number;
      const downSpeed = boatSpeed + streamSpeed;
      const upSpeed = Math.max(1, boatSpeed - streamSpeed);
      const downTime = Math.floor(distance / downSpeed);
      const upTime = Math.floor(distance / upSpeed);
      steps.push(`船速 ${boatSpeed} km/h，水流速度 ${streamSpeed} km/h`);
      steps.push(`顺流速度 = ${boatSpeed} + ${streamSpeed} = ${downSpeed} km/h`);
      steps.push(`逆流速度 = ${boatSpeed} - ${streamSpeed} = ${upSpeed} km/h`);
      steps.push(`顺流时间 = ${distance} ÷ ${downSpeed} = ${downTime} 小时`);
      steps.push(`逆流时间 = ${distance} ÷ ${upSpeed} = ${upTime} 小时`);
      summary = `顺流 ${downTime} 小时，逆流 ${upTime} 小时。`;
      break;
    }
    case 'clock': {
      const hour = state.hour as number;
      const minute = state.minute as number;
      const hourAngle = Math.floor((hour + minute / 60) * 30);
      const minuteAngle = minute * 6;
      const angle = Math.abs(hourAngle - minuteAngle);
      const finalAngle = angle > 180 ? 360 - angle : angle;
      steps.push(`${hour}点${minute === 0 ? '' : minute}分`);
      steps.push(`时针角度 = (${hour} + ${minute}/60) × 30° ≈ ${hourAngle}°`);
      steps.push(`分针角度 = ${minute} × 6° = ${minuteAngle}°`);
      steps.push(`夹角 = |${hourAngle} - ${minuteAngle}| = ${angle}°`);
      if (angle > 180) {
        steps.push(`取较小夹角：360° - ${angle}° = ${finalAngle}°`);
      }
      summary = `时针和分针夹角 ${finalAngle}°。`;
      break;
    }
    case 'matrix': {
      const side = state.side as number;
      const total = side * side;
      const outerCount = (side - 1) * 4;
      steps.push(`方阵最外层每边 ${side} 人`);
      steps.push(`总人数 = ${side} × ${side} = ${total} 人`);
      steps.push(`外层人数 = (${side} - 1) × 4 = ${outerCount} 人`);
      summary = `方阵共 ${total} 人，外层 ${outerCount} 人。`;
      break;
    }
    case 'project': {
      const timeA = state.timeA as number;
      const timeB = state.timeB as number;
      const togetherTime = Math.floor((timeA * timeB) / (timeA + timeB));
      steps.push(`甲队单独做 ${timeA} 天，乙队单独做 ${timeB} 天`);
      steps.push(`甲队效率 = 1/${timeA}，乙队效率 = 1/${timeB}`);
      steps.push(`合作效率 = 1/${timeA} + 1/${timeB} = (${timeA} + ${timeB})/(${timeA}×${timeB})`);
      steps.push(`合作时间 = ${timeA}×${timeB} ÷ (${timeA} + ${timeB}) = ${togetherTime} 天`);
      summary = `两队合作需要 ${togetherTime} 天完成。`;
      break;
    }
    case 'train-bridge': {
      const speed = state.speed as number;
      const trainLength = state.trainLength as number;
      const bridgeLength = state.bridgeLength as number;
      const totalDistance = trainLength + bridgeLength;
      const crossTime = Math.floor(totalDistance / speed);
      const onBridgeDistance = Math.max(0, bridgeLength - trainLength);
      const onBridgeTime = Math.floor(onBridgeDistance / speed);
      steps.push(`火车长 ${trainLength} 米，桥长 ${bridgeLength} 米，速度 ${speed} 米/秒`);
      steps.push(`完全过桥距离 = 车长 + 桥长 = ${trainLength} + ${bridgeLength} = ${totalDistance} 米`);
      steps.push(`完全过桥时间 = ${totalDistance} ÷ ${speed} = ${crossTime} 秒`);
      steps.push(`完全在桥上距离 = 桥长 - 车长 = ${bridgeLength} - ${trainLength} = ${onBridgeDistance} 米`);
      steps.push(`完全在桥上时间 = ${onBridgeDistance} ÷ ${speed} = ${onBridgeTime} 秒`);
      summary = `火车完全过桥需要 ${crossTime} 秒，完全在桥上 ${onBridgeTime} 秒。`;
      break;
    }
    default: {
      steps.push(`这是 ${topic.name} 问题`);
      steps.push(`输入变量：${topic.interaction.inputs.map((v) => `${v}=${state[v]}`).join(', ')}`);
      steps.push(`根据公式进行计算`);
      summary = `完成 ${topic.name} 的计算。`;
    }
  }

  return { steps, summary };
}

export function analyzeMistake(userAnswer: MathState, correctAnswer: MathState): MistakeAnalysis {
  const errors: string[] = [];
  let errorType = 'unknown';

  Object.keys(correctAnswer).forEach((key) => {
    if (userAnswer[key] !== correctAnswer[key]) {
      errors.push(`${key}: 你的答案是 ${smartFormatNumber(userAnswer[key])}，正确答案是 ${smartFormatNumber(correctAnswer[key])}`);
    }
  });

  if (errors.length === 0) {
    return {
      errorType: 'correct',
      explanation: '你的答案完全正确！',
      correction: '',
      similarProblems: [],
    };
  }

  if (errors.length === 1) {
    errorType = 'single-error';
  } else {
    errorType = 'multiple-errors';
  }

  return {
    errorType,
    explanation: `发现 ${errors.length} 个错误：\n${errors.join('\n')}`,
    correction: '请仔细检查计算过程，注意运算符号和数值是否正确。',
    similarProblems: [],
  };
}
