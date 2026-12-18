export type Topic = {
  id: string;
  name: string;
  description: string;
  icon: string;
  grade: number[];
  
  model: {
    variables: string[];
    equations: string[];
  };
  
  visualization: {
    type: 'bar' | 'motion' | 'pie' | 'grid' | 'line' | 'area' | 'triangle' | 'trapezoid' | 'circle' | 'cube' | 'cylinder' | 'clock' | 'parallelogram' | 'remainder' | 'tree-planting';
  };
  
  interaction: {
    inputs: string[];
  };
  
  aiEnabled: boolean;
  /** 初中（北师大版六三制）：册次 7a/7b/8a/8b/9a/9b */
  book?: string;
  /** 初中：章节名 */
  chapter?: string;
  /** 初中：类型（数与代数 / 方程与不等式 / 图形与几何 / 函数 / 统计与概率） */
  category?: string;
};

// 初中母题（北师大版六三制，97 个）来自 lib/junior-defs.ts
import { juniorDefs } from './junior-defs';
import { primaryDefs } from './primary-defs';
import { PRIMARY_CURRICULUM, primaryChapterName, bookByCode } from './curriculum';

const juniorTopics: Topic[] = juniorDefs.map((d) => ({
  id: d.id,
  name: d.name,
  description: d.desc,
  icon: d.icon,
  grade: [d.grade],
  model: { variables: d.vars.map((v) => v.key), equations: d.equations },
  visualization: { type: 'bar' },
  interaction: { inputs: d.vars.map((v) => v.key) },
  aiEnabled: false,
  book: d.book,
  chapter: d.chapter,
  category: d.category,
}));

// 小学三~六年级新增母题（P0 16 + P1 15 + P2 8，共 39 个）来自 lib/primary-defs.ts
const primaryTopics: Topic[] = primaryDefs.map((d) => ({
  id: d.id,
  name: d.name,
  description: d.desc,
  icon: d.icon,
  grade: [d.grade],
  model: { variables: d.vars.map((v) => v.key), equations: d.equations },
  visualization: { type: 'bar' as const },
  interaction: { inputs: d.vars.map((v) => v.key) },
  aiEnabled: false,
  category: d.category,
}));

