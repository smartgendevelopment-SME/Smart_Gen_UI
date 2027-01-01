'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  BellOff,
  FileText,
  Inbox,
  MailOpen,
  Moon,
  Settings,
  UserPlus,
  X,
} from 'lucide-react';
import type { NotificationItem } from './modal-data';
import { useGetNotificationsQuery } from '@/services/api/adminScreensApiSlice';

const READ_NOTIF_KEY = 'smartgen_read_notifications_v1';

interface NotificationsPopoverProps {
  open: boolean;
  onClose: () => void;
  selectedBranch: string;
  onShowAllBranches: () => void;
  unreadCount: number;
  onUnreadCountChange: (count: number) => void;
}

function NotifIcon({ variant }: { variant: NotificationItem['variant'] }) {
  switch (variant) {
    case 'registration':
      return (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] bg-[#02A9B7] text-white">
          <UserPlus className="h-4 w-4" strokeWidth={2} />
        </span>
      );
    case 'online':
      return (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] bg-[#02A9B7] text-white">
          <Inbox className="h-4 w-4" strokeWidth={2} />
        </span>
      );
    case 'overdue':
      return (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] bg-[#FDECEC] text-[#DC2626]">
          <AlertTriangle className="h-4 w-4" strokeWidth={2} />
        </span>
      );
    case 'credit':
      return (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] bg-[#02A9B7] text-white">
          <FileText className="h-4 w-4" strokeWidth={2} />
        </span>
      );
  }
}

