import { TicketForm } from './TicketForm';
import { TicketList } from './TicketList';
import { useTickets } from '../../hooks/useTickets';
import type { Priority } from '../../types/ticket';
import toast from 'react-hot-toast';

export const TicketsDashboard = () => {
  const {
    tickets,
    filter,
    loading,
    error,
    addTicket,
    updateTicket,
    closeTicket,
    deleteTicket,
    changeFilter,
    retry,
  } = useTickets();

  const handleAdd = async (title: string, priority: Priority) => {
    try {
      await addTicket({ title, priority });
      toast.success('Ticket created successfully!');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to create ticket.');
      throw err;
    }
  };

  const handleClose = async (id: number, title: string) => {
    try {
      await closeTicket(id);
      toast.success(`${title} marked as closed!`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to close ticket.');
    }
  };

  const handleEdit = async (
    id: number,
    data: { title: string; priority: Priority },
  ) => {
    try {
      await updateTicket(id, data);
      toast.success(`${data.title} updated successfully!`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update ticket.');
      throw err;
    }
  };

  const handleDelete = async (id: number, title: string) => {
    try {
      await deleteTicket(id);
      toast.success(`${title} deleted successfully!`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete ticket.');
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <TicketForm onSubmit={handleAdd} />
      <TicketList
        tickets={tickets}
        filter={filter}
        loading={loading}
        error={error}
        onFilterChange={changeFilter}
        onClose={handleClose}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onRetry={retry}
      />
    </div>
  );
};
