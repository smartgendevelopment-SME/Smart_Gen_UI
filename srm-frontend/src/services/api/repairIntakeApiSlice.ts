import { apiSlice } from './apiSlice';
import type { IntakeCustomer, TechnicianOption } from '@/components/admin/repairs/new-job/new-job-types';

export interface IntakeMetaResponse {
  success: boolean;
  data: {
    branches: string[];
    customers: IntakeCustomer[];
    technicians: TechnicianOption[];
  };
}

export interface CreateIntakeJobPayload {
  branch?: string;
  customerId?: string;
  customer?: { name: string; phone: string; email?: string; sendUpdatesByEmail?: boolean };
  deviceType: string;
  brand: string;
  model: string;
  imei?: string;
  imei2?: string;
  noImeiFound?: boolean;
  colour?: string;
  accessories?: string[];
  screenLock?: string;
  commonFaults?: string[];
  faultDescription: string;
  condition?: Record<string, string | null>;
  photos?: Array<{ name?: string; dataUrl: string }>;
  photosDeclined?: boolean;
  customerNotes?: string;
  quotedPrice?: number;
  advancePayment?: number;
  paymentMethod?: string;
  paymentReference?: string;
  promisedDate: string;
  promisedTime?: string;
  priority?: string;
  technicianId?: string;
  internalNote?: string;
  secureNote?: string;
  signatureDataUrl?: string | null;
  typedSignature?: string;
  termsAccepted?: boolean;
  customerAbsent?: boolean;
  signedAt?: string | null;
}

export const repairIntakeApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getIntakeMeta: builder.query<IntakeMetaResponse, { q?: string; branch?: string } | void>({
      query: (params) => ({
        url: '/v1/repairs/intake/meta',
        params: {
          ...(params?.q ? { q: params.q } : {}),
          ...(params?.branch ? { branch: params.branch } : {}),
        },
      }),
      providesTags: ['Customers', 'Staff', 'Repairs'],
    }),

    createIntakeCustomer: builder.mutation<
      { success: boolean; data: IntakeCustomer },
      { name: string; phone: string; email?: string; branch?: string; sendUpdatesByEmail?: boolean }
    >({
      query: (body) => ({
        url: '/v1/repairs/intake/customers',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Customers'],
    }),

    createIntakeJob: builder.mutation<
      {
        success: boolean;
        data: {
          id: string;
          reference: string;
          status: string;
          branch: string;
          customerName: string;
          device: string;
          technicianName: string | null;
          estimatedCost: number;
          advancePayment: number;
          createdAt: string;
        };
      },
      CreateIntakeJobPayload
    >({
      query: (body) => ({
        url: '/v1/repairs/intake',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Repairs', 'Dashboard', 'Invoices', 'Customers'],
    }),

    updateIntakeJob: builder.mutation<
      unknown,
      {
        id: string;
        status?: string;
        priority?: string;
        issue?: string;
        estimatedCost?: number;
        finalCost?: number;
        technicianId?: string | null;
        estimatedCompletionDate?: string;
      }
    >({
      query: ({ id, ...body }) => ({
        url: `/v1/repairs/intake/${encodeURIComponent(id)}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Repairs', 'Dashboard'],
    }),

    deleteIntakeJob: builder.mutation<unknown, string>({
      query: (id) => ({
        url: `/v1/repairs/intake/${encodeURIComponent(id)}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Repairs', 'Dashboard', 'Invoices'],
    }),
  }),
});

export const {
  useGetIntakeMetaQuery,
  useCreateIntakeCustomerMutation,
  useCreateIntakeJobMutation,
  useUpdateIntakeJobMutation,
  useDeleteIntakeJobMutation,
} = repairIntakeApiSlice;