export const NotificationsPopover: React.FC<NotificationsPopoverProps> = ({
  open,
  onClose,
  selectedBranch,
  onShowAllBranches,
  onUnreadCountChange,
}) => {
  const { data: notifRes } = useGetNotificationsQuery({ branch: selectedBranch });
  const [readIds, setReadIds] = useState<string[]>([]);
  const [tab, setTab] = useState<'all' | 'unread'>('all');
  const [showBanner, setShowBanner] = useState(true);

  const todayKey = () => new Date().toISOString().slice(0, 10);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(READ_NOTIF_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.date === todayKey() && Array.isArray(parsed.ids)) {
        setReadIds(parsed.ids);
      } else {
        // New day: active alerts resurface as unread
        window.localStorage.removeItem(READ_NOTIF_KEY);
      }
    } catch {
      // ignore
    }
  }, []);

  const items: NotificationItem[] = useMemo(
    () =>
      (notifRes?.data.items ?? []).map((n) => ({
        ...n,
        unread: n.unread && !readIds.includes(n.id),
      })),
    [notifRes, readIds],
  );

  const visibleItems = useMemo(() => {
    let list = items;
    if (selectedBranch !== 'All branches') {
      list = list.filter((i) => i.branch === selectedBranch);
    }
    if (tab === 'unread') {
      list = list.filter((i) => i.unread);
    }
    return list;
  }, [items, selectedBranch, tab]);

  const unreadTotal = useMemo(() => items.filter((i) => i.unread).length, [items]);

  useEffect(() => {
    onUnreadCountChange(unreadTotal);
  }, [unreadTotal, onUnreadCountChange]);

  const persistReadIds = (next: string[]) => {
    setReadIds(next);
    try {
      window.localStorage.setItem(
        READ_NOTIF_KEY,
        JSON.stringify({ date: todayKey(), ids: next }),
      );
    } catch {
      // ignore
    }
  };

  const handleMarkAllRead = () => {
    persistReadIds(Array.from(new Set([...readIds, ...items.map((i) => i.id)])));
    // Keep alerts visible under "All" instead of showing an empty Unread list
    setTab('all');
  };

  const handleToggleRead = (id: string) => {
    const next = readIds.includes(id)
      ? readIds.filter((r) => r !== id)
      : [...readIds, id];
    persistReadIds(next);
  };

  if (!open) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[1px] lg:bg-transparent lg:backdrop-blur-none"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Notifications"
        className="fixed inset-x-0 bottom-0 z-50 flex max-h-[88vh] flex-col rounded-t-[24px] bg-white shadow-[0_-10px_40px_rgba(3,133,147,0.16)] lg:absolute lg:inset-x-auto lg:bottom-auto lg:right-0 lg:top-[46px] lg:max-h-[560px] lg:w-[390px] lg:rounded-[18px] lg:border lg:border-[#E2ECEE] lg:shadow-[0_14px_38px_rgba(3,133,147,0.16)]"
      >
        {/* Mobile Drag Handle */}
        <div className="mx-auto mt-3 h-1 w-10 rounded-full bg-[#DCE6E8] lg:hidden" />

        {/* Header */}
        <div className="px-4 pb-3 pt-3 lg:pt-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h2 className="text-[17px] font-bold text-[#038593] lg:text-[15.5px]">
                Notifications
              </h2>
              <span className="rounded-full bg-[#E6F6F7] px-2 py-0.5 text-[11px] font-bold text-[#038593]">
                {unreadTotal} new
              </span>
            </div>

            <button
              type="button"
              onClick={handleMarkAllRead}
              className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#038593] hover:underline"
            >
              <Settings className="h-3.5 w-3.5" />
              <span>Mark all as read</span>
            </button>
          </div>

          {/* Segmented Tabs */}
          <div className="mt-3 grid grid-cols-2 rounded-[10px] bg-[#F2F5F6] p-1">
            <button
              type="button"
              onClick={() => setTab('all')}
              className={`rounded-[7px] py-1.5 text-[12.5px] font-semibold transition-colors ${
                tab === 'all'
                  ? 'bg-white text-[#038593] shadow-sm'
                  : 'text-[#6B7280] hover:text-[#1F2937]'
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setTab('unread')}
              className={`rounded-[7px] py-1.5 text-[12.5px] font-semibold transition-colors ${
                tab === 'unread'
                  ? 'bg-white text-[#038593] shadow-sm'
                  : 'text-[#6B7280] hover:text-[#1F2937]'
              }`}
            >
              Unread {unreadTotal}
            </button>
          </div>
        </div>

        {/* Scope Bar */}
        {selectedBranch !== 'All branches' && (
          <div className="flex items-center justify-between bg-[#E7F0F2] px-4 py-2 text-[11.5px]">
            <span className="text-[#4B5563]">Showing {selectedBranch} only.</span>
            <button
              type="button"
              onClick={onShowAllBranches}
              className="font-semibold text-[#038593] hover:underline"
            >
              Show all branches
            </button>
          </div>
        )}

        {/* Quiet Hours / Push Banner */}
        {showBanner && (
          <div className="mx-3 mt-2.5 flex items-start justify-between gap-2 rounded-[12px] bg-[#E3EFF1] px-3 py-2.5 text-[11.5px] text-[#4B5563]">
            <div className="flex items-start gap-2">
              <Moon className="mt-0.5 hidden h-3.5 w-3.5 shrink-0 text-[#4B5563] lg:block" />
              <BellOff className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#038593] lg:hidden" />
              <span className="hidden lg:inline">
                Quiet hours on until 7:00 AM. Items still arrive here.
              </span>
              <span className="lg:hidden">
                Push notifications are off. Turn them on to get approvals instantly.
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setShowBanner(false)}
                className="font-semibold text-[#038593] hover:underline lg:hidden"
              >
                Turn on
              </button>
              <button
                type="button"
                onClick={() => setShowBanner(false)}
                aria-label="Dismiss banner"
                className="text-[#6B7280] hover:text-[#1F2937]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* List */}
        <ul className="mt-2 flex-1 divide-y divide-[#EEF3F4] overflow-y-auto">
          {visibleItems.length === 0 ? (
            <li className="px-6 py-10 text-center text-[13px] text-[#6B7280]">
              You&apos;re all caught up!
            </li>
          ) : (
            visibleItems.map((item) => (
              <li
                key={item.id}
                className={`flex items-start gap-2.5 px-4 py-3.5 transition-colors hover:bg-[#F3FAFA] ${
                  item.unread ? 'bg-[#EEF9FA]' : 'bg-white'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`mt-3.5 h-2 w-2 shrink-0 rounded-full ${
                    item.unread ? 'bg-[#038593]' : 'bg-transparent'
                  }`}
                />
                <NotifIcon variant={item.variant} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[13px] font-semibold leading-snug text-[#038593]">
                      {item.title}
                    </p>
                    <span className="shrink-0 text-[10.5px] text-[#6B7280]">
                      {item.time}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[12px] text-[#4B5563]">{item.subtitle}</p>
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          item.tag.tone === 'amber'
                            ? 'bg-[#FDF1E0] text-[#B45309]'
                            : item.tag.tone === 'red'
                              ? 'bg-[#FDECEC] text-[#DC2626]'
                              : 'bg-white text-[#038593] border border-[#CFE7E9]'
                        }`}
                      >
                        {item.tag.label}
                      </span>
                      <span className="text-[10.5px] text-[#6B7280]">{item.meta}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleToggleRead(item.id)}
                      title={item.unread ? 'Mark as read' : 'Mark as unread'}
                      className="flex h-6 w-6 items-center justify-center rounded-md border border-[#DCE6E8] bg-white text-[#038593] hover:bg-[#E6F6F7]"
                    >
                      <MailOpen className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </li>
            ))
          )}
        </ul>

        {/* Footer */}
        <div className="border-t border-[#EEF3F4] px-4 py-3">
          <Link
            href="/admin/repairs"
            onClick={onClose}
            className="flex h-[44px] w-full items-center justify-center gap-1.5 rounded-[12px] border border-[#038593] text-[13.5px] font-semibold text-[#038593] transition-colors hover:bg-[#E8F6F7] lg:h-auto lg:border-0 lg:py-1 lg:text-[12.5px] lg:hover:bg-transparent lg:hover:underline"
          >
            <span>See all notifications</span>
            <ArrowRight className="h-3.5 w-3.5 hidden lg:inline" />
          </Link>
        </div>
      </div>
    </>
  );
};
