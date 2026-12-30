export interface ReportKpi {
  id: string;
  label: string;
  value: string;
  compactValue?: string;
  delta: string;
  deltaTone: 'teal' | 'amber';
  icon: 'revenue' | 'check' | 'clock' | 'rework';
  sparkColor: string;
  sparkline: number[];
}

export interface ReportSeriesPoint {
  date: string;
  jobs: number;
  revenue: number;
}

export interface ReportCardItem {
  id: string;
  group: 'money' | 'team' | 'stock';
  title: string;
  description: string;
  metric: string;
  metricDelta?: string;
  pinned?: boolean;
  tone: 'teal' | 'amber';
  icon:
    | 'revenue'
    | 'wrench'
    | 'branch'
    | 'staff'
    | 'drilldown'
    | 'valuation'
    | 'movements'
    | 'warranty';
  hasTechPicker?: boolean;
}

export interface RecentExportItem {
  id: string;
  format: 'PDF' | 'CSV';
  title: string;
  status: 'Ready' | 'Preparing' | 'Expired';
  time: string;
}

export const REPORT_KPIS: ReportKpi[] = [
  {
    id: 'revenue',
    label: 'Revenue',
    value: 'LKR 1,842,300.00',
    compactValue: 'LKR 1.84M',
    delta: '↑ +8.4% vs last week',
    deltaTone: 'teal',
    icon: 'revenue',
    sparkColor: '#EA9127',
    sparkline: [220, 240, 232, 260, 255, 290, 310],
  },
  {
    id: 'jobs',
    label: 'Jobs completed',
    value: '124',
    delta: '↑ +6% vs last week',
    deltaTone: 'teal',
    icon: 'check',
    sparkColor: '#0297A5',
    sparkline: [14, 18, 16, 21, 19, 24, 26],
  },
  {
    id: 'turnaround',
    label: 'Avg turnaround',
    value: '2.1 days',
    delta: '↓ -0.3 days',
    deltaTone: 'teal',
    icon: 'clock',
    sparkColor: '#0297A5',
    sparkline: [2.8, 2.7, 2.6, 2.5, 2.3, 2.2, 2.1],
  },
  {
    id: 'rework',
    label: 'Rework rate',
    value: '3%',
    delta: 'Slightly above 3%',
    deltaTone: 'amber',
    icon: 'rework',
    sparkColor: '#0297A5',
    sparkline: [2.6, 2.9, 2.8, 3.0, 2.9, 3.1, 3.0],
  },
];

export const REPORT_TREND_DATA: ReportSeriesPoint[] = [
  { date: '1 Mar', jobs: 14, revenue: 190000 },
  { date: '5 Mar', jobs: 18, revenue: 245000 },
  { date: '9 Mar', jobs: 16, revenue: 225000 },
  { date: '13 Mar', jobs: 21, revenue: 295000 },
  { date: '17 Mar', jobs: 19, revenue: 265000 },
  { date: '21 Mar', jobs: 24, revenue: 328000 },
  { date: '25 Mar', jobs: 22, revenue: 305000 },
  { date: '30 Mar', jobs: 26, revenue: 365000 },
];

export const REPORT_BRANCH_TOP3 = [
  { name: 'Colombo', amount: 812400, max: 812400 },
  { name: 'Kandy', amount: 596800, max: 812400 },
  { name: 'Galle', amount: 433100, max: 812400 },
];

export const REPORT_CARDS: ReportCardItem[] = [
  {
    id: 'revenue-sales',
    group: 'money',
    title: 'Revenue and sales',
    description: 'Invoiced revenue, payments and unpaid balances over time.',
    metric: 'LKR 1,842,300.00',
    metricDelta: '↑ +8.4%',
    pinned: true,
    tone: 'teal',
    icon: 'revenue',
  },
  {
    id: 'jobs-turnaround',
    group: 'money',
    title: 'Jobs and turnaround',
    description: 'Jobs by status, average turnaround and quoted vs actual price and time.',
    metric: '124 jobs · avg 2.1 days',
    tone: 'teal',
    icon: 'wrench',
  },
  {
    id: 'branch-comparison',
    group: 'money',
    title: 'Branch comparison',
    description: 'Revenue, jobs and stock side by side for each branch.',
    metric: 'Colombo leads with LKR 812,400.00',
    tone: 'teal',
    icon: 'branch',
  },
  {
    id: 'staff-performance',
    group: 'team',
    title: 'Staff performance',
    description: 'Jobs completed, repair time, rework rate and revenue per technician.',
    metric: '12 technicians · rework 3%',
    pinned: true,
    tone: 'teal',
    icon: 'staff',
  },
  {
    id: 'tech-drilldown',
    group: 'team',
    title: 'Technician drill-down',
    description: 'Pick a technician to see their jobs, repair time and rework.',
    metric: '',
    tone: 'teal',
    icon: 'drilldown',
    hasTechPicker: true,
  },
  {
    id: 'stock-valuation',
    group: 'stock',
    title: 'Stock valuation',
    description: 'What your stock is worth by branch and category.',
    metric: 'LKR 6,240,000.00',
    tone: 'amber',
    icon: 'valuation',
  },
  {
    id: 'low-stock-movements',
    group: 'stock',
    title: 'Low stock and movements',
    description: 'Items below reorder level and every stock movement.',
    metric: '14 low · 3 out',
    pinned: true,
    tone: 'amber',
    icon: 'movements',
  },
  {
    id: 'warranty',
    group: 'stock',
    title: 'Warranty',
    description: 'Warranty jobs, repeat repairs and cost of warranty work.',
    metric: '9 warranty jobs · 7% of jobs',
    pinned: true,
    tone: 'amber',
    icon: 'warranty',
  },
];

export const RECENT_EXPORTS: RecentExportItem[] = [
  { id: 'ex-1', format: 'PDF', title: 'Revenue and sales · Last 30 days', status: 'Ready', time: '5 min ago' },
  { id: 'ex-2', format: 'CSV', title: 'Staff performance · Last 7 days', status: 'Ready', time: '32 min ago' },
  { id: 'ex-3', format: 'PDF', title: 'Branch comparison · Last 90 days', status: 'Preparing', time: 'Just now' },
  { id: 'ex-4', format: 'CSV', title: 'Stock valuation · Last 30 days', status: 'Expired', time: '3 days ago' },
  { id: 'ex-5', format: 'PDF', title: 'Warranty · Last 30 days', status: 'Ready', time: '2 hours ago' },
];

export const TECH_OPTIONS = [
  'Pick a technician',
  'Kasun Perera',
  'Dilini Silva',
  'Ruwan Bandara',
  'Nimal Fernando',
  'Sanduni Wijesinghe',
];

export function formatRepLkr(amount: number): string {
  return `LKR ${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
