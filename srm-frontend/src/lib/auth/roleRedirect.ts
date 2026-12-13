export type NormalizedRole =
  | 'ADMIN'
  | 'MANAGER'
  | 'FRONT_DESK'
  | 'TECHNICIAN'
  | 'STAFF'
  | 'CUSTOMER';

export type AccountApprovalState = 'APPROVED' | 'PENDING' | 'LOCKED' | 'REJECTED';

export interface AuthRoutingProfile {
  role?: string | null;
  department?: string | null;
  dept?: string | null;
  departmentName?: string | null;
  branchId?: string | null;
  branchCode?: string | null;
  branchSlug?: string | null;
  branchName?: string | null;
  branch?: string | null;
  shopId?: string | null;
  shopCode?: string | null;
  shopName?: string | null;
  approvalStatus?: string | null;
  approval_status?: string | null;
  status?: string | null;
  isApproved?: boolean | null;
  approved?: boolean | null;
  isLocked?: boolean | null;
  is_locked?: boolean | null;
  locked?: boolean | null;
  bannedUntil?: string | null;
  banned_until?: string | null;
}

export function normalizeRole(rawRole?: string | null): NormalizedRole {
  const normalized = (rawRole ?? '')
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, '_');

  switch (normalized) {
    case 'ADMIN':
    case 'SUPER_ADMIN':
    case 'SHOP_OWNER':
    case 'OWNER':
      return 'ADMIN';
    case 'MANAGER':
    case 'BRANCH_MANAGER':
      return 'MANAGER';
    case 'FRONT_DESK':
    case 'FRONTDESK':
    case 'FRONT_DESK_AGENT':
    case 'RECEPTION':
    case 'RECEPTIONIST':
      return 'FRONT_DESK';
    case 'STAFF':
    case 'INVENTORY_STAFF':
    case 'STOCK_STAFF':
      return 'STAFF';
    case 'CUSTOMER':
    case 'CLIENT':
      return 'CUSTOMER';
    case 'TECHNICIAN':
    case 'SENIOR_TECHNICIAN':
    case 'JUNIOR_TECHNICIAN':
    case 'LEAD_TECHNICIAN':
    case 'TECH':
      return 'TECHNICIAN';
    default:
      return normalized.includes('TECH') ? 'TECHNICIAN' : 'TECHNICIAN';
  }
}

export function normalizeApprovalState(profile: AuthRoutingProfile): AccountApprovalState {
  const lockedFlag = profile.isLocked ?? profile.is_locked ?? profile.locked;
  if (lockedFlag === true) {
    return 'LOCKED';
  }

  const bannedUntil = profile.bannedUntil ?? profile.banned_until;
  if (bannedUntil) {
    const parsed = Date.parse(bannedUntil);
    if (!Number.isNaN(parsed) && parsed > Date.now()) {
      return 'LOCKED';
    }
  }

  const statusToken = (
    profile.approvalStatus ??
    profile.approval_status ??
    profile.status ??
    ''
  )
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, '_');

  if (
    statusToken === 'LOCKED' ||
    statusToken === 'SUSPENDED' ||
    statusToken === 'DISABLED' ||
    statusToken === 'BANNED' ||
    statusToken === 'BLOCKED'
  ) {
    return 'LOCKED';
  }

  if (statusToken === 'REJECTED' || statusToken === 'DECLINED' || statusToken === 'DENIED') {
    return 'REJECTED';
  }

  if (
    statusToken === 'PENDING' ||
    statusToken === 'PENDING_APPROVAL' ||
    statusToken === 'AWAITING_APPROVAL' ||
    statusToken === 'UNAPPROVED' ||
    profile.isApproved === false ||
    profile.approved === false
  ) {
    return 'PENDING';
  }

  return 'APPROVED';
}

export function resolveBranchIdentifier(profile: AuthRoutingProfile): string {
  const raw =
    profile.branchCode ??
    profile.branchSlug ??
    profile.branchId ??
    profile.branch ??
    profile.shopCode ??
    profile.shopId ??
    '';

  const trimmed = raw.trim();
  return trimmed || 'main';
}

export function resolveDepartmentSlug(profile: AuthRoutingProfile): string {
  const raw = (
    profile.department ??
    profile.dept ??
    profile.departmentName ??
    ''
  )
    .trim()
    .toLowerCase();

  if (!raw) return '';
  if (raw.includes('inventory')) return 'inventory';
  if (raw.includes('repair')) return 'repair';
  return raw.replace(/[^a-z0-9-_]/g, '');
}

/**
 * Resolves the post-login destination path for an approved user based on role,
 * department, and branch. Appends `?branch=<id>` when a branch is associated.
 */
export function getRoleHomePath(profile: AuthRoutingProfile): string {
  const role = normalizeRole(profile.role);
  const branch = resolveBranchIdentifier(profile);
  const dept = resolveDepartmentSlug(profile);

  let basePath = '/admin/dashboard';

  switch (role) {
    case 'ADMIN':
      basePath = '/admin/dashboard';
      break;
    case 'MANAGER':
      basePath = '/manager/dashboard';
      break;
    case 'FRONT_DESK':
      basePath = '/admin/repairs';
      break;
    case 'STAFF':
      basePath = '/admin/inventory';
      break;
    case 'TECHNICIAN':
      basePath = dept ? `/technician/${dept}/dashboard` : '/technician/dashboard';
      break;
    case 'CUSTOMER':
      basePath = '/customer/dashboard';
      break;
  }

  const params = new URLSearchParams();
  if (branch) {
    params.set('branch', branch);
  }
  const query = params.toString();
  return query ? `${basePath}?${query}` : basePath;
}
