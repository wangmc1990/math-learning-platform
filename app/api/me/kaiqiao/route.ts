import { NextRequest, NextResponse } from 'next/server';
import { topics } from '@/lib/topics';
import { getKaiqiao, mergeKaiqiao, setKaiqiao } from '@/lib/store.server';
import { getCheckinSummary, noteKaiqiao } from '@/lib/checkin.server';
import { currentUser, jsonError, readBody } from '@/lib/api.server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const VALID_IDS = new Set(topics.map((t) => t.id));

/**
 * 开窍进度：把母题分步演示看到最后一步，就记这个母题“开窍”了
 * GET  → { topics: { [topicId]: 首次开窍时间 } }
 * POST → { topicId, on?: boolean } 记录一个母题；或 { merge: string[] } 把本机记录并入账号
 * 首次开窍当天同步计入打卡星星（+2 星/母题），返回打卡汇总与新增奖励明细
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
    let firstTopics: string[] = [];

    if (Array.isArray(body.merge)) {
      const ids = body.merge
        .map((x) => String(x || ''))
        .filter((id) => VALID_IDS.has(id))
        .slice(0, 100);
      if (ids.length) {
        const before = map;
        map = mergeKaiqiao(user.id, ids);
        firstTopics = ids.filter((id) => !before[id]);
      }
    }

    const topicId = String(body.topicId || '').trim();
    if (topicId) {
      if (!VALID_IDS.has(topicId)) return jsonError(400, 'bad_request', '未知的母题');
      const isNew = body.on !== false && !map[topicId];
      map = setKaiqiao(user.id, topicId, body.on !== false);
      if (isNew && !firstTopics.includes(topicId)) firstTopics.push(topicId);
    }

    if (firstTopics.length > 0) {
      // 每个新开窍的母题 +2 星（当天上限 6 星）
      let last = null;
      for (const id of firstTopics.slice(0, 5)) last = noteKaiqiao(user.id, id);
      return NextResponse.json({
        topics: map,
        checkin: last?.checkin ?? getCheckinSummary(user.id),
        justCompleted: last?.justCompleted ?? false,
        newAwards: last?.newAwards ?? [],
      });
    }

    return NextResponse.json({ topics: map });
  } catch (e) {
    console.error('[me/kaiqiao]', e);
    return jsonError(500, 'internal_error', '保存失败');
  }
}
