import { useState } from 'react';
import type { FilterStatus, Ticket } from '../../types/ticket';
import { TicketCard } from './TicketCard';
import { FilterBar } from './FilterBar';
import { Spinner } from '../ui/Spinner';
import { EmptyState } from '../ui/EmptyState';
import { Button } from '../ui/Button';

interface TicketListProps {
  tickets: Ticket[];
  filter: FilterStatus;
  loading: boolean;
  error: string | null;
  onFilterChange: (filter: FilterStatus) => void;
  onClose: (id: number) => Promise<void>;
  onRetry: () => void;
}

export const TicketList = ({
  tickets,
  filter,
  loading,
  error,
  onFilterChange,
  onClose,
  onRetry,
}: TicketListProps) => {
  const [closingId, setClosingId] = useState<number | null>(null);

  const handleClose = async (id: number) => {
    setClosingId(id);
    try {
      await onClose(id);
    } finally {
      setClosingId(null);
    }
  };

  const emptyMessage =
    filter === 'All'
      ? { title: 'No tickets yet', description: 'Create your first ticket above.' }
      : { title: `No ${filter} tickets`, description: 'Try a different filter.' };

  return (
    <section
      aria-label="Ticket list"
      className="rounded-lg border border-gray-200 bg-white shadow-sm"
    >
      {/* Header row */}
      <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
        <h2 className="text-sm font-semibold text-gray-900">
          Tickets{' '}
          {!loading && (
            <span className="font-normal text-gray-400">({tickets.length})</span>
          )}
        </h2>
        <FilterBar current={filter} onChange={onFilterChange} />
      </div>

      {/* Content */}
      <div className="p-4">
        {loading ? (
          <Spinner />
        ) : error ? (
          /* ── Error state ── */
          <div className="flex flex-col items-center gap-3 py-12">
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
            <Button variant="secondary" size="sm" onClick={onRetry}>
              Try again
            </Button>
          </div>
        ) : tickets.length === 0 ? (
          /* ── Empty state ── */
          <EmptyState
            title={emptyMessage.title}
            description={emptyMessage.description}
          />
        ) : (
          /* ── Ticket cards ── */
          <ul className="flex flex-col gap-3">
            {tickets.map((ticket) => (
              <li key={ticket.id}>
                <TicketCard
                  ticket={ticket}
                  onClose={handleClose}
                  isClosing={closingId === ticket.id}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
};
