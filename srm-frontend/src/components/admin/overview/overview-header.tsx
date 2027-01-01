'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '@/store/store';
import { getRolePermissions } from '@/lib/auth/rbac';
import {
  Bell,
  Building2,
  ChevronDown,
  Layers,
  Menu,
  Search,
} from 'lucide-react';
import { logout } from '@/store/slices/authSlice';
import { clearAuthCookiesAndStorage } from '@/lib/auth/signInService';
import { persistSelectedBranch } from '@/hooks/useSelectedBranch';
import { persistSelectedDepartment } from '@/hooks/useSelectedDepartment';
import { useGetNotificationsQuery } from '@/services/api/adminScreensApiSlice';
import { DATE_RANGE_OPTIONS, type DateRangeKey } from './overview-data';
import { BranchFilterModal, DepartmentFilterModal } from './modals/filter-modals';
import { NotificationsPopover } from './modals/notifications-popover';
import { GlobalSearchModal } from './modals/global-search-modal';
import { AccountSheet } from './modals/account-sheet';
import { DateRangeSelector } from './modals/date-range-selector';
import type { CustomDateRange } from './modals/date-range-popover';

interface OverviewHeaderProps {
  title?: string;
  showDateRange?: boolean;
  showDepartment?: boolean;
  selectedBranch: string;
  onBranchChange: (branch: string) => void;
  selectedDepartment: string;
  onDepartmentChange: (department: string) => void;
  dateRange: DateRangeKey;
  onDateRangeChange: (range: DateRangeKey) => void;
  customDateRange?: CustomDateRange | null;
  onCustomDateRangeChange?: (range: CustomDateRange) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenMobileMenu: () => void;
  branchModalOpen?: boolean;
  onBranchModalOpenChange?: (open: boolean) => void;
}

