"use client";

import { useState } from 'react';
import { Topic } from '@/lib/topics';
import { MathState } from '@/core/mathEngine';
import { smartFormatNumber } from '@/core/formatter';
import { explainStep, generateProblem, analyzeMistake, Problem, MistakeAnalysis } from '@/core/generator';

interface TabbedExplainPanelProps {
  topic: Topic;
  state: MathState;
}

const variableLabels: Record<string, string> = {
  A: '数 A',
  B: '数 B',
  S: '和',
  D: '差',
  sum: '和',
  multiple: '倍数',
  diff: '差/年龄差',
  small: '小数',
  large: '大数',
  product: '积',
  quotient: '商',
  speed: '速度',
  time: '时间',
  distance: '路程',
  avgSpeed: '平均速度',
  speedA: '速度 A',
  speedB: '速度 B',
  fastSpeed: '快车速度',
  slowSpeed: '慢车速度',
  length: '长',
  width: '宽',
  height: '高',
  base: '底',
  topBase: '上底',
  bottomBase: '下底',
  area: '面积',
  perimeter: '周长',
  volume: '体积',
  surface: '表面积',
  count: '个数',
  total: '总量',
  unit: '单一量',
  average: '平均数',
  newCount: '新数量',
  newUnit: '新单一量',
  newTotal: '新总量',
  heads: '总头数',
  legs: '总腿数',
  chicken: '鸡',
  rabbit: '兔',
  fatherAge: '父亲年龄',
  childAge: '孩子年龄',
  yearsLater: '过几年',
  futureFatherAge: '父亲未来年龄',
  futureChildAge: '孩子未来年龄',
  interval: '间隔',
  gapCount: '间隔数',
  treesBoth: '两端都栽',
  treesOne: '一端栽',
  treesClosed: '封闭图形',
  numeratorA: '分子 A',
  denominatorA: '分母 A',
  numeratorB: '分子 B',
  denominatorB: '分母 B',
  sumNumerator: '和分子',
  sumDenominator: '和分母',
  productNumerator: '积分子',
  productDenominator: '积分母',
  result: '结果',
  part: '部分量',
  whole: '总量',
  percent: '百分数',
  a: '比例项 a',
  b: '比例项 b',
  c: '比例项 c',
  d: '比例项 d',
  dividend: '被除数',
  divisor: '除数',
  remainder: '余数',
};

type TabType = 'math-model' | 'ai-explain' | 'practice';

