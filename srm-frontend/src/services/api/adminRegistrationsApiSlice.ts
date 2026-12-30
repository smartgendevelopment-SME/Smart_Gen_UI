import { apiSlice } from './apiSlice';

export interface BackendRegistrationRecord {
  id?: string;
  request_id?: string;
  reference_no?: string;
  referenceNo?: string;
  user_id?: string;
  userId?: string;
  name?: string;
  full_name?: string;
  fullName?: string;
  email?: string;
  role?: string;
  requested_role?: string;
  requestedRole?: string;
  approved_role?: string | null;
  approvedRole?: string | null;
  branch_id?: string;
  branchId?: string;
  branch_name?: string;
  branchName?: string;
  branch?: {
    id?: string;
    name?: string | null;
  };
  job_title?: string;
  jobTitle?: string;
  note_to_admin?: string | null;
  noteToAdmin?: string | null;
  pos_enabled?: boolean;
  status: string;
  submitted_at?: string;
  submittedAt?: string;
  createdAt?: string;
  user?: {
    id?: string;
    full_name?: string | null;
    fullName?: string;
    email?: string | null;
    phone?: string | null;
    role?: string;
  };
  shop?: {
    id?: string;
    name?: string;
  };
}

export interface ListAdminRegistrationsParams {
  status?: 'pending' | 'approved' | 'rejected' | 'all';
  branch_id?: string;
  page?: number;
  page_size?: number;
}

export const adminRegistrationsApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    listAdminRegistrations: builder.query<
      {
        data?: BackendRegistrationRecord[];
        items?: BackendRegistrationRecord[];
        registrations?: BackendRegistrationRecord[];
        total?: number;
      },
      ListAdminRegistrationsParams | void
    >({
      query: (params) => ({
        url: '/v1/admin/registrations',
        params: {
          status: params?.status ?? 'pending',
          page: params?.page ?? 1,
          page_size: params?.page_size ?? 20,
          ...(params?.branch_id ? { branch_id: params.branch_id } : {}),
        },
      }),
      providesTags: ['Registration'],
    }),

    approveAdminRegistration: builder.mutation<
      unknown,
      { id: string; role_key?: 'ADMIN' | 'MANAGER' | 'TECHNICIAN' | 'FRONT_DESK' }
    >({
      query: ({ id, role_key }) => ({
        url: `/v1/admin/registrations/${id}/approve`,
        method: 'POST',
        body: role_key ? { role_key } : {},
      }),
      invalidatesTags: ['Registration', 'Staff'],
    }),

    rejectAdminRegistration: builder.mutation<
      unknown,
      { id: string; reason: string }
    >({
      query: ({ id, reason }) => ({
        url: `/v1/admin/registrations/${id}/reject`,
        method: 'POST',
        body: { reason },
      }),
      invalidatesTags: ['Registration'],
    }),
  }),
});

export const {
  useListAdminRegistrationsQuery,
  useApproveAdminRegistrationMutation,
  useRejectAdminRegistrationMutation,
} = adminRegistrationsApiSlice;
