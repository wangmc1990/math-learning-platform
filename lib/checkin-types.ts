/**
 * 每日打卡 + 星星奖励：前后端共用的类型与规则常量（纯数据，不依赖 node 模块）
 *
 * 规则（与家长确认的方案一致，奖励内容按“实际的”调整）：
 * - 作业量叠加档：当天做满 7 题 → +1 星；做到 14 题 → 再 +1 星；做到 21 题 → 再 +1 星（综合学科 + 数学练习都算）
 * - 开窍：当天有 1 个数学母题走到分步演示最后一步（首次开窍）→ +2 星 / 母题
 * - 错题重做：错题重做并答对 → +1 星 / 题，每天上限 2 题
 * - 一组全对：单组 ≥ 8 题且全对 → +1 星，每天 1 次
 * - 连续打卡 7 天 / 30 天 → 一次性 +5 / +20 星（连续奖励不计入每日 8 星上限）
 * - 每天星星上限 8 颗；同一天同一题重复作答只算 1 题
 * - 日期按北京时间（UTC+8）换天
 * - 星星兑换奖励需家长在「家长看板」确认，孩子端不能自行兑换
 */

export const CHECKIN_RULES = {
  /** 作业量叠加档：7 题 +1 星、14 题再 +1 星、21 题再 +1 星（叠加，最多 3 星） */
  tiers: [7, 14, 21],
  /** 每天星星上限（作业量 3 + 开窍 + 错题重做 + 一组全对；连续奖励另计） */
  dailyCap: 8,
  kaiqiaoStars: 2,
  redoCap: 2,
  perfectMin: 8,
  streakBonuses: [
    { days: 7, stars: 5 },
    { days: 30, stars: 20 },
  ],
  /** 连续打卡的里程碑目标（展示用） */
  goals: { streakMonth: 21 },
};

/** 基础打卡门槛 = 作业量第一档 */
export const BASE_Q = CHECKIN_RULES.tiers[0];

export type StarItem = { key: string; label: string; stars: number };

export type CheckinDaySummary = {
  date: string;
  /** 当天做过的不同题目数（同一题重复作答只算 1 题） */
  q: number;
  /** 当天作答总次数（含重复） */
  total: number;
  correct: number;
  accuracy: number;
  /** 基础打卡是否完成（≥5 题；被家长豁免也算亮灯） */
  checked: boolean;
  /** 满勤是否达成 */
  full: boolean;
  /** 当天获得的星星（已按每日上限截断） */
  stars: number;
  /** 当天各项得分明细（未截断） */
  raw: StarItem[];
  capped: boolean;
  exempt: boolean;
};

export type CheckinWeekDay = {
  date: string;
  /** 0=周一 … 6=周日 */
  weekday: number;
  label: string;
  checked: boolean;
  stars: number;
  exempt: boolean;
  future: boolean;
  isToday: boolean;
};

export type CheckinLedger = { at: string; stars: number; label: string };

export type CheckinSummary = {
  today: string;
  todayStatus: CheckinDaySummary;
  /** 当前可用星星（累计获得 − 已兑换） */
  balance: number;
  earned: number;
  spent: number;
  /** 连续打卡天数（含豁免/补签） */
  streak: number;
  week: CheckinWeekDay[];
  weekStars: number;
  bonuses: Array<{ milestone: number; date: string; stars: number }>;
  ledger: CheckinLedger[];
  kaiqiaoCount: number;
  topicTotal: number;
};

export type CheckinEventDetail = {
  checkin: CheckinSummary;
  justCompleted?: boolean;
  newAwards?: StarItem[];
};

export type Reward = { id: string; label: string; stars: number; note?: string };

/** 默认奖励：实际、可兑现（家长可在家长看板里自行增删改） */
export const DEFAULT_REWARDS: Reward[] = [
  { id: 'r_cash10', label: '零花钱 10 元', stars: 15, note: '或等值文具 / 零食自选' },
  { id: 'r_money25', label: '零花钱 25 元', stars: 30, note: '或一本想要的书（30 元内）' },
  { id: 'r_outing', label: '周末半天外出（电影 / 场馆 / 游乐场任选）', stars: 60, note: '约 100 元内，具体家长定' },
];

/** 家长看板：一个孩子的概览 */
export type FamilyChild = {
  id: string;
  username: string;
  nickname: string;
  createdAt: string;
  checkin: CheckinSummary;
  stats: {
    total: number;
    correct: number;
    accuracy: number;
    days: number;
    streak: number;
    today: number;
    bySubject: Record<string, { total: number; correct: number }>;
  };
  kaiqiaoCount: number;
  juniorKaiqiaoCount: number;
  juniorTotal: number;
  topicTotal: number;
  wrongCount: number;
  wrong: Array<{ id: string; subject: string; unit: string; stem: string; count: number; lastAt: string }>;
  weakUnits: Array<{ subject: string; grade: string; term: string; unit: string; total: number; correct: number; accuracy: number }>;
  recent: Array<{ at: string; module: string; subject: string; unit: string; correct: boolean; stem?: string }>;
  goals: {
    streakMonth: { target: number; current: number; done: boolean };
    kaiqiaoAll: { done: boolean };
    juniorAll: { done: boolean };
    wrongZero: { done: boolean };
  };
};
