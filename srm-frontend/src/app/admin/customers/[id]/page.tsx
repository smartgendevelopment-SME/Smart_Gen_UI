'use client';

import { useParams } from 'next/navigation';
import { CustomerDetailView } from '@/components/admin/customers/customer-detail-view';

export default function CustomerDetailPage() {
  const params = useParams<{ id: string }>();
  const id = decodeURIComponent(String(params?.id ?? ''));
  return <CustomerDetailView customerId={id} />;
}
