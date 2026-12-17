"use client";

import { useState, useEffect } from 'react';
import { Topic } from '@/lib/topics';
import { MathState } from '@/core/mathEngine';
import { smartFormatNumber } from '@/core/formatter';
import { generateProblem, Problem } from '@/core/generator';
import { juniorDefMap } from '@/lib/junior-defs';
import { primaryDefMap } from '@/lib/primary-defs';

interface MathProblemPanelProps {
  topic: Topic;
  /** 当前输入参数（滑块/新题目都会改它） */
  state: MathState;
  /** 由同一份输入算出的派生量：答案数字只读这一份，保证四处同源 */
  calculatedState: MathState;
  onStateChange: (updates: Partial<MathState>) => void;
  onProblemChange?: (problem: Problem) => void;
}

const answerLabels: Record<string, string> = {
  A: '数 A',
  B: '数 B',
  small: '小数',
  large: '大数',
  time: '时间（小时）',
  gapCount: '间隔数',
  treesBoth: '两端都栽（棵）',
  treesOne: '只栽一端（棵）',
  area: '面积（平方米）',
  perimeter: '周长（米）',
  rabbit: '兔（只）',
  chicken: '鸡（只）',
  distance: '路程',
  speed: '速度',
  product: '积',
  quotient: '商',
  average: '平均数',
  unit: '每份数',
  newCount: '新数量',
  newTotal: '新总量',
  volume: '体积',
  surface: '表面积',
  diff: '年龄差',
  futureFatherAge: '爸爸未来年龄',
  futureChildAge: '孩子未来年龄',
  sumNumerator: '和的分子',
  sumDenominator: '和的分母',
  productNumerator: '积的分子',
  productDenominator: '积的分母',
  percent: '百分数',
  d: '外项 d',
  remainder: '余数',
};

const problemTemplates: Record<string, (problem: Problem) => string> = {
  'sum-difference': (p) => `两个数的和是${p.variables.S}，差是${p.variables.D}，求这两个数分别是多少？`,
  'sum-multiple': (p) => `两个数的和是${p.variables.sum}，大数是小数的${p.variables.multiple}倍，求这两个数？`,
  'difference-multiple': (p) => `两个数的差是${p.variables.diff}，大数是小数的${p.variables.multiple}倍，求这两个数？`,
  'multiplication': (p) => `计算 ${p.variables.A} × ${p.variables.B} 的结果是多少？`,
  'distance': (p) => `一辆汽车以每小时${p.variables.speed}公里的速度行驶了${p.variables.time}小时，行驶了多少公里？`,
  'meeting': (p) => `A、B两地相距${p.variables.distance}公里，甲车以${p.variables.speedA}公里/小时的速度从A地出发，乙车以${p.variables.speedB}公里/小时的速度从B地出发，两车相向而行，几小时后相遇？`,
  'chase': (p) => `慢车以${p.variables.slowSpeed}公里/小时行驶，快车以${p.variables.fastSpeed}公里/小时追赶，两车相距${p.variables.distance}公里，快车几小时能追上慢车？`,
  'area': (p) => `一个长方形的长是${p.variables.length}，宽是${p.variables.width}，它的面积和周长各是多少？`,
  'triangle-area': (p) => `一个三角形的底是${p.variables.base}，高是${p.variables.height}，它的面积是多少？`,
  'parallelogram': (p) => `一个平行四边形的底是${p.variables.base}，高是${p.variables.height}，它的面积是多少？`,
  'trapezoid-area': (p) => `一个梯形的上底是${p.variables.topBase}，下底是${p.variables.bottomBase}，高是${p.variables.height}，它的面积是多少？`,
  'volume': (p) => `一个长方体的长是${p.variables.length}，宽是${p.variables.width}，高是${p.variables.height}，它的体积和表面积各是多少？`,
  'average': (p) => `${p.variables.count}个数的总和是${p.variables.sum}，它们的平均数是多少？`,
  'normalization': (p) => `${p.variables.count}个物品共${p.variables.total}元，那么${p.variables.newCount}个物品需要多少钱？`,
  'summary': (p) => `每个物品${p.variables.unit}元，买${p.variables.count}个需要多少钱？如果每个物品变为${p.variables.newUnit}元，可以买多少个？`,
  'chicken-rabbit': (p) => `笼子里有鸡和兔共${p.variables.heads}个头，${p.variables.legs}条腿，问鸡和兔各有多少只？`,
  'age': (p) => `爸爸今年${p.variables.fatherAge}岁，儿子今年${p.variables.childAge}岁，${p.variables.yearsLater}年后爸爸多少岁？儿子多少岁？`,
  'tree-planting': (p) => `一条路长${p.variables.length}米，每隔${p.variables.interval}米种一棵树，两端都种需要多少棵树？`,
  'fraction': (p) => `计算分数 ${p.variables.numeratorA}/${p.variables.denominatorA} + ${p.variables.numeratorB}/${p.variables.denominatorB} 的结果？`,
  'percentage': (p) => `一个数的${p.variables.part}是${p.variables.whole}的百分之几？`,
  'ratio': (p) => `已知比例 a:b = c:d，其中a=${p.variables.a}，b=${p.variables.b}，c=${p.variables.c}，求d的值？`,
  'remainder': (p) => `有${p.variables.dividend}个苹果，每${p.variables.divisor}个装一袋，可以装几袋？还剩几个？`,
};

