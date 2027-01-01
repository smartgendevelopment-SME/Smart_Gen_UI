'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpDown,
  Briefcase,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Hourglass,
  Lock,
  Mail,
  Monitor,
  MoreHorizontal,
  Plus,
  RefreshCw,
  Search,
  Shield,
  Ticket,
  UserCheck,
  Users,
  Wrench,
} from 'lucide-react';
import { OverviewSidebar } from '@/components/admin/overview/overview-sidebar';
import { OverviewHeader } from '@/components/admin/overview/overview-header';
import type { DateRangeKey } from '@/components/admin/overview/overview-data';
import { useSelectedBranch } from '@/hooks/useSelectedBranch';
import {
  ROLE_PERMISSION_GROUPS,
  type AccessRequestItem,
  type TeamUserRow,
} from './users-roles-data';
import { useGetUsersScreenQuery } from '@/services/api/adminScreensApiSlice';
import {
  useApproveAdminRegistrationMutation,
  useListAdminRegistrationsQuery,
  useRejectAdminRegistrationMutation,
  type BackendRegistrationRecord,
} from '@/services/api/adminRegistrationsApiSlice';
import { toast } from 'sonner';

function mapBackendRequest(rec: BackendRegistrationRecord): AccessRequestItem {
  const rawName =
    rec.user?.full_name ??
    rec.user?.fullName ??
    rec.fullName ??
    rec.full_name ??
    rec.name ??
    rec.user?.email ??
    rec.email ??
    'Applicant';
  const initials =
    rawName
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('') || 'AP';
  const rawRole = String(
    rec.role ?? rec.requestedRole ?? rec.requested_role ?? rec.user?.role ?? 'TECHNICIAN',
  ).toUpperCase();
  const formattedRole =
    rawRole === 'FRONT_DESK'
      ? 'Front desk'
      : rawRole === 'ADMIN'
        ? 'Admin'
        : rawRole === 'MANAGER'
          ? 'Manager'
          : 'Technician';
  const branch =
    rec.branch?.name ?? rec.branchName ?? rec.branch_name ?? rec.shop?.name ?? 'Main branch';
  const statusRaw = String(rec.status ?? 'PENDING').toUpperCase();
  const created = rec.submitted_at ?? rec.submittedAt ?? rec.createdAt;
  return {
    id: rec.request_id ?? rec.id ?? '',
    initials,
    name: rawName,
    role: formattedRole,
    branch,
    requestedAt: created
      ? new Date(created).toLocaleString('en-GB', {
          day: '2-digit',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit',
        })
      : 'Pending review',
    status: statusRaw === 'NEEDS_INFO' ? 'Needs info' : 'Pending',
  };
}

type UsersTab = 'users' | 'requests' | 'roles' | 'invites';

