export type UserStatus = 'Active' | 'Suspended' | 'Invited';

export interface AccessRequestItem {
  id: string;
  initials: string;
  name: string;
  role: string;
  branch: string;
  requestedAt: string;
  status: 'Pending' | 'Needs info';
}

export interface TeamUserRow {
  id: string;
  initials: string;
  name: string;
  email: string;
  isYou?: boolean;
  role: 'Admin' | 'Front desk' | 'Technician' | 'Staff (inventory)' | 'Staff';
  branches: string;
  extraBranches?: number;
  status: UserStatus;
  lastActive: string;
  inviteMeta?: string;
}

export interface InviteCodeRow {
  id: string;
  code: string;
  role: string;
  branch: string;
  uses: string;
  expires: string;
  active: boolean;
}

export const INITIAL_REQUESTS: AccessRequestItem[] = [
  {
    id: 'req-1',
    initials: 'NP',
    name: 'Nimal P.',
    role: 'Technician',
    branch: 'Negombo',
    requestedAt: 'Requested 1 hr ago',
    status: 'Pending',
  },
  {
    id: 'req-2',
    initials: 'SW',
    name: 'Sachini W.',
    role: 'Front desk',
    branch: 'Colombo',
    requestedAt: 'Requested 3 hrs ago',
    status: 'Needs info',
  },
  {
    id: 'req-3',
    initials: 'RD',
    name: 'Ruwan D.',
    role: 'Staff',
    branch: 'Galle',
    requestedAt: 'Requested yesterday',
    status: 'Pending',
  },
];

export const INITIAL_USERS: TeamUserRow[] = [
  { id: 'u-1', initials: 'AP', name: 'Amara Perera', email: 'a***@smartgen.lk', isYou: true, role: 'Admin', branches: 'All branches', status: 'Active', lastActive: 'Just now' },
  { id: 'u-2', initials: 'KF', name: 'Kasun F.', email: 'k***@smartgen.lk', role: 'Front desk', branches: 'Colombo', status: 'Active', lastActive: '12 min ago' },
  { id: 'u-3', initials: 'DS', name: 'Dilini S.', email: 'd***@smartgen.lk', role: 'Technician', branches: 'Kandy', status: 'Active', lastActive: '1 hr ago' },
  { id: 'u-4', initials: 'TM', name: 'Tharindu M.', email: 't***@smartgen.lk', role: 'Technician', branches: 'Galle', status: 'Active', lastActive: 'Today' },
  { id: 'u-5', initials: 'NJ', name: 'Nuwan J.', email: 'n***@smartgen.lk', role: 'Staff (inventory)', branches: 'Kandy', extraBranches: 1, status: 'Active', lastActive: 'Yesterday' },
  { id: 'u-6', initials: 'IL', name: 'Ishara L.', email: 'i***@smartgen.lk', role: 'Front desk', branches: 'Negombo', status: 'Suspended', lastActive: '3 weeks ago' },
  { id: 'u-7', initials: 'CR', name: 'Chamari R.', email: 'c***@smartgen.lk', role: 'Technician', branches: 'Colombo', status: 'Invited', lastActive: '5 days left', inviteMeta: 'Resend invite' },
  { id: 'u-8', initials: 'HK', name: 'Hasini K.', email: 'h***@smartgen.lk', role: 'Staff', branches: 'Galle', status: 'Active', lastActive: '2 days ago' },
];

export const ROLE_PERMISSION_GROUPS = [
  {
    name: 'Admin',
    users: 2,
    desc: 'Full access across every branch, reports, billing, approvals, and settings.',
    perms: ['Overview & Reports', 'Sales & POS', 'Repairs', 'Inventory', 'Users & Roles', 'Audit log & Settings'],
  },
  {
    name: 'Front desk',
    users: 6,
    desc: 'Registers customers & devices, assigns technicians, and issues invoices.',
    perms: ['Sales & POS', 'Customer Intake', 'Invoices & Payments', 'Repair Status'],
  },
  {
    name: 'Technician',
    users: 10,
    desc: 'Views assigned repair jobs, logs progress, and requests spare parts.',
    perms: ['Assigned Jobs', 'Diagnostics & Photos', 'Parts Requests'],
  },
  {
    name: 'Staff (inventory)',
    users: 6,
    desc: 'Manages stock intake, transfers, low-stock alerts, and supplier orders.',
    perms: ['Stock Levels', 'Branch Transfers', 'Suppliers & POs'],
  },
];

export const INVITE_CODES: InviteCodeRow[] = [
  { id: 'ic-1', code: 'SG-4K7M-2Q9X', role: 'Front desk', branch: 'Colombo Main', uses: '3 / 10', expires: '14 days left', active: true },
  { id: 'ic-2', code: 'SG-TECH-881K', role: 'Technician', branch: 'Kandy City', uses: '1 / 5', expires: '7 days left', active: true },
  { id: 'ic-3', code: 'SG-INV-204P', role: 'Staff (inventory)', branch: 'All branches', uses: '5 / 5', expires: 'Expired', active: false },
];