export function MathProblemPanel({ topic, state, calculatedState, onStateChange, onProblemChange }: MathProblemPanelProps) {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const generateNewProblem = async () => {
    setIsGenerating(true);
    await new Promise(resolve => setTimeout(resolve, 500));
    const newProblem = generateProblem(topic.id);
    setProblem(newProblem);
    setShowAnswer(false);
    
    const updates: Partial<MathState> = {};
    Object.entries(newProblem.variables).forEach(([key, value]) => {
      updates[key] = value;
    });
    onStateChange(updates);
    
    if (onProblemChange) {
      onProblemChange(newProblem);
    }
    
    setIsGenerating(false);
  };

  useEffect(() => {
    generateNewProblem();
  }, [topic.id]);

  // 题目文字永远由“当前输入参数”生成：拖滑块时题干数字同步变化
  const getQuestionText = () => {
    const jd = juniorDefMap[topic.id];
    if (jd) return jd.problem(state);
    const pjd = primaryDefMap[topic.id];
    if (pjd) return pjd.problem(state);
    const template = problemTemplates[topic.id];
    if (template) {
      const view: Problem = {
        ...(problem ?? {
          id: 'live',
          topicId: topic.id,
          question: '',
          variables: {},
          answer: {},
          difficulty: 'easy' as const,
        }),
        variables: { ...state },
      };
      return template(view);
    }
    return problem?.question ?? '';
  };

  // 答案同样从 calculatedState 实时取，和模型、解析保持同源
  const jdAns = juniorDefMap[topic.id] ?? primaryDefMap[topic.id];
  const answerEntries: [string, number][] = jdAns
    ? jdAns.answerKeys
        .filter((key) => typeof calculatedState[key] === 'number' && Number.isFinite(calculatedState[key]))
        .map((key) => [key, calculatedState[key]] as [string, number])
    : problem
    ? Object.keys(problem.answer).map((key) => {
        const live = calculatedState[key];
        const fallback = problem.answer[key];
        return [key, typeof live === 'number' && Number.isFinite(live) ? live : fallback];
      })
    : [];

  const handleSpeech = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      
      if (isPlaying) {
        setIsPlaying(false);
        return;
      }
      
      const text = getQuestionText();
      if (!text) return;
      
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'zh-CN';
      utterance.rate = 0.9;
      utterance.pitch = 1;
      
      utterance.onstart = () => {
        setIsPlaying(true);
      };
      
      utterance.onend = () => {
        setIsPlaying(false);
      };
      
      utterance.onerror = () => {
        setIsPlaying(false);
      };
      
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-5 h-full">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-8 h-8 rounded-md bg-primary-50 flex items-center justify-center">
          <svg className="w-4 h-4 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
          </svg>
        </div>
        <h2 className="text-base font-semibold text-gray-900">数学问题</h2>
        <button
          onClick={handleSpeech}
          className={`ml-auto w-9 h-9 flex items-center justify-center rounded-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-1 touch-target ${
            isPlaying 
              ? 'bg-red-500 text-white hover:bg-red-600 focus:ring-red-400' 
              : 'bg-primary-500 text-white hover:bg-primary-600 focus:ring-primary-400'
          }`}
          aria-label={isPlaying ? '停止播放' : '播放语音'}
        >
          {isPlaying ? (
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
            </svg>
          ) : (
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
            </svg>
          )}
        </button>
      </div>

      <button
        onClick={generateNewProblem}
        disabled={isGenerating}
        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 mb-4 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <svg className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
        {isGenerating ? '生成中...' : '生成新题目'}
      </button>

      {problem && (
        <div className="space-y-3">
          <div className="bg-primary-50 rounded-lg p-4">
            <div className="text-xs font-medium text-primary-600 mb-2 uppercase tracking-wide">题目描述</div>
            <p className="text-gray-700 leading-relaxed">{getQuestionText()}</p>
          </div>

          <button
            onClick={() => setShowAnswer(!showAnswer)}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gray-50 text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
          >
            {showAnswer ? '隐藏答案' : '查看答案'}
          </button>

          {showAnswer && (
            <div className="bg-green-50 rounded-lg p-4">
              <div className="text-xs font-medium text-green-600 mb-2 uppercase tracking-wide">参考答案</div>
              <div className="space-y-2">
                {answerEntries.map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between">
                    <span className="text-gray-600">{jdAns?.answerLabels[key] ?? answerLabels[key] ?? key}:</span>
                    <span className="font-semibold text-green-700">{smartFormatNumber(value)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}