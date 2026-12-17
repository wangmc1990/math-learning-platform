import { NextResponse } from 'next/server';
import { loadBank } from '@/lib/bank.server';
import { SUBJECTS, SUBJECT_META } from '@/lib/questions';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * GET /api/bank
 * 返回题库目录：学科 → 年级 → 学期 → 单元（含题目数量）。
 */
export async function GET() {
  try {
    const all = loadBank();
    type UnitAcc = { name: string; total: number; single: number; short: number };
    type TermAcc = { total: number; units: Record<string, UnitAcc> };
    type GradeAcc = { total: number; terms: Record<string, TermAcc> };
    type SubjAcc = { label: string; total: number; grades: Record<string, GradeAcc> };

    const subjects: Record<string, SubjAcc> = {};

    for (const q of all) {
      const s = (subjects[q.subject] ||= { label: SUBJECT_META[q.subject]?.label || q.subject, total: 0, grades: {} });
      s.total += 1;
      const g = (s.grades[String(q.grade)] ||= { total: 0, terms: {} });
      g.total += 1;
      const t = (g.terms[q.term] ||= { total: 0, units: {} });
      t.total += 1;
      const u = (t.units[q.unit] ||= { name: q.unit, total: 0, single: 0, short: 0 });
      u.total += 1;
      if (q.type === 'single') u.single += 1;
      else u.short += 1;
    }

    const CN: Record<string, number> = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10 };
    const unitRank = (name: string): number => {
      const m = name.match(/^第([一二三四五六七八九十]+)/);
      if (!m) return 99;
      const s = m[1];
      if (s === '十') return 10;
      if (s.length === 1) return CN[s] || 99;
      if (s[0] === '十') return 10 + (CN[s[1]] || 0);
      if (s[1] === '十') return (CN[s[0]] || 0) * 10 + (s[2] ? CN[s[2]] || 0 : 0);
      return 99;
    };

    const out: Record<string, unknown> = {};
    for (const subj of [...SUBJECTS, ...Object.keys(subjects).filter((k) => !SUBJECTS.includes(k as never))]) {
      const s = subjects[subj];
      if (!s) continue;
      const grades: Record<string, unknown> = {};
      for (const [gKey, g] of Object.entries(s.grades)) {
        const terms: Record<string, unknown> = {};
        for (const [tKey, t] of Object.entries(g.terms)) {
          terms[tKey] = { total: t.total, units: Object.values(t.units).sort((a, b) => unitRank(a.name) - unitRank(b.name)) };
        }
        grades[gKey] = { total: g.total, terms };
      }
      out[subj] = { label: s.label, total: s.total, grades };
    }

    return NextResponse.json({ total: all.length, subjects: out });
  } catch (e) {
    console.error('[api/bank]', e);
    return NextResponse.json({ error: 'internal_error' }, { status: 500 });
  }
}
