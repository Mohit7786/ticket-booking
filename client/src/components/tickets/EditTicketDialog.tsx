import { useState, useEffect, type FormEvent } from 'react';
import type { Priority, Ticket } from '../../types/ticket';
import { Button } from '../ui/Button';

interface EditTicketDialogProps {
  ticket: Ticket | null;
  isOpen: boolean;
  onSave: (id: number, data: { title: string; priority: Priority }) => Promise<void>;
  onClose: () => void;
}

export const EditTicketDialog = ({
  ticket,
  isOpen,
  onSave,
  onClose,
}: EditTicketDialogProps) => {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<Priority>('Medium');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (ticket) {
      setTitle(ticket.title);
      setPriority(ticket.priority);
      setError(null);
    }
  }, [ticket]);

  if (!isOpen || !ticket) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Title is required.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onSave(ticket.id, { title: title.trim(), priority });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update ticket.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl border border-gray-100">
        <h3 className="text-base font-semibold text-gray-900 truncate">
          Edit: {ticket.title}
        </h3>

        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
          <div>
            <label
              htmlFor="edit-ticket-title"
              className="block text-xs font-medium text-gray-700 mb-1"
            >
              Title
            </label>
            <input
              id="edit-ticket-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError(null);
              }}
              maxLength={255}
              required
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label
              htmlFor="edit-ticket-priority"
              className="block text-xs font-medium text-gray-700 mb-1"
            >
              Priority
            </label>
            <select
              id="edit-ticket-priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>

          {error && (
            <p role="alert" className="text-xs text-red-600">
              {error}
            </p>
          )}

          <div className="mt-2 flex justify-end gap-3">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving…' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
