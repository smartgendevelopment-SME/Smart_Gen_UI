export interface BranchModalItem {
  id: string;
  name: string;
  shortName: string;
  code?: string;
  city?: string;
  roleTag?: string;
  isPrimary?: boolean;
  isLastUsed?: boolean;
  lowStock?: number;
  suspended?: boolean;
  subtitle?: string;
}

export interface DepartmentModalItem {
  id: string;
  name: string;
  subtitle: string;
  variant: 'all' | 'repair' | 'inventory' | 'sales' | 'users' | 'finance';
}

export interface NotificationItem {
  id: string;
  title: string;
  subtitle: string;
  meta: string;
  time: string;
  branch: string;
  unread: boolean;
  variant: 'registration' | 'online' | 'overdue' | 'credit';
  tag: {
    label: string;
    tone: 'amber' | 'teal' | 'red';
  };
}

export interface SearchResultItem {
  id: string;
  category: 'jobs' | 'customers' | 'invoices' | 'items' | 'suppliers';
  title: string;
  subtitle: string;
  branch: string;
  badge?: {
    label: string;
    tone: 'teal' | 'amber' | 'red';
  };
  href: string;
}

export const BRANCH_MODAL_ITEMS: BranchModalItem[] = [
  {
    id: 'all',
    name: 'All branches',
    shortName: 'All branches',
    subtitle: 'Combined view of 6 branches',
  },
  {
    id: 'colombo',
    name: 'Colombo 07',
    shortName: 'Colombo',
    code: 'CMB07',
    city: 'Colombo',
    roleTag: 'Admin',
    isPrimary: true,
    isLastUsed: true,
  },
  {
    id: 'kandy',
    name: 'Kandy City',
    shortName: 'Kandy',
    code: 'KDY02',
    city: 'Kandy',
    roleTag: 'Admin',
    lowStock: 3,
  },
  {
    id: 'galle',
    name: 'Galle Harbour',
    shortName: 'Galle',
    code: 'GLE03',
    city: 'Galle',
    roleTag: 'Admin',
  },
  {
    id: 'negombo',
    name: 'Negombo',
    shortName: 'Negombo',
    code: 'NGB04',
    city: 'Negombo',
    roleTag: 'Admin',
  },
  {
    id: 'jaffna',
    name: 'Jaffna Town',
    shortName: 'Jaffna',
    subtitle: 'Not available',
    suspended: true,
  },
];

export const DEPARTMENT_MODAL_ITEMS: DepartmentModalItem[] = [
  {
    id: 'all',
    name: 'All departments',
    subtitle: 'Repair, Inventory and Sales',
    variant: 'all',
  },
  {
    id: 'repair',
    name: 'Repair',
    subtitle: 'Jobs, technicians, warranty',
    variant: 'repair',
  },
  {
    id: 'inventory',
    name: 'Inventory',
    subtitle: 'Stock, transfers, suppliers',
    variant: 'inventory',
  },
  {
    id: 'sales',
    name: 'Sales',
    subtitle: 'Invoices and payments',
    variant: 'sales',
  },
  {
    id: 'users',
    name: 'Users & Approvals',
    subtitle: 'Staff, roles and requests',
    variant: 'users',
  },
  {
    id: 'finance',
    name: 'Finance',
    subtitle: 'Revenue, billing and reports',
    variant: 'finance',
  },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n-1',
    title: 'New registration request',
    subtitle: 'Nimali Perera wants Technician at Colombo.',
    meta: 'Users · Colombo',
    time: '5 min ago',
    branch: 'Colombo',
    unread: true,
    variant: 'registration',
    tag: { label: 'Action needed', tone: 'amber' },
  },
  {
    id: 'n-2',
    title: 'New online request',
    subtitle: 'iPhone 13 · Colombo.',
    meta: 'Online requests · Colombo',
    time: '24 min ago',
    branch: 'Colombo',
    unread: true,
    variant: 'online',
    tag: { label: 'New', tone: 'teal' },
  },
  {
    id: 'n-3',
    title: 'Job is past its promised date',
    subtitle: 'JOB-2041 · Galaxy S21 · Kasun.',
    meta: 'Jobs · Colombo',
    time: '1 h ago',
    branch: 'Colombo',
    unread: true,
    variant: 'overdue',
    tag: { label: 'Overdue', tone: 'red' },
  },
  {
    id: 'n-4',
    title: 'Credit note waiting for approval',
    subtitle: 'INV-10382 · LKR 12,500 · Ruwan.',
    meta: 'Invoices · Colombo',
    time: '2 h ago',
    branch: 'Colombo',
    unread: true,
    variant: 'credit',
    tag: { label: 'Action needed', tone: 'amber' },
  },
  {
    id: 'n-5',
    title: 'Low stock alert triggered',
    subtitle: 'Samsung A54 Display · 2 units left.',
    meta: 'Inventory · Kandy',
    time: '3 h ago',
    branch: 'Kandy',
    unread: true,
    variant: 'online',
    tag: { label: 'Action needed', tone: 'amber' },
  },
  {
    id: 'n-6',
    title: 'Branch transfer dispatched',
    subtitle: 'TR-207 from Colombo to Galle.',
    meta: 'Inventory · Galle',
    time: '4 h ago',
    branch: 'Galle',
    unread: true,
    variant: 'registration',
    tag: { label: 'New', tone: 'teal' },
  },
  {
    id: 'n-7',
    title: 'Overdue invoice reminder',
    subtitle: 'INV-10319 · LKR 24,000 overdue.',
    meta: 'Invoices · Negombo',
    time: 'Yesterday',
    branch: 'Negombo',
    unread: true,
    variant: 'overdue',
    tag: { label: 'Overdue', tone: 'red' },
  },
];

