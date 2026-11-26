import type { FilterStatus } from '../../types/ticket';
import { Button } from '../ui/Button';

interface FilterBarProps {
  current: FilterStatus;
  onChange: (filter: FilterStatus) => void;
}

const FILTERS: FilterStatus[] = ['All', 'Open', 'Closed'];

export const FilterBar = ({ current, onChange }: FilterBarProps) => (
  <div className="flex gap-2">
    {FILTERS.map((f) => (
      <Button
        key={f}
        variant={current === f ? 'primary' : 'secondary'}
        size="sm"
        onClick={() => onChange(f)}
        aria-pressed={current === f}
      >
        {f}
      </Button>
    ))}
  </div>
);
