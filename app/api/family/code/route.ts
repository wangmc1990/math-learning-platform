import { NextRequest, NextResponse } from 'next/server';
import { BIND_CODE_TTL_MS, createBindCode } from '@/lib/checkin.server';
import { currentUser, jsonError } from '@/lib/api.server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** 孩子端生成 6 位家长绑定码（10 分钟有效，一次性） */
export async function POST(req: NextRequest) {
  const user = currentUser(req);
  if (!user) return jsonError(401, 'unauthorized', '请先登录');
  try {
    const r = createBindCode(user.id);
    if (!r.ok) return jsonError(400, 'bad_request', r.error);
    return NextResponse.json({ ok: true, code: r.code, expiresAt: r.expiresAt, ttlMs: BIND_CODE_TTL_MS });
  } catch (e) {
    console.error('[family/code]', e);
    return jsonError(500, 'internal_error', '生成失败，请稍后再试');
  }
}
