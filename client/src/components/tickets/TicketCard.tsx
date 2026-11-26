import type { Ticket } from '../../types/ticket';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { formatDate } from '../../utils/formatDate';
import { Trash2, Edit } from 'lucide-react';

interface TicketCardProps {
  ticket: Ticket;
  onClose: (id: number) => Promise<void>;
  onEditRequest: (ticket: Ticket) => void;
  onDeleteRequest: (ticket: Ticket) => void;
  isClosing: boolean;
  isDeleting: boolean;
}

export const TicketCard = ({
  ticket,
  onClose,
  onEditRequest,
  onDeleteRequest,
  isClosing,
  isDeleting,
}: TicketCardProps) => (
  <article className="flex items-start justify-between gap-4 rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md">
    {/* Left — info */}
    <div className="min-w-0 flex-1">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="font-mono text-xs text-gray-400">#{ticket.id}</span>
        <Badge value={ticket.priority} />
        <Badge value={ticket.status} />
      </div>
      <p className="mt-2 truncate text-sm font-medium text-gray-900">
        {ticket.title}
      </p>
      <p className="mt-1 text-xs text-gray-400">{formatDate(ticket.createdAt)}</p>
    </div>

    {/* Right — actions */}
    <div className="flex items-center gap-2 shrink-0">
      {ticket.status === 'Open' && (
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onClose(ticket.id)}
          disabled={isClosing || isDeleting}
          aria-label={`Mark ticket #${ticket.id} as closed`}
        >
          {isClosing ? 'Closing…' : 'Mark Closed'}
        </Button>
      )}

      <button
        onClick={() => onEditRequest(ticket)}
        disabled={isDeleting || isClosing}
        className="rounded-md p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        title="Edit ticket"
        aria-label={`Edit ticket "${ticket.title}"`}
      >
        <Edit className="h-4 w-4" />
      </button>

      <button
        onClick={() => onDeleteRequest(ticket)}
        disabled={isDeleting || isClosing}
        className="rounded-md p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
        title="Delete ticket"
        aria-label={`Delete ticket "${ticket.title}"`}
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  </article>
);
