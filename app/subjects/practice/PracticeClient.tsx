'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Question,
  SingleQuestion,
  ShortQuestion,
  SUBJECT_META,
  Subject,
  questionToSpeech,
  subjectLabel,
  gradeLabel,
} from '@/lib/questions';
import {
  addWrong,
  isFavorite,
  readAutoNext,
  readAutoRead,
  readFavorites,
  readWrong,
  recordAttempt,
  claimPerfectGroup,
  removeWrong,
  saveLastConfig,
  saveAutoNext,
  saveAutoRead,
  speakText,
  stopSpeaking,
  toggleFavorite,
  ttsAvailable,
} from '@/lib/client';

type Mode = 'random' | 'order' | 'fav' | 'wrong';

type Config = {
  subject: string;
  grade: string;
  term: string;
  unit: string;
  type: string;
  mode: Mode;
  count: number;
};

const MODE_LABEL: Record<Mode, string> = {
  random: '随机练习 · 循环出题',
  order: '顺序练习',
  fav: '收藏夹练习',
  wrong: '错题重练',
};

function storageIds(cfg: Config): string[] {
  if (cfg.mode === 'fav') {
    return readFavorites()
      .filter(
        (f) =>
          (!cfg.subject || f.subject === cfg.subject) &&
          (!cfg.grade || String(f.grade) === cfg.grade) &&
          (!cfg.term || f.term === cfg.term)
      )
      .map((f) => f.id);
  }
  if (cfg.mode === 'wrong') {
    return Object.values(readWrong())
      .filter(
        (w) =>
          (!cfg.subject || w.subject === cfg.subject) &&
          (!cfg.grade || String(w.grade) === cfg.grade) &&
          (!cfg.term || w.term === cfg.term)
      )
      .map((w) => w.id);
  }
  return [];
}

async function requestQuestions(
  cfg: Config,
  opts: { exclude?: string[]; offset?: number }
): Promise<{ questions: Question[]; nextOffset: number; wrapped: boolean }> {
  const qs = new URLSearchParams();
  qs.set('count', String(cfg.count));
  if (cfg.mode === 'fav' || cfg.mode === 'wrong') {
    const ids = storageIds(cfg);
    if (ids.length === 0) return { questions: [], nextOffset: 0, wrapped: false };
    qs.set('ids', ids.join(','));
    qs.set('mode', 'random');
  } else {
    if (cfg.subject) qs.set('subject', cfg.subject);
    if (cfg.grade) qs.set('grade', cfg.grade);
    if (cfg.term) qs.set('term', cfg.term);
    if (cfg.unit) qs.set('unit', cfg.unit);
    if (cfg.type && cfg.type !== 'all') qs.set('type', cfg.type);
    qs.set('mode', cfg.mode === 'order' ? 'order' : 'random');
    if (cfg.mode === 'order') qs.set('offset', String(opts.offset || 0));
    if (opts.exclude && opts.exclude.length) qs.set('exclude', opts.exclude.join(','));
  }
  const res = await fetch('/api/questions?' + qs.toString(), { cache: 'no-store' });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const data = await res.json();
  return {
    questions: (data.questions || []) as Question[],
    nextOffset: Number(data.nextOffset) || 0,
    wrapped: Boolean(data.wrapped),
  };
}

