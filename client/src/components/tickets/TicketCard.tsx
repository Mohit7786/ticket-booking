import type { Ticket } from '../../types/ticket';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { formatDate } from '../../utils/formatDate';

interface TicketCardProps {
  ticket: Ticket;
  onClose: (id: number) => Promise<void>;
  isClosing: boolean;
}

export const TicketCard = ({ ticket, onClose, isClosing }: TicketCardProps) => (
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

    {/* Right — action (only for open tickets) */}
    {ticket.status === 'Open' && (
      <Button
        variant="secondary"
        size="sm"
        onClick={() => onClose(ticket.id)}
        disabled={isClosing}
        className="shrink-0"
        aria-label={`Mark ticket #${ticket.id} as closed`}
      >
        {isClosing ? 'Closing…' : 'Mark Closed'}
      </Button>
    )}
  </article>
);
