import { NextRequest, NextResponse } from 'next/server';
import { buildFamilyOverview } from '@/lib/family.server';
import { isParentUser } from '@/lib/checkin.server';
import { currentUser, jsonError } from '@/lib/api.server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** 家长看板：所有已绑定孩子的学习数据 + 打卡/星星/奖励 */
export async function GET(req: NextRequest) {
  const user = currentUser(req);
  if (!user) return jsonError(401, 'unauthorized', '请先登录');
  if (!isParentUser(user.id)) return jsonError(403, 'forbidden', '仅家长账号可访问');
  try {
    return NextResponse.json(buildFamilyOverview(user.id));
  } catch (e) {
    console.error('[family/overview]', e);
    return jsonError(500, 'internal_error', '读取失败');
  }
}
