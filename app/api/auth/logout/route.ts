import { NextRequest, NextResponse } from 'next/server';
import { destroyToken } from '@/lib/store.server';
import { clearSession, sessionToken } from '@/lib/api.server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    destroyToken(sessionToken(req));
  } catch (e) {
    console.error('[auth/logout]', e);
  }
  const res = NextResponse.json({ ok: true });
  clearSession(req, res);
  return res;
}
