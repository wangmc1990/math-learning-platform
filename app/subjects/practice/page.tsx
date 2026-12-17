import { Suspense } from 'react';
import PracticeClient from './PracticeClient';

export const metadata = {
  title: '综合学科练习 - MathLab',
};

export default function PracticePage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-3xl mx-auto px-4 py-10 text-center text-gray-500">正在加载题目…</div>
      }
    >
      <PracticeClient />
    </Suspense>
  );
}
