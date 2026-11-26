import { Router } from 'express';
import * as ticketController from '../controllers/ticket.controller';
import { validateCreateTicket, validateUpdateTicket } from '../middleware/validate';

const router = Router();

// NOTE: /stats must be declared before /:id routes to avoid being captured as an id param
router.get('/stats', ticketController.getStats);
router.get('/', ticketController.getTickets);
router.post('/', validateCreateTicket, ticketController.createTicket);
router.patch('/:id/close', ticketController.closeTicket);
router.patch('/:id', validateUpdateTicket, ticketController.updateTicket);
router.delete('/:id', ticketController.deleteTicket);

export default router;
