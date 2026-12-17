import { NextRequest, NextResponse } from 'next/server';
import { libraryForUser, mergeLibrary } from '@/lib/store.server';
import { currentUser, jsonError, readBody } from '@/lib/api.server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** 登录后把本机的收藏 / 错题并入账号，并返回合并后的账号书库 */
export async function POST(req: NextRequest) {
  const user = currentUser(req);
  if (!user) return jsonError(401, 'unauthorized', '请先登录');
  try {
    const body = await readBody(req);
    const favIds = Array.isArray(body.favorites) ? body.favorites.map((x) => String(x)).filter(Boolean).slice(0, 500) : [];
    const wrongRaw = Array.isArray(body.wrong) ? body.wrong : [];
    const wrongIds = wrongRaw
      .map((w) => {
        if (typeof w === 'string') return { id: w, count: 1 };
        if (w && typeof w === 'object') {
          const o = w as Record<string, unknown>;
          return { id: String(o.id || ''), count: Number(o.count) || 1 };
        }
        return { id: '', count: 1 };
      })
      .filter((w) => w.id)
      .slice(0, 500);
    mergeLibrary(user.id, favIds, wrongIds);
    return NextResponse.json(libraryForUser(user.id));
  } catch (e) {
    console.error('[me/sync]', e);
    return jsonError(500, 'internal_error', '同步失败');
  }
}
