'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Bell,
  Building2,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  CreditCard,
  FileText,
  Globe,
  History,
  Image as ImageIcon,
  Languages,
  ListChecks,
  Lock,
  Package,
  Search,
  Shield,
  Store,
  Upload,
  Users,
  Wrench,
} from 'lucide-react';
import { OverviewSidebar } from '@/components/admin/overview/overview-sidebar';
import { OverviewHeader } from '@/components/admin/overview/overview-header';
import type { DateRangeKey } from '@/components/admin/overview/overview-data';
import { useSelectedBranch } from '@/hooks/useSelectedBranch';
import {
  useGetSettingsScreenQuery,
  useUpdateSettingsScreenMutation,
} from '@/services/api/adminScreensApiSlice';
import { toast } from 'sonner';

type SectionKey =
  | 'company'
  | 'branches'
  | 'invoices'
  | 'payments'
  | 'repair'
  | 'inventory'
  | 'users'
  | 'notifications'
  | 'portal'
  | 'language'
  | 'security';

interface EditableField {
  key: string;
  label: string;
  description: string;
  hint?: string;
  value: string;
  statusTag?: 'Saved' | 'Set' | 'Locked' | 'Per branch';
  locked?: boolean;
  isLogo?: boolean;
}

const SETTINGS_NAV_GROUPS: {
  group: string;
  items: {
    id: SectionKey;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
  }[];
}[] = [
  {
    group: 'Your business',
    items: [
      { id: 'company', label: 'Company details', icon: Building2 },
      { id: 'branches', label: 'Branches', icon: Store },
    ],
  },
  {
    group: 'Sales and billing',
    items: [
      { id: 'invoices', label: 'Invoices and tax', icon: FileText, badge: 'Required 1' },
      { id: 'payments', label: 'Payments', icon: CreditCard },
    ],
  },
  {
    group: 'Repair and stock',
    items: [
      { id: 'repair', label: 'Repair jobs', icon: Wrench },
      { id: 'inventory', label: 'Inventory', icon: Package },
    ],
  },
  {
    group: 'People and access',
    items: [{ id: 'users', label: 'Users and roles', icon: Users }],
  },
  {
    group: 'System',
    items: [
      { id: 'notifications', label: 'Notifications and messages', icon: Bell },
      { id: 'portal', label: 'Online request portal', icon: Globe },
      { id: 'language', label: 'Language and region', icon: Languages },
      { id: 'security', label: 'Security and data', icon: Shield },
    ],
  },
];

const INITIAL_COMPANY_FIELDS: EditableField[] = [
  {
    key: 'businessName',
    label: 'Business name',
    description: 'The name customers see on your documents.',
    hint: 'Shown on invoices, receipts and the customer portal.',
    value: 'Perera Mobile Repairs',
  },
  {
    key: 'logo',
    label: 'Logo',
    description: 'Used on invoices and receipts.',
    value: 'SmartGen Teal Techburst Logo.png',
    isLogo: true,
  },
  {
    key: 'address',
    label: 'Address and phone',
    description: 'Where customers can find and reach you.',
    value: '24 Galle Road, Colombo 03 · +94 11 234 5678',
    statusTag: 'Saved',
  },
  {
    key: 'tin',
    label: 'Tax registration number',
    description: 'Shown on invoices.',
    value: '••••••4821',
    statusTag: 'Set',
  },
  {
    key: 'timezone',
    label: 'Time zone and currency',
    description: "Locked after your first invoice. Currency can't change once invoices exist.",
    value: 'Asia/Colombo · LKR',
    statusTag: 'Locked',
    locked: true,
  },
  {
    key: 'hours',
    label: 'Business hours per branch',
    description: 'Opening times for each branch.',
    value: 'Mon–Sat · 9:00 AM – 7:00 PM',
    statusTag: 'Per branch',
  },
];

