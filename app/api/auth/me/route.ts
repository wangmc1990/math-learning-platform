import { NextRequest, NextResponse } from 'next/server';
import { getPrefs, toPublicUser } from '@/lib/store.server';
import { currentUser } from '@/lib/api.server';
import { isParentUser } from '@/lib/checkin.server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  try {
    const user = currentUser(req);
    if (!user) return NextResponse.json({ user: null, prefs: null });
    return NextResponse.json({ user: { ...toPublicUser(user), isParent: isParentUser(user.id) }, prefs: getPrefs(user.id) });
  } catch (e) {
    console.error('[auth/me]', e);
    return NextResponse.json({ user: null, prefs: null });
  }
}
