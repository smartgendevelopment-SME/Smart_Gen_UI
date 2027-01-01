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
          summary: {
            totalRevenue: number;
            salesToday?: number;
            totalInvoices: number;
            pendingPayments: number;
            unpaidAmount?: number;
            unpaidCount?: number;
            overdueInvoices?: number;
          };
          trend?: Array<{
            day: string;
            invoices: number;
            sales: number;
            repairInvoices: number;
            repairSales: number;
            counterInvoices: number;
            counterSales: number;
          }>;
          paymentMethods?: Array<{
            name: string;
            pct: number;
            amount: number;
            color: string;
          }>;
          bankBreakdown?: Array<{
            bank: string;
            cardAmount: number;
            transferAmount: number;
            total: number;
            count: number;
          }>;
          topSellingItems?: Array<{
            name: string;
            units: number;
            amount: number;
            icon: 'screen' | 'battery' | 'charger' | 'case' | 'audio';
          }>;
          salesByBranch?: Array<{
            name: string;
            amount: number;
            max: number;
          }>;
          invoices: Array<{
            id: string;
            reference: string;
            customerName: string;
            phoneSuffix?: string;
            branch: string;
            cashier?: string;
            method: string;
            bankName?: string | null;
            isRepair?: boolean;
            status: string;
            amount: number;
            date: string;
          }>;
        };
      },
      {
        branch?: string;
        range?: string;
        startDate?: string;
        endDate?: string;
        department?: string;
      } | void
    >({
      query: (params) => ({
        url: '/v1/dashboard/sales',
        params: {
          branch: params?.branch ?? 'All branches',
          range: params?.range ?? '7d',
          department: params?.department ?? 'All departments',
          ...(params?.startDate ? { startDate: params.startDate } : {}),
          ...(params?.endDate ? { endDate: params.endDate } : {}),
        },
      }),
      providesTags: ['Invoices', 'Inventory'],
    }),

    getSalesCustomers: builder.query<
      {
        success: boolean;
        data: {
          customers: Array<{ id: string; name: string; phone: string; email: string }>;
          repairs: Array<{
            id: string;
            reference: string;
            device: string;
            customerId: string;
            customerName: string;
            customerPhone: string;
            estimatedCost: number;
          }>;
        };
      },
      { branch?: string } | void
    >({
      query: (params) => ({
        url: '/v1/dashboard/sales/customers',
        params: { branch: params?.branch ?? 'All branches' },
      }),
      providesTags: ['Invoices', 'Repairs'],
    }),

    checkoutPosSale: builder.mutation<
      {
        success: boolean;
        data: {
          invoiceRef: string;
          issuedAt: string;
          branchName: string;
          branchAddress: string;
          branchPhone: string;
          cashierName: string;
          customer: { id: string | null; name: string; phoneSuffix?: string };
          items: Array<{
            partId: string;
            name: string;
            sku: string;
            qty: number;
            unitPrice: number;
            discountAmount: number;
          }>;
          subtotal: number;
          itemDiscounts: number;
          orderDiscount: number;
          vatAmount: number;
          total: number;
          totalPaid: number;
          changeGiven: number;
          notes: string;
          payments: Array<{
            id: string;
            reference: string;
            method: 'CASH' | 'CARD' | 'BANK_TRANSFER';
            tendered: number;
            applied: number;
            bankName: string | null;
            referenceLast4: string | null;
          }>;
        };
      },
      {
        branch?: string;
        customerId?: string | null;
        customerName?: string;
        customerPhone?: string;
        repairId?: string | null;
        items: Array<{
          partId: string;
          name: string;
          sku: string;
          qty: number;
          unitPrice: number;
          discountAmount: number;
        }>;
        subtotal: number;
        itemDiscounts: number;
        orderDiscount: number;
        vatAmount: number;
        total: number;
        notes?: string;
        payments: Array<{
          method: 'CASH' | 'CARD' | 'BANK_TRANSFER';
          amount: number;
          bankName?: string;
          referenceLast4?: string;
        }>;
      }
    >({
      query: (body) => ({
        url: '/v1/dashboard/sales/checkout',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Invoices', 'Inventory', 'Dashboard', 'Logs'],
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
      { branch?: string; range?: string; startDate?: string; endDate?: string } | void
    >({
      query: (params) => ({
        url: '/v1/dashboard/repairs',
        params: {
          branch: params?.branch ?? 'All branches',
          range: params?.range ?? '7d',
          ...(params?.startDate ? { startDate: params.startDate } : {}),
          ...(params?.endDate ? { endDate: params.endDate } : {}),
        },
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
          stats: {
            totalEvents: number;
            approvals: number;
            pendingApprovals?: number;
            securityEvents: number;
            exports: number;
          };
          sparkline?: Array<{ v: number }>;
          entries: Array<{
            id: string;
            code?: string;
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
            ts?: number;
          }>;
        };
      },
      { branch?: string; range?: string; startDate?: string; endDate?: string } | void
    >({
      query: (params) => ({
        url: '/v1/dashboard/audit-log',
        params: {
          branch: params?.branch ?? 'All branches',
          range: params?.range ?? '7d',
          ...(params?.startDate ? { startDate: params.startDate } : {}),
          ...(params?.endDate ? { endDate: params.endDate } : {}),
        },
      }),
      providesTags: ['Logs'],
    }),

    getAuditLogDetail: builder.query<
      {
        success: boolean;
        data: {
          id: string;
          code: string;
          title: string;
          module: string;
          branch: string;
          result: 'Success' | 'Pending' | 'Security' | 'Declined' | 'Failed';
          source: string;
          time: string;
          relative: string;
          serverTime: string;
          reason: string;
          who: {
            name: string;
            initials: string;
            role: string;
            branch: string;
            email: string;
          };
          where: string;
          record: {
            label: string;
            code: string;
            href: string;
          };
          changes: Array<{
            field: string;
            before: string | null;
            after: string | null;
            status: 'Added' | 'Changed' | 'Removed';
            hidden?: boolean;
          }>;
          details: Array<{ label: string; value: string; mono?: boolean }>;
          related: Array<{ id: string; title: string; time: string; isCurrent: boolean }>;
          technical: {
            rawId: string;
            eventType: string;
            ip: string;
            userAgent: string;
            source: string;
            tenantId: string;
          };
          prevId: string | null;
          nextId: string | null;
          position: number;
          total: number;
        };
      },
      string
    >({
      query: (id) => `/v1/dashboard/audit-log/${encodeURIComponent(id)}`,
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
          kpis: {
            revenue: number;
            jobsCompleted: number;
            totalJobs?: number;
            technicianCount?: number;
            avgTurnaroundDays: number;
            reworkRate: number;
          };
          stock: { valuation: number; lowStock: number; outOfStock: number };
          technicians: Array<{ id: string; name: string }>;
          trend: Array<{ label: string; jobs: number; revenue: number }>;
          branchTop3: Array<{ name: string; revenue: number }>;
        };
      },
      { branch?: string; range?: string; startDate?: string; endDate?: string; department?: string } | void
    >({
      query: (params) => ({
        url: '/v1/dashboard/reports-summary',
        params: {
          branch: params?.branch ?? 'All branches',
          range: params?.range ?? '7d',
          department: params?.department ?? 'All departments',
          ...(params?.startDate ? { startDate: params.startDate } : {}),
          ...(params?.endDate ? { endDate: params.endDate } : {}),
        },
      }),
      providesTags: ['Invoices', 'Repairs', 'Inventory'],
    }),

    getNotifications: builder.query<
      {
        success: boolean;
        data: {
          items: Array<{
            id: string;
            title: string;
            subtitle: string;
            meta: string;
            time: string;
            branch: string;
            unread: boolean;
            variant: 'registration' | 'online' | 'overdue' | 'credit';
            tag: { label: string; tone: 'amber' | 'teal' | 'red' };
          }>;
        };
      },
      { branch?: string } | void
    >({
      query: (params) => ({
        url: '/v1/dashboard/notifications',
        params: { branch: params?.branch ?? 'All branches' },
      }),
      providesTags: ['Registration', 'Repairs', 'Invoices', 'Inventory'],
    }),

    globalSearch: builder.query<
      {
        success: boolean;
        data: {
          results: Array<{
            id: string;
            category: 'jobs' | 'customers' | 'invoices' | 'items' | 'suppliers';
            title: string;
            subtitle: string;
            branch: string;
            href: string;
            badge?: { label: string; tone: 'teal' | 'amber' | 'red' };
          }>;
        };
      },
      { q?: string; branch?: string }
    >({
      query: (params) => ({
        url: '/v1/dashboard/search',
        params: {
          q: params?.q ?? '',
          branch: params?.branch ?? 'All branches',
        },
      }),
    }),

    getSetupStatus: builder.query<
      {
        success: boolean;
        data: {
          completedCount: number;
          totalCount: number;
          remainingMinutes: number;
          steps: Array<{
            id: 'branches' | 'invoice_numbering' | 'templates' | 'team' | 'notifications';
            number: number;
            title: string;
            description: string;
            minutes: number;
            optional: boolean;
            done: boolean;
          }>;
          data: {
            companyName: string;
            branches: Array<{
              id: string;
              name: string;
              shopCode: string;
              address: string | null;
              city: string | null;
              phone: string | null;
              taxNumber: string | null;
            }>;
            invoicePrefix: string;
            taxRate: number;
            taxNumber: string;
            template: string;
            paperSize: string;
            userCount: number;
            invitationCount: number;
            notifications: {
              smsJobReceived: boolean;
              smsJobReady: boolean;
              smsInvoicePaid: boolean;
              adminApprovals: boolean;
              configured: boolean;
            };
          };
        };
      },
      void
    >({
      query: () => '/v1/dashboard/setup',
      providesTags: ['Settings', 'Shop', 'Staff'],
    }),

    updateSetupStep: builder.mutation<
      { success: boolean; data: any },
      {
        step: 'branches' | 'invoice_numbering' | 'templates' | 'team' | 'notifications';
        values: Record<string, any>;
      }
    >({
      query: (body) => ({
        url: '/v1/dashboard/setup',
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Settings', 'Shop', 'Dashboard'],
    }),

    getApprovals: builder.query<
      {
        success: boolean;
        data: {
          total: number;
          oldestWaitingDays: number;
          counts: {
            all: number;
            registration: number;
            payment: number;
            stock: number;
            overdue: number;
          };
          items: Array<{
            id: string;
            rawId: string;
            type: 'registration' | 'payment' | 'stock' | 'overdue';
            title: string;
            subtitle: string;
            branch: string;
            statusLabel: string;
            waitingDays: number;
            createdAt: string;
            badgeTone: 'amber' | 'teal' | 'red';
            details: Record<string, any>;
          }>;
        };
      },
      { branch?: string } | void
    >({
      query: (params) => ({
        url: '/v1/dashboard/approvals',
        params: { branch: params?.branch ?? 'All branches' },
      }),
      providesTags: ['Registration', 'Invoices', 'Inventory', 'Repairs', 'Dashboard'],
    }),

    performApprovalAction: builder.mutation<
      { success: boolean; data: any },
      { type: 'payment' | 'stock' | 'overdue'; rawId: string; action: string; value?: number }
    >({
      query: (body) => ({
        url: '/v1/dashboard/approvals/action',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Invoices', 'Inventory', 'Repairs', 'Dashboard'],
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

    getCustomersScreen: builder.query<
      {
        success: boolean;
        data: {
          branches: string[];
          stats: {
            totalCustomers: number;
            totalPurchasesInRange: number;
            totalCreditRemaining: number;
            repeatCustomers: number;
          };
          customers: Array<{
            id: string;
            initials: string;
            name: string;
            phone: string;
            email: string;
            address: string;
            branch: string;
            customerType: 'INDIVIDUAL' | 'BUSINESS';
            tier: string;
            loyaltyPoints: number;
            purchasesInRange: number;
            totalPurchasesAllTime: number;
            invoiceCountInRange: number;
            totalInvoices: number;
            creditRemaining: number;
            pendingInvoicesCount: number;
            repairCount: number;
            lastActivity: string;
          }>;
        };
      },
      { branch?: string; range?: string; startDate?: string; endDate?: string } | void
    >({
      query: (params) => ({
        url: '/v1/dashboard/customers',
        params: {
          branch: params?.branch ?? 'All branches',
          range: params?.range ?? '30d',
          ...(params?.startDate ? { startDate: params.startDate } : {}),
          ...(params?.endDate ? { endDate: params.endDate } : {}),
        },
      }),
      providesTags: ['Invoices', 'Repairs', 'Dashboard'],
    }),

    getCustomerDetail: builder.query<
      {
        success: boolean;
        data: {
          customer: {
            id: string;
            initials: string;
            name: string;
            phone: string;
            email: string;
            address: string;
            branch: string;
            customerType: 'INDIVIDUAL' | 'BUSINESS';
            tier: string;
            loyaltyPoints: number;
            createdAt: string;
          };
          kpis: {
            purchasesInRange: number;
            invoicesInRangeCount: number;
            totalPurchasesAllTime: number;
            creditRemaining: number;
            pendingInvoicesCount: number;
            totalInvoices: number;
            repairCount: number;
            deviceCount: number;
          };
          invoices: Array<{
            id: string;
            reference: string;
            amount: number;
            status: string;
            method: string;
            bankName: string | null;
            paymentType: string;
            branch: string;
            repairRef: string | null;
            repairIssue: string | null;
            notes: string;
            date: string;
            inSelectedRange: boolean;
          }>;
          repairs: Array<{
            id: string;
            reference: string;
            device: string;
            issue: string;
            status: string;
            branch: string;
            estimatedCost: number;
            finalCost: number | null;
            createdAt: string;
          }>;
          devices: Array<{
            id: string;
            brand: string;
            model: string;
            imei: string | null;
            serialNo: string | null;
          }>;
        };
      },
      { id: string; range?: string; startDate?: string; endDate?: string }
    >({
      query: ({ id, range = '30d', startDate, endDate }) => ({
        url: `/v1/dashboard/customers/${encodeURIComponent(id)}`,
        params: {
          range,
          ...(startDate ? { startDate } : {}),
          ...(endDate ? { endDate } : {}),
        },
      }),
      providesTags: ['Invoices', 'Repairs'],
    }),

    createCustomerScreen: builder.mutation<
      { success: boolean; data: { id: string; name: string } },
      { name: string; phone?: string; email?: string; address?: string; branch?: string; customerType?: 'INDIVIDUAL' | 'BUSINESS' }
    >({
      query: (body) => ({
        url: '/v1/dashboard/customers',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Invoices', 'Dashboard'],
    }),
  }),
});

export const {
  useGetSalesScreenQuery,
  useGetSalesCustomersQuery,
  useCheckoutPosSaleMutation,
  useGetRepairsScreenQuery,
  useGetInventoryScreenQuery,
  useGetUsersScreenQuery,
  useGetAuditLogScreenQuery,
  useGetAuditLogDetailQuery,
  useGetReportsScreenQuery,
  useGetNotificationsQuery,
  useGlobalSearchQuery,
  useGetSetupStatusQuery,
  useUpdateSetupStepMutation,
  useGetApprovalsQuery,
  usePerformApprovalActionMutation,
  useGetSettingsScreenQuery,
  useUpdateSettingsScreenMutation,
  useGetCustomersScreenQuery,
  useGetCustomerDetailQuery,
  useCreateCustomerScreenMutation,
} = adminScreensApiSlice;
