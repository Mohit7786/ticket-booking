import 'dotenv/config'; // must be the first import — loads .env before any other module reads process.env
import express from 'express';
import cors from 'cors';
import { env } from './config/env';
import { prisma } from './lib/prisma';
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

// ── Database connection check & Server bootstrap ──────────────────────────────
async function bootstrap() {
  if (env.nodeEnv === 'test') return;

  try {
    // Ping database to verify connection before taking traffic
    await prisma.$connect();
    console.log('✅  Database connected successfully (PostgreSQL via Prisma)');

    app.listen(env.port, () => {
      console.log(`🚀  Server running at http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error('❌  Database connection failed:');
    if (error instanceof Error) {
      console.error(`    ${error.message}`);
    } else {
      console.error(error);
    }
    process.exit(1);
  }
}

bootstrap();

export default app;
