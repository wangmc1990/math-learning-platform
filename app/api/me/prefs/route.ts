import { NextRequest, NextResponse } from 'next/server';
import { Prefs, setPrefs } from '@/lib/store.server';
import { currentUser, jsonError, readBody } from '@/lib/api.server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  const user = currentUser(req);
  if (!user) return jsonError(401, 'unauthorized', '请先登录');
  try {
    const body = await readBody(req);
    const patch: Prefs = {};
    if (body.lastConfig && typeof body.lastConfig === 'object') {
      const c = body.lastConfig as Record<string, unknown>;
      patch.lastConfig = {
        subject: c.subject ? String(c.subject).slice(0, 20) : '',
        grade: c.grade !== undefined && c.grade !== null ? String(c.grade).slice(0, 10) : '',
        term: c.term ? String(c.term).slice(0, 10) : '',
        unit: c.unit ? String(c.unit).slice(0, 60) : '',
        type: c.type ? String(c.type).slice(0, 10) : 'all',
        mode: c.mode ? String(c.mode).slice(0, 10) : 'random',
        count: Number(c.count) || 10,
        at: new Date().toISOString(),
      };
    }
    if (typeof body.autoRead === 'boolean') patch.autoRead = body.autoRead;
    if (typeof body.autoNext === 'boolean') patch.autoNext = body.autoNext;
    const next = setPrefs(user.id, patch);
    return NextResponse.json({ ok: true, prefs: next });
  } catch (e) {
    console.error('[me/prefs]', e);
    return jsonError(500, 'internal_error', '保存失败');
  }
}
