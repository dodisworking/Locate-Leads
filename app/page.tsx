'use client';

import { Suspense } from 'react';
import HomePageContent from './page-content';

export default function PageWrapper() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50 flex items-center justify-center">Loading...</div>}>
      <HomePageContent />
    </Suspense>
  );
}
