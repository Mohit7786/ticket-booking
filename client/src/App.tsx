import { Header } from './components/layout/Header';
import { TicketForm } from './components/tickets/TicketForm';
import { TicketList } from './components/tickets/TicketList';
import { useTickets } from './hooks/useTickets';
import type { Priority } from './types/ticket';

const App = () => {
  const {
    tickets,
    filter,
    loading,
    error,
    addTicket,
    closeTicket,
    changeFilter,
    retry,
  } = useTickets();

  const handleAdd = async (title: string, priority: Priority) => {
    await addTicket({ title, priority });
  };

  return (
    <div className="min-h-screen bg-gray-50">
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
            onClose={closeTicket}
            onRetry={retry}
          />
        </div>
      </main>
    </div>
  );
};

export default App;
