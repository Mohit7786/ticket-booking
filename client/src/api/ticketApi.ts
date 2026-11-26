import axios from 'axios';
import type {
  CreateTicketPayload,
  FilterStatus,
  Ticket,
  UpdateTicketPayload,
} from '../types/ticket';

/**
 * Pre-configured Axios instance.
 * Sets baseURL, default headers, and centralized response error extraction.
 */
export const apiClient = axios.create({
  baseURL: '/api/tickets',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Centralized response interceptor: extracts backend error messages seamlessly
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.error ||
      error.message ||
      'An unexpected network error occurred.';
    return Promise.reject(new Error(message));
  },
);

export const ticketApi = {
  async getAll(filter: FilterStatus): Promise<Ticket[]> {
    const params = filter === 'All' ? {} : { status: filter };
    const { data } = await apiClient.get<Ticket[]>('', { params });
    return data;
  },

  async create(payload: CreateTicketPayload): Promise<Ticket> {
    const { data } = await apiClient.post<Ticket>('', payload);
    return data;
  },

  async update(id: number, payload: UpdateTicketPayload): Promise<Ticket> {
    const { data } = await apiClient.patch<Ticket>(`/${id}`, payload);
    return data;
  },

  async close(id: number): Promise<Ticket> {
    const { data } = await apiClient.patch<Ticket>(`/${id}/close`);
    return data;
  },

  async delete(id: number): Promise<{ message: string; id: number }> {
    const { data } = await apiClient.delete<{ message: string; id: number }>(`/${id}`);
    return data;
  },
};
