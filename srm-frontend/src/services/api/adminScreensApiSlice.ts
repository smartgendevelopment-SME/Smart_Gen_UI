import { apiSlice } from './apiSlice';

export const adminScreensApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getSalesScreen: builder.query<
      {
        success: boolean;
        data: {
          branches: string[];
          products: Array<{
            id: string;
            name: string;
            sku: string;
            category: string;
            price: number;
            stock: number;
            branch: string;
            visual: 'screen' | 'battery' | 'charger' | 'glass' | 'tools' | 'case';
          }>;
          summary: { totalRevenue: number; totalInvoices: number; pendingPayments: number };
          invoices: Array<{
            id: string;
            reference: string;
            customerName: string;
            branch: string;
            method: string;
            status: string;
            amount: number;
            date: string;
          }>;
        };
      },
      { branch?: string } | void
    >({
      query: (params) => ({
        url: '/v1/dashboard/sales',
        params: { branch: params?.branch ?? 'All branches' },
      }),
      providesTags: ['Invoices', 'Inventory'],
    }),

    getRepairsScreen: builder.query<
      {
        success: boolean;
        data: {
          branches: string[];
          stats: {
            total: number;
            open: number;
            received: number;
            inProgress: number;
            ready: number;
            completed: number;
            completedToday: number;
            overdue: number;
          };
          techWorkload: Array<{
            id: string;
            initials: string;
            name: string;
            activeJobs: number;
            completedJobs: number;
          }>;
          jobs: Array<{
            id: string;
            reference: string;
            customer: string;
            device: string;
            issue: string;
            branch: string;
            technician: string;
            status: string;
            priority: string;
            estimatedCost: number;
            finalCost: number | null;
            dueDate: string | null;
            isOverdue: boolean;
            createdAt: string;
          }>;
          activity: Array<{ id: string; title: string; subtitle: string; time: string }>;
        };
      },
      { branch?: string; range?: string } | void
    >({
      query: (params) => ({
        url: '/v1/dashboard/repairs',
        params: { branch: params?.branch ?? 'All branches', range: params?.range ?? '7d' },
      }),
      providesTags: ['Repairs'],
    }),

    getInventoryScreen: builder.query<
      {
        success: boolean;
        data: {
          branches: string[];
          stats: {
            stockValue: number;
            lowStockCount: number;
            outOfStockCount: number;
            inTransit: number;
            totalItems: number;
          };
          categories: string[];
          items: Array<{
            id: string;
            name: string;
            sku: string;
            category: string;
            branch: string;
            qty: number;
            reorderLevel: number;
            unitCost: number;
            price: number;
            status: 'In stock' | 'Low' | 'Out';
            visual: 'screen' | 'battery' | 'charger' | 'glass' | 'tools' | 'case';
          }>;
          alerts: Array<{
            id: string;
            name: string;
            qty: number;
            reorderLevel: number;
            status: 'Low' | 'Out';
          }>;
          movements: Array<{ id: string; title: string; subtitle: string; time: string }>;
        };
      },
      { branch?: string } | void
    >({
      query: (params) => ({
        url: '/v1/dashboard/inventory',
        params: { branch: params?.branch ?? 'All branches' },
      }),
      providesTags: ['Inventory'],
    }),

    getUsersScreen: builder.query<
      {
        success: boolean;
        data: {
          branches: string[];
          stats: {
            totalUsers: number;
            activeToday: number;
            requestsWaiting: number;
            suspended: number;
            branchCount: number;
          };
          users: Array<{
            id: string;
            initials: string;
            name: string;
            email: string;
            isYou?: boolean;
            role: 'Admin' | 'Front desk' | 'Technician' | 'Staff (inventory)' | 'Staff';
            branches: string;
            status: 'Active' | 'Suspended' | 'Invited';
            lastActive: string;
          }>;
          invitations: Array<{
            id: string;
            code: string;
            role: string;
            branch: string;
            uses: string;
            expires: string;
            active: boolean;
          }>;
        };
      },
      { branch?: string } | void
    >({
      query: (params) => ({
        url: '/v1/dashboard/users',
        params: { branch: params?.branch ?? 'All branches' },
      }),
      providesTags: ['Staff', 'Registration'],
    }),

    getAuditLogScreen: builder.query<
      {
        success: boolean;
        data: {
          stats: { totalEvents: number; approvals: number; securityEvents: number; exports: number };
          entries: Array<{
            id: string;
            time: string;
            relative: string;
            event: string;
            module: string;
            branch: string;
            user: string;
            role: string;
            record: string;
            result: 'Success' | 'Pending' | 'Security' | 'Declined' | 'Failed';
            source: string;
          }>;
        };
      },
      void
    >({
      query: () => '/v1/dashboard/audit-log',
      providesTags: ['Logs'],
    }),

    getSettingsScreen: builder.query<
      {
        success: boolean;
        data: {
          companyName: string;
          branchName: string;
          address: string;
          phone: string;
          taxNumber: string;
          timezone: string;
          currency: string;
          language: string;
          defaultWarrantyDays: number;
          taxRate: number;
          branchCount: number;
          userCount: number;
          shopId: string | null;
        };
      },
      void
    >({
      query: () => '/v1/dashboard/settings',
      providesTags: ['Settings'],
    }),

    getReportsScreen: builder.query<
      {
        success: boolean;
        data: {
          branches: string[];
          kpis: { revenue: number; jobsCompleted: number; avgTurnaroundDays: number; reworkRate: number };
          stock: { valuation: number; lowStock: number; outOfStock: number };
          technicians: Array<{ id: string; name: string }>;
          trend: Array<{ label: string; jobs: number; revenue: number }>;
          branchTop3: Array<{ name: string; revenue: number }>;
        };
      },
      { branch?: string; range?: string } | void
    >({
      query: (params) => ({
        url: '/v1/dashboard/reports-summary',
        params: { branch: params?.branch ?? 'All branches', range: params?.range ?? '7d' },
      }),
      providesTags: ['Invoices', 'Repairs', 'Inventory'],
    }),

    updateSettingsScreen: builder.mutation<
      unknown,
      { companyName?: string; address?: string; phone?: string; taxNumber?: string }
    >({
      query: (body) => ({
        url: '/v1/dashboard/settings',
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Settings'],
    }),
  }),
});

export const {
  useGetSalesScreenQuery,
  useGetRepairsScreenQuery,
  useGetInventoryScreenQuery,
  useGetUsersScreenQuery,
  useGetAuditLogScreenQuery,
  useGetReportsScreenQuery,
  useGetSettingsScreenQuery,
  useUpdateSettingsScreenMutation,
} = adminScreensApiSlice;
