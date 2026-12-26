export interface RepairKpiCard {
  id: string;
  label: string;
  value: string;
  unit?: string;
  badge: string;
  badgeTone: 'teal' | 'amber';
  icon: 'wrench' | 'check' | 'clock' | 'rework';
  sparkColor: string;
  sparkline: number[];
}

export interface PipelineStage {
  id: string;
  label: string;
  count: number;
  max: number;
  waiting?: boolean;
}

export interface RepairAttentionItem {
  id: string;
  title: string;
  subtitle: string;
  count: number;
  tone: 'teal' | 'red' | 'amber';
  icon: 'unassigned' | 'overdue' | 'parts' | 'approval' | 'online' | 'ready';
}

export interface JobsInOutPoint {
  day: string;
  received: number;
  completed: number;
}

export interface RepairSnapshotItem {
  name: string;
  value: number;
  color: string;
}

export interface TechWorkloadItem {
  initials: string;
  name: string;
  open: number;
  dueToday: number;
  rework: number;
  busy?: boolean;
  maxOpen: number;
}

export interface DueJobItem {
  id: string;
  device: string;
  customer: string;
  tech: string;
  branch: string;
  dueLabel: string;
  overdue?: boolean;
  statusTag: string;
  statusTone: 'teal' | 'amber' | 'slate';
}

export interface RepairActivityItem {
  id: string;
  title: string;
  subtitle: string;
  time: string;
  icon: 'repair' | 'parts' | 'quote';
}

export const REPAIR_KPIS: RepairKpiCard[] = [
  {
    id: 'open-jobs',
    label: 'Open jobs',
    value: '48',
    badge: '↑ 6% vs last week',
    badgeTone: 'teal',
    icon: 'wrench',
    sparkColor: '#0297A5',
    sparkline: [28, 32, 30, 35, 39, 44, 48],
  },
  {
    id: 'completed-today',
    label: 'Completed today',
    value: '17',
    badge: '↑ 12% vs yesterday',
    badgeTone: 'teal',
    icon: 'check',
    sparkColor: '#0297A5',
    sparkline: [9, 12, 11, 14, 13, 16, 17],
  },
  {
    id: 'avg-turnaround',
    label: 'Avg turnaround',
    value: '2.1',
    unit: 'days',
    badge: '↓ 0.3 days',
    badgeTone: 'teal',
    icon: 'clock',
    sparkColor: '#EA9127',
    sparkline: [2.9, 2.7, 2.8, 2.5, 2.4, 2.2, 2.1],
  },
  {
    id: 'rework-rate',
    label: 'Rework rate',
    value: '3%',
    badge: '— Steady',
    badgeTone: 'amber',
    icon: 'rework',
    sparkColor: '#EA9127',
    sparkline: [3, 2.8, 3.2, 2.9, 3.1, 3.0, 3.0],
  },
];

export const PIPELINE_STAGES: PipelineStage[] = [
  { id: 'received', label: 'Received', count: 8, max: 31 },
  { id: 'diagnosing', label: 'Diagnosing', count: 6, max: 31 },
  { id: 'awaiting-parts', label: 'Awaiting parts', count: 9, max: 31, waiting: true },
  { id: 'awaiting-approval', label: 'Awaiting customer approval', count: 5, max: 31, waiting: true },
  { id: 'in-repair', label: 'In repair', count: 31, max: 31 },
  { id: 'quality-check', label: 'Quality check', count: 4, max: 31 },
  { id: 'completed', label: 'Completed', count: 24, max: 31 },
  { id: 'invoiced', label: 'Invoiced', count: 11, max: 31 },
];

export const REPAIR_ATTENTION_ITEMS: RepairAttentionItem[] = [
  { id: 'unassigned', title: 'Unassigned jobs', subtitle: 'No technician yet', count: 5, tone: 'teal', icon: 'unassigned' },
  { id: 'overdue', title: 'Overdue jobs', subtitle: 'Past promised date', count: 4, tone: 'red', icon: 'overdue' },
  { id: 'parts', title: 'Awaiting parts', subtitle: 'Supplier orders open', count: 9, tone: 'amber', icon: 'parts' },
];