export const SEARCH_DATASET: SearchResultItem[] = [
  {
    id: 's-1',
    category: 'jobs',
    title: 'JOB-2041 · Samsung Galaxy A54',
    subtitle: 'Amali P. · Colombo · due 14 Jun',
    branch: 'Colombo',
    badge: { label: 'In repair', tone: 'teal' },
    href: '/admin/repairs',
  },
  {
    id: 's-2',
    category: 'jobs',
    title: 'JOB-2037 · iPhone 12',
    subtitle: 'Kamal S. · Colombo · due 12 Jun',
    branch: 'Colombo',
    badge: { label: 'Awaiting parts', tone: 'amber' },
    href: '/admin/repairs',
  },
  {
    id: 's-3',
    category: 'jobs',
    title: 'JOB-2019 · Huawei P30',
    subtitle: 'Amila R. · Colombo · due 09 Jun',
    branch: 'Colombo',
    badge: { label: 'Overdue', tone: 'red' },
    href: '/admin/repairs',
  },
  {
    id: 's-4',
    category: 'jobs',
    title: 'JOB-2015 · Redmi Note 12',
    subtitle: 'Nimal K. · Kandy · due 15 Jun',
    branch: 'Kandy',
    badge: { label: 'In repair', tone: 'teal' },
    href: '/admin/repairs',
  },
  {
    id: 's-5',
    category: 'jobs',
    title: 'JOB-2009 · iPhone 14 Pro',
    subtitle: 'Saman P. · Galle · due 16 Jun',
    branch: 'Galle',
    badge: { label: 'In repair', tone: 'teal' },
    href: '/admin/repairs',
  },
  {
    id: 's-6',
    category: 'customers',
    title: 'Amali Perera',
    subtitle: '6 jobs · last visit 10 Jun',
    branch: 'Colombo',
    href: '/admin/customers',
  },
  {
    id: 's-7',
    category: 'customers',
    title: 'Amila Rathnayake',
    subtitle: '3 jobs · last visit 02 Jun',
    branch: 'Colombo',
    href: '/admin/customers',
  },
  {
    id: 's-8',
    category: 'customers',
    title: 'Chamara Silva',
    subtitle: '2 jobs · last visit 28 May',
    branch: 'Kandy',
    href: '/admin/customers',
  },
  {
    id: 's-9',
    category: 'invoices',
    title: 'INV-10482',
    subtitle: 'Amali Perera · LKR 18,500 · 10 Jun',
    branch: 'Colombo',
    badge: { label: 'Paid', tone: 'teal' },
    href: '/admin/invoices',
  },
  {
    id: 's-10',
    category: 'invoices',
    title: 'INV-10455',
    subtitle: 'Amila Rathnayake · LKR 7,200 · 02 Jun',
    branch: 'Colombo',
    href: '/admin/invoices',
  },
  {
    id: 's-11',
    category: 'items',
    title: 'Samsung A54 AMOLED Display',
    subtitle: 'SKU: SAM-A54-DSP · 2 left',
    branch: 'Colombo',
    badge: { label: 'Low stock', tone: 'amber' },
    href: '/admin/inventory',
  },
  {
    id: 's-12',
    category: 'items',
    title: 'iPhone 13 Battery Pack',
    subtitle: 'SKU: APL-13-BAT · 14 left',
    branch: 'Kandy',
    href: '/admin/inventory',
  },
  {
    id: 's-13',
    category: 'suppliers',
    title: 'Lanka Mobile Spares (Pvt) Ltd',
    subtitle: 'Primary supplier · Colombo',
    branch: 'Colombo',
    href: '/admin/inventory',
  },
];
