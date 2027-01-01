'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { ApprovalDetailView } from '@/components/admin/approvals/approval-detail-view';

export default function ApprovalDetailPage() {
  const params = useParams<{ id: string }>();
  const itemId = decodeURIComponent(params?.id || '');
  return <ApprovalDetailView itemId={itemId} />;
}