export default function PracticeClient() {
  const searchParams = useSearchParams();
  const [config, setConfig] = useState<Config | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [emptyMsg, setEmptyMsg] = useState<string | null>(null);
  const [idx, setIdx] = useState(0);
  const [results, setResults] = useState<Record<string, boolean>>({});
  const [finished, setFinished] = useState(false);
  const [round, setRound] = useState(1);
  const [autoRead, setAutoRead] = useState(false);
  const [autoNext, setAutoNext] = useState(false);
  const [tts, setTts] = useState(false);
  const [wrongCount, setWrongCount] = useState(0);

  const seenRef = useRef<string[]>([]);
  const offsetRef = useRef(0);
  const roundRef = useRef(0);
  const nextSetRef = useRef<() => void>(() => {});
  const perfectClaimedRef = useRef(false);

  const startRound = async (cfg: Config, opts: { exclude?: string[]; offset?: number } = {}) => {
    setLoading(true);
    setError(null);
    setEmptyMsg(null);
    try {
      const data = await requestQuestions(cfg, opts);
      if (data.questions.length === 0) {
        setQuestions([]);
        setEmptyMsg(
          cfg.mode === 'fav'
            ? '还没有收藏的题目。去综合学科里点题目右上角的 ☆ 收藏吧。'
            : cfg.mode === 'wrong'
            ? '错题本是空的，太棒了！'
            : '这个范围暂时还没有题目，更多题目正在补充中。'
        );
        setLoading(false);
        setFinished(false);
        return;
      }
      offsetRef.current = data.nextOffset;
      roundRef.current += 1;
      setRound(roundRef.current);
      setQuestions(data.questions);
      setIdx(0);
      setResults({});
      setFinished(false);
      perfectClaimedRef.current = false;
      saveLastConfig({
        subject: cfg.subject,
        grade: cfg.grade,
        term: cfg.term,
        unit: cfg.unit,
        type: cfg.type,
        mode: cfg.mode,
        count: cfg.count,
      });
      setLoading(false);
      if (typeof window !== 'undefined') window.scrollTo({ top: 0 });
    } catch (e) {
      console.error(e);
      setError('题目加载失败，请检查网络后重试。');
      setLoading(false);
    }
  };

  const spKey = searchParams.toString();

  useEffect(() => {
    setTts(ttsAvailable());
    setAutoRead(readAutoRead());
    setAutoNext(readAutoNext());
    setWrongCount(Object.keys(readWrong()).length);
  }, []);

  // 路由参数变化（例如结算页点“重练错题”同一路由切换 mode）时重新开局
  useEffect(() => {
    const sp = new URLSearchParams(spKey);
    const rawMode = sp.get('mode') || 'random';
    const mode: Mode = (['random', 'order', 'fav', 'wrong'] as Mode[]).includes(rawMode as Mode)
      ? (rawMode as Mode)
      : 'random';
    const cfg: Config = {
      subject: sp.get('subject') || '',
      grade: sp.get('grade') || '',
      term: sp.get('term') || '',
      unit: sp.get('unit') || '',
      type: sp.get('type') || 'all',
      mode,
      count: Math.min(Math.max(parseInt(sp.get('count') || '10', 10) || 10, 1), 50),
    };
    seenRef.current = [];
    offsetRef.current = 0;
    roundRef.current = 0;
    setConfig(cfg);
    startRound(cfg);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spKey]);

  const nextSet = async () => {
    if (!config) return;
    stopSpeaking();
    const lastIds = questions.map((q) => q.id);
    seenRef.current = Array.from(new Set([...seenRef.current, ...lastIds])).slice(-30);
    await startRound(config, { exclude: seenRef.current, offset: offsetRef.current });
  };
  nextSetRef.current = nextSet;

  useEffect(() => {
    if (!finished || !autoNext) return;
    const t = setTimeout(() => nextSetRef.current(), 3000);
    return () => clearTimeout(t);
  }, [finished, autoNext]);

  const handleAnswered = (q: Question, correct: boolean, firstTry: boolean) => {
    const wasWrong = Boolean(readWrong()[q.id]);
    setResults((prev) => ({ ...prev, [q.id]: correct }));
    if (correct) {
      if (firstTry) removeWrong(q.id);
    } else {
      addWrong(q);
    }
    recordAttempt({
      qid: q.id,
      module: 'subject',
      correct,
      subject: q.subject,
      grade: q.grade,
      term: q.term,
      unit: q.unit,
      wasWrong: correct && wasWrong,
    });
    setWrongCount(Object.keys(readWrong()).length);
  };

  const goNext = () => {
    stopSpeaking();
    if (idx < questions.length - 1) {
      setIdx((i) => i + 1);
      if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      // 一组 ≥8 题全对：当天 +1 星（每天 1 次）
      const groupSize = questions.length;
      const allRight = groupSize >= 8 && questions.every((q) => results[q.id] === true);
      if (allRight && !perfectClaimedRef.current) {
        perfectClaimedRef.current = true;
        claimPerfectGroup();
      }
      setFinished(true);
      if (typeof window !== 'undefined') window.scrollTo({ top: 0 });
    }
  };

  const toggleAutoRead = () => {
    const v = !autoRead;
    setAutoRead(v);
    saveAutoRead(v);
    if (!v) stopSpeaking();
  };

  const toggleAutoNext = () => {
    const v = !autoNext;
    setAutoNext(v);
    saveAutoNext(v);
  };

  const answeredCount = Object.keys(results).length;
  const correctCount = Object.values(results).filter(Boolean).length;
  const accuracy = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;

  const subjectMeta = config?.subject ? SUBJECT_META[config.subject as Subject] : undefined;

  const titleParts: string[] = [];
  if (config?.subject) titleParts.push(subjectLabel(config.subject));
  if (config?.grade) titleParts.push(gradeLabel(config.grade));
  if (config?.term) titleParts.push(`${config.term}册`);

  const wrongQuestions = useMemo(
    () => questions.filter((q) => results[q.id] === false),
    [questions, results]
  );

  return (
    <div className="max-w-3xl mx-auto px-3 sm:px-6 py-3 sm:py-6">
      {/* 顶部栏 */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="min-w-0">
          <Link href="/subjects" className="text-sm text-primary-600 hover:underline">
            ← 返回综合学科
          </Link>
          <h1 className="text-base sm:text-xl font-bold text-gray-900 mt-1 break-anywhere">
            {titleParts.length > 0 ? titleParts.join(' · ') : '综合学科练习'}
            {config && <span className="text-gray-400 font-normal"> · {MODE_LABEL[config.mode]}</span>}
          </h1>
          {config?.unit && <div className="text-xs text-gray-500 mt-0.5">{config.unit}</div>}
        </div>
        <div className="flex items-center gap-3">
          {tts ? (
            <label className="flex items-center gap-1.5 text-sm text-gray-600 cursor-pointer select-none min-h-[40px]">
              <input
                type="checkbox"
                checked={autoRead}
                onChange={toggleAutoRead}
                className="rounded border-gray-300"
              />
              自动朗读题目
            </label>
          ) : (
            <span className="text-xs text-gray-400">当前浏览器不支持语音朗读</span>
          )}
        </div>
      </div>

      {/* 进度 */}
      {!loading && !error && !emptyMsg && questions.length > 0 && !finished && (
        <div className="sticky top-14 z-30 -mx-3 px-3 pt-2 pb-2.5 -mt-2 mb-2 bg-slate-50/95 backdrop-blur border-b border-slate-200/70 sm:static sm:mx-0 sm:px-0 sm:pt-0 sm:pb-0 sm:mt-0 sm:mb-4 sm:bg-transparent sm:border-0">
          <div className="flex items-center justify-between text-xs sm:text-sm text-gray-500 mb-1">
            <span>
              第 {round} 组 · 第 {idx + 1} / {questions.length} 题
            </span>
            <span>
              已答 {answeredCount} 题 · 答对 {correctCount}
            </span>
          </div>
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-primary-500 rounded-full transition-all duration-300"
              style={{ width: `${((idx + (results[questions[idx]?.id] !== undefined ? 1 : 0)) / questions.length) * 100}%` }}
            />
          </div>
        </div>
      )}

      {loading && (
        <div className="bg-white rounded-xl border border-gray-100 p-10 text-center text-gray-500">
          正在加载题目…
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
          <div className="text-red-700 mb-3">{error}</div>
          <button
            type="button"
            onClick={() => config && startRound(config, { exclude: seenRef.current, offset: offsetRef.current })}
            className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700"
          >
            重新加载
          </button>
        </div>
      )}

      {!loading && !error && emptyMsg && (
        <div className="bg-white rounded-xl border border-gray-100 p-10 text-center">
          <p className="text-gray-600 mb-4">{emptyMsg}</p>
          <Link
            href="/subjects"
            className="inline-block px-4 py-2 rounded-lg bg-primary-600 text-white text-sm font-medium hover:bg-primary-700"
          >
            去综合学科选题
          </Link>
        </div>
      )}

      {/* 当前题目 */}
      {!loading && !error && !finished && questions.length > 0 && questions[idx] && (
        <QuestionCard
          key={`${round}-${questions[idx].id}`}
          q={questions[idx]}
          index={idx}
          total={questions.length}
          isLast={idx === questions.length - 1}
          autoRead={autoRead}
          tts={tts}
          onAnswered={handleAnswered}
          onNext={goNext}
        />
      )}

      {/* 结算 */}
      {!loading && !error && finished && (
        <div className="bg-white rounded-xl border border-gray-100 p-4 sm:p-6">
          <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-1">第 {round} 组成绩</h2>
          <div className="flex items-end flex-wrap gap-3 mt-3">
            <span className="text-3xl sm:text-4xl font-bold text-primary-600">
              {correctCount} / {answeredCount}
            </span>
            <span className="text-gray-500 mb-1">正确率 {accuracy}%</span>
          </div>
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden mt-4">
            <div
              className={`h-full rounded-full ${
                accuracy >= 80 ? 'bg-emerald-500' : accuracy >= 60 ? 'bg-amber-500' : 'bg-red-500'
              }`}
              style={{ width: `${accuracy}%` }}
            />
          </div>

          {wrongQuestions.length > 0 ? (
            <div className="mt-5">
              <h3 className="text-sm font-semibold text-gray-900 mb-2">
                本组错题（{wrongQuestions.length} 题，已记入错题本）
              </h3>
              <ul className="space-y-2 break-anywhere">
                {wrongQuestions.map((q) => (
                  <li key={q.id} className="text-sm text-gray-700 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                    <span className="text-xs text-gray-500 mr-1">
                      {subjectLabel(q.subject)} {gradeLabel(q.grade)}{q.term} · {q.type === 'single' ? '选择' : '问答'}
                    </span>
                    {q.stem}
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="mt-5 text-sm text-emerald-600">全部答对，太棒了！</p>
          )}

          <div className="mt-6 flex flex-col sm:flex-row flex-wrap gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={nextSet}
              className="w-full sm:w-auto min-h-[48px] px-5 py-2.5 rounded-lg bg-primary-600 text-white font-medium hover:bg-primary-700 transition-colors"
            >
              再来一组（循环）
            </button>
            {wrongCount > 0 && (
              <Link
                href="/subjects/practice?mode=wrong&count=20"
                className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-amber-50 text-amber-700 font-medium hover:bg-amber-100 transition-colors"
              >
                重练错题（{wrongCount}）
              </Link>
            )}
            <Link
              href="/subjects"
              className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-gray-50 text-gray-600 font-medium hover:bg-gray-100 transition-colors"
            >
              返回综合学科
            </Link>
          </div>

          <label className="mt-5 flex items-center gap-2 text-sm text-gray-600 cursor-pointer select-none min-h-[40px]">
            <input type="checkbox" checked={autoNext} onChange={toggleAutoNext} className="rounded border-gray-300" />
            结算后自动开始下一组（3 秒）
          </label>
          {autoNext && (
            <p className="text-xs text-gray-400 mt-1">3 秒后自动出下一组，点上面任意按钮可手动开始。</p>
          )}
        </div>
      )}
    </div>
  );
}

/* ======================= 单题卡片 ======================= */

type CardProps = {
  q: Question;
  index: number;
  total: number;
  isLast: boolean;
  autoRead: boolean;
  tts: boolean;
  onAnswered: (q: Question, correct: boolean, firstTry: boolean) => void;
  onNext: () => void;
};

function QuestionCard({ q, index, total, isLast, autoRead, tts, onAnswered, onNext }: CardProps) {
  const [hintCount, setHintCount] = useState(0);
  const [fav, setFav] = useState(false);

  useEffect(() => {
    setFav(isFavorite(q.id));
    if (autoRead && tts) speakText(questionToSpeech(q));
    return () => {
      stopSpeaking();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q.id]);

  const sm = SUBJECT_META[q.subject] || SUBJECT_META.history;
  const hints = q.hints || [];
  const canHint = hintCount < hints.length;

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3.5 sm:p-6">
      {/* 题头 */}
      <div className="flex items-start justify-between gap-2 sm:gap-3 mb-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`text-xs px-2 py-0.5 rounded-full ${sm.badge}`}>
            {sm.icon} {sm.label}
          </span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
            {gradeLabel(q.grade)}{q.term}册
          </span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-primary-50 text-primary-700">
            {q.type === 'single' ? '选择题' : '问答题'}
          </span>
          <span className="text-xs text-gray-400">难度 {'★'.repeat(Math.max(1, q.difficulty || 1))}</span>
        </div>
        <div className="flex items-center gap-1 flex-shrink-0">
          {tts && (
            <button
              type="button"
              onClick={() => speakText(questionToSpeech(q))}
              aria-label="朗读题目"
              title="朗读题目"
              className="w-11 h-11 rounded-lg hover:bg-gray-100 flex items-center justify-center text-gray-500 text-lg"
            >
              🔊
            </button>
          )}
          <button
            type="button"
            onClick={() => setFav(toggleFavorite(q))}
            aria-pressed={fav}
            aria-label={fav ? '取消收藏' : '收藏本题'}
            className={`px-2.5 h-11 min-w-[44px] rounded-lg text-sm font-medium transition-colors ${
              fav ? 'bg-amber-50 text-amber-700' : 'text-gray-500 hover:bg-gray-100'
            }`}
          >
            <span className="sm:hidden">{fav ? '★' : '☆'}</span><span className="hidden sm:inline">{fav ? '★ 已收藏' : '☆ 收藏'}</span>
          </button>
        </div>
      </div>

      {/* 题干 */}
      <div className="text-[15px] sm:text-lg text-gray-900 leading-relaxed font-medium break-anywhere">{q.stem}</div>
      <div className="text-xs text-gray-400 mt-1.5">第 {index + 1} / {total} 题</div>

      {q.type === 'single' ? (
        <SingleBody
          q={q}
          hintCount={hintCount}
          canHint={canHint}
          onHint={() => setHintCount((c) => Math.min(c + 1, hints.length))}
          onAnswered={onAnswered}
          isLast={isLast}
          onNext={onNext}
          tts={tts}
        />
      ) : (
        <ShortBody
          q={q}
          hintCount={hintCount}
          canHint={canHint}
          onHint={() => setHintCount((c) => Math.min(c + 1, hints.length))}
          onAnswered={onAnswered}
          isLast={isLast}
          onNext={onNext}
          tts={tts}
        />
      )}

      {/* 提示区 */}
      {hintCount > 0 && (
        <div className="mt-4 space-y-2">
          {hints.slice(0, hintCount).map((h, i) => (
            <div key={i} className="rounded-lg bg-amber-50 border border-amber-100 text-amber-900 text-sm px-3 py-2">
              <span className="font-medium mr-1">提示 {i + 1}：</span>
              {h}
            </div>
          ))}
        </div>
      )}

      {canHint && (
        <button
          type="button"
          onClick={() => setHintCount((c) => Math.min(c + 1, hints.length))}
          className="mt-4 w-full sm:w-auto min-h-[44px] px-4 inline-flex items-center justify-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50/70 text-sm text-amber-800 hover:bg-amber-100 font-medium"
        >
          💡 给点提示（还有 {hints.length - hintCount} 条）
        </button>
      )}
    </div>
  );
}

/* ---------- 选择题 ---------- */

function SingleBody({
  q,
  hintCount,
  canHint,
  onHint,
  onAnswered,
  isLast,
  onNext,
  tts,
}: {
  q: SingleQuestion;
  hintCount: number;
  canHint: boolean;
  onHint: () => void;
  onAnswered: (q: Question, correct: boolean, firstTry: boolean) => void;
  isLast: boolean;
  onNext: () => void;
  tts: boolean;
}) {
  const [wrongPicks, setWrongPicks] = useState<string[]>([]);
  const [revealed, setRevealed] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  const options = Object.keys(q.options).sort();

  const pick = (opt: string) => {
    if (revealed) return;
    if (opt === q.answer) {
      const firstTry = wrongPicks.length === 0;
      setIsCorrect(true);
      setRevealed(true);
      onAnswered(q, true, firstTry);
    } else {
      const wp = [...wrongPicks, opt];
      setWrongPicks(wp);
      if (wp.length >= 2) {
        setIsCorrect(false);
        setRevealed(true);
        onAnswered(q, false, false);
      } else if (canHint) {
        onHint();
      }
    }
  };

  const explanationSpeech = useMemo(() => {
    const parts: string[] = [];
    parts.push(`正确答案是 ${q.answer}。`);
    if (q.reasoning?.length) parts.push('解题思路：' + q.reasoning.join(' '));
    if (q.optionAnalysis) {
      parts.push(
        '选项分析：' +
          Object.keys(q.optionAnalysis)
            .sort()
            .map((k) => `${k}，${q.optionAnalysis![k]}`)
            .join(' ')
      );
    }
    parts.push(`知识点：${q.knowledgePoint}。`);
    return parts.join(' ');
  }, [q]);

  const explainText = (opt: string) => q.optionAnalysis?.[opt];

  return (
    <>
      <div className="mt-4 space-y-2.5">
        {options.map((opt) => {
          const isWrongPick = wrongPicks.includes(opt);
          const isAnswer = revealed && opt === q.answer;
          const dim = revealed && !isAnswer && !isWrongPick;
          let cls = 'border-gray-200 hover:border-primary-400 hover:bg-primary-50';
          if (isAnswer) cls = 'border-emerald-500 bg-emerald-50 text-emerald-900';
          else if (isWrongPick) cls = 'border-red-300 bg-red-50 text-red-900';
          else if (dim) cls = 'border-gray-100 text-gray-400';
          return (
            <button
              key={opt}
              type="button"
              disabled={revealed || isWrongPick}
              onClick={() => pick(opt)}
              className={`w-full text-left rounded-lg border-2 px-3 sm:px-4 py-3 min-h-[48px] transition-colors flex items-start gap-2.5 sm:gap-3 disabled:cursor-default ${cls}`}
            >
              <span
                className={`flex-shrink-0 w-7 h-7 rounded-full border flex items-center justify-center text-sm font-semibold ${
                  isAnswer
                    ? 'bg-emerald-500 border-emerald-500 text-white'
                    : isWrongPick
                    ? 'bg-red-500 border-red-500 text-white'
                    : 'border-gray-300 text-gray-600'
                }`}
              >
                {opt}
              </span>
              <span className="flex-1 pt-0.5 text-[15px] sm:text-base break-anywhere">{q.options[opt]}</span>
              {isAnswer && <span className="text-emerald-600 flex-shrink-0">✓</span>}
              {isWrongPick && <span className="text-red-500 flex-shrink-0">✕</span>}
            </button>
          );
        })}
      </div>

      {/* 第一次答错：再想一想 */}
      {!revealed && wrongPicks.length === 1 && (
        <div className="mt-4 rounded-lg bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-900">
          这个选项不对哦，再想一想（还有 1 次机会）。可以看看上面的提示再选。
        </div>
      )}

      {/* 解析 */}
      {revealed && (
        <div className="mt-5">
          <div
            className={`rounded-lg px-4 py-3 text-sm font-medium ${
              isCorrect ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-800 border border-red-200'
            }`}
          >
            {isCorrect
              ? wrongPicks.length === 0
                ? '答对了！'
                : '第二次选对了。想一想第一次为什么错，才是真掌握。'
              : `两次都没选对，正确答案是 ${q.answer}，别灰心，看完解析再来。`}
          </div>

          <div className="mt-4 space-y-4">
            {q.reasoning?.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-gray-900 mb-1.5">🧠 解题思路</h4>
                <ol className="list-decimal pl-5 space-y-1.5 text-sm text-gray-700 leading-relaxed">
                  {q.reasoning.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ol>
              </div>
            )}

            {q.optionAnalysis && (
              <div>
                <h4 className="text-sm font-semibold text-gray-900 mb-1.5">🔍 选项分析</h4>
                <ul className="space-y-1.5 text-sm">
                  {options.map((opt) => (
                    <li
                      key={opt}
                      className={`leading-relaxed ${
                        opt === q.answer
                          ? 'text-emerald-800'
                          : wrongPicks.includes(opt)
                          ? 'text-red-700'
                          : 'text-gray-600'
                      }`}
                    >
                      <span className="font-semibold">{opt}：</span>
                      {explainText(opt) || '-'}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 break-anywhere">
              <div className="text-xs text-gray-500">
                知识点：{q.knowledgePoint}
                <span className="mx-1.5">·</span>
                {q.sourceTag}
              </div>
              {tts && (
                <button
                  type="button"
                  onClick={() => speakText(explanationSpeech)}
                  className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                >
                  🔊 朗读解析
                </button>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onNext}
            className="mt-5 w-full sm:w-auto min-h-[48px] px-6 py-2.5 rounded-lg bg-primary-600 text-white font-medium hover:bg-primary-700 transition-colors"
          >
            {isLast ? '查看本组成绩' : '下一题 →'}
          </button>
        </div>
      )}
    </>
  );
}

/* ---------- 问答题 ---------- */

function ShortBody({
  q,
  hintCount,
  canHint,
  onHint,
  onAnswered,
  isLast,
  onNext,
  tts,
}: {
  q: ShortQuestion;
  hintCount: number;
  canHint: boolean;
  onHint: () => void;
  onAnswered: (q: Question, correct: boolean, firstTry: boolean) => void;
  isLast: boolean;
  onNext: () => void;
  tts: boolean;
}) {
  const [draft, setDraft] = useState('');
  const [showRef, setShowRef] = useState(false);
  const [checks, setChecks] = useState<boolean[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [correct, setCorrect] = useState(false);
  const rubric = q.rubric || [];

  const openRef = () => {
    setShowRef(true);
    setChecks(new Array(rubric.length).fill(false));
  };

  const toggleCheck = (i: number) => {
    if (submitted) return;
    setChecks((c) => c.map((v, j) => (j === i ? !v : v)));
  };

  const submit = () => {
    const got = checks.filter(Boolean).length;
    const ok = got >= Math.ceil(rubric.length * 0.6);
    setCorrect(ok);
    setSubmitted(true);
    onAnswered(q, ok, true);
  };

  const got = checks.filter(Boolean).length;
  const refSpeech = useMemo(
    () =>
      `参考答案：${q.referenceAnswer} 解题思路：${(q.reasoning || []).join(' ')}`,
    [q]
  );

  return (
    <>
      {!showRef && (
        <div className="mt-4">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={3}
            placeholder="先自己想一想、写一写你的答案（不写也可以直接看参考答案）"
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
          />
          <button
            type="button"
            onClick={openRef}
            className="mt-3 w-full sm:w-auto min-h-[48px] px-5 py-2.5 rounded-lg bg-primary-600 text-white font-medium hover:bg-primary-700 transition-colors"
          >
            查看参考答案与解析
          </button>
        </div>
      )}

      {showRef && (
        <div className="mt-4 space-y-4">
          {draft.trim() && (
            <div className="rounded-lg bg-gray-50 border border-gray-100 px-4 py-3 text-sm text-gray-600">
              <div className="text-xs text-gray-400 mb-1">你的答案</div>
              {draft}
            </div>
          )}

          <div>
            <h4 className="text-sm font-semibold text-gray-900 mb-1.5">📖 参考答案</h4>
            <div className="rounded-lg bg-emerald-50 border border-emerald-100 px-4 py-3 text-sm text-emerald-900 leading-relaxed">
              {q.referenceAnswer}
            </div>
          </div>

          {q.reasoning?.length > 0 && (
            <div>
              <h4 className="text-sm font-semibold text-gray-900 mb-1.5">🧠 解题思路</h4>
              <ol className="list-decimal pl-5 space-y-1.5 text-sm text-gray-700 leading-relaxed">
                {q.reasoning.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ol>
            </div>
          )}

          {rubric.length > 0 && (
            <div>
              <h4 className="text-sm font-semibold text-gray-900 mb-1.5">✅ 对照评分要点自评（做到了就勾选）</h4>
              <div className="space-y-2">
                {rubric.map((r, i) => (
                  <label
                    key={i}
                    className={`flex items-start gap-2.5 rounded-lg border px-3 py-2 text-sm cursor-pointer select-none ${
                      checks[i] ? 'border-emerald-300 bg-emerald-50 text-emerald-900' : 'border-gray-200 text-gray-700'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={!!checks[i]}
                      onChange={() => toggleCheck(i)}
                      disabled={submitted}
                      className="mt-1 rounded border-gray-300"
                    />
                    <span>{r}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {!submitted ? (
            <button
              type="button"
              onClick={submit}
              className="w-full sm:w-auto min-h-[48px] px-5 py-2.5 rounded-lg bg-primary-600 text-white font-medium hover:bg-primary-700 transition-colors"
            >
              提交自评
            </button>
          ) : (
            <>
              <div
                className={`rounded-lg px-4 py-3 text-sm border ${
                  correct
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-amber-50 border-amber-200 text-amber-800'
                }`}
              >
                自评 {got} / {rubric.length} 个要点——
                {correct ? '基本掌握！' : '还不太熟，已记入错题本，回头看看教材再练一次。'}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs text-gray-500">
                  知识点：{q.knowledgePoint}
                  <span className="mx-1.5">·</span>
                  {q.sourceTag}
                </div>
                {tts && (
                  <button
                    type="button"
                    onClick={() => speakText(refSpeech)}
                    className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                  >
                    🔊 朗读参考答案
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={onNext}
                className="w-full sm:w-auto min-h-[48px] px-6 py-2.5 rounded-lg bg-primary-600 text-white font-medium hover:bg-primary-700 transition-colors"
              >
                {isLast ? '查看本组成绩' : '下一题 →'}
              </button>
            </>
          )}
        </div>
      )}
    </>
  );
}