export function TabbedExplainPanel({ topic, state }: TabbedExplainPanelProps) {
  const [activeTab, setActiveTab] = useState<TabType>('math-model');
  const [explanation, setExplanation] = useState<string[]>([]);
  const [isExplaining, setIsExplaining] = useState(false);
  const [generatedProblem, setGeneratedProblem] = useState<Problem | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [answer1, setAnswer1] = useState<string>('');
  const [answer2, setAnswer2] = useState<string>('');
  const [analysis1, setAnalysis1] = useState<MistakeAnalysis | null>(null);
  const [analysis2, setAnalysis2] = useState<MistakeAnalysis | null>(null);
  const [submitted1, setSubmitted1] = useState(false);
  const [submitted2, setSubmitted2] = useState(false);

  const tabs: { id: TabType; label: string; icon: string; color: string }[] = [
    { id: 'math-model', label: '公式推导', icon: '📐', color: 'from-cyan-500 to-blue-500' },
    { id: 'ai-explain', label: 'AI讲解', icon: '🤖', color: 'from-purple-500 to-pink-500' },
    { id: 'practice', label: '变式练习', icon: '📝', color: 'from-green-500 to-emerald-500' },
  ];

  const handleExplain = async () => {
    setIsExplaining(true);
    await new Promise((resolve) => setTimeout(resolve, 500));
    const result = explainStep(state, topic.id);
    setExplanation(result.steps);
    setIsExplaining(false);
  };

  const handleGenerateProblem = async () => {
    setIsGenerating(true);
    await new Promise((resolve) => setTimeout(resolve, 800));
    const problem = generateProblem(topic.id);
    setGeneratedProblem(problem);
    setAnswer1('');
    setAnswer2('');
    setAnalysis1(null);
    setAnalysis2(null);
    setSubmitted1(false);
    setSubmitted2(false);
    setIsGenerating(false);
  };

  const handleClearProblem = () => {
    setGeneratedProblem(null);
    setAnswer1('');
    setAnswer2('');
    setAnalysis1(null);
    setAnalysis2(null);
    setSubmitted1(false);
    setSubmitted2(false);
  };

  const handleSubmitAnswer1 = () => {
    if (!generatedProblem) return;
    
    const answerKeys = Object.keys(generatedProblem.answer);
    if (answerKeys.length === 0) return;
    
    const key1 = answerKeys[0];
    const userAnswer: MathState = {};
    userAnswer[key1] = parseFloat(answer1) || 0;
    
    const result = analyzeMistake(userAnswer, generatedProblem.answer);
    setAnalysis1(result);
    setSubmitted1(true);
  };

  const handleSubmitAnswer2 = () => {
    if (!generatedProblem) return;
    
    const answerKeys = Object.keys(generatedProblem.answer);
    if (answerKeys.length < 2) return;
    
    const key2 = answerKeys[1];
    const userAnswer: MathState = {};
    userAnswer[key2] = parseFloat(answer2) || 0;
    
    const result = analyzeMistake(userAnswer, generatedProblem.answer);
    setAnalysis2(result);
    setSubmitted2(true);
  };

  const handleResetAnswers = () => {
    setAnswer1('');
    setAnswer2('');
    setAnalysis1(null);
    setAnalysis2(null);
    setSubmitted1(false);
    setSubmitted2(false);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="flex border-b border-gray-100">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-medium transition-all relative ${
              activeTab === tab.id
                ? 'text-gray-800 bg-gray-50'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50/50'
            }`}
          >
            <span>{tab.icon}</span>
            {tab.label}
            {activeTab === tab.id && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r opacity-80" style={{ backgroundImage: `linear-gradient(to right, var(--tw-gradient-stops))`, '--tw-gradient-from': '#06b6d4', '--tw-gradient-to': '#3b82f6' } as React.CSSProperties} />
            )}
          </button>
        ))}
      </div>

      <div className="p-6">
        {activeTab === 'math-model' && (
          <div className="space-y-4 animate-fade-in">
            <div className="bg-gradient-to-br from-cyan-50 to-blue-50 rounded-lg p-4">
              <h3 className="text-sm font-medium text-cyan-700 mb-2 flex items-center gap-2">
                <span>📐</span> 公式
              </h3>
              <div className="space-y-2">
                {topic.model.equations.map((equation, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 px-3 py-2 bg-white/60 rounded-lg"
                  >
                    <span className="w-6 h-6 rounded-full bg-cyan-200 text-cyan-800 text-xs flex items-center justify-center font-medium">
                      {index + 1}
                    </span>
                    <span className="font-mono text-gray-700">{equation}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg p-4">
              <h3 className="text-sm font-medium text-gray-600 mb-2 flex items-center gap-2">
                <span>🔢</span> 变量值
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {topic.model.variables.map((varName) => (
                  <div
                    key={varName}
                    className={`flex items-center justify-between px-3 py-2 rounded-lg ${
                      topic.interaction.inputs.includes(varName)
                        ? 'bg-blue-50 text-blue-700'
                        : 'bg-white text-gray-700'
                    }`}
                  >
                    <span className="font-mono font-semibold text-xs">{variableLabels[varName] || varName}</span>
                    <span className="font-mono font-bold">{smartFormatNumber(state[varName])}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg p-4">
              <h3 className="text-sm font-medium text-gray-600 mb-2 flex items-center gap-2">
                <span>💡</span> 模型解释
              </h3>
              <p className="text-sm text-gray-500 leading-relaxed">
                {topic.description}
              </p>
            </div>
          </div>
        )}

        {activeTab === 'ai-explain' && (
          <div className="space-y-4 animate-fade-in">
            <button
              onClick={handleExplain}
              disabled={isExplaining}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-purple-500/20"
            >
              <svg className={`w-5 h-5 ${isExplaining ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {isExplaining ? '讲解中...' : '开始 AI 讲解'}
            </button>

            {explanation.length > 0 && (
              <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg p-4">
                <h3 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
                  <span>💡</span> 解题思路
                </h3>
                <div className="space-y-3">
                  {explanation.map((step, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 bg-white/60 rounded-lg">
                      <span className="w-6 h-6 rounded-full bg-purple-100 text-purple-600 text-xs flex items-center justify-center flex-shrink-0 mt-0.5 font-bold">
                        {index + 1}
                      </span>
                      <p className="text-sm text-gray-600 leading-relaxed">{step}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {explanation.length === 0 && (
              <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg p-6 text-center">
                <div className="text-4xl mb-3">🤔</div>
                <p className="text-sm text-gray-500">点击上方按钮获取 AI 讲解</p>
                <p className="text-xs text-gray-400 mt-2">AI 将一步步讲解解题过程</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'practice' && (
          <div className="space-y-4 animate-fade-in">
            <button
              onClick={handleGenerateProblem}
              disabled={isGenerating}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg hover:from-green-600 hover:to-emerald-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-green-500/20"
            >
              <svg className={`w-5 h-5 ${isGenerating ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
              {isGenerating ? '出题中...' : '生成变式题'}
            </button>

            {generatedProblem && (
              <div className="space-y-4">
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-medium text-green-700 flex items-center gap-2">
                      <span>📝</span> 变式练习
                    </h3>
                    <button
                      onClick={handleClearProblem}
                      className="text-xs text-gray-400 hover:text-gray-600 px-2 py-1 hover:bg-gray-100 rounded transition-colors"
                    >
                      关闭
                    </button>
                  </div>
                  <p className="text-gray-700 mb-4 leading-relaxed">{generatedProblem.question}</p>
                  <div className="bg-white rounded-lg p-3">
                    <div className="text-xs text-gray-500 mb-2">已知条件</div>
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(generatedProblem.variables).map(([key, value]) => (
                        <span
                          key={key}
                          className="px-3 py-1.5 bg-green-100 text-green-700 text-xs font-medium rounded-full"
                        >
                          {key}: {value}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-4 mt-4">
                    <div className="bg-white/80 rounded-xl p-4 border-2 transition-all" style={{ borderColor: submitted1 && analysis1?.errorType === 'correct' ? '#22c55e' : submitted1 && analysis1?.errorType !== 'correct' ? '#ef4444' : '#e5e7eb' }}>
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-sm" style={{ backgroundColor: '#3b82f6' }}>
                          1
                        </div>
                        <span className="text-sm font-bold text-gray-700">
                          {Object.keys(generatedProblem.answer).length > 0 ? `${Object.keys(generatedProblem.answer)[0]} = ?` : '答案一'}
                        </span>
                        {submitted1 && (
                          <span className={`ml-auto text-xs font-bold px-2 py-1 rounded-full ${
                            analysis1?.errorType === 'correct' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                          }`}>
                            {analysis1?.errorType === 'correct' ? '✓ 正确' : '✗ 错误'}
                          </span>
                        )}
                      </div>
                      <input
                        type="text"
                        value={answer1}
                        onChange={(e) => {
                          setAnswer1(e.target.value);
                          if (submitted1) {
                            setSubmitted1(false);
                            setAnalysis1(null);
                          }
                        }}
                        className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 text-lg font-mono"
                        placeholder={`输入${Object.keys(generatedProblem.answer).length > 0 ? Object.keys(generatedProblem.answer)[0] : ''}的值`}
                      />
                      {!submitted1 ? (
                        <button
                          onClick={handleSubmitAnswer1}
                          disabled={!answer1.trim()}
                          className="mt-3 w-full py-2 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          提交答案
                        </button>
                      ) : (
                        <div className={`mt-3 p-3 rounded-lg text-sm ${
                          analysis1?.errorType === 'correct' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                        }`}>
                          {analysis1?.explanation}
                        </div>
                      )}
                    </div>

                    {Object.keys(generatedProblem.answer).length > 1 && (
                      <div className="bg-white/80 rounded-xl p-4 border-2 transition-all" style={{ borderColor: submitted2 && analysis2?.errorType === 'correct' ? '#22c55e' : submitted2 && analysis2?.errorType !== 'correct' ? '#ef4444' : '#e5e7eb' }}>
                        <div className="flex items-center gap-2 mb-3">
                          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-sm" style={{ backgroundColor: '#22c55e' }}>
                            2
                          </div>
                          <span className="text-sm font-bold text-gray-700">
                            {Object.keys(generatedProblem.answer).length > 1 ? `${Object.keys(generatedProblem.answer)[1]} = ?` : '答案二'}
                          </span>
                          {submitted2 && (
                            <span className={`ml-auto text-xs font-bold px-2 py-1 rounded-full ${
                              analysis2?.errorType === 'correct' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                            }`}>
                              {analysis2?.errorType === 'correct' ? '✓ 正确' : '✗ 错误'}
                            </span>
                          )}
                        </div>
                        <input
                          type="text"
                          value={answer2}
                          onChange={(e) => {
                            setAnswer2(e.target.value);
                            if (submitted2) {
                              setSubmitted2(false);
                              setAnalysis2(null);
                            }
                          }}
                          className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100 text-lg font-mono"
                          placeholder={`输入${Object.keys(generatedProblem.answer).length > 1 ? Object.keys(generatedProblem.answer)[1] : ''}的值`}
                        />
                        {!submitted2 ? (
                          <button
                            onClick={handleSubmitAnswer2}
                            disabled={!answer2.trim()}
                            className="mt-3 w-full py-2 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            提交答案
                          </button>
                        ) : (
                          <div className={`mt-3 p-3 rounded-lg text-sm ${
                            analysis2?.errorType === 'correct' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                          }`}>
                            {analysis2?.explanation}
                          </div>
                        )}
                      </div>
                    )}

                    {(submitted1 || submitted2) && (
                      <button
                        onClick={handleResetAnswers}
                        className="w-full py-2 border-2 border-gray-200 text-gray-600 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                      >
                        重新答题
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {!generatedProblem && (
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg p-6 text-center">
                <div className="text-4xl mb-3">📚</div>
                <p className="text-sm text-gray-500">点击上方按钮生成变式练习题</p>
                <p className="text-xs text-gray-400 mt-2">通过练习加深对知识点的理解</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}