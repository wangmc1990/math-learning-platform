import { NextRequest, NextResponse } from 'next/server';
import { libraryForUser } from '@/lib/store.server';
import { currentUser, jsonError } from '@/lib/api.server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  const user = currentUser(req);
  if (!user) return jsonError(401, 'unauthorized', '请先登录');
  try {
    return NextResponse.json(libraryForUser(user.id));
  } catch (e) {
    console.error('[me/library]', e);
    return jsonError(500, 'internal_error', '读取失败');
  }
}
