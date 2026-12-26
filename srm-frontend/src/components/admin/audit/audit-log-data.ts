export type AuditResult = 'Success' | 'Pending' | 'Security' | 'Declined' | 'Failed';

export type AuditCategory =
  | 'All activity'
  | 'Approvals'
  | 'Security events'
  | 'Stock changes'
  | 'Settings changes'
  | 'Exports'
  | 'My activity';

export interface AuditLogEntry {
  id: string;
  time: string;
  relativeTime: string;
  title: string;
  subtitle: string;
  branch: string;
  userInitials: string;
  userName: string;
  userRole: string;
  recordCode?: string;
  result: AuditResult;
  source: 'Web' | 'Mobile app';
  category: AuditCategory;
  icon: 'repair' | 'credit' | 'transfer' | 'security' | 'user' | 'stock' | 'export';
}

export const AUDIT_CATEGORIES: AuditCategory[] = [
  'All activity',
  'Approvals',
  'Security events',
  'Stock changes',
  'Settings changes',
  'Exports',
  'My activity',
];

export const AUDIT_LOG_ENTRIES: AuditLogEntry[] = [
  {
    id: 'al-1',
    time: 'Today, 10:42 AM',
    relativeTime: '2 hr ago',
    title: 'Job SG-1042 marked Completed',
    subtitle: 'Repair · Colombo Fort',
    branch: 'Colombo Fort',
    userInitials: 'NP',
    userName: 'Nimal P.',
    userRole: 'Technician',
    recordCode: 'SG-1042',
    result: 'Success',
    source: 'Web',
    category: 'My activity',
    icon: 'repair',
  },
  {
    id: 'al-2',
    time: 'Today, 9:58 AM',
    relativeTime: '3 hr ago',
    title: 'Credit note CN-088 approval requested',
    subtitle: 'Sales · Kandy',
    branch: 'Kandy',
    userInitials: 'SF',
    userName: 'Sanduni F.',
    userRole: 'Front desk',
    recordCode: 'CN-088',
    result: 'Pending',
    source: 'Mobile app',
    category: 'Approvals',
    icon: 'credit',
  },
  {
    id: 'al-3',
    time: 'Today, 9:15 AM',
    relativeTime: '4 hr ago',
    title: 'Stock transfer TR-207 received',
    subtitle: 'Inventory · Galle',
    branch: 'Galle',
    userInitials: 'KM',
    userName: 'Kasun M.',
    userRole: 'Manager',
    recordCode: 'TR-207',
    result: 'Success',
    source: 'Web',
    category: 'Stock changes',
    icon: 'transfer',
  },
  {
    id: 'al-4',
    time: 'Today, 8:47 AM',
    relativeTime: '5 hr ago',
    title: 'Sign-in from a new device',
    subtitle: 'Security · Colombo Fort',
    branch: 'Colombo Fort',
    userInitials: 'RD',
    userName: 'Ravindu D.',
    userRole: 'Admin',
    result: 'Security',
    source: 'Mobile app',
    category: 'Security events',
    icon: 'security',
  },
  {
    id: 'al-5',
    time: 'Today, 8:12 AM',
    relativeTime: '5 hr ago',
    title: 'Role changed to Manager',
    subtitle: 'Users · Colombo Fort',
    branch: 'Colombo Fort',
    userInitials: 'RD',
    userName: 'Ravindu D.',
    userRole: 'Admin',
    result: 'Success',
    source: 'Web',
    category: 'Settings changes',
    icon: 'user',
  },
  {
    id: 'al-6',
    time: 'Yesterday, 5:30 PM',
    relativeTime: '19 hr ago',
    title: 'Invoice INV-2210 issued',
    subtitle: 'Sales · Kandy',
    branch: 'Kandy',
    userInitials: 'SF',
    userName: 'Sanduni F.',
    userRole: 'Front desk',
    recordCode: 'INV-2210',
    result: 'Success',
    source: 'Web',
    category: 'All activity',
    icon: 'credit',
  },
  {
    id: 'al-7',
    time: 'Yesterday, 3:04 PM',
    relativeTime: '21 hr ago',
    title: 'Credit note CN-087 declined',
    subtitle: 'Sales · Galle',
    branch: 'Galle',
    userInitials: 'KM',
    userName: 'Kasun M.',
    userRole: 'Manager',
    recordCode: 'CN-087',
    result: 'Declined',
    source: 'Web',
    category: 'Approvals',
    icon: 'credit',
  },
  {
    id: 'al-8',
    time: 'Yesterday, 11:20 AM',
    relativeTime: '1 day ago',
    title: 'Stock adjustment recorded',
    subtitle: 'Inventory · Colombo Fort',
    branch: 'Colombo Fort',
    userInitials: 'NP',
    userName: 'Nimal P.',
    userRole: 'Technician',
    recordCode: 'SG-5521',
    result: 'Success',
    source: 'Mobile app',
    category: 'Stock changes',
    icon: 'stock',
  },
  {
    id: 'al-9',
    time: 'Yesterday, 9:02 AM',
    relativeTime: '1 day ago',
    title: 'Export created',
    subtitle: 'Reports · Colombo Fort',
    branch: 'Colombo Fort',
    userInitials: 'RD',
    userName: 'Ravindu D.',
    userRole: 'Admin',
    result: 'Success',
    source: 'Web',
    category: 'Exports',
    icon: 'export',
  },
  {
    id: 'al-10',
    time: 'Yesterday, 8:41 AM',
    relativeTime: '1 day ago',
    title: 'Sign-in did not complete',
    subtitle: 'The action did not complete',
    branch: 'Colombo Fort',
    userInitials: 'SF',
    userName: 'Sanduni F.',
    userRole: 'Front desk',
    result: 'Failed',
    source: 'Mobile app',
    category: 'Security events',
    icon: 'security',
  },
];

export const EVENTS_SPARKLINE = [
  { i: 0, v: 145 },
  { i: 1, v: 162 },
  { i: 2, v: 158 },
  { i: 3, v: 184 },
  { i: 4, v: 190 },
  { i: 5, v: 215 },
  { i: 6, v: 230 },
];
