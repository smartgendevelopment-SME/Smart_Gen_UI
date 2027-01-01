'use client';

import { useParams } from 'next/navigation';
import { AuditLogDetailView } from '@/components/admin/audit/audit-log-detail-view';

export default function AuditLogDetailPage() {
  const params = useParams<{ id: string }>();
  const id = decodeURIComponent(String(params?.id ?? ''));
  return <AuditLogDetailView id={id} />;
}
