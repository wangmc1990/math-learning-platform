import { NextRequest, NextResponse } from 'next/server';
import { loginUser, toPublicUser } from '@/lib/store.server';
import { attachSession, jsonError, readBody } from '@/lib/api.server';
import { isParentUser } from '@/lib/checkin.server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** 简易登录限流：同一用户名 10 分钟内连续失败 8 次后短时拒绝 */
const fails = new Map<string, { count: number; resetAt: number }>();

export async function POST(req: NextRequest) {
  const body = await readBody(req);
  const username = String(body.username || '').trim();
  const password = String(body.password || '');
  if (!username || !password) return jsonError(400, 'bad_request', '请输入用户名和密码');

  const key = username.toLowerCase();
  const now = Date.now();
  const rec = fails.get(key);
  if (rec && rec.resetAt > now && rec.count >= 8) {
    return jsonError(429, 'too_many_attempts', '尝试次数过多，请 10 分钟后再试');
  }

  try {
    const out = loginUser(username, password);
    if (!out) {
      const cur = rec && rec.resetAt > now ? rec : { count: 0, resetAt: now + 10 * 60 * 1000 };
      cur.count += 1;
      fails.set(key, cur);
      if (fails.size > 2000) {
        fails.forEach((v, k) => {
          if (v.resetAt <= now) fails.delete(k);
        });
      }
      return jsonError(401, 'bad_credentials', '用户名或密码不正确');
    }
    fails.delete(key);
    const res = NextResponse.json({ user: { ...toPublicUser(out.user), isParent: isParentUser(out.user.id) } });
    attachSession(req, res, out.token);
    return res;
  } catch (e) {
    console.error('[auth/login]', e);
    return jsonError(500, 'internal_error', '登录失败，请稍后再试');
  }
}
