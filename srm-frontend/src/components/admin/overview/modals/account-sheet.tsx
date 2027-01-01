'use client';

import React from 'react';
import Link from 'next/link';
import { useSelector } from 'react-redux';
import type { RootState } from '@/store/store';
import {
  Bell,
  Building2,
  ChevronRight,
  Contrast,
  Globe,
  Laptop,
  Lock,
  LogOut,
  Shield,
  User,
} from 'lucide-react';

interface AccountSheetProps {
  open: boolean;
  onClose: () => void;
  selectedBranch: string;
  onOpenBranchSwitcher: () => void;
  onSignOut: () => void;
}

export const AccountSheet: React.FC<AccountSheetProps> = ({
  open,
  onClose,
  selectedBranch,
  onOpenBranchSwitcher,
  onSignOut,
}) => {
  const authUser = useSelector((state: RootState) => state.auth.user);
  if (!open) return null;

  const displayName = authUser?.fullName || authUser?.name || 'Admin';
  const initials =
    displayName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p: string) => p[0]?.toUpperCase() || '')
      .join('') || 'AD';
  const roleLabel =
    authUser?.role === 'FRONT_DESK'
      ? 'Front desk'
      : authUser?.role === 'TECHNICIAN'
        ? 'Technician'
        : authUser?.role === 'MANAGER'
          ? 'Manager'
          : 'Admin';
  const rawEmail = authUser?.email || '';
  const maskedEmail = (() => {
    const [local, domain] = rawEmail.split('@');
    if (!local || !domain) return rawEmail || '—';
    return `${local[0]}***@${domain}`;
  })();

  const branchLabel =
    selectedBranch === 'All branches' ? 'All branches' : selectedBranch;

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
        aria-label="Account menu"
        className="fixed inset-x-0 bottom-0 z-50 flex max-h-[88vh] flex-col rounded-t-[24px] bg-white shadow-[0_-10px_40px_rgba(3,133,147,0.16)] lg:absolute lg:inset-x-auto lg:bottom-auto lg:right-0 lg:top-[46px] lg:max-h-[600px] lg:w-[320px] lg:rounded-[18px] lg:border lg:border-[#E2ECEE] lg:shadow-[0_14px_38px_rgba(3,133,147,0.16)]"
      >
        {/* Mobile Handle */}
        <div className="mx-auto mt-3 h-1 w-10 rounded-full bg-[#DCE6E8] lg:hidden" />

        {/* Profile Header */}
        <div className="px-5 pb-4 pt-4">
          <div className="flex items-center gap-3.5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#E6F6F7] text-[16px] font-bold text-[#038593]">
              {initials}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[16px] font-bold text-[#038593]">
                {displayName}
              </p>
              <span className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-[#E6F6F7] px-2 py-0.5 text-[10.5px] font-semibold text-[#038593]">
                <Shield className="h-3 w-3" />
                {roleLabel}
              </span>
              <p className="mt-0.5 truncate text-[12px] text-[#6B7280]">
                {maskedEmail}
              </p>
            </div>
          </div>

          {/* Current Branch Pill */}
          <div className="mt-3.5 flex items-center justify-between rounded-[12px] border border-[#DCE6E8] bg-[#FCFDFE] px-3.5 py-2.5">
            <span className="inline-flex items-center gap-2 text-[13px] font-medium text-[#4B5563]">
              <Building2 className="h-4 w-4 text-[#038593]" />
              {branchLabel}
            </span>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenBranchSwitcher();
              }}
              className="text-[12.5px] font-semibold text-[#038593] hover:underline"
            >
              Switch
            </button>
          </div>
        </div>

        {/* Scrollable Menu Items */}
        <div className="flex-1 overflow-y-auto border-t border-[#EEF3F4] px-3 py-3">
          <p className="px-2.5 pb-1.5 text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#6B7280]">
            Account
          </p>

          <Link
            href="/admin/settings"
            onClick={onClose}
            className="flex items-center justify-between rounded-[12px] border-l-[3px] border-[#038593] bg-[#EEF8F9] px-3 py-2.5 text-[#038593]"
          >
            <div className="flex items-center gap-3">
              <User className="h-4 w-4" />
              <div>
                <p className="text-[13.5px] font-semibold">My profile</p>
                <p className="text-[11px] text-[#6B7280]">Name, phone, photo</p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-[#038593]" />
          </Link>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenBranchSwitcher();
            }}
            className="mt-1 flex w-full items-center justify-between rounded-[12px] px-3 py-2.5 text-left text-[#038593] hover:bg-[#F5FAFA]"
          >
            <div className="flex items-center gap-3">
              <Building2 className="h-4 w-4" />
              <span className="text-[13.5px] font-semibold">Switch branch</span>
            </div>
            <div className="flex items-center gap-1 text-[12px] text-[#6B7280]">
              <span>{branchLabel}</span>
              <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
            </div>
          </button>

          <Link
            href="/reset-password?token=demo"
            onClick={onClose}
            className="mt-0.5 flex items-center justify-between rounded-[12px] px-3 py-2.5 text-[#038593] hover:bg-[#F5FAFA]"
          >
            <div className="flex items-center gap-3">
              <Lock className="h-4 w-4" />
              <span className="text-[13.5px] font-semibold">Change password</span>
            </div>
            <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
          </Link>

          <Link
            href="/admin/settings"
            onClick={onClose}
            className="mt-0.5 flex items-center justify-between rounded-[12px] px-3 py-2.5 text-[#038593] hover:bg-[#F5FAFA]"
          >
            <div className="flex items-center gap-3">
              <Laptop className="h-4 w-4" />
              <span className="text-[13.5px] font-semibold">Devices and sessions</span>
            </div>
            <span className="rounded-full bg-[#F2F4F5] px-2 py-0.5 text-[10.5px] font-semibold text-[#4B5563]">
              3 devices
            </span>
          </Link>

          <p className="px-2.5 pb-1.5 pt-4 text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#6B7280]">
            Preferences
          </p>

          <Link
            href="/admin/settings"
            onClick={onClose}
            className="flex items-center justify-between rounded-[12px] px-3 py-2.5 text-[#038593] hover:bg-[#F5FAFA]"
          >
            <div className="flex items-center gap-3">
              <Bell className="h-4 w-4" />
              <span className="text-[13.5px] font-semibold">Notification settings</span>
            </div>
            <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
          </Link>

          <div className="flex items-center justify-between rounded-[12px] px-3 py-2.5 text-[#038593]">
            <div className="flex items-center gap-3">
              <Globe className="h-4 w-4" />
              <span className="text-[13.5px] font-semibold">Language</span>
            </div>
            <span className="text-[12px] text-[#6B7280]">English</span>
          </div>

          <div className="flex items-center justify-between rounded-[12px] px-3 py-2.5 text-[#038593]">
            <div className="flex items-center gap-3">
              <Contrast className="h-4 w-4" />
              <span className="text-[13.5px] font-semibold">Appearance</span>
            </div>
            <span className="text-[12px] text-[#6B7280]">System</span>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-[#EEF3F4] px-4 py-3">
          <button
            type="button"
            onClick={onSignOut}
            className="flex w-full items-center gap-2.5 rounded-[10px] px-2 py-2 text-[13.5px] font-semibold text-[#038593] transition-colors hover:bg-[#FEF2F2] hover:text-[#DC2626]"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign out</span>
          </button>
          <p className="mt-1 text-center text-[11px] text-[#6B7280]">
            SmartGen 1.0.0
          </p>
        </div>
      </div>
    </>
  );
};
