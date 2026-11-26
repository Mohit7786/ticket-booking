import { Header } from './components/layout/Header';
import { TicketForm } from './components/tickets/TicketForm';
import { TicketList } from './components/tickets/TicketList';
import { useTickets } from './hooks/useTickets';
import type { Priority } from './types/ticket';
import toast, { Toaster } from 'react-hot-toast';

const App = () => {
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

  const handleClose = async (id: number) => {
    try {
      await closeTicket(id);
      toast.success(`Ticket #${id} marked as closed!`);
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
      toast.success(`Ticket #${id} updated successfully!`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update ticket.');
      throw err;
    }
  };

  const handleDelete = async (id: number, title: string) => {
    try {
      await deleteTicket(id);
      toast.success(`"${title}" deleted successfully!`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete ticket.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Toaster position="top-center" toastOptions={{ duration: 3000 }} />
      <Header />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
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
      </main>
    </div>
  );
};

export default App;
