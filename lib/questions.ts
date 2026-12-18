export type Subject = 'history' | 'geography' | 'biology';

export const SUBJECTS: Subject[] = ['history', 'geography', 'biology'];

export const SUBJECT_META: Record<
  Subject,
  { label: string; icon: string; badge: string; card: string; desc: string }
> = {
  history: {
    label: '历史',
    icon: '📜',
    badge: 'bg-amber-100 text-amber-800',
    card: 'border-amber-200 hover:border-amber-400',
    desc: '部编版 · 材料型选择题与材料分析',
  },
  geography: {
    label: '地理',
    icon: '🌏',
    badge: 'bg-emerald-100 text-emerald-800',
    card: 'border-emerald-200 hover:border-emerald-400',
    desc: '湘教版 · 读图题、原因分析与乡土地理',
  },
  biology: {
    label: '生物',
    icon: '🧬',
    badge: 'bg-rose-100 text-rose-800',
    card: 'border-rose-200 hover:border-rose-400',
    desc: '人教版 · 情境题与实验探究',
  },
};

export type QuestionBase = {
  id: string;
  subject: Subject;
  grade: number;
  term: string;
  unit: string;
  type: 'single' | 'short';
  stem: string;
  difficulty: number;
  knowledgePoint: string;
  sourceTag: string;
  hints: string[];
  reasoning: string[];
};

export type SingleQuestion = QuestionBase & {
  type: 'single';
  options: Record<string, string>;
  answer: string;
  optionAnalysis?: Record<string, string>;
};

export type ShortQuestion = QuestionBase & {
  type: 'short';
  referenceAnswer: string;
  rubric: string[];
};

export type Question = SingleQuestion | ShortQuestion;

export function subjectLabel(subject: string): string {
  return SUBJECT_META[subject as Subject]?.label || subject;
}

export function questionToSpeech(q: Question): string {
  if (q.type === 'single') {
    const opts = Object.keys(q.options)
      .sort()
      .map((k) => `${k}，${q.options[k]}`)
      .join('；');
    return `${gradeLabel(q.grade)}${subjectLabel(q.subject)}题。${q.stem} 选项：${opts}。`;
  }
  return `${gradeLabel(q.grade)}${subjectLabel(q.subject)}问答题。${q.stem}`;
}

export function gradeLabel(g: number | string): string {
  const n = Number(g);
  if (n === 7) return '七年级';
  if (n === 8) return '八年级';
  if (n === 9) return '九年级';
  return String(g) + '年级';
}

/** 学期标签：上/下 → 上册/下册；专题类（如 会考）原样显示 */
export function termLabel(t?: string | null): string {
  if (!t) return '';
  if (t === '上') return '上册';
  if (t === '下') return '下册';
  return t;
}
