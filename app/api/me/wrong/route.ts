import { NextRequest, NextResponse } from 'next/server';
import { clearWrongForUser, setWrong } from '@/lib/store.server';
import { currentUser, jsonError, readBody } from '@/lib/api.server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  const user = currentUser(req);
  if (!user) return jsonError(401, 'unauthorized', '请先登录');
  try {
    const body = await readBody(req);
    if (body.clear === true) {
      clearWrongForUser(user.id);
      return NextResponse.json({ ok: true });
    }
    const qid = String(body.qid || '').trim().slice(0, 120);
    if (!qid) return jsonError(400, 'bad_request', '缺少题目 id');
    setWrong(user.id, qid, body.on === true);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error('[me/wrong]', e);
    return jsonError(500, 'internal_error', '保存失败');
  }
}