export const topics: Topic[] = [
  {
    id: 'sum-difference',
    name: '和差问题',
    description: '已知两个数的和与差，求这两个数分别是多少',
    icon: '📊',
    grade: [3, 4],
    category: '典型应用题',
    
    model: {
      variables: ['A', 'B', 'S', 'D'],
      equations: ['数 A + 数 B = 和', '数 A - 数 B = 差', '数 A = (和 + 差) ÷ 2', '数 B = (和 - 差) ÷ 2'],
    },
    
    visualization: {
      type: 'bar',
    },
    
    interaction: {
      inputs: ['S', 'D'],
    },
    
    aiEnabled: true,
  },
  {
    id: 'sum-multiple',
    name: '和倍问题',
    description: '已知两个数的和与倍数关系，求这两个数',
    icon: '🔢',
    grade: [3, 4],
    category: '典型应用题',
    
    model: {
      variables: ['small', 'large', 'sum', 'multiple'],
      equations: ['小数 + 大数 = 和', '大数 = 小数 × 倍数', '小数 = 和 ÷ (倍数 + 1)'],
    },
    
    visualization: {
      type: 'bar',
    },
    
    interaction: {
      inputs: ['sum', 'multiple'],
    },
    
    aiEnabled: true,
  },
  {
    id: 'difference-multiple',
    name: '差倍问题',
    description: '已知两个数的差与倍数关系，求这两个数',
    icon: '📈',
    grade: [3, 4],
    category: '典型应用题',
    
    model: {
      variables: ['small', 'large', 'diff', 'multiple'],
      equations: ['大数 - 小数 = 差', '大数 = 小数 × 倍数', '小数 = 差 ÷ (倍数 - 1)'],
    },
    
    visualization: {
      type: 'bar',
    },
    
    interaction: {
      inputs: ['diff', 'multiple'],
    },
    
    aiEnabled: true,
  },
  {
    id: 'multiplication',
    name: '倍数问题',
    description: '理解乘法的意义，掌握倍数关系的计算方法',
    icon: '✖️',
    grade: [3],
    category: '数与代数',
    
    model: {
      variables: ['A', 'B', 'product', 'quotient'],
      equations: ['数 A × 数 B = 积', '数 A ÷ 数 B = 商'],
    },
    
    visualization: {
      type: 'grid',
    },
    
    interaction: {
      inputs: ['A', 'B'],
    },
    
    aiEnabled: true,
  },
  {
    id: 'distance',
    name: '行程问题',
    description: '学习路程、速度、时间之间的关系',
    icon: '🚗',
    grade: [4, 5],
    category: '行程问题',
    
    model: {
      variables: ['speed', 'time', 'distance', 'avgSpeed'],
      equations: ['速度 × 时间 = 路程', '路程 ÷ 时间 = 速度', '路程 ÷ 速度 = 时间'],
    },
    
    visualization: {
      type: 'motion',
    },
    
    interaction: {
      inputs: ['speed', 'time'],
    },
    
    aiEnabled: true,
  },
  {
    id: 'meeting',
    name: '相遇问题',
    description: '两个物体相向而行，求相遇时间或路程',
    icon: '🤝',
    grade: [4, 6],
    category: '行程问题',
    
    model: {
      variables: ['speedA', 'speedB', 'distance', 'time'],
      equations: ['(速度A + 速度B) × 时间 = 路程', '时间 = 路程 ÷ (速度A + 速度B)'],
    },
    
    visualization: {
      type: 'motion',
    },
    
    interaction: {
      inputs: ['speedA', 'speedB', 'distance'],
    },
    
    aiEnabled: true,
  },
  {
    id: 'chase',
    name: '追及问题',
    description: '两个物体同向而行，求追及时间',
    icon: '🏃',
    grade: [4, 6],
    category: '行程问题',
    
    model: {
      variables: ['fastSpeed', 'slowSpeed', 'distance', 'time'],
      equations: ['(快速度 - 慢速度) × 时间 = 距离', '时间 = 距离 ÷ (快速度 - 慢速度)'],
    },
    
    visualization: {
      type: 'motion',
    },
    
    interaction: {
      inputs: ['fastSpeed', 'slowSpeed', 'distance'],
    },
    
    aiEnabled: true,
  },
  {
    id: 'area',
    name: '长方形面积',
    description: '掌握长方形和正方形的面积与周长计算',
    icon: '📐',
    grade: [3, 4],
    category: '图形与几何',
    
    model: {
      variables: ['length', 'width', 'area', 'perimeter'],
      equations: ['长 × 宽 = 面积', '周长 = 2 × (长 + 宽)'],
    },
    
    visualization: {
      type: 'grid',
    },
    
    interaction: {
      inputs: ['length', 'width'],
    },
    
    aiEnabled: true,
  },
  {
    id: 'triangle-area',
    name: '三角形面积',
    description: '掌握三角形的面积计算公式',
    icon: '🔺',
    grade: [5],
    category: '图形与几何',
    
    model: {
      variables: ['base', 'height', 'area'],
      equations: ['底 × 高 ÷ 2 = 面积'],
    },
    
    visualization: {
      type: 'triangle',
    },
    
    interaction: {
      inputs: ['base', 'height'],
    },
    
    aiEnabled: true,
  },
  {
    id: 'trapezoid-area',
    name: '梯形面积',
    description: '掌握梯形的面积计算公式',
    icon: '⬜',
    grade: [5],
    category: '图形与几何',
    
    model: {
      variables: ['topBase', 'bottomBase', 'height', 'area'],
      equations: ['(上底 + 下底) × 高 ÷ 2 = 面积'],
    },
    
    visualization: {
      type: 'trapezoid',
    },
    
    interaction: {
      inputs: ['topBase', 'bottomBase', 'height'],
    },
    
    aiEnabled: true,
  },
  {
    id: 'volume',
    name: '长方体体积',
    description: '掌握长方体和正方体的体积计算',
    icon: '📦',
    grade: [5],
    category: '图形与几何',
    
    model: {
      variables: ['length', 'width', 'height', 'volume', 'surface'],
      equations: ['长 × 宽 × 高 = 体积', '2 × (长×宽 + 长×高 + 宽×高) = 表面积'],
    },
    
    visualization: {
      type: 'grid',
    },
    
    interaction: {
      inputs: ['length', 'width', 'height'],
    },
    
    aiEnabled: true,
  },
  {
    id: 'average',
    name: '平均数问题',
    description: '掌握平均数的计算方法和应用',
    icon: '⚖️',
    grade: [4],
    category: '典型应用题',
    
    model: {
      variables: ['sum', 'count', 'average'],
      equations: ['平均数 = 总数 ÷ 个数', '总数 = 平均数 × 个数'],
    },
    
    visualization: {
      type: 'bar',
    },
    
    interaction: {
      inputs: ['sum', 'count'],
    },
    
    aiEnabled: true,
  },
  {
    id: 'normalization',
    name: '归一问题',
    description: '先求出单一量，再求总量或数量',
    icon: '🎯',
    grade: [4],
    category: '数与代数',
    
    model: {
      variables: ['total', 'count', 'unit', 'newCount', 'newTotal'],
      equations: ['单一量 = 总量 ÷ 数量', '新总量 = 单一量 × 新数量'],
    },
    
    visualization: {
      type: 'bar',
    },
    
    interaction: {
      inputs: ['total', 'count', 'newCount'],
    },
    
    aiEnabled: true,
  },
  {
    id: 'summary',
    name: '归总问题',
    description: '先求出总量，再根据新条件求解',
    icon: '📊',
    grade: [4],
    category: '数与代数',
    
    model: {
      variables: ['unit', 'count', 'total', 'newUnit', 'newCount'],
      equations: ['总量 = 单一量 × 数量', '新数量 = 总量 ÷ 新单一量'],
    },
    
    visualization: {
      type: 'bar',
    },
    
    interaction: {
      inputs: ['unit', 'count', 'newUnit'],
    },
    
    aiEnabled: true,
  },
  {
    id: 'chicken-rabbit',
    name: '鸡兔同笼',
    description: '经典的假设法应用题',
    icon: '🐔',
    grade: [4, 5],
    category: '典型应用题',
    
    model: {
      variables: ['heads', 'legs', 'chicken', 'rabbit'],
      equations: ['鸡 + 兔 = 总头数', '2×鸡 + 4×兔 = 总腿数'],
    },
    
    visualization: {
      type: 'pie',
    },
    
    interaction: {
      inputs: ['heads', 'legs'],
    },
    
    aiEnabled: true,
  },
  {
    id: 'age',
    name: '年龄问题',
    description: '年龄差不变的应用题',
    icon: '👨👦',
    grade: [4, 5],
    category: '典型应用题',
    
    model: {
      variables: ['fatherAge', 'childAge', 'diff', 'yearsLater', 'futureFatherAge', 'futureChildAge'],
      equations: ['父亲年龄 - 孩子年龄 = 年龄差', '年龄差永远不变'],
    },
    
    visualization: {
      type: 'line',
    },
    
    interaction: {
      inputs: ['fatherAge', 'childAge', 'yearsLater'],
    },
    
    aiEnabled: true,
  },
  {
    id: 'tree-planting',
    name: '植树问题',
    description: '直线和封闭图形的植树规律',
    icon: '🌳',
    grade: [5],
    category: '典型应用题',
    
    model: {
      variables: ['length', 'interval', 'gapCount', 'treesBoth', 'treesOne', 'treesClosed'],
      equations: ['两端都栽：棵数 = 间隔数 + 1', '一端栽：棵数 = 间隔数', '封闭图形：棵数 = 间隔数'],
    },
    
    visualization: {
      type: 'tree-planting',
    },
    
    interaction: {
      inputs: ['length', 'interval'],
    },
    
    aiEnabled: true,
  },
  {
    id: 'fraction',
    name: '分数问题',
    description: '掌握分数的加减乘除运算',
    icon: '🔤',
    grade: [5, 6],
    category: '数与代数',
    
    model: {
      variables: ['numeratorA', 'denominatorA', 'numeratorB', 'denominatorB', 'sumNumerator', 'sumDenominator', 'productNumerator', 'productDenominator'],
      equations: ['分数 A + 分数 B = 和', '分数 A × 分数 B = 积'],
    },
    
    visualization: {
      type: 'pie',
    },
    
    interaction: {
      inputs: ['numeratorA', 'denominatorA', 'numeratorB', 'denominatorB'],
    },
    
    aiEnabled: true,
  },
  {
    id: 'percentage',
    name: '百分数问题',
    description: '掌握百分数的计算和应用',
    icon: '💯',
    grade: [6],
    category: '数与代数',
    
    model: {
      variables: ['part', 'whole', 'percent'],
      equations: ['百分数 = 部分量 ÷ 总量', '部分量 = 总量 × 百分数'],
    },
    
    visualization: {
      type: 'pie',
    },
    
    interaction: {
      inputs: ['part', 'whole'],
    },
    
    aiEnabled: true,
  },
  {
    id: 'ratio',
    name: '比例问题',
    description: '理解比例的意义和基本性质',
    icon: '⚖️',
    grade: [6],
    category: '数与代数',
    
    model: {
      variables: ['a', 'b', 'c', 'd'],
      equations: ['a : b = c : d', '内项积 = 外项积', 'ad = bc'],
    },
    
    visualization: {
      type: 'bar',
    },
    
    interaction: {
      inputs: ['a', 'b', 'c'],
    },
    
    aiEnabled: true,
  },
  {
    id: 'remainder',
    name: '余数问题',
    description: '掌握有余数除法的性质',
    icon: '📝',
    grade: [3, 4],
    category: '数与代数',
    
    model: {
      variables: ['dividend', 'divisor', 'quotient', 'remainder'],
      equations: ['被除数 = 除数 × 商 + 余数', '余数 < 除数'],
    },
    
    visualization: {
      type: 'remainder',
    },
    
    interaction: {
      inputs: ['dividend', 'divisor'],
    },
    
    aiEnabled: true,
  },
  {
    id: 'square',
    name: '正方形面积',
    description: '掌握正方形的面积与周长计算',
    icon: '⬜',
    grade: [3, 4],
    category: '图形与几何',
    
    model: {
      variables: ['side', 'area', 'perimeter'],
      equations: ['边长 × 边长 = 面积', '周长 = 4 × 边长'],
    },
    
    visualization: {
      type: 'grid',
    },
    
    interaction: {
      inputs: ['side'],
    },
    
    aiEnabled: true,
  },
  {
    id: 'parallelogram',
    name: '平行四边形面积',
    description: '掌握平行四边形的面积计算',
    icon: '▱',
    grade: [5],
    category: '图形与几何',
    
    model: {
      variables: ['base', 'height', 'area'],
      equations: ['底 × 高 = 面积'],
    },
    
    visualization: {
      type: 'parallelogram',
    },
    
    interaction: {
      inputs: ['base', 'height'],
    },
    
    aiEnabled: true,
  },
  {
    id: 'circle',
    name: '圆形面积',
    description: '掌握圆的面积和周长计算',
    icon: '⭕',
    grade: [6],
    category: '图形与几何',
    
    model: {
      variables: ['radius', 'diameter', 'area', 'circumference'],
      equations: ['直径 = 2 × 半径', '周长 = 2π × 半径', '面积 = π × 半径²'],
    },
    
    visualization: {
      type: 'circle',
    },
    
    interaction: {
      inputs: ['radius'],
    },
    
    aiEnabled: true,
  },
  {
    id: 'cube',
    name: '正方体体积',
    description: '掌握正方体的体积和表面积计算',
    icon: '🎲',
    grade: [5],
    category: '图形与几何',
    
    model: {
      variables: ['side', 'volume', 'surface'],
      equations: ['体积 = 边长 × 边长 × 边长', '表面积 = 6 × 边长²'],
    },
    
    visualization: {
      type: 'cube',
    },
    
    interaction: {
      inputs: ['side'],
    },
    
    aiEnabled: true,
  },
  {
    id: 'combined-shape',
    name: '组合图形面积',
    description: '掌握组合图形的面积计算方法',
    icon: '🔷',
    grade: [5, 6],
    category: '图形与几何',
    
    model: {
      variables: ['length', 'width', 'squareSide', 'area'],
      equations: ['长方形面积 + 正方形面积 = 组合图形面积'],
    },
    
    visualization: {
      type: 'area',
    },
    
    interaction: {
      inputs: ['length', 'width', 'squareSide'],
    },
    
    aiEnabled: true,
  },
  {
    id: 'cylinder',
    name: '圆柱体体积',
    description: '掌握圆柱体的体积和表面积计算',
    icon: '🥫',
    grade: [6],
    category: '图形与几何',
    
    model: {
      variables: ['radius', 'height', 'volume', 'surface'],
      equations: ['底面积 = π × 半径²', '体积 = 底面积 × 高', '表面积 = 2πr² + 2πrh'],
    },
    
    visualization: {
      type: 'cylinder',
    },
    
    interaction: {
      inputs: ['radius', 'height'],
    },
    
    aiEnabled: true,
  },
  {
    id: 'profit-loss',
    name: '盈亏问题',
    description: '已知两次分配的盈亏情况，求分配人数和物品数量',
    icon: '💰',
    grade: [4, 5],
    category: '典型应用题',
    
    model: {
      variables: ['people', 'item', 'profit', 'loss', 'unit'],
      equations: ['人数 = (盈 + 亏) ÷ 两次分配差', '物品数 = 人数 × 每人分 + 盈'],
    },
    
    visualization: {
      type: 'bar',
    },
    
    interaction: {
      inputs: ['profit', 'loss', 'unit'],
    },
    
    aiEnabled: true,
  },
  {
    id: 'reduction',
    name: '还原问题',
    description: '从结果反向推算原来的数量',
    icon: '🔄',
    grade: [4, 5],
    category: '典型应用题',
    
    model: {
      variables: ['original', 'result', 'add', 'subtract', 'multiply', 'divide'],
      equations: ['结果 = ((原数 + 加 - 减) × 乘) ÷ 除', '原数 = (结果 × 除 ÷ 乘) - 加 + 减'],
    },
    
    visualization: {
      type: 'line',
    },
    
    interaction: {
      inputs: ['result', 'add', 'subtract', 'multiply', 'divide'],
    },
    
    aiEnabled: true,
  },
  {
    id: 'share',
    name: '份数问题',
    description: '已知总数量和份数，求每份数量或份数',
    icon: '📦',
    grade: [3, 4],
    category: '数与代数',
    
    model: {
      variables: ['total', 'share', 'count'],
      equations: ['每份数 = 总数 ÷ 份数', '份数 = 总数 ÷ 每份数'],
    },
    
    visualization: {
      type: 'grid',
    },
    
    interaction: {
      inputs: ['total', 'share'],
    },
    
    aiEnabled: true,
  },
  {
    id: 'inclusion-exclusion',
    name: '容斥原理',
    description: '计算两个或多个集合的并集元素个数',
    icon: '🔢',
    grade: [3, 5],
    category: '典型应用题',
    
    model: {
      variables: ['setA', 'setB', 'both', 'total'],
      equations: ['总人数 = A + B - 既A又B', '既A又B = A + B - 总人数'],
    },
    
    visualization: {
      type: 'pie',
    },
    
    interaction: {
      inputs: ['setA', 'setB', 'both'],
    },
    
    aiEnabled: true,
  },
  {
    id: 'drawer',
    name: '抽屉原理',
    description: '理解抽屉原理的基本概念和应用',
    icon: '🗄️',
    grade: [6],
    category: '典型应用题',
    
    model: {
      variables: ['objects', 'drawers', 'minimum'],
      equations: ['至少数 = 物体数 ÷ 抽屉数（进一法取整）'],
    },
    
    visualization: {
      type: 'bar',
    },
    
    interaction: {
      inputs: ['objects', 'drawers'],
    },
    
    aiEnabled: true,
  },
  {
    id: 'boat-stream',
    name: '流水行船问题',
    description: '掌握顺流和逆流航行的速度计算',
    icon: '⛵',
    grade: [5, 6],
    category: '行程问题',
    
    model: {
      variables: ['boatSpeed', 'streamSpeed', 'downTime', 'upTime', 'distance'],
      equations: ['顺流速度 = 船速 + 水流速度', '逆流速度 = 船速 - 水流速度', '路程 = 速度 × 时间'],
    },
    
    visualization: {
      type: 'motion',
    },
    
    interaction: {
      inputs: ['boatSpeed', 'streamSpeed', 'distance'],
    },
    
    aiEnabled: true,
  },
  {
    id: 'train-bridge',
    name: '火车过桥问题',
    description: '掌握火车完全过桥和完全在桥上的时间计算',
    icon: '🚂',
    grade: [5, 6],
    category: '行程问题',
    
    model: {
      variables: ['speed', 'trainLength', 'bridgeLength', 'totalDistance', 'crossTime', 'onBridgeTime'],
      equations: ['完全过桥距离 = 车长 + 桥长', '完全过桥时间 = (车长 + 桥长) ÷ 速度', '完全在桥上距离 = 桥长 - 车长', '完全在桥上时间 = (桥长 - 车长) ÷ 速度'],
    },
    
    visualization: {
      type: 'motion',
    },
    
    interaction: {
      inputs: ['speed', 'trainLength', 'bridgeLength'],
    },
    
    aiEnabled: true,
  },
  {
    id: 'clock',
    name: '钟表问题',
    description: '掌握钟表上时针和分针的夹角计算',
    icon: '⏰',
    grade: [4, 6],
    category: '计数与趣味',
    
    model: {
      variables: ['hour', 'minute', 'angle'],
      equations: ['时针角度 = (时 + 分/60) × 30°', '分针角度 = 分 × 6°', '夹角 = |时针角度 - 分针角度|'],
    },
    
    visualization: {
      type: 'clock',
    },
    
    interaction: {
      inputs: ['hour', 'minute'],
    },
    
    aiEnabled: true,
  },
  {
    id: 'matrix',
    name: '方阵问题',
    description: '掌握方阵的人数和层数计算',
    icon: '🧱',
    grade: [4, 5],
    category: '计数与趣味',
    
    model: {
      variables: ['side', 'total', 'layer', 'layerCount'],
      equations: ['总人数 = 边长 × 边长', '外层人数 = (边长 - 1) × 4', '相邻两层差 = 8'],
    },
    
    visualization: {
      type: 'grid',
    },
    
    interaction: {
      inputs: ['side'],
    },
    
    aiEnabled: true,
  },
  {
    id: 'project',
    name: '工程问题',
    description: '掌握工作效率、工作时间和工作量的关系',
    icon: '👷',
    grade: [6],
    category: '典型应用题',
    
    model: {
      variables: ['workA', 'workB', 'timeA', 'timeB', 'togetherTime'],
      equations: ['工作效率 = 工作量 ÷ 工作时间', '合作时间 = 总工作量 ÷ (效率A + 效率B)'],
    },
    
    visualization: {
      type: 'bar',
    },
    
    interaction: {
      inputs: ['timeA', 'timeB'],
    },
    
    aiEnabled: true,
  },
];

// 追加初中 97 个母题
topics.push(...juniorTopics);
// 追加上面新增的 39 个小学母题
topics.push(...primaryTopics);

// 小学 76 个母题统一补上 册次 / 章节，并把年级收敛为「主年级」单值（见 lib/curriculum.ts）
for (const t of topics) {
  if (t.book && t.chapter) continue;
  const c = PRIMARY_CURRICULUM[t.id];
  if (!c) continue;
  const [book, unit] = c;
  t.book = book;
  t.chapter = primaryChapterName(book, unit);
  const info = bookByCode(book);
  if (info) t.grade = [info.grade];
}

export function getTopicById(id: string): Topic | undefined {
  return topics.find((topic) => topic.id === id);
}

export function getTopicsByGrade(grade: number): Topic[] {
  return topics.filter((topic) => topic.grade.includes(grade));
}
