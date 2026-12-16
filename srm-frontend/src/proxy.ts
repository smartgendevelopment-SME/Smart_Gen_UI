import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getRoleHomePath } from '@/lib/auth/roleRedirect';

const protectedPrefixes = ['/admin', '/technician', '/manager', '/customer'];
const authPrefixes = [
  '/login',
  '/signup',
  '/shop',
  '/forgot-password',
  '/reset-password',
  '/reset-success',
];

export function proxy(request: NextRequest) {
  const token = request.cookies.get('token')?.value;
  const userRole = request.cookies.get('user_role')?.value;
  const userBranch = request.cookies.get('user_branch')?.value;
  const userDept = request.cookies.get('user_dept')?.value;
  const { pathname } = request.nextUrl;

  const isProtectedRoute =
    protectedPrefixes.some((prefix) => pathname.startsWith(prefix)) &&
    !pathname.startsWith('/admin/onboarding');
  const isAuthRoute = authPrefixes.some((prefix) => pathname.startsWith(prefix));

  if (isProtectedRoute && !token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  if (isAuthRoute && token) {
    const destination = getRoleHomePath({
      role: userRole || 'TECHNICIAN',
      branchCode: userBranch || 'main',
      department: userDept || undefined,
    });
    return NextResponse.redirect(new URL(destination, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
