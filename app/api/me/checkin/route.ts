import { NextRequest, NextResponse } from 'next/server';
import { getCheckinSummary, rewardsForChild } from '@/lib/checkin.server';
import { currentUser, jsonError } from '@/lib/api.server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** 当前账号的每日打卡 / 星星汇总 + 奖励清单 */
export async function GET(req: NextRequest) {
  const user = currentUser(req);
  if (!user) return jsonError(401, 'unauthorized', '请先登录');
  try {
    return NextResponse.json({
      checkin: getCheckinSummary(user.id),
      rewards: rewardsForChild(user.id),
    });
  } catch (e) {
    console.error('[me/checkin]', e);
    return jsonError(500, 'internal_error', '读取失败');
  }
}
