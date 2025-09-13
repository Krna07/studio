'use client';

import { Suspense } from 'react';
import { RouteSearchResults } from '@/components/route-search-results';

function RouteSearchPage() {
    return <RouteSearchResults />;
}

export default function RouteSearchPageSuspense() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <RouteSearchPage />
    </Suspense>
  );
}
