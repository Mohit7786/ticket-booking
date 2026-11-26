import { Router } from 'express';
import * as ticketController from '../controllers/ticket.controller';
import { validateCreateTicket } from '../middleware/validate';

const router = Router();

// NOTE: /stats must be declared before /:id routes to avoid being captured as an id param
router.get('/stats', ticketController.getStats);
router.get('/', ticketController.getTickets);
router.post('/', validateCreateTicket, ticketController.createTicket);
router.patch('/:id/close', ticketController.closeTicket);

export default router;
