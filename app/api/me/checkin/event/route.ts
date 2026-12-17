import { NextRequest, NextResponse } from 'next/server';
import { markPerfectGroup } from '@/lib/checkin.server';
import { currentUser, jsonError, readBody } from '@/lib/api.server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * 打卡事件（客户端可确认的成就）：
 * { type: 'perfect-group' } —— 一组 ≥8 题全对，当天 +1 星（每天 1 次）
 */
export async function POST(req: NextRequest) {
  const user = currentUser(req);
  if (!user) return jsonError(401, 'unauthorized', '请先登录');
  try {
    const body = await readBody(req);
    const type = String(body.type || '');
    if (type === 'perfect-group') {
      const r = markPerfectGroup(user.id);
      return NextResponse.json({ ok: true, checkin: r.checkin, justCompleted: r.justCompleted, newAwards: r.newAwards });
    }
    return jsonError(400, 'bad_request', '未知的打卡事件');
  } catch (e) {
    console.error('[me/checkin/event]', e);
    return jsonError(500, 'internal_error', '记录失败');
  }
}
