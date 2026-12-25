export type DateRangeKey = '7d' | '30d' | '90d' | 'custom';

export interface OverviewKpiItem {
  id: string;
  label: string;
  value: string;
  delta: string;
  deltaDirection: 'up' | 'down';
  deltaTone: 'teal' | 'amber';
  iconType: 'repair' | 'revenue' | 'inventory';
  sparklineColor: string;
  sparkline: number[];
}

export interface AttentionItem {
  id: string;
  title: string;
  subtitle: string;
  count: number;
  variant: 'registration' | 'credit' | 'stock' | 'overdue';
  href: string;
}

export interface RevenueSeriesPoint {
  day: string;
  jobs: number;
  revenue: number;
}

export interface BranchItem {
  name: string;
  jobs: number;
  revenue: number;
  lowStock: number;
  maxJobs: number;
}

export interface RepairStatusSegment {
  name: string;
  value: number;
  color: string;
}

export interface TeamMember {
  initials: string;
  name: string;
  jobs: number;
  rework: number;
  reworkTone: 'teal' | 'amber';
}

export interface ActivityItem {
  id: string;
  title: string;
  subtitle: string;
  time: string;
  variant: 'repair' | 'stock' | 'transfer' | 'user' | 'credit';
}

export const BRANCH_OPTIONS = [
  'All branches',
  'Colombo',
  'Kandy',
  'Galle',
  'Negombo',
  'Jaffna',
] as const;

export const DEPARTMENT_OPTIONS = [
  'All departments',
  'Repair',
  'Inventory',
  'Sales',
] as const;

export const DATE_RANGE_OPTIONS: { key: DateRangeKey; label: string }[] = [
  { key: '7d', label: '7 days' },
  { key: '30d', label: '30 days' },
  { key: '90d', label: '90 days' },
  { key: 'custom', label: 'Custom' },
];

export const OVERVIEW_KPIS: OverviewKpiItem[] = [
  {
    id: 'open-jobs',
    label: 'Open jobs',
    value: '48',
    delta: '6% vs last week',
    deltaDirection: 'up',
    deltaTone: 'teal',
    iconType: 'repair',
    sparklineColor: '#0297A5',
    sparkline: [14, 17, 16, 18, 22, 27, 29, 28],
  },
  {
    id: 'completed-today',
    label: 'Completed today',
    value: '17',
    delta: '12% vs yesterday',
    deltaDirection: 'up',
    deltaTone: 'teal',
    iconType: 'repair',
    sparklineColor: '#0297A5',
    sparkline: [10, 12, 13, 12, 16, 19, 20, 20],
  },
  {
    id: 'revenue-today',
    label: 'Revenue today',
    value: 'LKR 284,500.00',
    delta: '3% vs yesterday',
    deltaDirection: 'down',
    deltaTone: 'amber',
    iconType: 'revenue',
    sparklineColor: '#EA9127',
    sparkline: [25, 24, 21, 20, 18, 17, 15, 16],
  },
  {
    id: 'low-stock',
    label: 'Low-stock items',
    value: '9',
    delta: '+2 this week',
    deltaDirection: 'up',
    deltaTone: 'amber',
    iconType: 'inventory',
    sparklineColor: '#EA9127',
    sparkline: [10, 12, 13, 14, 16, 18, 20, 22],
  },
];

export const ATTENTION_ITEMS: AttentionItem[] = [
  {
    id: 'registrations',
    title: 'Registration requests',
    subtitle: 'Waiting for approval',
    count: 3,
    variant: 'registration',
    href: '/admin/users',
  },
  {
    id: 'credit-notes',
    title: 'Credit note approvals',
    subtitle: 'Pending review',
    count: 2,
    variant: 'credit',
    href: '/admin/invoices',
  },
  {
    id: 'stock-adjustments',
    title: 'Stock adjustments',
    subtitle: 'Awaiting sign-off',
    count: 1,
    variant: 'stock',
    href: '/admin/inventory',
  },
  {
    id: 'overdue-jobs',
    title: 'Overdue jobs',
    subtitle: 'Past promised date',
    count: 4,
    variant: 'overdue',
    href: '/admin/repairs',
  },
];

export const REVENUE_BY_RANGE: Record<
  DateRangeKey,
  { total: string; delta: string; data: RevenueSeriesPoint[] }