const SECTION_DESCRIPTIONS: Record<SectionKey, { title: string; subtitle: string; rows: EditableField[] }> = {
  company: {
    title: 'Company details',
    subtitle: 'The basics shown on your invoices and receipts.',
    rows: INITIAL_COMPANY_FIELDS,
  },
  branches: {
    title: 'Branches',
    subtitle: 'Manage your shop locations, invoice prefixes, and opening times.',
    rows: [
      { key: 'b-main', label: 'Colombo 03 (Primary)', description: 'CMB07 · 24 Galle Road', value: 'Active · 8 staff', statusTag: 'Saved' },
      { key: 'b-kandy', label: 'Kandy City', description: 'KDY02 · 45 Peradeniya Road', value: 'Active · 5 staff', statusTag: 'Saved' },
      { key: 'b-galle', label: 'Galle Harbour', description: 'GLE03 · 8 Wakwella Road', value: 'Active · 4 staff', statusTag: 'Saved' },
    ],
  },
  invoices: {
    title: 'Invoices and tax',
    subtitle: 'How invoices are numbered, formatted, and taxed.',
    rows: [
      { key: 'vat', label: 'VAT rate', description: 'Applied to taxable counter sales and repairs.', value: '18%', statusTag: 'Saved' },
      { key: 'prefix', label: 'Invoice numbering format', description: 'Auto-incrementing format per branch.', value: '26DEC_0001_00042', statusTag: 'Saved' },
      { key: 'template', label: 'Invoice and print templates', description: 'Default layout for PDF and thermal receipts.', value: 'Classic · A4' },
    ],
  },
  payments: {
    title: 'Payments',
    subtitle: 'Accepted payment methods and discount approval rules.',
    rows: [
      { key: 'methods', label: 'Payment methods', description: 'Shown on POS checkout and invoices.', value: 'Cash, Card, Transfer', statusTag: 'Saved' },
      { key: 'discountLimit', label: 'Discount approval threshold', description: 'Owner approval required above this percentage.', value: '10%', statusTag: 'Set' },
    ],
  },
  repair: {
    title: 'Repair jobs',
    subtitle: 'Warranty defaults, intake terms, and repair pricing.',
    rows: [
      { key: 'warranty', label: 'Warranty defaults', description: 'Default warranty period after repair completion.', value: 'Screen: 90 days · Battery: 180 days', statusTag: 'Saved' },
      { key: 'terms', label: 'Intake terms and signature wording', description: 'Shown when customers sign in devices.', value: 'Version 3 · English, Sinhala', statusTag: 'Saved' },
      { key: 'pricelist', label: 'Price list', description: 'Standard repairs and labour charges.', value: '42 repairs and labour items' },
    ],
  },
  inventory: {
    title: 'Inventory',
    subtitle: 'Stock thresholds, negative stock rules, and units.',
    rows: [
      { key: 'reorder', label: 'Reorder rules', description: 'Rule-based low-stock suggestions.', value: 'Default level 5 · On', statusTag: 'Saved' },
      { key: 'negStock', label: 'Allow negative stock', description: 'Prevent selling below zero stock.', value: 'Off by default' },
      { key: 'categories', label: 'Categories and units', description: 'Shared across all branches.', value: '12 categories · 6 units' },
    ],
  },
  users: {
    title: 'Users and roles',
    subtitle: 'Manage accounts, role permissions, and invite codes.',
    rows: [
      { key: 'teamLink', label: 'Active team members', description: 'Across 4 branches.', value: '24 users · 4 roles', statusTag: 'Saved' },
      { key: 'regMode', label: 'Registration approval', description: 'Require admin approval before first sign-in.', value: 'Admin approval required', statusTag: 'Set' },
    ],
  },
  notifications: {
    title: 'Notifications and messages',
    subtitle: 'Templates sent to customers and staff.',
    rows: [
      { key: 'templates', label: 'Notification templates', description: 'SMS and email updates for repair status.', value: '9 active messages', statusTag: 'Saved' },
      { key: 'quiet', label: 'Quiet hours', description: 'Silence push notifications overnight.', value: '10:00 PM – 7:00 AM' },
    ],
  },
  portal: {
    title: 'Online request portal',
    subtitle: 'Public booking and repair tracking portal.',
    rows: [
      { key: 'portalUrl', label: 'Portal URL', description: 'Customers can check job status here.', value: 'repairs.smartgen.lk', statusTag: 'Saved' },
      { key: 'portalOpen', label: 'Accept online requests', description: 'New submissions appear in Repairs queue.', value: 'Open', statusTag: 'Set' },
    ],
  },
  language: {
    title: 'Language and region',
    subtitle: 'Default UI language and regional display.',
    rows: [
      { key: 'lang', label: 'Default language', description: 'Users can override this in their account menu.', value: 'English (EN / සිංහල / தமிழ்)', statusTag: 'Saved' },
      { key: 'datefmt', label: 'Date and time format', description: 'Displayed across logs and reports.', value: 'DD MMM YYYY · 12-hour', statusTag: 'Locked', locked: true },
    ],
  },
  security: {
    title: 'Security and data',
    subtitle: 'Session timeout, audit retention, and exports.',
    rows: [
      { key: 'timeout', label: 'Session idle timeout', description: 'Prompt for fresh password after inactivity.', value: '30 min', statusTag: 'Saved' },
      { key: 'retention', label: 'Audit log retention', description: 'Read-only compliance window.', value: '12 months', statusTag: 'Locked', locked: true },
    ],
  },
};

