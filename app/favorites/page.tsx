import { Suspense } from 'react';
import FavoritesClient from './FavoritesClient';

export const metadata = {
  title: '收藏与错题 - MathLab',
};

export default function FavoritesPage() {
  return (
    <Suspense
      fallback={<div className="max-w-3xl mx-auto px-4 py-10 text-center text-gray-500">加载中…</div>}
    >
      <FavoritesClient />
    </Suspense>
  );
}
