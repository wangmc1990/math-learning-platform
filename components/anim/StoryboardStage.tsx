'use client';

import React, { useEffect, useMemo } from 'react';
import type { MathState } from '@/core/mathEngine';
import { topics } from '@/lib/topics';
import { useUser } from '@/lib/user';
import { Stage } from './Stage';
import { useTimeline } from './useTimeline';
import type { StoryboardSpec } from './types';

/** 把一份母题 spec + 当前参数接上统一舞台与时间轴 */
export function StoryboardStage({
  topicId,
  spec,
  state,
  onStateChange,
}: {
  topicId: string;
  spec: StoryboardSpec;
  state: MathState;
  onStateChange?: (updates: Partial<MathState>) => void;
}) {
  const scenes = useMemo(() => spec.buildScenes(state), [spec, state]);
  const durations = useMemo(() => scenes.map((s) => s.durationMs), [scenes]);
  const timeline = useTimeline(durations);
  const step = Math.min(timeline.step, Math.max(0, scenes.length - 1));
  const issue = spec.getIssue ? spec.getIssue(state) : null;
  const Body = spec.Component;

  const { kaiqiao, markKaiqiao } = useUser();
  const isLast = step >= scenes.length - 1;

  // 走到最后一步（且参数合法）就记这个母题“开窍”
  useEffect(() => {
    if (isLast && !issue) markKaiqiao(topicId);
  }, [isLast, issue, topicId, markKaiqiao]);

  const done = useMemo(() => topics.reduce((n, t) => n + (kaiqiao[t.id] ? 1 : 0), 0), [kaiqiao]);

  return (
    <Stage
      title={spec.title}
      icon={spec.icon}
      subtitle={spec.subtitle}
      scenes={scenes}
      timeline={timeline}
      issue={issue}
      kaiqiao={isLast && !issue && kaiqiao[topicId] ? { count: done, total: topics.length } : null}
    >
      <Body state={state} step={step} progress={timeline.progress} onStateChange={onStateChange} />
    </Stage>
  );
}
