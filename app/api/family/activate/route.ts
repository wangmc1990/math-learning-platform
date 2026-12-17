import { NextRequest, NextResponse } from 'next/server';
import { activateParent } from '@/lib/checkin.server';
import { currentUser, jsonError } from '@/lib/api.server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** 任何登录账号都可以自助开通「家长看板」（幂等） */
export async function POST(req: NextRequest) {
  const user = currentUser(req);
  if (!user) return jsonError(401, 'unauthorized', '请先登录');
  try {
    activateParent(user.id);
    return NextResponse.json({ ok: true, isParent: true });
  } catch (e) {
    console.error('[family/activate]', e);
    return jsonError(500, 'internal_error', '开通失败，请稍后再试');
  }
}
