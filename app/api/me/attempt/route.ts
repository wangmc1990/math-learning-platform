import { NextRequest, NextResponse } from 'next/server';
import { loadBank } from '@/lib/bank.server';
import { noteAttempt } from '@/lib/checkin.server';
import { recordAttempt } from '@/lib/store.server';
import { currentUser, jsonError, readBody } from '@/lib/api.server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * 记录一次作答：{ qid, module: 'subject' | 'math', correct, subject?, grade?, term?, unit?, wasWrong? }
 * 综合学科的题目信息以服务端题库为准，避免客户端传错。
 * 同时更新当天打卡 / 星星，并返回最新打卡汇总（justCompleted 表示这是让今天首次达成打卡的那一题）。
 */
export async function POST(req: NextRequest) {
  const user = currentUser(req);
  if (!user) return jsonError(401, 'unauthorized', '请先登录');
  try {
    const body = await readBody(req);
    const qid = String(body.qid || '').trim().slice(0, 120);
    if (!qid) return jsonError(400, 'bad_request', '缺少题目 id');
    const module = body.module === 'math' ? 'math' : 'subject';
    const correct = body.correct === true;

    let subject = String(body.subject || '').slice(0, 20);
    let grade = body.grade !== undefined && body.grade !== null ? String(body.grade).slice(0, 10) : '';
    let term = String(body.term || '').slice(0, 10);
    let unit = String(body.unit || '').slice(0, 60);

    if (module === 'subject') {
      const q = loadBank().find((x) => x.id === qid);
      if (q) {
        subject = q.subject;
        grade = String(q.grade);
        term = q.term;
        unit = q.unit;
      }
    }
    if (!subject) subject = module === 'math' ? 'math' : 'unknown';

    recordAttempt(user.id, {
      at: new Date().toISOString(),
      module,
      subject,
      grade: grade || undefined,
      term: term || undefined,
      unit: unit || (module === 'math' ? '数学练习' : '未分类'),
      qid,
      correct,
    });

    const chk = noteAttempt(user.id, { qid, correct, wasWrong: body.wasWrong === true });
    return NextResponse.json({
      ok: true,
      checkin: chk.checkin,
      justCompleted: chk.justCompleted,
      newAwards: chk.newAwards,
    });
  } catch (e) {
    console.error('[me/attempt]', e);
    return jsonError(500, 'internal_error', '记录失败');
  }
}
