'use client';

import React, { Suspense } from 'react';
import { NeedsAttentionView } from '@/components/admin/approvals/needs-attention-view';

export default function ApprovalsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F5FAFB]" />}>
      <NeedsAttentionView />
    </Suspense>
  );
}
