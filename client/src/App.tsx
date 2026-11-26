import { Header } from './components/layout/Header';
import { TicketsDashboard } from './components/tickets/TicketsDashboard';
import { Toaster } from 'react-hot-toast';

const App = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <Toaster position="top-center" toastOptions={{ duration: 3000 }} />
      <Header />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <TicketsDashboard />
      </main>
    </div>
  );
};

export default App;
