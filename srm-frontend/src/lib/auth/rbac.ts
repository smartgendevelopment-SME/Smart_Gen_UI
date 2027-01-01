import { normalizeRole, type NormalizedRole } from './roleRedirect';

export type NavItemId =
  | 'dashboard'
  | 'sales'
  | 'repair'
  | 'inventory'
  | 'reports'
  | 'customers'
  | 'users'
  | 'audit'
  | 'settings';

export interface RolePermissions {
  role: NormalizedRole;
  displayName: string;
  shortBadge: string;
  description: string;
  navItems: NavItemId[];
  canSwitchBranch: boolean;
  canSwitchDepartment: boolean;
  canApproveRegistrations: boolean;
  canManageUsers: boolean;
  canManageSettings: boolean;
  canViewReports: boolean;
  canViewAuditLog: boolean;
  canManageSales: boolean;
  canManageRepairs: boolean;
  canManageInventory: boolean;
  canExportData: boolean;
  canDeleteRecords: boolean;
  enabledSummary: string[];
  disabledSummary: string[];
}

export const RBAC_PERMISSIONS: Record<NormalizedRole, RolePermissions> = {
  ADMIN: {
    role: 'ADMIN',
    displayName: 'Admin',
    shortBadge: 'AD',
    description: 'Full access across every branch, department, approval, report, and setting.',
    navItems: ['dashboard', 'sales', 'repair', 'inventory', 'reports', 'customers', 'users', 'audit', 'settings'],
    canSwitchBranch: true,
    canSwitchDepartment: true,
    canApproveRegistrations: true,
    canManageUsers: true,
    canManageSettings: true,
    canViewReports: true,
    canViewAuditLog: true,
    canManageSales: true,
    canManageRepairs: true,
    canManageInventory: true,
    canExportData: true,
    canDeleteRecords: true,
    enabledSummary: [
      'Overview & branch switching',
      'Sales, POS & invoices',
      'Repairs & job assignments',
      'Inventory & transfers',
      'Reports & exports',
      'Users, roles & registration approvals',
      'Audit log & Settings',
    ],
    disabledSummary: [],
  },
  MANAGER: {
    role: 'MANAGER',
    displayName: 'Manager',
    shortBadge: 'MG',
    description: 'Manages branch operations, repairs, inventory, sales, and staff approvals.',
    navItems: ['dashboard', 'sales', 'repair', 'inventory', 'reports', 'customers', 'users'],
    canSwitchBranch: true,
    canSwitchDepartment: true,
    canApproveRegistrations: true,
    canManageUsers: false,
    canManageSettings: false,
    canViewReports: true,
    canViewAuditLog: false,
    canManageSales: true,
    canManageRepairs: true,
    canManageInventory: true,
    canExportData: true,
    canDeleteRecords: false,
    enabledSummary: [
      'Branch overview & reports',
      'Sales, POS & invoices',
      'Repairs & technician workload',
      'Inventory & stock alerts',
      'Approve branch registrations',
    ],
    disabledSummary: ['Audit log', 'System-wide Settings', 'Delete records'],
  },
  FRONT_DESK: {
    role: 'FRONT_DESK',
    displayName: 'Front Desk',
    shortBadge: 'FD',
    description: 'Handles customer intake, repair jobs, invoices, and counter sales.',
    navItems: ['dashboard', 'sales', 'repair', 'customers'],
    canSwitchBranch: false,
    canSwitchDepartment: false,
    canApproveRegistrations: false,
    canManageUsers: false,
    canManageSettings: false,
    canViewReports: false,
    canViewAuditLog: false,
    canManageSales: true,
    canManageRepairs: true,
    canManageInventory: false,
    canExportData: false,
    canDeleteRecords: false,
    enabledSummary: [
      'Branch overview (limited)',
      'Sales, POS & invoices',
      'Repair intake & status updates',
    ],
    disabledSummary: ['Inventory management', 'Reports & exports', 'Users & approvals', 'Audit log & Settings'],
  },
  TECHNICIAN: {
    role: 'TECHNICIAN',
    displayName: 'Technician',
    shortBadge: 'TC',
    description: 'Works on assigned repair jobs, updates status, and requests spare parts.',
    navItems: ['dashboard', 'repair'],
    canSwitchBranch: false,
    canSwitchDepartment: false,
    canApproveRegistrations: false,
    canManageUsers: false,
    canManageSettings: false,
    canViewReports: false,
    canViewAuditLog: false,
    canManageSales: false,
    canManageRepairs: true,
    canManageInventory: false,
    canExportData: false,
    canDeleteRecords: false,
    enabledSummary: ['Assigned repair jobs', 'Diagnostics & status updates'],
    disabledSummary: [
      'Sales & POS',
      'Inventory administration',
      'Reports & exports',
      'Users & approvals',
      'Audit log & Settings',
    ],
  },
  STAFF: {
    role: 'STAFF',
    displayName: 'Inventory Staff',
    shortBadge: 'ST',
    description: 'Manages stock intake, levels, low-stock alerts, and branch transfers.',
    navItems: ['dashboard', 'inventory'],
    canSwitchBranch: false,
    canSwitchDepartment: false,
    canApproveRegistrations: false,
    canManageUsers: false,
    canManageSettings: false,
    canViewReports: false,
    canViewAuditLog: false,
    canManageSales: false,
    canManageRepairs: false,
    canManageInventory: true,
    canExportData: false,
    canDeleteRecords: false,
    enabledSummary: ['Inventory dashboard', 'Stock levels & alerts', 'Branch transfers'],
    disabledSummary: [
      'Sales & POS',
      'Repairs management',
      'Reports & exports',
      'Users & approvals',
      'Audit log & Settings',
    ],
  },
  CUSTOMER: {
    role: 'CUSTOMER',
    displayName: 'Customer',
    shortBadge: 'CU',
    description: 'Tracks personal repair jobs and invoices.',
    navItems: ['dashboard'],
    canSwitchBranch: false,
    canSwitchDepartment: false,
    canApproveRegistrations: false,
    canManageUsers: false,
    canManageSettings: false,
    canViewReports: false,
    canViewAuditLog: false,
    canManageSales: false,
    canManageRepairs: false,
    canManageInventory: false,
    canExportData: false,
    canDeleteRecords: false,
    enabledSummary: ['Personal repair tracking'],
    disabledSummary: ['All internal staff & admin screens'],
  },
};

export function getRolePermissions(
  rawRole?: string | null,
  posEnabled: boolean = true,
): RolePermissions {
  const normalized = normalizeRole(rawRole);
  const base = RBAC_PERMISSIONS[normalized] ?? RBAC_PERMISSIONS.TECHNICIAN;

  // Front Desk only gets Sales / POS screens when counter sales (POS) is enabled
  if (normalized === 'FRONT_DESK' && !posEnabled) {
    return {
      ...base,
      navItems: base.navItems.filter((item) => item !== 'sales'),
      canManageSales: false,
      disabledSummary: ['Counter sales (POS)', ...base.disabledSummary],
    };
  }

  return base;
}

export function canAccessNavItem(
  rawRole: string | null | undefined,
  navId: NavItemId,
  posEnabled: boolean = true,
): boolean {
  return getRolePermissions(rawRole, posEnabled).navItems.includes(navId);
}
