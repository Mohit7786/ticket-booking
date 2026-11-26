import type { Priority, Status } from '../../types/ticket';

type BadgeVariant = Priority | Status;

const styles: Record<BadgeVariant, string> = {
  Low:    'bg-blue-100 text-blue-800',
  Medium: 'bg-yellow-100 text-yellow-800',
  High:   'bg-red-100 text-red-800',
  Open:   'bg-emerald-100 text-emerald-800',
  Closed: 'bg-gray-100 text-gray-600',
};

interface BadgeProps {
  value: BadgeVariant;
}

export const Badge = ({ value }: BadgeProps) => (
  <span
    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${styles[value]}`}
  >
    {value}
  </span>
);
