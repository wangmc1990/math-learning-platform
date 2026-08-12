import { Topic } from '@/lib/topics';
import { MathState, evaluateTopic } from './mathEngine';

export interface TopicSession {
  topic: Topic;
  currentState: MathState;
  history: MathState[];
}

export function createSession(topic: Topic): TopicSession {
  const initialState: MathState = {};
  topic.model.variables.forEach((varName) => {
    initialState[varName] = 0;
  });
  
  return {
    topic,
    currentState: initialState,
    history: [initialState],
  };
}

export function updateSession(session: TopicSession, updates: Partial<MathState>): TopicSession {
  const newState: MathState = { ...session.currentState };
  Object.entries(updates).forEach(([key, value]) => {
    if (value !== undefined) {
      newState[key] = value;
    }
  });
  const result = evaluateTopic(session.topic.id, newState);
  
  return {
    ...session,
    currentState: result.state,
    history: [...session.history, result.state],
  };
}

export function resetSession(session: TopicSession): TopicSession {
  return createSession(session.topic);
}

export function getEquations(session: TopicSession) {
  return evaluateTopic(session.topic.id, session.currentState).equations;
}
