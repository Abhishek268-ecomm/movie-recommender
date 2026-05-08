import { Suspense } from 'react';
import RecommendClient from './RecommendClient';

export const dynamic = 'force-dynamic';

export default function RecommendPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0f0f0f] flex items-center justify-center text-white">
          <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <RecommendClient />
    </Suspense>
  );
}