export const REPAIR_JOBS_IN_OUT: JobsInOutPoint[] = [
  { day: 'Mon', received: 22, completed: 19 },
  { day: 'Tue', received: 18, completed: 21 },
  { day: 'Wed', received: 24, completed: 17 },
  { day: 'Thu', received: 20, completed: 23 },
  { day: 'Fri', received: 26, completed: 24 },
  { day: 'Sat', received: 14, completed: 12 },
  { day: 'Sun', received: 9, completed: 8 },
];

export const REPAIR_SNAPSHOT_DATA: RepairSnapshotItem[] = [
  { name: 'Received', value: 22, color: '#8ED5DC' },
  { name: 'In repair', value: 31, color: '#03A6B4' },
  { name: 'Awaiting parts', value: 9, color: '#F5921E' },
  { name: 'Completed', value: 24, color: '#037E8C' },
];

export const TECH_WORKLOAD_DATA: TechWorkloadItem[] = [
  { initials: 'KP', name: 'Kasun P.', open: 12, dueToday: 4, rework: 2, maxOpen: 14 },
  { initials: 'DS', name: 'Dilini S.', open: 10, dueToday: 3, rework: 3, maxOpen: 14 },
  { initials: 'RA', name: 'Ruwan A.', open: 14, dueToday: 5, rework: 5, busy: true, maxOpen: 14 },
  { initials: 'NF', name: 'Nimal F.', open: 8, dueToday: 2, rework: 1, maxOpen: 14 },
  { initials: 'SW', name: 'Sanduni W.', open: 4, dueToday: 1, rework: 3, maxOpen: 14 },
];

export const DUE_JOBS_DATA: DueJobItem[] = [
  { id: 'SG-1042', device: 'Samsung Galaxy A54', customer: 'Nimal P.', tech: 'Kasun P.', branch: 'Kandy', dueLabel: 'Overdue 2 days', overdue: true, statusTag: 'In repair', statusTone: 'teal' },
  { id: 'SG-1038', device: 'iPhone 13', customer: 'Amara J.', tech: 'Ruwan A.', branch: 'Colombo', dueLabel: 'Overdue 1 day', overdue: true, statusTag: 'Awaiting parts', statusTone: 'amber' },
  { id: 'SG-1051', device: 'Xiaomi Redmi Note 12', customer: 'Tharindu M.', tech: 'Dilini S.', branch: 'Galle', dueLabel: 'Due 4 PM', statusTag: 'Quality check', statusTone: 'teal' },
  { id: 'SG-1047', device: 'Oppo A78', customer: 'Hiruni D.', tech: 'Nimal F.', branch: 'Kandy', dueLabel: 'Due 5 PM', statusTag: 'In repair', statusTone: 'teal' },
  { id: 'SG-1055', device: 'Huawei P30', customer: 'Kavindu R.', tech: 'Sanduni W.', branch: 'Colombo', dueLabel: 'Due 6 PM', statusTag: 'Diagnosing', statusTone: 'teal' },
];

export const REPAIR_ACTIVITY_DATA: RepairActivityItem[] = [
  { id: 'ra-1', title: 'Job SG-1042 completed', subtitle: 'Repair · Kandy', time: '5 min ago', icon: 'repair' },
  { id: 'ra-2', title: 'Parts shipment received for SG-1038', subtitle: 'Purchasing · Colombo', time: '22 min ago', icon: 'parts' },
  { id: 'ra-3', title: 'Quote sent for SG-1055', subtitle: 'Repair · Colombo', time: '48 min ago', icon: 'quote' },
  { id: 'ra-4', title: 'Job SG-1051 moved to Quality check', subtitle: 'Repair · Galle', time: '1 hour ago', icon: 'repair' },
  { id: 'ra-5', title: 'Parts order placed for SG-1047', subtitle: 'Purchasing · Kandy', time: '2 hours ago', icon: 'parts' },
];
