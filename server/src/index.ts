import 'dotenv/config'; // must be the first import — loads .env before any other module reads process.env
import express from 'express';
import cors from 'cors';
import { env } from './config/env';
import ticketRoutes from './routes/ticket.routes';
import { errorHandler } from './middleware/errorHandler';

const app = express();

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ── Routes ───────────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/tickets', ticketRoutes);

// ── Global error handler (must be last) ──────────────────────────────────────
app.use(errorHandler);

// ── Start server (skipped in test environment) ────────────────────────────────
if (env.nodeEnv !== 'test') {
  app.listen(env.port, () => {
    console.log(`🚀  Server running at http://localhost:${env.port}`);
  });
}

export default app;
