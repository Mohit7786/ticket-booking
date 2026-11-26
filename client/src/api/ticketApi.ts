/**
 * Centralised API layer.
 *
 * All HTTP calls live here — if we later add auth, we swap `fetch` for an
 * axios instance with request/response interceptors in this single file.
 */
import type { CreateTicketPayload, FilterStatus, Ticket, UpdateTicketPayload } from '../types/ticket';

const BASE = '/api/tickets';

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as { error?: string }).error ?? `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const ticketApi = {
  getAll(filter: FilterStatus): Promise<Ticket[]> {
    const url = filter === 'All' ? BASE : `${BASE}?status=${filter}`;
    return fetch(url).then((r) => handleResponse<Ticket[]>(r));
  },

  create(payload: CreateTicketPayload): Promise<Ticket> {
    return fetch(BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).then((r) => handleResponse<Ticket>(r));
  },

  close(id: number): Promise<Ticket> {
    return fetch(`${BASE}/${id}/close`, { method: 'PATCH' }).then((r) =>
      handleResponse<Ticket>(r),
    );
  },

  update(id: number, payload: UpdateTicketPayload): Promise<Ticket> {
    return fetch(`${BASE}/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).then((r) => handleResponse<Ticket>(r));
  },

  delete(id: number): Promise<{ message: string; id: number }> {
    return fetch(`${BASE}/${id}`, { method: 'DELETE' }).then((r) =>
      handleResponse<{ message: string; id: number }>(r),
    );
  },
};
