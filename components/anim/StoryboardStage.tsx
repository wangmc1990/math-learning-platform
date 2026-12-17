'use client';

import React, { useMemo } from 'react';
import type { MathState } from '@/core/mathEngine';
import { Stage } from './Stage';
import { useTimeline } from './useTimeline';
import type { StoryboardSpec } from './types';

/** 把一份母题 spec + 当前参数接上统一舞台与时间轴 */
export function StoryboardStage({ spec, state }: { spec: StoryboardSpec; state: MathState }) {
  const scenes = useMemo(() => spec.buildScenes(state), [spec, state]);
  const durations = useMemo(() => scenes.map((s) => s.durationMs), [scenes]);
  const timeline = useTimeline(durations);
  const step = Math.min(timeline.step, Math.max(0, scenes.length - 1));
  const issue = spec.getIssue ? spec.getIssue(state) : null;
  const Body = spec.Component;

  return (
    <Stage
      title={spec.title}
      icon={spec.icon}
      subtitle={spec.subtitle}
      scenes={scenes}
      timeline={timeline}
      issue={issue}
    >
      <Body state={state} step={step} progress={timeline.progress} />
    </Stage>
  );
}
