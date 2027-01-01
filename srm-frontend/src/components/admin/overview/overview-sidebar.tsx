'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSelector } from 'react-redux';
import {
  BarChart3,
  ChevronsLeft,
  ChevronsRight,
  History,
  LayoutGrid,
  Package,
  ReceiptText,
  Settings,
  UserCheck,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import type { RootState } from '@/store/store';
import { getRolePermissions, type NavItemId } from '@/lib/auth/rbac';

interface NavItem {
  id: NavItemId;
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  active?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', href: '/admin/dashboard', icon: LayoutGrid, active: true },
  { id: 'sales', label: 'Sales', href: '/admin/invoices', icon: ReceiptText },
  { id: 'repair', label: 'Repair', href: '/admin/repairs', icon: Wrench },
  { id: 'inventory', label: 'Inventory', href: '/admin/inventory', icon: Package },
  { id: 'reports', label: 'Reports', href: '/admin/reports', icon: BarChart3 },
  { id: 'customers', label: 'Customers', href: '/admin/customers', icon: UserCheck },
  { id: 'users', label: 'Users and roles', href: '/admin/users', icon: Users },
  { id: 'audit', label: 'Audit log', href: '/admin/audit-log', icon: History },
  { id: 'settings', label: 'Settings', href: '/admin/settings', icon: Settings },
];

interface OverviewSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  activeNavId?: string;
}

function readRoleFromCookie(): string | undefined {
  if (typeof document === 'undefined') return undefined;
  const match = document.cookie.match(/(?:^|;\s*)user_role=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : undefined;
}

export const OverviewSidebar: React.FC<OverviewSidebarProps> = ({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  activeNavId = 'dashboard',
}) => {
  const reduxRole = useSelector((state: RootState) => state.auth.user?.role);
  const [cookieRole, setCookieRole] = React.useState<string | undefined>(undefined);

  React.useEffect(() => {
    setCookieRole(readRoleFromCookie());
  }, []);

  const perms = getRolePermissions(reduxRole || cookieRole || 'ADMIN');
  const visibleNavItems = NAV_ITEMS.filter((item) => perms.navItems.includes(item.id));

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        aria-label="Primary navigation"
        className={`hidden lg:flex fixed inset-y-0 left-0 z-30 flex-col border-r border-[#E6ECEE] bg-white transition-all duration-200 ${
          collapsed ? 'w-[76px]' : 'w-[228px]'
        }`}
      >
        {/* Logo */}
        <div
          className={`flex h-[76px] shrink-0 items-center ${
            collapsed ? 'justify-center px-2' : 'px-5'
          }`}
        >
          <Link
            href="/admin/dashboard"
            aria-label="SmartGen Home"
            className="inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02A9B7] rounded-lg"
          >
            <Image
              src="/SmartGen Teal Techburst Logo.png"
              alt="SmartGen"
              width={263}
              height={88}
              priority
              className={`w-auto object-contain transition-all ${
                collapsed ? 'h-[26px]' : 'h-[40px]'
              }`}
            />
          </Link>
        </div>

        {/* Navigation Links (RBAC filtered by role) */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 pt-1">
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.id === activeNavId;
            return (
              <Link
                key={item.id}
                href={item.href}
                title={collapsed ? item.label : undefined}
                className={`flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[13.5px] transition-colors ${
                  isActive
                    ? 'bg-[#E6F6F7] font-semibold text-[#038593]'
                    : 'font-medium text-[#4B5563] hover:bg-[#F3F8F8] hover:text-[#038593]'
                } ${collapsed ? 'justify-center px-0' : ''}`}
              >
                <Icon
                  className={`h-[17px] w-[17px] shrink-0 ${
                    isActive ? 'text-[#038593]' : 'text-[#4B5563]'
                  }`}
                  strokeWidth={1.9}
                  aria-hidden="true"
                />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Status & Collapse Toggle */}
        <div className="border-t border-[#E6ECEE] px-4 py-3.5">
          <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between'}`}>
            {!collapsed && (
              <span className="text-[11.5px] font-medium text-[#6B7280]">
                Updated just now
              </span>
            )}
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="flex h-7 w-7 items-center justify-center rounded-md bg-[#F2F5F6] text-[#4B5563] transition-colors hover:bg-[#E6F6F7] hover:text-[#038593]"
            >
              {collapsed ? (
                <ChevronsRight className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ChevronsLeft className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[1px] lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      {/* Mobile Slide-Over Drawer */}
      <aside
        aria-label="Mobile navigation"
        className={`fixed inset-y-0 left-0 z-50 flex w-[264px] flex-col border-r border-[#E6ECEE] bg-white shadow-xl transition-transform duration-200 lg:hidden ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-[70px] items-center justify-between border-b border-[#E6ECEE] px-5">
          <Image
            src="/SmartGen Teal Techburst Logo.png"
            alt="SmartGen"
            width={263}
            height={88}
            priority
            className="h-[36px] w-auto object-contain"
          />
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E6ECEE] text-[#4B5563] hover:bg-[#F3F8F8]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.id === activeNavId;
            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={onCloseMobile}
                className={`flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[14px] transition-colors ${
                  isActive
                    ? 'bg-[#E6F6F7] font-semibold text-[#038593]'
                    : 'font-medium text-[#4B5563] hover:bg-[#F3F8F8] hover:text-[#038593]'
                }`}
              >
                <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.9} aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-[#E6ECEE] px-5 py-3.5 text-[12px] text-[#6B7280]">
          Updated just now
        </div>
      </aside>
    </>
  );
};