export const SettingsDashboard: React.FC = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedBranch, setSelectedBranch] = useSelectedBranch();
  const [selectedDepartment, setSelectedDepartment] = useState('All departments');
  const [dateRange, setDateRange] = useState<DateRangeKey>('7d');
  const [headerSearch, setHeaderSearch] = useState('');

  const [activeSection, setActiveSection] = useState<SectionKey>('company');
  const [settingsSearch, setSettingsSearch] = useState('');
  const [fieldsBySection, setFieldsBySection] = useState<Record<SectionKey, EditableField[]>>(() => {
    const map = {} as Record<SectionKey, EditableField[]>;
    (Object.keys(SECTION_DESCRIPTIONS) as SectionKey[]).forEach((k) => {
      map[k] = SECTION_DESCRIPTIONS[k].rows;
    });
    return map;
  });

  // Only one row in inline Edit mode at a time
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [draftValue, setDraftValue] = useState('');
  const [openMobileGroup, setOpenMobileGroup] = useState<string | null>('Your business');

  const { data: settingsRes } = useGetSettingsScreenQuery();
  const [updateSettingsApi] = useUpdateSettingsScreenMutation();
  const settingsData = settingsRes?.data;

  // Hydrate company details from live Postgres settings
  useEffect(() => {
    if (!settingsData) return;
    setFieldsBySection((prev) => ({
      ...prev,
      company: prev.company.map((f) => {
        if (f.key === 'name') return { ...f, value: settingsData.companyName };
        if (f.key === 'address') return { ...f, value: `${settingsData.address} · ${settingsData.phone}` };
        if (f.key === 'tin') return { ...f, value: settingsData.taxNumber };
        if (f.key === 'timezone') return { ...f, value: `${settingsData.timezone} · ${settingsData.currency}` };
        return f;
      }),
    }));
  }, [settingsData]);

  const currentMeta = SECTION_DESCRIPTIONS[activeSection];
  const currentFields = fieldsBySection[activeSection];

  const startEdit = (field: EditableField) => {
    if (field.locked || field.isLogo) return;
    setEditingKey(field.key);
    setDraftValue(field.value);
  };

  const cancelEdit = () => {
    setEditingKey(null);
    setDraftValue('');
  };

  const saveEdit = async (fieldKey: string) => {
    const trimmed = draftValue.trim();
    if (!trimmed) {
      toast.error('Value cannot be empty');
      return;
    }

    if (activeSection === 'company' && ['name', 'address', 'tin'].includes(fieldKey)) {
      try {
        const payload =
          fieldKey === 'name'
            ? { companyName: trimmed }
            : fieldKey === 'tin'
              ? { taxNumber: trimmed }
              : { address: trimmed.split('·')[0]?.trim() || trimmed, phone: trimmed.split('·')[1]?.trim() };
        await updateSettingsApi(payload).unwrap();
      } catch {
        toast.error('Failed to save setting to server');
        return;
      }
    }

    setFieldsBySection((prev) => ({
      ...prev,
      [activeSection]: prev[activeSection].map((f) =>
        f.key === fieldKey ? { ...f, value: trimmed, statusTag: 'Saved' } : f,
      ),
    }));
    setEditingKey(null);
    setDraftValue('');
    toast.success('Setting saved');
  };

  return (
    <div className="min-h-screen w-full bg-[#F8FBFC]">
      <OverviewSidebar
        activeNavId="settings"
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
          title="Settings"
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
            {/* Mobile Settings Search */}
            <div className="relative lg:hidden">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
              <input
                type="text"
                value={settingsSearch}
                onChange={(e) => setSettingsSearch(e.target.value)}
                placeholder="Search settings"
                className="h-[42px] w-full rounded-[12px] border border-[#DCE6E8] bg-white pl-10 pr-4 text-[13px] focus:border-[#038593] focus:outline-none"
              />
            </div>

            {/* Finish Setup Progress Banner */}
            <section className="flex flex-col gap-3 rounded-[18px] border border-[#E4ECEE] bg-white p-4 shadow-[0_2px_10px_rgba(3,133,147,0.03)] sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4">
              <div className="flex items-start gap-3 sm:items-center">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E6F6F7] text-[#038593]">
                  <ListChecks className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[13.5px] font-bold text-[#038593]">Finish setup</p>
                  <p className="text-[11.5px] text-[#6B7280]">
                    A few quick steps and SmartGen is ready for your shop.
                  </p>
                </div>
              </div>

              <div className="flex flex-1 flex-col gap-1 sm:mx-6 sm:max-w-[340px]">
                <div className="flex items-center justify-between text-[11.5px]">
                  <span className="font-bold text-[#038593]">4 of 5 done</span>
                  <span className="text-[#6B7280]">80%</span>
                </div>
                <div className="h-[5px] w-full overflow-hidden rounded-full bg-[#E3EFF0]">
                  <div className="h-full w-4/5 rounded-full bg-[#038593]" />
                </div>
              </div>

              <Link
                href="/onboarding"
                className="inline-flex h-[40px] items-center justify-center rounded-full bg-[#038593] px-5 text-[13px] font-semibold text-white shadow-[0_4px_12px_rgba(3,133,147,0.2)] hover:bg-[#02717D] whitespace-nowrap"
              >
                Continue setup
              </Link>
            </section>

            {/* Desktop 2-Column Layout: Sub-Nav + Active Settings Card */}
            <div className="hidden gap-6 lg:grid lg:grid-cols-12">
              {/* Left Settings Sub-Nav */}
              <aside className="space-y-5 lg:col-span-3">
                {SETTINGS_NAV_GROUPS.map((group) => (
                  <div key={group.group}>
                    <p className="mb-1.5 px-3 text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#6B7280]">
                      {group.group}
                    </p>
                    <ul className="space-y-0.5">
                      {group.items.map((item) => {
                        const Icon = item.icon;
                        const active = activeSection === item.id;
                        return (
                          <li key={item.id}>
                            <button
                              type="button"
                              onClick={() => {
                                setActiveSection(item.id);
                                cancelEdit();
                              }}
                              className={`flex w-full items-center justify-between gap-2 rounded-[10px] px-3 py-2 text-left text-[13px] transition-colors ${
                                active
                                  ? 'border-l-[3px] border-l-[#038593] bg-[#E6F6F7] font-bold text-[#038593]'
                                  : 'font-medium text-[#4B5563] hover:bg-[#EEF6F7] hover:text-[#038593]'
                              }`}
                            >
                              <span className="flex items-center gap-2.5 min-w-0">
                                <Icon className="h-4 w-4 shrink-0" />
                                <span className="truncate">{item.label}</span>
                              </span>
                              {item.badge && (
                                <span className="shrink-0 rounded-full bg-[#FDF1E0] px-2 py-0.5 text-[9.5px] font-bold text-[#B45309]">
                                  {item.badge}
                                </span>
                              )}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </aside>

              {/* Right Active Section Card with Inline Edit Mode */}
              <section className="rounded-[20px] border border-[#E4ECEE] bg-white p-6 shadow-[0_2px_10px_rgba(3,133,147,0.03)] lg:col-span-9 h-fit">
                <div className="flex items-start justify-between gap-4 border-b border-[#EEF3F4] pb-5">
                  <div>
                    <h2 className="text-[18px] font-bold text-[#038593]">
                      {currentMeta.title}
                    </h2>
                    <p className="mt-0.5 text-[12.5px] text-[#6B7280]">
                      {currentMeta.subtitle}
                    </p>
                    <p className="mt-2 text-[11px] text-[#9CA3AF]">
                      Last changed by Nimal on 12 Dec 2025
                    </p>
                  </div>
                  <Link
                    href="/admin/audit-log"
                    className="inline-flex shrink-0 items-center gap-1.5 text-[12.5px] font-semibold text-[#038593] hover:underline"
                  >
                    <History className="h-3.5 w-3.5" />
                    <span>View history</span>
                  </Link>
                </div>

                {/* Inline Editable Rows */}
                <ul className="divide-y divide-[#EEF3F4]">
                  {currentFields.map((field) => {
                    const isEditing = editingKey === field.key;

                    return (
                      <li key={field.key} className="py-5">
                        {isEditing ? (
                          <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-start">
                            <div className="md:col-span-4">
                              <p className="text-[13.5px] font-bold text-[#038593]">
                                {field.label}
                              </p>
                              <p className="mt-0.5 text-[11.5px] leading-[17px] text-[#6B7280]">
                                {field.description}
                              </p>
                            </div>
                            <div className="md:col-span-8">
                              <input
                                type="text"
                                autoFocus
                                value={draftValue}
                                onChange={(e) => setDraftValue(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') saveEdit(field.key);
                                  if (e.key === 'Escape') cancelEdit();
                                }}
                                className="h-[46px] w-full rounded-[12px] border-[1.5px] border-[#0297A5] bg-white px-4 text-[13.5px] font-medium text-[#038593] ring-[3px] ring-[#93DCE1]/40 focus:outline-none"
                              />
                              {field.hint && (
                                <p className="mt-1.5 text-[11px] text-[#6B7280]">
                                  {field.hint}
                                </p>
                              )}
                              <div className="mt-3 flex items-center gap-2.5">
                                <button
                                  type="button"
                                  onClick={() => saveEdit(field.key)}
                                  className="h-[36px] rounded-[10px] bg-[#038593] px-5 text-[12.5px] font-semibold text-white hover:bg-[#02717D]"
                                >
                                  Save
                                </button>
                                <button
                                  type="button"
                                  onClick={cancelEdit}
                                  className="h-[36px] rounded-[10px] border border-[#038593] bg-white px-5 text-[12.5px] font-semibold text-[#038593] hover:bg-[#E8F6F7]"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between gap-4">
                            <div className="min-w-0">
                              <p className="text-[13.5px] font-bold text-[#038593]">
                                {field.label}
                              </p>
                              <p className="mt-0.5 text-[11.5px] text-[#6B7280]">
                                {field.description}
                              </p>
                            </div>

                            <div className="flex shrink-0 items-center gap-3">
                              {field.isLogo ? (
                                <>
                                  <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#E6F6F7] text-[#038593]">
                                    <ImageIcon className="h-4 w-4" />
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => toast.info('Logo upload ready')}
                                    className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#038593] hover:underline"
                                  >
                                    <Upload className="h-3.5 w-3.5" />
                                    Upload
                                  </button>
                                </>
                              ) : (
                                <>
                                  {(field.statusTag === 'Saved' || field.statusTag === 'Set') && (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F6F7] px-2 py-0.5 text-[10.5px] font-semibold text-[#038593]">
                                      <Check className="h-3 w-3" strokeWidth={2.6} />
                                      {field.statusTag}
                                    </span>
                                  )}

                                  <span className="text-[12.5px] font-semibold text-[#038593]">
                                    {field.value}
                                  </span>

                                  {field.locked ? (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-[#EEF2F3] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#4B5563]">
                                      <Lock className="h-3 w-3" />
                                      Locked
                                    </span>
                                  ) : field.statusTag === 'Per branch' ? (
                                    <button
                                      type="button"
                                      onClick={() => startEdit(field)}
                                      className="inline-flex items-center gap-1 rounded-full bg-[#EEF2F3] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#4B5563] hover:bg-[#E6F6F7] hover:text-[#038593]"
                                    >
                                      Per branch
                                      <ChevronRight className="h-3 w-3" />
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => startEdit(field)}
                                      className="text-[12.5px] font-semibold text-[#038593] hover:underline"
                                    >
                                      Edit
                                    </button>
                                  )}
                                </>
                              )}
                            </div>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            </div>

            {/* Mobile Accordion Layout */}
            <div className="space-y-3 lg:hidden">
              {SETTINGS_NAV_GROUPS.map((group) => {
                const isOpen = openMobileGroup === group.group;
                return (
                  <div
                    key={group.group}
                    className="overflow-hidden rounded-[18px] border border-[#E4ECEE] bg-white shadow-[0_2px_10px_rgba(3,133,147,0.03)]"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenMobileGroup(isOpen ? null : group.group)}
                      className="flex w-full items-center justify-between px-4 py-3.5 text-left"
                    >
                      <span className="text-[14px] font-bold text-[#038593]">{group.group}</span>
                      <ChevronDown
                        className={`h-4 w-4 text-[#6B7280] transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {isOpen && (
                      <div className="divide-y divide-[#EEF3F4] border-t border-[#EEF3F4]">
                        {group.items.map((item) => {
                          const Icon = item.icon;
                          const fields = fieldsBySection[item.id];
                          return (
                            <div key={item.id} className="px-4 py-3">
                              <button
                                type="button"
                                onClick={() => setActiveSection(item.id)}
                                className="flex w-full items-center justify-between gap-3 text-left"
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] bg-[#E6F6F7] text-[#038593]">
                                    <Icon className="h-4 w-4" />
                                  </span>
                                  <div className="min-w-0">
                                    <p className="truncate text-[13px] font-bold text-[#038593]">
                                      {item.label}
                                    </p>
                                    <p className="truncate text-[11px] text-[#6B7280]">
                                      {fields[0]?.value}
                                    </p>
                                  </div>
                                </div>
                                <ChevronRight className="h-4 w-4 shrink-0 text-[#9CA3AF]" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Mobile At a glance card */}
              <div className="rounded-[18px] border border-[#E4ECEE] bg-white p-4 shadow-[0_2px_10px_rgba(3,133,147,0.03)]">
                <h3 className="text-[14px] font-bold text-[#038593]">At a glance</h3>
                <dl className="mt-3 divide-y divide-[#EEF3F4] text-[12.5px]">
                  {[
                    ['Company name', 'SmartGen'],
                    ['Version', 'SmartGen Standard 1.4'],
                    ['Time zone', 'Asia/Colombo'],
                    ['Currency', 'LKR'],
                    ['Default language', 'English'],
                    ['Branches', '3'],
                    ['Users', '8'],
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between py-2">
                      <dt className="text-[#6B7280]">{k}</dt>
                      <dd className="font-semibold text-[#038593]">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};
