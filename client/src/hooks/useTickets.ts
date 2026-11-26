import { useState, useEffect, useCallback } from 'react';
import { ticketApi } from '../api/ticketApi';
import type { CreateTicketPayload, FilterStatus, Ticket, UpdateTicketPayload } from '../types/ticket';

/**
 * useTickets — single source of truth for all ticket state.
 *
 * Encapsulates fetching, filtering, adding, and closing tickets.
 * Components call the returned actions; they never touch the API layer directly.
 */
export const useTickets = () => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [filter, setFilter] = useState<FilterStatus>('All');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await ticketApi.getAll(filter);
      setTickets(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  const addTicket = async (payload: CreateTicketPayload): Promise<void> => {
    await ticketApi.create(payload);
    await fetchTickets();
  };

  const updateTicket = async (id: number, payload: UpdateTicketPayload): Promise<void> => {
    await ticketApi.update(id, payload);
    await fetchTickets();
  };

  const closeTicket = async (id: number): Promise<void> => {
    await ticketApi.close(id);
    await fetchTickets();
  };

  const deleteTicket = async (id: number): Promise<void> => {
    await ticketApi.delete(id);
    await fetchTickets();
  };

  const changeFilter = (next: FilterStatus) => setFilter(next);

  return {
    tickets,
    filter,
    loading,
    error,
    addTicket,
    updateTicket,
    closeTicket,
    deleteTicket,
    changeFilter,
    retry: fetchTickets,
  };
};
