"use client";

import { useState, useMemo, useRef } from 'react';
import { recordAttempt } from '@/lib/client';
import { topics } from '@/lib/topics';
import { generateProblem, analyzeMistake, Problem, MistakeAnalysis } from '@/core/generator';
import { MathState } from '@/core/mathEngine';

type Category = {
  id: string;
  name: string;
  color: string;
  bgColor: string;
};

/** 题目短哈希：同一道生成题（题干 + 答案相同）得到同一个 id，用来避免同一题重复计打卡 */
function shortHash(str: string): string {
  let h = 5381;
  for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

const categories: Category[] = [
  { id: 'all', name: '全部', color: 'text-primary-600', bgColor: 'bg-primary-50' },
  { id: 'arithmetic', name: '算术问题', color: 'text-blue-600', bgColor: 'bg-blue-50' },
  { id: 'distance', name: '行程问题', color: 'text-green-600', bgColor: 'bg-green-50' },
  { id: 'geometry', name: '几何问题', color: 'text-purple-600', bgColor: 'bg-purple-50' },
  { id: 'application', name: '应用问题', color: 'text-orange-600', bgColor: 'bg-orange-50' },
  { id: 'fraction', name: '分数百分比', color: 'text-pink-600', bgColor: 'bg-pink-50' },
];

const gradeLabels: Record<number, string> = {
  3: '三年级',
  4: '四年级',
  5: '五年级',
  6: '六年级',
};

const getTopicCategory = (topicId: string): string => {
  const arithmeticTopics = ['sum-difference', 'sum-multiple', 'difference-multiple', 'multiplication', 'remainder', 'average', 'normalization', 'summary'];
  const distanceTopics = ['distance', 'meeting', 'chase'];
  const geometryTopics = ['area', 'triangle-area', 'trapezoid-area', 'volume'];
  const applicationTopics = ['chicken-rabbit', 'age', 'tree-planting'];
  const fractionTopics = ['fraction', 'percentage', 'ratio'];
  
  if (arithmeticTopics.includes(topicId)) return 'arithmetic';
  if (distanceTopics.includes(topicId)) return 'distance';
  if (geometryTopics.includes(topicId)) return 'geometry';
  if (applicationTopics.includes(topicId)) return 'application';
  if (fractionTopics.includes(topicId)) return 'fraction';
  return 'all';
};

export default function PracticePage() {
  const [selectedTopic, setSelectedTopic] = useState<string>(topics[0].id);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedGrade, setSelectedGrade] = useState<number | null>(null);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [userAnswer, setUserAnswer] = useState<MathState>({});
  const [analysis, setAnalysis] = useState<MistakeAnalysis | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [score, setScore] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const lastRecordedRef = useRef('');

  const filteredTopics = useMemo(() => {
    return topics.filter(topic => {
      const matchesCategory = selectedCategory === 'all' || getTopicCategory(topic.id) === selectedCategory;
      const matchesGrade = selectedGrade === null || topic.grade.includes(selectedGrade);
      return matchesCategory && matchesGrade;
    });
  }, [selectedCategory, selectedGrade]);

  const handleGenerateProblem = async () => {
    setIsGenerating(true);
    await new Promise((resolve) => setTimeout(resolve, 800));
    const newProblem = generateProblem(selectedTopic);
    setProblem(newProblem);
    setUserAnswer({});
    setAnalysis(null);
    setIsGenerating(false);
  };

  const handleSubmitAnswer = () => {
    if (!problem) return;
    
    const result = analyzeMistake(userAnswer, problem.answer);
    setAnalysis(result);
    setTotalQuestions((prev) => prev + 1);
    
    if (result.errorType === 'correct') {
      setScore((prev) => prev + 1);
    }
    const key = `${problem.topicId}:${problem.question}`;
    if (lastRecordedRef.current !== key) {
      lastRecordedRef.current = key;
      recordAttempt({
        qid: `math:${problem.topicId}:${shortHash(`${problem.question}|${JSON.stringify(problem.answer)}`)}`,
        module: 'math',
        correct: result.errorType === 'correct',
        subject: 'math',
        unit: topics.find((t) => t.id === problem.topicId)?.name || problem.topicId,
      });
    }
  };

  const handleInputChange = (key: string, value: string) => {
    const numValue = parseFloat(value);
    setUserAnswer((prev) => ({
      ...prev,
      [key]: isNaN(numValue) ? 0 : numValue,
    }));
  };

  const topic = topics.find((t) => t.id === selectedTopic);

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 py-3 sm:py-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="w-9 h-9 sm:w-10 sm:h-10 bg-primary-600 rounded-lg flex items-center justify-center text-white text-lg sm:text-xl font-bold">
                M
              </div>
              <div>
                <h1 className="text-lg sm:text-xl font-bold text-gray-900">AI 练习</h1>
                <p className="text-xs text-gray-500">智能练习，高效学习</p>
              </div>
            </div>
            
            <div className="flex items-center gap-1.5 sm:gap-4 flex-wrap">
              <div className="flex items-center gap-1 sm:gap-2 bg-yellow-50 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full border border-yellow-200">
                <span className="text-yellow-600">★</span>
                <span className="text-xs sm:text-sm font-bold text-yellow-700">{score}</span>
                <span className="text-[11px] sm:text-xs text-yellow-600">正确</span>
              </div>
              <div className="flex items-center gap-1 sm:gap-2 bg-gray-50 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full border border-gray-200">
                <span className="text-gray-500">✎</span>
                <span className="text-xs sm:text-sm font-bold text-gray-700">{totalQuestions}</span>
                <span className="text-[11px] sm:text-xs text-gray-600">总题数</span>
              </div>
              {totalQuestions > 0 && (
                <div className="flex items-center gap-1 sm:gap-2 bg-green-50 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full border border-green-200">
                  <span className="text-green-600">◎</span>
                  <span className="text-xs sm:text-sm font-bold text-green-700">{Math.round((score / totalQuestions) * 100)}%</span>
                  <span className="text-[11px] sm:text-xs text-green-600">正确率</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6">
        <div className="flex gap-6">
          <aside className="hidden lg:block w-[30%] flex-shrink-0">
            <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-5 sticky top-24">
              <div className="mb-5">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">选择年级</h3>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setSelectedGrade(null)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                      selectedGrade === null
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    全部
                  </button>
                  {[3, 4, 5, 6].map(grade => (
                    <button
                      key={grade}
                      onClick={() => setSelectedGrade(grade)}
                      className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                        selectedGrade === grade
                          ? 'bg-primary-600 text-white'
                          : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      {gradeLabels[grade]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-5">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">题目分类</h3>
                <div className="space-y-2">
                  {categories.map(category => (
                    <button
                      key={category.id}
                      onClick={() => setSelectedCategory(category.id)}
                      className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                        selectedCategory === category.id
                          ? `${category.bgColor} ${category.color} border border-current`
                          : 'bg-gray-50 text-gray-600 hover:bg-gray-100 border border-transparent'
                      }`}
                    >
                      <span>{category.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-3">选择母题</h3>
                <div className="space-y-2 max-h-80 overflow-y-auto pr-2 custom-scrollbar">
                  {filteredTopics.map((t, index) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        setSelectedTopic(t.id);
                        setProblem(null);
                        setAnalysis(null);
                      }}
                      className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-all ${
                        selectedTopic === t.id
                          ? 'bg-primary-600 text-white'
                          : 'bg-gray-50 text-gray-600 hover:bg-primary-50 hover:text-primary-600'
                      }`}
                      style={{
                        animation: `fadeIn 0.3s ease-out ${index * 0.05}s both`,
                      }}
                    >
                      <span className="text-lg">{t.name.charAt(0)}</span>
                      <div className="flex-1 text-left">
                        <div className="font-medium">{t.name}</div>
                        <div className="text-xs opacity-70">
                          {t.grade.map(g => gradeLabels[g]).join(' ')}
                        </div>
                      </div>
                    </button>
                  ))}
                  {filteredTopics.length === 0 && (
                    <div className="text-center py-6 text-gray-400">
                      <div className="text-sm">没有找到符合条件的题目</div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </aside>

          <section className="flex-1">
            <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-xl p-3.5 sm:p-5 text-white mb-4 sm:mb-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 flex-shrink-0 bg-white/10 rounded-lg flex items-center justify-center text-lg sm:text-xl font-bold">
                    {topic?.name.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-base sm:text-lg font-bold">{topic?.name}</h2>
                    <p className="text-white/80 text-xs sm:text-sm break-anywhere">{topic?.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  {topic?.grade.map(g => (
                    <span key={g} className="px-2.5 py-1 bg-white/10 rounded-full text-xs font-medium">
                      {gradeLabels[g]}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-3.5 sm:p-5 mb-4 sm:mb-5">
              <button
                onClick={handleGenerateProblem}
                disabled={isGenerating}
                className="w-full flex items-center justify-center gap-3 px-8 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg className={`w-5 h-5 ${isGenerating ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                <span className="font-semibold">{isGenerating ? '正在生成题目...' : '生成新题目'}</span>
              </button>
              
              <div className="lg:hidden mt-4 pt-4 border-t border-gray-100">
                <div className="flex gap-2 flex-wrap mb-3">
                  <span className="text-xs text-gray-500">年级:</span>
                  {[3, 4, 5, 6].map(grade => (
                    <button
                      key={grade}
                      onClick={() => setSelectedGrade(grade)}
                      className={`px-2 py-1 rounded-md text-xs font-medium transition-all ${
                        selectedGrade === grade
                          ? 'bg-primary-600 text-white'
                          : 'bg-gray-50 text-gray-600'
                      }`}
                    >
                      {grade}年级
                    </button>
                  ))}
                </div>
                <select
                  value={selectedTopic}
                  onChange={(e) => setSelectedTopic(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  {topics.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {problem && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-3.5 sm:p-5 mb-4 sm:mb-5">
                <div className="flex items-center gap-3 mb-4">
                  <span className="px-3 py-1.5 bg-primary-50 text-primary-700 text-sm font-semibold rounded-lg">
                    {topic?.name}
                  </span>
                  <span className={`px-3 py-1.5 text-sm font-semibold rounded-lg ${
                    problem.difficulty === 'easy' ? 'bg-green-50 text-green-700' :
                    problem.difficulty === 'medium' ? 'bg-yellow-50 text-yellow-700' :
                    'bg-red-50 text-red-700'
                  }`}>
                    {problem.difficulty === 'easy' ? '简单' : problem.difficulty === 'medium' ? '中等' : '困难'}
                  </span>
                </div>
                
                <div className="bg-primary-50 rounded-lg p-4 mb-5">
                  <p className="text-base font-medium text-gray-800 leading-relaxed">{problem.question}</p>
                </div>
                
                <div className="space-y-3">
                  {Object.entries(problem.answer).map(([key, value]) => {
                    if (problem.variables[key]) return null;
                    return (
                      <div key={key} className="flex items-center gap-3">
                        <label className="w-24 text-sm font-semibold text-gray-700">{key} =</label>
                        <input
                          type="number"
                          value={userAnswer[key] ?? ''}
                          onChange={(e) => handleInputChange(key, e.target.value)}
                          className="flex-1 px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-base transition-all"
                          placeholder="输入答案"
                        />
                      </div>
                    );
                  })}
                </div>
                
                <button
                  onClick={handleSubmitAnswer}
                  className="mt-5 w-full flex items-center justify-center gap-3 px-8 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="font-semibold">提交答案</span>
                </button>
              </div>
            )}

            {analysis && (
              <div className={`rounded-lg p-3.5 sm:p-5 ${analysis.errorType === 'correct' ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
                <div className="flex items-center gap-3 mb-4">
                  {analysis.errorType === 'correct' ? (
                    <>
                      <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                        <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-green-800">回答正确！</h3>
                        <p className="text-sm text-green-600">继续保持！</p>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                        <svg className="w-6 h-6 text-red-600" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-red-800">答案有误</h3>
                        <p className="text-sm text-red-600">别灰心，再试一次！</p>
                      </div>
                    </>
                  )}
                </div>
                
                <div className="space-y-3">
                  <div className="bg-white rounded-lg p-4">
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">解析说明</h4>
                    <p className="text-gray-600 text-sm leading-relaxed">{analysis.explanation}</p>
                  </div>
                  {analysis.correction && (
                    <div className="bg-white rounded-lg p-4">
                      <h4 className="text-sm font-semibold text-gray-700 mb-2">提示</h4>
                      <p className="text-gray-600 text-sm leading-relaxed">{analysis.correction}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {!problem && !analysis && (
              <div className="bg-gray-50 rounded-lg p-10 text-center border border-gray-100">
                <h3 className="text-base font-semibold text-gray-700 mb-2">准备好开始练习了吗？</h3>
                <p className="text-sm text-gray-500">点击上方按钮生成题目，开始你的数学之旅！</p>
              </div>
            )}
          </section>
        </div>
      </main>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateX(-10px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f5f9;
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
      `}</style>
    </div>
  );
}