> = {
  '7d': {
    total: 'LKR 1,842,300.00',
    delta: '+8.4% vs last week',
    data: [
      { day: 'Mon', jobs: 14, revenue: 210000 },
      { day: 'Tue', jobs: 18, revenue: 255000 },
      { day: 'Wed', jobs: 16, revenue: 235000 },
      { day: 'Thu', jobs: 21, revenue: 292000 },
      { day: 'Fri', jobs: 24, revenue: 325000 },
      { day: 'Sat', jobs: 19, revenue: 288000 },
      { day: 'Sun', jobs: 12, revenue: 268000 },
    ],
  },
  '30d': {
    total: 'LKR 7,284,600.00',
    delta: '+11.2% vs last month',
    data: [
      { day: 'Mon', jobs: 18, revenue: 245000 },
      { day: 'Tue', jobs: 22, revenue: 278000 },
      { day: 'Wed', jobs: 20, revenue: 262000 },
      { day: 'Thu', jobs: 25, revenue: 318000 },
      { day: 'Fri', jobs: 27, revenue: 342000 },
      { day: 'Sat', jobs: 23, revenue: 305000 },
      { day: 'Sun', jobs: 15, revenue: 238000 },
    ],
  },
  '90d': {
    total: 'LKR 21,940,500.00',
    delta: '+14.6% vs prior quarter',
    data: [
      { day: 'Mon', jobs: 16, revenue: 230000 },
      { day: 'Tue', jobs: 20, revenue: 265000 },
      { day: 'Wed', jobs: 19, revenue: 254000 },
      { day: 'Thu', jobs: 23, revenue: 304000 },
      { day: 'Fri', jobs: 26, revenue: 332000 },
      { day: 'Sat', jobs: 21, revenue: 294000 },
      { day: 'Sun', jobs: 14, revenue: 226000 },
    ],
  },
  custom: {
    total: 'LKR 1,842,300.00',
    delta: '+8.4% vs last week',
    data: [
      { day: 'Mon', jobs: 14, revenue: 210000 },
      { day: 'Tue', jobs: 18, revenue: 255000 },
      { day: 'Wed', jobs: 16, revenue: 235000 },
      { day: 'Thu', jobs: 21, revenue: 292000 },
      { day: 'Fri', jobs: 24, revenue: 325000 },
      { day: 'Sat', jobs: 19, revenue: 288000 },
      { day: 'Sun', jobs: 12, revenue: 268000 },
    ],
  },
};

export const BRANCH_COMPARISON: BranchItem[] = [
  { name: 'Colombo', jobs: 38, revenue: 612400, lowStock: 4, maxJobs: 38 },
  { name: 'Kandy', jobs: 27, revenue: 428900, lowStock: 0, maxJobs: 38 },
  { name: 'Galle', jobs: 21, revenue: 317600, lowStock: 3, maxJobs: 38 },
  { name: 'Negombo', jobs: 16, revenue: 289300, lowStock: 0, maxJobs: 38 },
  { name: 'Jaffna', jobs: 12, revenue: 194100, lowStock: 2, maxJobs: 38 },
];

export const REPAIR_SNAPSHOT_SEGMENTS: RepairStatusSegment[] = [
  { name: 'Received', value: 22, color: '#03A6B4' },
  { name: 'In repair', value: 31, color: '#F5921E' },
  { name: 'Awaiting parts', value: 9, color: '#037E8C' },
  { name: 'Completed', value: 24, color: '#8ED5DC' },
];

export const TEAM_PERFORMANCE: TeamMember[] = [
  { initials: 'KP', name: 'Kasun P.', jobs: 24, rework: 2, reworkTone: 'teal' },
  { initials: 'DS', name: 'Dilini S.', jobs: 21, rework: 3, reworkTone: 'teal' },
  { initials: 'RA', name: 'Ruwan A.', jobs: 19, rework: 4, reworkTone: 'amber' },
];

export const RECENT_ACTIVITY: ActivityItem[] = [
  {
    id: 'act-1',
    title: 'Job SG-1042 completed',
    subtitle: 'Repair · Kandy',
    time: '5 min ago',
    variant: 'repair',
  },
  {
    id: 'act-2',
    title: 'Stock adjustment requested',
    subtitle: 'Inventory · Colombo',
    time: '18 min ago',
    variant: 'stock',
  },
  {
    id: 'act-3',
    title: 'Transfer TR-207 dispatched',
    subtitle: 'Inventory · Galle',
    time: '42 min ago',
    variant: 'transfer',
  },
  {
    id: 'act-4',
    title: 'New user registration',
    subtitle: 'Users · Negombo',
    time: '1 hr ago',
    variant: 'user',
  },
  {
    id: 'act-5',
    title: 'Credit note CN-088 raised',
    subtitle: 'Repair · Colombo',
    time: '2 hr ago',
    variant: 'credit',
  },
];

export function formatLkr(amount: number): string {
  return `LKR ${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
