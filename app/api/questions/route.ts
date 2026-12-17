import { NextRequest, NextResponse } from 'next/server';
import { loadBank } from '@/lib/bank.server';
import type { Question } from '@/lib/questions';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * GET /api/questions
 * 查询参数：
 *  subject=history|geography|biology
 *  grade=7|8   term=上|下   unit=<单元名>   type=single|short|all
 *  count=10（1–50）   mode=random|order   offset=<顺序模式的起始位置>
 *  exclude=id1,id2（随机模式下尽量避开；剩余不足时自动重新循环）
 *  ids=id1,id2（按指定 id 取题，用于收藏夹 / 错题重练）
 */
export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    let list = loadBank();

    const subject = sp.get('subject');
    if (subject) list = list.filter((q) => q.subject === subject);
    const grade = sp.get('grade');
    if (grade) list = list.filter((q) => String(q.grade) === grade);
    const term = sp.get('term');
    if (term) list = list.filter((q) => q.term === term);
    const unit = sp.get('unit');
    if (unit) list = list.filter((q) => q.unit === unit);
    const type = sp.get('type');
    if (type && type !== 'all') list = list.filter((q) => q.type === type);

    const count = Math.min(Math.max(parseInt(sp.get('count') || '10', 10) || 10, 1), 50);
    const mode = sp.get('mode') || 'random';
    const idsParam = sp.get('ids');

    if (idsParam) {
      const ids = idsParam
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const map = new Map(list.map((q) => [q.id, q] as const));
      let selected = ids.map((id) => map.get(id)).filter((q): q is Question => Boolean(q));
      if (mode !== 'order') selected = shuffle(selected);
      selected = selected.slice(0, count);
      return NextResponse.json({
        total: list.length,
        count: selected.length,
        questions: selected,
        wrapped: false,
        nextOffset: 0,
      });
    }

    if (mode === 'order') {
      const total = list.length;
      if (total === 0) {
        return NextResponse.json({ total: 0, count: 0, questions: [], wrapped: false, nextOffset: 0 });
      }
      let offset = Math.max(parseInt(sp.get('offset') || '0', 10) || 0, 0);
      let wrapped = false;
      if (offset >= total) {
        offset = 0;
        wrapped = true;
      }
      const selected = list.slice(offset, offset + count);
      const nextOffset = (offset + selected.length) % total;
      return NextResponse.json({ total, count: selected.length, questions: selected, wrapped, nextOffset });
    }

    const exclude = new Set(
      (sp.get('exclude') || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    );
    let pool = list.filter((q) => !exclude.has(q.id));
    let wrapped = false;
    if (pool.length < count) {
      // 一轮做完了，重新洗牌循环
      wrapped = exclude.size > 0;
      pool = list.slice();
    }
    const selected = shuffle(pool).slice(0, count);
    return NextResponse.json({
      total: list.length,
      count: selected.length,
      questions: selected,
      wrapped,
      nextOffset: 0,
    });
  } catch (e) {
    console.error('[api/questions]', e);
    return NextResponse.json({ error: 'internal_error' }, { status: 500 });
  }
}
