import { NextRequest, NextResponse } from 'next/server';
import { AuthError, registerUser, toPublicUser } from '@/lib/store.server';
import { attachSession, jsonError, readBody } from '@/lib/api.server';
import { activateParent, isParentUser } from '@/lib/checkin.server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  const body = await readBody(req);
  try {
    const { user, token } = registerUser(
      String(body.username || ''),
      String(body.password || ''),
      body.nickname ? String(body.nickname) : undefined
    );
    if (String(body.role || '') === 'parent') activateParent(user.id);
    const res = NextResponse.json({ user: { ...toPublicUser(user), isParent: isParentUser(user.id) } }, { status: 201 });
    attachSession(req, res, token);
    return res;
  } catch (e) {
    if (e instanceof AuthError) return jsonError(e.status, e.code, e.message);
    console.error('[auth/register]', e);
    return jsonError(500, 'internal_error', '注册失败，请稍后再试');
  }
}