export const OverviewHeader: React.FC<OverviewHeaderProps> = ({
  title = 'Overview',
  showDateRange = true,
  showDepartment = true,
  selectedBranch,
  onBranchChange,
  selectedDepartment,
  onDepartmentChange,
  dateRange,
  onDateRangeChange,
  customDateRange = null,
  onCustomDateRangeChange,
  onOpenMobileMenu,
  branchModalOpen: controlledBranchOpen,
  onBranchModalOpenChange,
}) => {
  const router = useRouter();
  const dispatch = useDispatch();
  const authUser = useSelector((state: RootState) => state.auth.user);
  const [cookieRole, setCookieRole] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const match = document.cookie.match(/(?:^|;\s*)user_role=([^;]+)/);
    setCookieRole(match ? decodeURIComponent(match[1]) : undefined);
  }, []);

  const perms = getRolePermissions(authUser?.role || cookieRole || 'ADMIN');

  const [internalBranchOpen, setInternalBranchOpen] = useState(false);
  const [deptOpen, setDeptOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const { data: notifRes } = useGetNotificationsQuery({ branch: selectedBranch });
  const liveUnreadCount = (notifRes?.data.items ?? []).filter((n) => n.unread).length;
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    setUnreadCount(liveUnreadCount);
  }, [liveUnreadCount]);

  const branchOpen = controlledBranchOpen ?? internalBranchOpen;
  const setBranchOpen = (next: boolean) => {
    if (onBranchModalOpenChange) {
      onBranchModalOpenChange(next);
    } else {
      setInternalBranchOpen(next);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const closeAllPopovers = () => {
    setBranchOpen(false);
    setDeptOpen(false);
    setNotifOpen(false);
    setAccountOpen(false);
  };

  const handleSignOut = () => {
    clearAuthCookiesAndStorage();
    dispatch(logout());
    router.replace('/login');
  };

  return (
    <>
      <header className="w-full border-b border-[#EEF3F4] bg-white px-4 pb-3 pt-4 sm:px-6 lg:border-b-0 lg:bg-transparent lg:px-7 lg:pb-0 lg:pt-5">
        {/* Top Row */}
        <div className="flex items-center justify-between gap-3">
          {/* Left: Title + Desktop Filter Pills */}
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <h1 className="text-[22px] font-bold tracking-[-0.02em] text-[#038593] sm:text-[24px]">
              {title}
            </h1>

            <div className="hidden items-center gap-2 lg:flex">
              {/* Branch Trigger + Popover (RBAC gated) */}
              {perms.canSwitchBranch && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    const next = !branchOpen;
                    closeAllPopovers();
                    setBranchOpen(next);
                  }}
                  aria-expanded={branchOpen}
                  className={`inline-flex h-[38px] items-center gap-2 rounded-full border bg-white px-3.5 text-[12.5px] font-medium text-[#038593] shadow-[0_1px_2px_rgba(3,133,147,0.04)] transition-colors ${
                    branchOpen
                      ? 'border-[#0297A5] ring-2 ring-[#93DCE1]/45'
                      : 'border-[#DDE7E9] hover:border-[#02A9B7]'
                  }`}
                >
                  <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{selectedBranch}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${
                      branchOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                <BranchFilterModal
                  open={branchOpen}
                  onClose={() => setBranchOpen(false)}
                  selectedBranch={selectedBranch}
                  selectedDepartment={selectedDepartment}
                  onApplyBranch={(branch) => {
                    persistSelectedBranch(branch);
                    onBranchChange(branch);
                  }}
                />
              </div>
              )}

              {/* Department Trigger + Popover (RBAC gated) */}
              {showDepartment && perms.canSwitchDepartment && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    const next = !deptOpen;
                    closeAllPopovers();
                    setDeptOpen(next);
                  }}
                  aria-expanded={deptOpen}
                  className={`inline-flex h-[38px] items-center gap-2 rounded-full border bg-white px-3.5 text-[12.5px] font-medium text-[#038593] shadow-[0_1px_2px_rgba(3,133,147,0.04)] transition-colors ${
                    deptOpen
                      ? 'border-[#0297A5] ring-2 ring-[#93DCE1]/45'
                      : 'border-[#DDE7E9] hover:border-[#02A9B7]'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{selectedDepartment}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${
                      deptOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                <DepartmentFilterModal
                  open={deptOpen}
                  onClose={() => setDeptOpen(false)}
                  selectedDepartment={selectedDepartment}
                  onApplyDepartment={(dept) => {
                    persistSelectedDepartment(dept);
                    onDepartmentChange(dept);
                  }}
                />
              </div>
              )}
            </div>
          </div>

          {/* Right: Search, Bell, Avatar / Hamburger */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Desktop Search Trigger */}
            <button
              type="button"
              onClick={() => {
                closeAllPopovers();
                setSearchOpen(true);
              }}
              className="hidden h-[38px] w-[220px] items-center gap-2 rounded-full border border-[#DDE7E9] bg-white px-3.5 text-left text-[12.5px] text-[#6B7280] shadow-[0_1px_2px_rgba(3,133,147,0.04)] transition-colors hover:border-[#02A9B7] md:inline-flex xl:w-[250px]"
            >
              <Search className="h-4 w-4 shrink-0 text-[#6B7280]" aria-hidden="true" />
              <span className="truncate">Search jobs, stock, users</span>
            </button>

            {/* Mobile Search Icon */}
            <button
              type="button"
              onClick={() => {
                closeAllPopovers();
                setSearchOpen(true);
              }}
              aria-label="Open search"
              className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full border border-[#DDE7E9] bg-white text-[#4B5563] shadow-[0_1px_2px_rgba(3,133,147,0.04)] transition-colors hover:border-[#02A9B7] hover:text-[#038593] md:hidden"
            >
              <Search className="h-[17px] w-[17px]" strokeWidth={1.8} aria-hidden="true" />
            </button>

            {/* Notification Bell + Popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  const next = !notifOpen;
                  closeAllPopovers();
                  setNotifOpen(next);
                }}
                aria-expanded={notifOpen}
                aria-label={`Notifications (${unreadCount} unread)`}
                className={`relative flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full border bg-white text-[#4B5563] shadow-[0_1px_2px_rgba(3,133,147,0.04)] transition-colors ${
                  notifOpen
                    ? 'border-[#0297A5] text-[#038593] ring-2 ring-[#93DCE1]/45'
                    : 'border-[#DDE7E9] hover:border-[#02A9B7] hover:text-[#038593]'
                }`}
              >
                <Bell className="h-[17px] w-[17px]" strokeWidth={1.8} aria-hidden="true" />
                {unreadCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#F5921E] px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              <NotificationsPopover
                open={notifOpen}
                onClose={() => setNotifOpen(false)}
                selectedBranch={selectedBranch}
                onShowAllBranches={() => onBranchChange('All branches')}
                unreadCount={unreadCount}
                onUnreadCountChange={setUnreadCount}
              />
            </div>

            {/* Avatar Trigger + Account Sheet */}
            <div className="relative hidden lg:block">
              <button
                type="button"
                onClick={() => {
                  const next = !accountOpen;
                  closeAllPopovers();
                  setAccountOpen(next);
                }}
                aria-expanded={accountOpen}
                aria-label="Account menu"
                className={`flex h-[38px] items-center gap-1 rounded-full border bg-[#E6F6F7] pl-2.5 pr-2 text-[12px] font-bold text-[#038593] transition-colors ${
                  accountOpen
                    ? 'border-[#0297A5] ring-2 ring-[#93DCE1]/45'
                    : 'border-[#DDE7E9] hover:border-[#02A9B7]'
                }`}
              >
                <span>{perms.shortBadge}</span>
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <AccountSheet
                open={accountOpen}
                onClose={() => setAccountOpen(false)}
                selectedBranch={selectedBranch}
                onOpenBranchSwitcher={() => setBranchOpen(true)}
                onSignOut={handleSignOut}
              />
            </div>

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={onOpenMobileMenu}
              aria-label="Open navigation menu"
              className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full border border-[#DDE7E9] bg-white text-[#1F2937] shadow-[0_1px_2px_rgba(3,133,147,0.04)] transition-colors hover:border-[#02A9B7] hover:text-[#038593] lg:hidden"
            >
              <Menu className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Mobile Filters Row */}
        <div className="mt-3 flex items-center gap-2.5 lg:hidden">
          <button
            type="button"
            onClick={() => {
              closeAllPopovers();
              setBranchOpen(true);
            }}
            className="flex h-[38px] flex-1 items-center justify-between gap-2 rounded-full border border-[#DDE7E9] bg-white px-3.5 text-[12.5px] font-medium text-[#038593] shadow-[0_1px_2px_rgba(3,133,147,0.04)]"
          >
            <span className="inline-flex min-w-0 items-center gap-1.5">
              <Building2 className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{selectedBranch}</span>
            </span>
            <ChevronDown className="h-3.5 w-3.5 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => {
              closeAllPopovers();
              setDeptOpen(true);
            }}
            className="flex h-[38px] flex-1 items-center justify-between gap-2 rounded-full border border-[#DDE7E9] bg-white px-3.5 text-[12.5px] font-medium text-[#038593] shadow-[0_1px_2px_rgba(3,133,147,0.04)]"
          >
            <span className="inline-flex min-w-0 items-center gap-1.5">
              <Layers className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{selectedDepartment}</span>
            </span>
            <ChevronDown className="h-3.5 w-3.5 shrink-0" />
          </button>
        </div>

        {/* Desktop Date Range Pills Row */}
        {showDateRange && (
          <div className="mt-4 hidden items-center justify-end lg:flex">
            <DateRangeSelector
              dateRange={dateRange}
              onDateRangeChange={onDateRangeChange}
              customDateRange={customDateRange}
              onCustomDateRangeChange={onCustomDateRangeChange}
            />
          </div>
        )}
      </header>

      {/* Global Search Modal */}
      <GlobalSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        selectedBranch={selectedBranch}
        onShowAllBranches={() => onBranchChange('All branches')}
      />
    </>
  );
};
