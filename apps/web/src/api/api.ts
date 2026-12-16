import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
// import type { RootState } from '../store';
import type { RootState } from '../store';
import { logout, setTokens } from '../store/authSlice';
import type { AuthResponse, Message, Tokens, TicketDetail,TicketStats, TicketFilters, TicketSummary } from '../types';

const rawBaseQuery = fetchBaseQuery({
  baseUrl: '/api/v1',
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.accessToken;
    if (token) headers.set('Authorization', `Bearer ${token}`);
    return headers;
  },
});

// Access token expire (401) ho toh refresh token se naya lo aur request dobara bhejo
const baseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (args, api, extra) => {
  let result = await rawBaseQuery(args, api, extra);
  const refreshToken = (api.getState() as RootState).auth.refreshToken;
  const url = typeof args === 'string' ? args : args.url;

  if (result.error?.status === 401 && refreshToken && !url.startsWith('/auth/')) {
    const refreshed = await rawBaseQuery(
      { url: '/auth/refresh', method: 'POST', body: { refreshToken } },
      api,
      extra,
    );
    if (refreshed.data) {
      api.dispatch(setTokens(refreshed.data as Tokens));
      result = await rawBaseQuery(args, api, extra);
    } else {
      api.dispatch(logout());
      api.dispatch(ticketsApi.util.resetApiState());
    }
  }
  return result;
};

type ListArgs = TicketFilters & { cursor?: string; limit?: number };
type ListResponse = { items: TicketSummary[]; nextCursor: string | null };

export const ticketsApi = createApi({
  reducerPath: 'api',
  baseQuery,
  tagTypes: ['Ticket'],
  endpoints: (b) => ({
    login: b.mutation<AuthResponse, { email: string; password: string }>({
      query: (body) => ({ url: '/auth/login', method: 'POST', body }),
    }),
    // signup: b.mutation<AuthResponse, { email: string; password: string }>({
    //   query: (body) => ({ url: '/auth/signup', method: 'POST', body }),
    // }),

    signup: b.mutation<AuthResponse, { name: string; email: string; password: string }>({
      query: (body) => ({ url: '/auth/signup', method: 'POST', body }),
    }),

    listTickets: b.query<ListResponse, ListArgs>({
      query: (params) => ({ url: '/tickets', params }),
      providesTags: (res) => [
        { type: 'Ticket', id: 'LIST' },
        ...(res?.items.map((t) => ({ type: 'Ticket' as const, id: t.id })) ?? []),
      ],
    }),
    getTicket: b.query<TicketDetail, string>({
      query: (id) => `/tickets/${id}`,
      providesTags: (_r, _e, id) => [{ type: 'Ticket', id }],
    }),

    ticketStats: b.query<TicketStats, void>({
      query: () => '/tickets/stats',
      // Ticket banne ya status badalne par ye apne aap refresh hoga
      providesTags: [{ type: 'Ticket', id: 'LIST' }],
    }),

    createTicket: b.mutation<TicketSummary, { subject: string; body: string }>({
      query: (body) => ({ url: '/tickets', method: 'POST', body }),
      invalidatesTags: [{ type: 'Ticket', id: 'LIST' }],
    }),
    updateTicket: b.mutation<TicketSummary, { id: string; status?: string; priority?: string }>({
      query: ({ id, ...body }) => ({ url: `/tickets/${id}`, method: 'PATCH', body }),
      invalidatesTags: (_r, _e, { id }) => [
        { type: 'Ticket', id },
        { type: 'Ticket', id: 'LIST' },
      ],
    }),
    addMessage: b.mutation<Message, { ticketId: string; body: string }>({
      query: ({ ticketId, body }) => ({ url: `/tickets/${ticketId}/messages`, method: 'POST', body: { body } }),
      invalidatesTags: (_r, _e, { ticketId }) => [{ type: 'Ticket', id: ticketId }],
    }),
  }),
});

export const {
  useLoginMutation,
  useSignupMutation,
  useListTicketsQuery,
  useGetTicketQuery,
  useCreateTicketMutation,
  useUpdateTicketMutation,
  useAddMessageMutation,
  useTicketStatsQuery
} = ticketsApi;