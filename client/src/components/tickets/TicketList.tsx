import { useState } from 'react';
import type { FilterStatus, Priority, Ticket } from '../../types/ticket';
import { TicketCard } from './TicketCard';
import { FilterBar } from './FilterBar';
import { Spinner } from '../ui/Spinner';
import { EmptyState } from '../ui/EmptyState';
import { Button } from '../ui/Button';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { EditTicketDialog } from './EditTicketDialog';

interface TicketListProps {
  tickets: Ticket[];
  filter: FilterStatus;
  loading: boolean;
  error: string | null;
  onFilterChange: (filter: FilterStatus) => void;
  onClose: (id: number, title: string) => Promise<void>;
  onEdit: (id: number, data: { title: string; priority: Priority }) => Promise<void>;
  onDelete: (id: number, title: string) => Promise<void>;
  onRetry: () => void;
}

export const TicketList = ({
  tickets,
  filter,
  loading,
  error,
  onFilterChange,
  onClose,
  onEdit,
  onDelete,
  onRetry,
}: TicketListProps) => {
  const [closingId, setClosingId] = useState<number | null>(null);
  const [ticketPendingDelete, setTicketPendingDelete] = useState<Ticket | null>(null);
  const [ticketToEdit, setTicketToEdit] = useState<Ticket | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleClose = async (id: number, title: string) => {
    setClosingId(id);
    try {
      await onClose(id, title);
    } finally {
      setClosingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!ticketPendingDelete) return;
    setIsDeleting(true);
    try {
      await onDelete(ticketPendingDelete.id, ticketPendingDelete.title);
      setTicketPendingDelete(null);
    } finally {
      setIsDeleting(false);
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
                  onEditRequest={(t) => setTicketToEdit(t)}
                  onDeleteRequest={(t) => setTicketPendingDelete(t)}
                  isClosing={closingId === ticket.id}
                  isDeleting={isDeleting && ticketPendingDelete?.id === ticket.id}
                />
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Edit Modal */}
      <EditTicketDialog
        isOpen={Boolean(ticketToEdit)}
        ticket={ticketToEdit}
        onSave={onEdit}
        onClose={() => setTicketToEdit(null)}
      />

      {/* Confirmation Modal */}
      <ConfirmDialog
        isOpen={Boolean(ticketPendingDelete)}
        title="Delete Ticket"
        message={`Are you sure you want to delete ${ticketPendingDelete?.title}? This action cannot be undone.`}
        confirmLabel="Delete Ticket"
        isConfirming={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setTicketPendingDelete(null)}
      />
    </section>
  );
};
