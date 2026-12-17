import { NextRequest, NextResponse } from 'next/server';
import {
  addReward,
  bindByCode,
  bindChild,
  childrenOf,
  isParentUser,
  redeemReward,
  removeReward,
  setExempt,
  unbindChild,
} from '@/lib/checkin.server';
import { findUserByUsername } from '@/lib/store.server';
import { currentUser, jsonError, readBody } from '@/lib/api.server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * 家长看板操作（仅家长账号）：
 * - bind     { username }                 按用户名绑定孩子
 * - unbind   { childId }                  解绑
 * - exempt   { childId, date, on, note? } 豁免 / 补签某一天（抵消断签，不加星）
 * - redeem   { childId, rewardId } 或 { childId, label, stars }  确认兑换奖励（扣星）
 * - addReward { label, stars, note? }     新增自定义奖励
 * - removeReward { id }                   删除奖励
 */
export async function POST(req: NextRequest) {
  const user = currentUser(req);
  if (!user) return jsonError(401, 'unauthorized', '请先登录');
  if (!isParentUser(user.id)) return jsonError(403, 'forbidden', '仅家长账号可访问');

  try {
    const body = await readBody(req);
    const action = String(body.action || '');
    const kids = childrenOf(user.id);
    const childId = String(body.childId || '');
    const ensureChild = () => {
      if (!childId || !kids.includes(childId)) return false;
      return true;
    };

    if (action === 'bind') {
      const target = findUserByUsername(String(body.username || ''));
      if (!target) return jsonError(404, 'not_found', '没有找到这个用户名');
      const r = bindChild(user.id, target.id);
      if (!r.ok) return jsonError(400, 'bad_request', r.error);
      return NextResponse.json({ ok: true, childId: target.id });
    }

    if (action === 'bindCode') {
      const r = bindByCode(user.id, String(body.code || ''));
      if (!r.ok) return jsonError(400, 'bad_request', r.error);
      return NextResponse.json({ ok: true, childId: r.childId });
    }

    if (action === 'unbind') {
      if (!ensureChild()) return jsonError(400, 'bad_request', '没有绑定这个账号');
      unbindChild(user.id, childId);
      return NextResponse.json({ ok: true });
    }

    if (action === 'exempt') {
      if (!ensureChild()) return jsonError(400, 'bad_request', '没有绑定这个账号');
      const date = String(body.date || '');
      const on = body.on !== false;
      const summary = setExempt(childId, date, on, body.note ? String(body.note) : undefined);
      if (!summary) return jsonError(400, 'bad_request', '日期不正确（只能选最近 120 天内、不晚于今天）');
      return NextResponse.json({ ok: true, checkin: summary });
    }

    if (action === 'redeem') {
      if (!ensureChild()) return jsonError(400, 'bad_request', '没有绑定这个账号');
      let label = String(body.label || '').trim();
      let stars = Number(body.stars);
      if (!label && body.rewardId) {
        // 从奖励清单里取（家长自己的自定义清单优先，否则默认清单）
        const { getParentRewards } = await import('@/lib/checkin.server');
        const list = getParentRewards(user.id);
        const r = list.find((x) => x.id === String(body.rewardId));
        if (!r) return jsonError(404, 'not_found', '没有这个奖励');
        label = r.label;
        stars = r.stars;
      }
      const out = redeemReward(childId, { label, stars });
      if (!out.ok) return jsonError(400, 'bad_request', out.error);
      return NextResponse.json({ ok: true, checkin: out.checkin });
    }

    if (action === 'addReward') {
      const r = addReward(user.id, String(body.label || ''), Number(body.stars), body.note ? String(body.note) : undefined);
      if (!r) return jsonError(400, 'bad_request', '请填写奖励名称和星数（1-999）');
      return NextResponse.json({ ok: true, reward: r });
    }

    if (action === 'removeReward') {
      const ok = removeReward(user.id, String(body.id || ''));
      if (!ok) return jsonError(404, 'not_found', '没有这个奖励');
      return NextResponse.json({ ok: true });
    }

    return jsonError(400, 'bad_request', '未知操作');
  } catch (e) {
    console.error('[family/action]', e);
    return jsonError(500, 'internal_error', '操作失败');
  }
}
