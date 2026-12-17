import { NextRequest, NextResponse } from 'next/server';
import { topics } from '@/lib/topics';
import { getKaiqiao, mergeKaiqiao, setKaiqiao } from '@/lib/store.server';
import { currentUser, jsonError, readBody } from '@/lib/api.server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const VALID_IDS = new Set(topics.map((t) => t.id));

/**
 * 开窍进度：把母题分步演示看到最后一步，就记这个母题“开窍”了
 * GET  → { topics: { [topicId]: 首次开窍时间 } }
 * POST → { topicId, on?: boolean } 记录一个母题；或 { merge: string[] } 把本机记录并入账号
 */
export async function GET(req: NextRequest) {
  const user = currentUser(req);
  if (!user) return jsonError(401, 'unauthorized', '请先登录');
  try {
    return NextResponse.json({ topics: getKaiqiao(user.id) });
  } catch (e) {
    console.error('[me/kaiqiao]', e);
    return jsonError(500, 'internal_error', '读取失败');
  }
}

export async function POST(req: NextRequest) {
  const user = currentUser(req);
  if (!user) return jsonError(401, 'unauthorized', '请先登录');
  try {
    const body = await readBody(req);
    let map = getKaiqiao(user.id);

    if (Array.isArray(body.merge)) {
      const ids = body.merge
        .map((x) => String(x || ''))
        .filter((id) => VALID_IDS.has(id))
        .slice(0, 100);
      if (ids.length) map = mergeKaiqiao(user.id, ids);
    }

    const topicId = String(body.topicId || '').trim();
    if (topicId) {
      if (!VALID_IDS.has(topicId)) return jsonError(400, 'bad_request', '未知的母题');
      map = setKaiqiao(user.id, topicId, body.on !== false);
    }

    return NextResponse.json({ topics: map });
  } catch (e) {
    console.error('[me/kaiqiao]', e);
    return jsonError(500, 'internal_error', '保存失败');
  }
}
