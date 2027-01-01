import { apiSlice } from './apiSlice';

export interface OverviewDashboardData {
  greetingName: string;
  fullName: string;
  branches: string[];
  totalAttention: number;
  attention: {
    pendingRegistrations: number;
    pendingPayments: number;
    stockAlerts: number;
    overdueJobs: number;
  };
  kpis: {
    openJobs: number;
    completedToday: number;
    revenueToday: number;
    lowStockCount: number;
    outOfStockCount: number;
  };
  revenueSummary: {
    totalRevenue: number;
    totalCost?: number;
    totalProfit?: number;
    range: '7d' | '30d' | '90d';
    series: Array<{
      label: string;
      jobs: number;
      sales?: number;
      revenue: number;
      cost: number;
      netProfit: number;
    }>;
  };
  branchComparison: Array<{
    id: string;
    name: string;
    revenue: number;
    jobs: number;
    lowStock: number;
    pendingRepairs: number;
  }>;
  repairSnapshot: {
    total: number;
    received: number;
    inRepair: number;
    readyToTake: number;
    completed: number;
    overdue: number;
    avgTurnaroundDays: number;
  };
  inventorySnapshot: {
    stockValue: number;
    lowStock: number;
    outOfStock: number;
    inTransit: number;
  };
  teamPerformance: Array<{
    id: string;
    initials: string;
    name: string;
    jobsCompleted: number;
    reworkRate: number;
  }>;
  recentActivity: Array<{
    id: string;
    title: string;
    module: string;
    branch: string;
    timeAgo: string;
    variant: 'repair' | 'stock' | 'transfer' | 'user' | 'credit';
  }>;
}

export const overviewApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getOverviewDashboard: builder.query<
      { success: boolean; data: OverviewDashboardData },
      { range?: string; branch?: string; startDate?: string; endDate?: string } | void
    >({
      query: (params) => ({
        url: '/v1/dashboard/overview',
        params: {
          range: params?.range ?? '7d',
          branch: params?.branch ?? 'All branches',
          ...(params?.startDate ? { startDate: params.startDate } : {}),
          ...(params?.endDate ? { endDate: params.endDate } : {}),
        },
      }),
      providesTags: ['Dashboard', 'Repairs', 'Inventory', 'Invoices', 'Registration'],
    }),
  }),
});

export const { useGetOverviewDashboardQuery } = overviewApiSlice;
