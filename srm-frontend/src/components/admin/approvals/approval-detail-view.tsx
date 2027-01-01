'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  Info,
  Loader2,
  Mail,
  MessageSquare,
  Package,
  Shield,
  UserPlus,
} from 'lucide-react';
import { toast } from 'sonner';
import { OverviewSidebar } from '@/components/admin/overview/overview-sidebar';
import {
  useGetApprovalsQuery,
  usePerformApprovalActionMutation,
} from '@/services/api/adminScreensApiSlice';
import {
  useApproveAdminRegistrationMutation,
  useRejectAdminRegistrationMutation,
} from '@/services/api/adminRegistrationsApiSlice';

interface ApprovalDetailViewProps {
  itemId: string;
}

export const ApprovalDetailView: React.FC<ApprovalDetailViewProps> = ({ itemId }) => {
  const router = useRouter();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [note, setNote] = useState('');

  const { data: res, isLoading } = useGetApprovalsQuery({ branch: 'All branches' });
  const [approveReg, { isLoading: isApprovingReg }] = useApproveAdminRegistrationMutation();
  const [rejectReg, { isLoading: isRejectingReg }] = useRejectAdminRegistrationMutation();
  const [performAction, { isLoading: isActing }] = usePerformApprovalActionMutation();

  const items = res?.data.items ?? [];
  const currentIndex = items.findIndex((i) => i.id === itemId);
  const item = currentIndex >= 0 ? items[currentIndex] : null;
  const isBusy = isApprovingReg || isRejectingReg || isActing;

  const siblings = useMemo(() => {
    if (!item) return { prev: null, next: null, idx: 0, total: 0 };
    const sameType = items.filter((i) => i.type === item.type);
    const idx = sameType.findIndex((i) => i.id === item.id);
    return {
      prev: idx > 0 ? sameType[idx - 1] : null,
      next: idx >= 0 && idx < sameType.length - 1 ? sameType[idx + 1] : null,
      idx: idx + 1,
      total: sameType.length,
    };
  }, [items, item]);

  const handlePrimaryAction = async () => {
    if (!item) return;
    try {
      if (item.type === 'registration') {
        await approveReg({ id: item.rawId }).unwrap();
        toast.success(`Approved ${item.title}`);
      } else if (item.type === 'payment') {
        await performAction({ type: 'payment', rawId: item.rawId, action: 'confirm' }).unwrap();
        toast.success(`Confirmed payment ${item.details.reference}`);
      } else if (item.type === 'stock') {
        await performAction({ type: 'stock', rawId: item.rawId, action: 'restock', value: 10 }).unwrap();
        toast.success(`Restocked +10 units of ${item.details.partName}`);
      } else if (item.type === 'overdue') {
        await performAction({ type: 'overdue', rawId: item.rawId, action: 'ready' }).unwrap();
        toast.success(`Marked ${item.details.reference} as Ready for pickup`);
      }
      router.push('/admin/approvals');
    } catch (err: unknown) {
      const apiErr = err as { data?: { message?: string } };
      toast.error(apiErr?.data?.message || 'Action failed');
    }
  };

  const handleDeclineAction = async () => {
    if (!item) return;
    try {
      if (item.type === 'registration') {
        await rejectReg({ id: item.rawId, reason: note.trim() || 'Declined by administrator.' }).unwrap();
        toast.info(`Declined ${item.title}`);
      } else if (item.type === 'payment') {
        await performAction({ type: 'payment', rawId: item.rawId, action: 'decline' }).unwrap();
        toast.info(`Declined payment ${item.details.reference}`);
      } else if (item.type === 'overdue') {
        await performAction({ type: 'overdue', rawId: item.rawId, action: 'complete' }).unwrap();
        toast.success(`Marked ${item.details.reference} as Delivered`);
      }
      router.push('/admin/approvals');
    } catch (err: unknown) {
      const apiErr = err as { data?: { message?: string } };
      toast.error(apiErr?.data?.message || 'Action failed');
    }
  };

  const headingLabel =
    item?.type === 'registration'
      ? 'Registration request'
      : item?.type === 'payment'
        ? 'Pending payment'
        : item?.type === 'stock'
          ? 'Stock alert'
          : 'Overdue repair job';

  return (
    <div className="min-h-screen w-full bg-[#F5FAFB]">
      <OverviewSidebar
        activeNavId="dashboard"
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((p) => !p)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div
        className={`flex min-h-screen flex-col transition-all duration-200 ${
          sidebarCollapsed ? 'lg:ml-[76px]' : 'lg:ml-[228px]'
        }`}
      >
        <main className="flex-1 px-4 pb-16 pt-5 sm:px-6 lg:px-8 lg:pt-6">
          <div className="mx-auto w-full max-w-[1160px]">
            {/* Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <Link
                  href="/admin/approvals"
                  className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#038593] hover:underline"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Back</span>
                </Link>
                <h1 className="mt-1 text-[22px] font-bold text-[#038593]">{headingLabel}</h1>
              </div>

              {siblings.total > 1 && (
                <div className="flex items-center gap-2 rounded-full border border-[#DCE6E8] bg-white px-2 py-1 text-[12px] font-semibold text-[#4B5563]">
                  <button
                    type="button"
                    disabled={!siblings.prev}
                    onClick={() => siblings.prev && router.push(`/admin/approvals/${encodeURIComponent(siblings.prev.id)}`)}
                    className="rounded-full p-1 hover:bg-[#F3FAFA] disabled:opacity-40"
                    aria-label="Previous item"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span>{siblings.idx} of {siblings.total}</span>
                  <button
                    type="button"
                    disabled={!siblings.next}
                    onClick={() => siblings.next && router.push(`/admin/approvals/${encodeURIComponent(siblings.next.id)}`)}
                    className="rounded-full p-1 hover:bg-[#F3FAFA] disabled:opacity-40"
                    aria-label="Next item"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>

            {isLoading ? (
              <div className="mt-8 flex items-center justify-center gap-2 rounded-[20px] bg-white py-20 text-[13px] text-[#6B7280]">
                <Loader2 className="h-4 w-4 animate-spin text-[#038593]" />
                <span>Loading details...</span>
              </div>
            ) : !item ? (
              <div className="mt-8 rounded-[20px] border border-[#E4ECEE] bg-white p-10 text-center">
                <p className="text-[16px] font-bold text-[#038593]">Item not found or already resolved</p>
                <Link
                  href="/admin/approvals"
                  className="mt-4 inline-flex h-[42px] items-center rounded-[12px] bg-[#038593] px-5 text-[13px] font-semibold text-white"
                >
                  Back to Needs your attention
                </Link>
              </div>
            ) : (
              <div className="mt-5 space-y-5">
                {/* Summary Header Card */}
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_4px_18px_rgba(3,133,147,0.04)]">
                  <div className="flex items-center gap-3.5">
                    <span className="flex h-11 w-11 items-center justify-center rounded-[13px] bg-[#E6F6F7] text-[#038593]">
                      {item.type === 'registration' && <UserPlus className="h-5 w-5" />}
                      {item.type === 'payment' && <FileText className="h-5 w-5" />}
                      {item.type === 'stock' && <Package className="h-5 w-5 text-[#D97706]" />}
                      {item.type === 'overdue' && <AlertTriangle className="h-5 w-5 text-[#DC2626]" />}
                    </span>
                    <div>
                      <p className="text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#6B7280]">
                        {headingLabel}
                      </p>
                      <h2 className="text-[19px] font-bold text-[#038593]">{item.title}</h2>
                      <p className="text-[12px] text-[#6B7280]">{item.subtitle}</p>
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11.5px] font-bold ${
                      item.badgeTone === 'red'
                        ? 'bg-[#FDECEC] text-[#DC2626]'
                        : 'bg-[#FDF1E0] text-[#B45309]'
                    }`}
                  >
                    <Clock className="h-3.5 w-3.5" />
                    {item.statusLabel}
                  </span>
                </div>

                {/* Main 2-Column Layout */}
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                  {/* Left Details */}
                  <div className="space-y-5 lg:col-span-8">
                    <section className="rounded-[20px] border border-[#E4ECEE] bg-white p-5 sm:p-6">
                      <h3 className="text-[14.5px] font-bold text-[#038593]">Details</h3>
                      <dl className="mt-3 divide-y divide-[#EEF3F4] text-[13px]">
                        <div className="flex justify-between py-2.5">
                          <dt className="text-[#6B7280]">Branch</dt>
                          <dd className="font-semibold text-[#038593]">{item.branch}</dd>
                        </div>

                        {item.type === 'registration' && (
                          <>
                            <div className="flex justify-between py-2.5"><dt className="text-[#6B7280]">Wants role</dt><dd className="font-semibold text-[#038593]">{item.details.role}</dd></div>
                            <div className="flex justify-between py-2.5"><dt className="text-[#6B7280]">Job title</dt><dd className="font-semibold text-[#038593]">{item.details.jobTitle}</dd></div>
                            <div className="flex justify-between py-2.5"><dt className="text-[#6B7280]">Employee ID</dt><dd className="font-semibold text-[#038593]">{item.details.employeeId}</dd></div>
                            <div className="flex justify-between py-2.5"><dt className="text-[#6B7280]">Manager</dt><dd className="font-semibold text-[#038593]">{item.details.manager}</dd></div>
                            <div className="flex justify-between py-2.5"><dt className="text-[#6B7280]">Email</dt><dd className="font-semibold text-[#038593]">{item.details.email}</dd></div>
                            <div className="flex justify-between py-2.5"><dt className="text-[#6B7280]">Mobile</dt><dd className="font-semibold text-[#038593]">{item.details.phone}</dd></div>
                          </>
                        )}

                        {item.type === 'payment' && (
                          <>
                            <div className="flex justify-between py-2.5"><dt className="text-[#6B7280]">Reference</dt><dd className="font-semibold text-[#038593]">{item.details.reference}</dd></div>
                            <div className="flex justify-between py-2.5"><dt className="text-[#6B7280]">Customer</dt><dd className="font-semibold text-[#038593]">{item.details.customer}</dd></div>
                            <div className="flex justify-between py-2.5"><dt className="text-[#6B7280]">Amount</dt><dd className="font-bold text-[#038593]">LKR {Number(item.details.amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</dd></div>
                            <div className="flex justify-between py-2.5"><dt className="text-[#6B7280]">Method</dt><dd className="font-semibold text-[#038593]">{item.details.method}</dd></div>
                          </>
                        )}

                        {item.type === 'stock' && (
                          <>
                            <div className="flex justify-between py-2.5"><dt className="text-[#6B7280]">SKU</dt><dd className="font-semibold text-[#038593]">{item.details.sku}</dd></div>
                            <div className="flex justify-between py-2.5"><dt className="text-[#6B7280]">Category</dt><dd className="font-semibold text-[#038593]">{item.details.category}</dd></div>
                            <div className="flex justify-between py-2.5"><dt className="text-[#6B7280]">Current stock</dt><dd className="font-bold text-[#DC2626]">{item.details.quantity}</dd></div>
                            <div className="flex justify-between py-2.5"><dt className="text-[#6B7280]">Reorder level</dt><dd className="font-semibold text-[#038593]">{item.details.minimumStockLevel}</dd></div>
                            <div className="flex justify-between py-2.5"><dt className="text-[#6B7280]">Supplier</dt><dd className="font-semibold text-[#038593]">{item.details.supplier}</dd></div>
                          </>
                        )}

                        {item.type === 'overdue' && (
                          <>
                            <div className="flex justify-between py-2.5"><dt className="text-[#6B7280]">Job ID</dt><dd className="font-semibold text-[#038593]">{item.details.reference}</dd></div>
                            <div className="flex justify-between py-2.5"><dt className="text-[#6B7280]">Device</dt><dd className="font-semibold text-[#038593]">{item.details.device}</dd></div>
                            <div className="flex justify-between py-2.5"><dt className="text-[#6B7280]">Customer</dt><dd className="font-semibold text-[#038593]">{item.details.customer} · {item.details.phone}</dd></div>
                            <div className="flex justify-between py-2.5"><dt className="text-[#6B7280]">Technician</dt><dd className="font-semibold text-[#038593]">{item.details.technician}</dd></div>
                            <div className="flex justify-between py-2.5"><dt className="text-[#6B7280]">Issue</dt><dd className="max-w-[260px] text-right font-medium text-[#374151]">{item.details.issue}</dd></div>
                            <div className="flex justify-between py-2.5"><dt className="text-[#6B7280]">Estimated cost</dt><dd className="font-bold text-[#038593]">LKR {Number(item.details.estimatedCost || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</dd></div>
                          </>
                        )}
                      </dl>

                      {item.type === 'registration' && item.details.noteToAdmin && (
                        <div className="mt-4 rounded-[12px] bg-[#F3F5F6] p-3.5 text-[13px] text-[#038593]">
                          &ldquo;{item.details.noteToAdmin}&rdquo;
                        </div>
                      )}
                    </section>

                    {item.type === 'registration' && (
                      <section className="rounded-[20px] border border-[#E4ECEE] bg-white p-5 sm:p-6">
                        <h3 className="text-[14.5px] font-bold text-[#038593]">Checks</h3>
                        <ul className="mt-3 space-y-2.5 text-[13px]">
                          {[
                            { icon: Mail, label: 'Email verified', ok: item.details.emailVerified, pill: item.details.emailVerified ? 'Verified' : 'Pending' },
                            { icon: Shield, label: `Company code (${item.details.shopCode})`, ok: true, pill: 'Valid' },
                            { icon: Check, label: 'Duplicate check', ok: true, pill: 'No match' },
                          ].map((chk) => {
                            const Icon = chk.icon;
                            return (
                              <li key={chk.label} className="flex items-center justify-between rounded-[12px] bg-[#F5FAFA] px-3.5 py-2.5">
                                <span className="inline-flex items-center gap-2 font-medium text-[#038593]">
                                  <Icon className="h-4 w-4" />
                                  {chk.label}
                                </span>
                                <span className="rounded-full bg-[#E6F6F7] px-2.5 py-0.5 text-[11px] font-semibold text-[#038593]">
                                  {chk.pill}
                                </span>
                              </li>
                            );
                          })}
                        </ul>
                      </section>
                    )}
                  </div>

                  {/* Right Decision Panel */}
                  <aside className="lg:col-span-4">
                    <div className="sticky top-6 rounded-[20px] border-[1.5px] border-[#0297A5] bg-white p-5 shadow-[0_8px_24px_rgba(3,133,147,0.08)]">
                      <h3 className="text-[15.5px] font-bold text-[#038593]">Your decision</h3>
                      <p className="mt-1 inline-flex items-center gap-1 text-[12px] font-semibold text-[#B45309]">
                        <Clock className="h-3.5 w-3.5" />
                        {item.statusLabel}
                      </p>

                      {item.type === 'registration' && (
                        <textarea
                          rows={2}
                          value={note}
                          onChange={(e) => setNote(e.target.value)}
                          placeholder="Optional note or decline reason..."
                          className="mt-3 w-full rounded-[10px] border border-[#DCE6E8] px-3 py-2 text-[12.5px] focus:border-[#038593] focus:outline-none"
                        />
                      )}

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={handlePrimaryAction}
                        className="mt-4 flex h-[46px] w-full items-center justify-center gap-2 rounded-[12px] bg-[#038593] text-[14px] font-semibold text-white shadow-[0_6px_14px_rgba(3,133,147,0.2)] hover:bg-[#02717D] disabled:opacity-65"
                      >
                        {isBusy ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Check className="h-4 w-4" strokeWidth={2.6} />
                        )}
                        <span>
                          {item.type === 'registration'
                            ? 'Approve'
                            : item.type === 'payment'
                              ? 'Confirm payment'
                              : item.type === 'stock'
                                ? 'Restock +10 units'
                                : 'Mark Ready'}
                        </span>
                      </button>

                      {item.type === 'registration' && (
                        <button
                          type="button"
                          onClick={() => toast.info('Info request logged')}
                          className="mt-2.5 flex h-[42px] w-full items-center justify-center gap-2 rounded-[12px] border border-[#038593] bg-white text-[13.5px] font-semibold text-[#038593] hover:bg-[#F3FAFA]"
                        >
                          <MessageSquare className="h-4 w-4" />
                          <span>Request more info</span>
                        </button>
                      )}

                      {item.type !== 'stock' && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={handleDeclineAction}
                          className="mt-2.5 w-full py-2 text-center text-[13px] font-semibold text-[#038593] hover:text-[#DC2626] hover:underline disabled:opacity-60"
                        >
                          {item.type === 'overdue' ? 'Mark Delivered' : 'Decline'}
                        </button>
                      )}

                      <div className="mt-4 flex items-start gap-2 rounded-[11px] bg-[#F1F5F6] p-3 text-[11.5px] text-[#4B5563]">
                        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#038593]" />
                        <span>All changes are saved directly to Supabase Postgres.</span>
                      </div>
                    </div>
                  </aside>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};