function RoleBadge({ role }: { role: TeamUserRow['role'] }) {
  const isAdmin = role === 'Admin';
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
        isAdmin ? 'bg-[#E6F6F7] text-[#038593]' : 'bg-[#EEF2F3] text-[#4B5563]'
      }`}
    >
      {role === 'Admin' && <Shield className="h-3 w-3" />}
      {role === 'Front desk' && <Monitor className="h-3 w-3" />}
      {role === 'Technician' && <Wrench className="h-3 w-3" />}
      {(role === 'Staff (inventory)' || role === 'Staff') && <Briefcase className="h-3 w-3" />}
      {role}
    </span>
  );
}

function StatusPill({ status }: { status: TeamUserRow['status'] }) {
  if (status === 'Active') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F6F7] px-2.5 py-0.5 text-[11px] font-semibold text-[#038593]">
        <Check className="h-3 w-3" strokeWidth={2.6} />
        Active
      </span>
    );
  }
  if (status === 'Suspended') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#EEF2F3] px-2.5 py-0.5 text-[11px] font-semibold text-[#4B5563]">
        <Lock className="h-3 w-3" />
        Suspended
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[#EEF2F3] px-2.5 py-0.5 text-[11px] font-semibold text-[#4B5563]">
      <Mail className="h-3 w-3" />
      Invited
    </span>
  );
}

export const UsersRolesDashboard: React.FC = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedBranch, setSelectedBranch] = useSelectedBranch();
  const [selectedDepartment, setSelectedDepartment] = useState('All departments');
  const [dateRange, setDateRange] = useState<DateRangeKey>('7d');
  const [headerSearch, setHeaderSearch] = useState('');

  const [activeTab, setActiveTab] = useState<UsersTab>('users');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const {
    data: backendRegsRes,
    isLoading: isRegsLoading,
    isFetching: isRegsFetching,
    isError: isRegsError,
    error: regsError,
    refetch: refetchRegistrations,
  } = useListAdminRegistrationsQuery({ status: 'pending', page: 1, page_size: 20 });
  const [approveRegistrationApi, { isLoading: isApproving }] =
    useApproveAdminRegistrationMutation();
  const [rejectRegistrationApi, { isLoading: isRejecting }] =
    useRejectAdminRegistrationMutation();

  const { data: usersScreenRes } = useGetUsersScreenQuery({ branch: selectedBranch });
  const usersScreen = usersScreenRes?.data;
  const users: TeamUserRow[] = usersScreen?.users ?? [];
  const inviteCodes = usersScreen?.invitations ?? [];

  const activeRequests = useMemo(() => {
    const rawList =
      backendRegsRes?.data ?? backendRegsRes?.items ?? backendRegsRes?.registrations;
    if (!Array.isArray(rawList)) return [];
    return rawList.map(mapBackendRequest);
  }, [backendRegsRes]);

  const regsErrorMessage = useMemo(() => {
    if (!isRegsError || !regsError) return null;
    const err = regsError as { status?: number | string; data?: { message?: string }; error?: string };
    return (
      err.data?.message ||
      err.error ||
      `Failed to load pending registration requests${err.status ? ` (${err.status})` : ''}.`
    );
  }, [isRegsError, regsError]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (selectedBranch !== 'All branches' && u.branches !== 'All branches' && u.branches !== selectedBranch) {
        return false;
      }
      if (roleFilter !== 'All' && u.role !== roleFilter) return false;
      if (statusFilter !== 'All' && u.status !== statusFilter) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)
      );
    });
  }, [users, search, roleFilter, statusFilter, selectedBranch]);

  const handleApproveRequest = async (req: AccessRequestItem) => {
    try {
      await approveRegistrationApi({ id: req.id }).unwrap();
      toast.success(`Approved ${req.name} as ${req.role} in database`);
      await refetchRegistrations();
    } catch (err: unknown) {
      const apiErr = err as { data?: { message?: string } };
      toast.error(apiErr?.data?.message || `Failed to approve ${req.name}`);
    }
  };

  const handleDeclineRequest = async (req: AccessRequestItem) => {
    try {
      await rejectRegistrationApi({
        id: req.id,
        reason: 'Declined by branch administrator.',
      }).unwrap();
      toast.info(`Declined ${req.name}'s request`);
      await refetchRegistrations();
    } catch (err: unknown) {
      const apiErr = err as { data?: { message?: string } };
      toast.error(apiErr?.data?.message || `Failed to decline ${req.name}`);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F8FBFC]">
      <OverviewSidebar
        activeNavId="users"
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
        <OverviewHeader
          title="Users and roles"
          showDateRange={false}
          selectedBranch={selectedBranch}
          onBranchChange={setSelectedBranch}
          selectedDepartment={selectedDepartment}
          onDepartmentChange={setSelectedDepartment}
          dateRange={dateRange}
          onDateRangeChange={setDateRange}
          searchQuery={headerSearch}
          onSearchChange={setHeaderSearch}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="flex-1 px-4 pb-12 pt-4 sm:px-6 lg:px-7">
          <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5">
            {/* Subtitle + Action Buttons */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[13px] text-[#6B7280]">
                Manage who can sign in, what they can do and where.
              </p>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setActiveTab('invites')}
                  className="inline-flex h-[40px] items-center justify-center gap-1.5 rounded-full border border-[#DDE7E9] bg-white px-4 text-[13px] font-semibold text-[#038593] hover:bg-[#F3FAFA]"
                >
                  <Ticket className="h-4 w-4" />
                  <span>Invite codes</span>
                </button>
                <button
                  type="button"
                  onClick={() => toast.info('Add user modal ready')}
                  className="inline-flex h-[40px] items-center justify-center gap-1.5 rounded-full bg-[#038593] px-5 text-[13px] font-semibold text-white shadow-[0_4px_12px_rgba(3,133,147,0.2)] hover:bg-[#02717D]"
                >
                  <Plus className="h-4 w-4" strokeWidth={2.4} />
                  <span>Add user</span>
                </button>
              </div>
            </div>

            {/* 4 KPI Cards */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              <div className="rounded-[18px] border border-[#E4ECEE] bg-white p-4 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:p-5">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E6F6F7] text-[#038593]">
                    <Users className="h-4 w-4" />
                  </span>
                  <span className="text-[12.5px] font-medium text-[#4B5563]">Total users</span>
                </div>
                <p className="mt-3 text-[26px] font-bold text-[#038593]">{usersScreen?.stats.totalUsers ?? users.length}</p>
                <p className="mt-1 text-[11.5px] text-[#6B7280]">Across {usersScreen?.stats.branchCount ?? 1} branches</p>
              </div>

              <div className="rounded-[18px] border border-[#E4ECEE] bg-white p-4 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:p-5">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E6F6F7] text-[#038593]">
                    <UserCheck className="h-4 w-4" />
                  </span>
                  <span className="text-[12.5px] font-medium text-[#4B5563]">Active today</span>
                </div>
                <p className="mt-3 text-[26px] font-bold text-[#038593]">{usersScreen?.stats.activeToday ?? 0}</p>
                <span className="mt-1.5 inline-flex rounded-full bg-[#E6F6F7] px-2 py-0.5 text-[10.5px] font-semibold text-[#038593]">
                  Approved accounts
                </span>
              </div>

              <div className="rounded-[18px] border border-[#E4ECEE] bg-white p-4 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:p-5">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FDF1E0] text-[#D97706]">
                    <Hourglass className="h-4 w-4" />
                  </span>
                  <span className="text-[12.5px] font-medium text-[#4B5563]">Requests waiting</span>
                </div>
                <p className="mt-3 text-[26px] font-bold text-[#038593]">{activeRequests.length}</p>
                <span className="mt-1.5 inline-flex rounded-full bg-[#FDF1E0] px-2 py-0.5 text-[10.5px] font-semibold text-[#B45309]">
                  Needs your decision
                </span>
              </div>

              <div className="rounded-[18px] border border-[#E4ECEE] bg-white p-4 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:p-5">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EEF2F3] text-[#4B5563]">
                    <Lock className="h-4 w-4" />
                  </span>
                  <span className="text-[12.5px] font-medium text-[#4B5563]">Suspended</span>
                </div>
                <p className="mt-3 text-[26px] font-bold text-[#038593]">{usersScreen?.stats.suspended ?? 0}</p>
                <span className="mt-1.5 inline-flex rounded-full bg-[#EEF2F3] px-2 py-0.5 text-[10.5px] font-semibold text-[#4B5563]">
                  Cannot sign in
                </span>
              </div>
            </div>

            {/* Needs Your Decision Card */}
            {(isRegsLoading || isRegsError || activeRequests.length > 0) && (
              <section className="rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:p-6">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FDF1E0] text-[#D97706]">
                      <UserCheck className="h-4 w-4" />
                    </span>
                    <div>
                      <h2 className="text-[14.5px] font-bold text-[#038593]">Needs your decision</h2>
                      <p className="text-[11.5px] text-[#6B7280]">
                        {isRegsLoading
                          ? 'Loading registration requests...'
                          : isRegsError
                            ? 'Could not load registration requests'
                            : `${activeRequests.length} ${activeRequests.length === 1 ? 'person is' : 'people are'} waiting for access`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => refetchRegistrations()}
                      disabled={isRegsFetching}
                      className="inline-flex items-center gap-1 rounded-full border border-[#DDE7E9] bg-white px-3 py-1 text-[12px] font-semibold text-[#038593] hover:bg-[#F3FAFA] disabled:opacity-60"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${isRegsFetching ? 'animate-spin' : ''}`} />
                      <span>Refresh</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('requests')}
                      className="hidden items-center gap-1 text-[12.5px] font-semibold text-[#038593] hover:underline sm:inline-flex"
                    >
                      <span>See all requests</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {regsErrorMessage && (
                  <div className="mt-4 rounded-[12px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[12.5px] text-[#B91C1C]">
                    {regsErrorMessage}
                  </div>
                )}

                {!isRegsLoading && !isRegsError && activeRequests.length > 0 && (
                <ul className="mt-4 divide-y divide-[#EEF3F4]">
                  {activeRequests.map((req) => (
                    <li
                      key={req.id}
                      className="flex items-center justify-between gap-3 py-3"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#D9EFF1] text-[11.5px] font-bold text-[#038593]">
                          {req.initials}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-bold text-[#038593]">{req.name}</p>
                          <p className="truncate text-[11.5px] text-[#6B7280]">
                            Wants {req.role} · {req.branch}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-3">
                        <span className="hidden text-[11.5px] text-[#6B7280] md:inline">
                          {req.requestedAt}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${
                            req.status === 'Pending'
                              ? 'bg-[#FDF1E0] text-[#B45309]'
                              : 'bg-[#EEF2F3] text-[#4B5563]'
                          }`}
                        >
                          {req.status}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleApproveRequest(req)}
                          className="inline-flex items-center gap-0.5 text-[12.5px] font-semibold text-[#038593] hover:underline"
                        >
                          <span>Review</span>
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
                )}
              </section>
            )}

            {/* Tabs */}
            <nav
              aria-label="Users and roles sections"
              className="flex items-center gap-8 overflow-x-auto border-b border-[#E6ECEE] pt-1"
            >
              {(
                [
                  { id: 'users', label: 'Users', badge: usersScreen?.stats.totalUsers ?? users.length, badgeTone: 'teal' },
                  { id: 'requests', label: 'Requests', badge: activeRequests.length, badgeTone: 'amber' },
                  { id: 'roles', label: 'Roles and permissions' },
                  { id: 'invites', label: 'Invite codes' },
                ] as const
              ).map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex shrink-0 items-center gap-2 border-b-2 pb-3 text-[13.5px] font-semibold transition-colors ${
                      active
                        ? 'border-[#038593] text-[#038593]'
                        : 'border-transparent text-[#6B7280] hover:text-[#038593]'
                    }`}
                  >
                    <span>{tab.label}</span>
                    {'badge' in tab && (
                      <span
                        className={`inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[10.5px] font-bold ${
                          tab.badgeTone === 'amber'
                            ? 'bg-[#FDF1E0] text-[#B45309]'
                            : 'bg-[#E6F6F7] text-[#038593]'
                        }`}
                      >
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Tab Content */}
            {activeTab === 'users' && (
              <section className="rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:p-6">
                {/* Filters Row */}
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative flex-1 sm:w-[220px] sm:flex-initial">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
                      <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search by name or role"
                        className="h-[36px] w-full rounded-[10px] border border-[#DCE6E8] bg-[#FCFDFE] pl-9 pr-3 text-[12.5px] focus:border-[#038593] focus:outline-none"
                      />
                    </div>

                    <select
                      value={roleFilter}
                      onChange={(e) => setRoleFilter(e.target.value)}
                      aria-label="Filter by role"
                      className="h-[36px] rounded-full border border-[#DCE6E8] bg-white px-3.5 text-[12px] font-semibold text-[#038593] focus:outline-none"
                    >
                      <option value="All">Role: All</option>
                      <option value="Admin">Admin</option>
                      <option value="Front desk">Front desk</option>
                      <option value="Technician">Technician</option>
                      <option value="Staff (inventory)">Staff (inventory)</option>
                      <option value="Staff">Staff</option>
                    </select>

                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      aria-label="Filter by status"
                      className="h-[36px] rounded-full border border-[#DCE6E8] bg-white px-3.5 text-[12px] font-semibold text-[#038593] focus:outline-none"
                    >
                      <option value="All">Status: All</option>
                      <option value="Active">Active</option>
                      <option value="Suspended">Suspended</option>
                      <option value="Invited">Invited</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE6E8] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#038593]">
                      <ArrowUpDown className="h-3.5 w-3.5" />
                      Sort: Last active
                    </span>
                    <span className="text-[12px] font-semibold text-[#038593]">
                      {filteredUsers.length} users
                    </span>
                  </div>
                </div>

                {/* Desktop Table */}
                <div className="mt-4 hidden overflow-x-auto md:block">
                  <table className="w-full text-left text-[12.5px]">
                    <thead>
                      <tr className="border-b border-[#EEF3F4] text-[11px] font-bold uppercase tracking-[0.04em] text-[#6B7280]">
                        <th className="py-2.5 pr-3">Name</th>
                        <th className="py-2.5 px-3">Role</th>
                        <th className="py-2.5 px-3">Branches</th>
                        <th className="py-2.5 px-3">Status</th>
                        <th className="py-2.5 px-3">Last active</th>
                        <th className="py-2.5 pl-3 text-right" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EEF3F4]">
                      {filteredUsers.map((u, idx) => (
                        <tr
                          key={u.id}
                          className={
                            idx === 1
                              ? 'border-l-[3px] border-l-[#038593] bg-[#EAF7F8]/60'
                              : 'hover:bg-[#F8FCFC]'
                          }
                        >
                          <td className="py-3 pr-3">
                            <div className="flex items-center gap-3">
                              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#D9EFF1] text-[11.5px] font-bold text-[#038593]">
                                {u.initials}
                              </span>
                              <div>
                                <div className="flex items-center gap-1.5">
                                  <span className="font-bold text-[#038593]">{u.name}</span>
                                  {u.isYou && (
                                    <span className="rounded-full bg-[#EEF2F3] px-2 py-0.5 text-[10px] font-semibold text-[#4B5563]">
                                      You
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] text-[#6B7280]">{u.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-3">
                            <RoleBadge role={u.role} />
                          </td>
                          <td className="px-3">
                            <span className="inline-flex items-center gap-1">
                              <span className="rounded-full bg-[#EEF2F3] px-2.5 py-0.5 text-[11px] font-medium text-[#4B5563]">
                                {u.branches}
                              </span>
                              {u.extraBranches && (
                                <span className="rounded-full bg-[#EEF2F3] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#4B5563]">
                                  +{u.extraBranches}
                                </span>
                              )}
                            </span>
                          </td>
                          <td className="px-3">
                            <StatusPill status={u.status} />
                          </td>
                          <td className="px-3 text-[#4B5563]">
                            <p>{u.lastActive}</p>
                            {u.inviteMeta && (
                              <button
                                type="button"
                                onClick={() => toast.success(`Invite resent to ${u.name}`)}
                                className="text-[11px] font-semibold text-[#038593] hover:underline"
                              >
                                {u.inviteMeta}
                              </button>
                            )}
                          </td>
                          <td className="pl-3 text-right">
                            <button
                              type="button"
                              aria-label={`Actions for ${u.name}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#DCE6E8] bg-white text-[#4B5563] hover:border-[#02A9B7] hover:text-[#038593]"
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Cards */}
                <ul className="mt-4 space-y-2.5 md:hidden">
                  {filteredUsers.map((u) => (
                    <li
                      key={u.id}
                      className="flex items-center justify-between gap-3 rounded-[16px] border border-[#EEF3F4] p-3.5"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#D9EFF1] text-[12px] font-bold text-[#038593]">
                          {u.initials}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate text-[13px] font-bold text-[#038593]">
                              {u.name}
                            </span>
                            {u.isYou && (
                              <span className="rounded-full bg-[#EEF2F3] px-1.5 py-0.5 text-[9.5px] font-semibold text-[#4B5563]">
                                You
                              </span>
                            )}
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5">
                            <RoleBadge role={u.role} />
                            <span className="text-[11px] text-[#6B7280]">{u.branches}</span>
                          </div>
                          <p className="mt-0.5 text-[11px] text-[#6B7280]">{u.email}</p>
                        </div>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1.5">
                        <StatusPill status={u.status} />
                        <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
                      </div>
                    </li>
                  ))}
                </ul>

                {/* Pagination */}
                <div className="mt-4 flex flex-col gap-3 border-t border-[#EEF3F4] pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-[12px] text-[#6B7280]">
                    Showing 1 to {filteredUsers.length} of 24
                  </p>
                  <div className="flex items-center gap-1.5">
                    <button type="button" className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#DCE6E8] text-[#6B7280]">
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button type="button" className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-[#038593] text-[12px] font-bold text-white">
                      1
                    </button>
                    <button type="button" className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#DCE6E8] text-[12px] font-medium text-[#4B5563]">
                      2
                    </button>
                    <button type="button" className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#DCE6E8] text-[12px] font-medium text-[#4B5563]">
                      3
                    </button>
                    <button type="button" className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#DCE6E8] text-[#6B7280]">
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </section>
            )}

            {activeTab === 'requests' && (
              <section className="rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:p-6">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-[15px] font-bold text-[#038593]">
                    Pending access requests ({activeRequests.length})
                  </h2>
                  <button
                    type="button"
                    onClick={() => refetchRegistrations()}
                    disabled={isRegsFetching}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#DDE7E9] bg-white px-3.5 py-1.5 text-[12px] font-semibold text-[#038593] hover:bg-[#F3FAFA] disabled:opacity-60"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${isRegsFetching ? 'animate-spin' : ''}`} />
                    <span>Refresh</span>
                  </button>
                </div>

                {regsErrorMessage && (
                  <div className="mt-4 rounded-[12px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[12.5px] text-[#B91C1C]">
                    {regsErrorMessage}
                  </div>
                )}

                {isRegsLoading ? (
                  <p className="mt-4 text-[13px] text-[#6B7280]">Loading pending access requests...</p>
                ) : activeRequests.length === 0 && !isRegsError ? (
                  <p className="mt-4 text-[13px] text-[#6B7280]">No pending registration requests.</p>
                ) : activeRequests.length > 0 ? (
                  <ul className="mt-4 divide-y divide-[#EEF3F4]">
                    {activeRequests.map((req) => (
                      <li key={req.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                        <div className="flex items-center gap-3">
                          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#D9EFF1] text-[12px] font-bold text-[#038593]">
                            {req.initials}
                          </span>
                          <div>
                            <p className="text-[13.5px] font-bold text-[#038593]">{req.name}</p>
                            <p className="text-[12px] text-[#6B7280]">
                              Wants {req.role} · {req.branch} · {req.requestedAt}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={isRejecting || isApproving}
                            onClick={() => handleDeclineRequest(req)}
                            className="rounded-[10px] border border-[#DCE6E8] px-3.5 py-1.5 text-[12.5px] font-semibold text-[#4B5563] hover:bg-[#FEF2F2] hover:text-[#DC2626] disabled:opacity-60"
                          >
                            Decline
                          </button>
                          <button
                            type="button"
                            disabled={isApproving || isRejecting}
                            onClick={() => handleApproveRequest(req)}
                            className="rounded-[10px] bg-[#038593] px-3.5 py-1.5 text-[12.5px] font-semibold text-white hover:bg-[#02717D] disabled:opacity-60"
                          >
                            {isApproving ? 'Approving...' : 'Approve'}
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>
            )}

            {activeTab === 'roles' && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {ROLE_PERMISSION_GROUPS.map((role) => (
                  <div
                    key={role.name}
                    className="rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)]"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-[15px] font-bold text-[#038593]">{role.name}</h3>
                      <span className="rounded-full bg-[#E6F6F7] px-2.5 py-0.5 text-[11px] font-semibold text-[#038593]">
                        {role.users} users
                      </span>
                    </div>
                    <p className="mt-1.5 text-[12.5px] text-[#6B7280]">{role.desc}</p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {role.perms.map((p) => (
                        <span
                          key={p}
                          className="rounded-full bg-[#F1F5F6] px-2.5 py-1 text-[11px] font-medium text-[#374151]"
                        >
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'invites' && (
              <section className="rounded-[20px] border border-[#E4ECEE] bg-white p-5 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:p-6">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-[15px] font-bold text-[#038593]">Invite codes</h2>
                  <button
                    type="button"
                    onClick={() => toast.success('New invite code generated')}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#038593] px-4 py-1.5 text-[12px] font-semibold text-white hover:bg-[#02717D]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Generate code
                  </button>
                </div>
                <ul className="mt-4 divide-y divide-[#EEF3F4]">
                  {inviteCodes.map((ic) => (
                    <li key={ic.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                      <div>
                        <p className="font-mono text-[14px] font-bold text-[#038593]">{ic.code}</p>
                        <p className="text-[11.5px] text-[#6B7280]">
                          {ic.role} · {ic.branch} · Used {ic.uses}
                        </p>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            ic.active ? 'bg-[#E6F6F7] text-[#038593]' : 'bg-[#EEF2F3] text-[#6B7280]'
                          }`}
                        >
                          {ic.expires}
                        </span>
                        <button
                          type="button"
                          onClick={() => toast.success(`Copied ${ic.code}`)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#DCE6E8] text-[#038593] hover:bg-[#E6F6F7]"
                          aria-label={`Copy ${ic.code}`}
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};
