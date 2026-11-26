import { Request, Response, NextFunction } from 'express';
import { Priority } from '@prisma/client';
import * as ticketService from '../services/ticket.service';

/** GET /api/tickets?status=Open|Closed */
export const getTickets = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const tickets = await ticketService.getAllTickets(req.query.status as string | undefined);
    res.json(tickets);
  } catch (err) {
    next(err);
  }
};

/** POST /api/tickets  — body validated by validateCreateTicket middleware */
export const createTicket = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { title, priority } = req.body as { title: string; priority: Priority };
    const ticket = await ticketService.createTicket(title, priority);
    res.status(201).json(ticket);
  } catch (err) {
    next(err);
  }
};

/** PATCH /api/tickets/:id — update title, priority, or status */
export const updateTicket = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      res.status(400).json({ error: 'Ticket ID must be a valid integer.' });
      return;
    }

    const { title, priority, status } = req.body;
    const ticket = await ticketService.updateTicket(id, { title, priority, status });
    if (!ticket) {
      res.status(404).json({ error: `Ticket with id ${id} not found.` });
      return;
    }

    res.json(ticket);
  } catch (err) {
    next(err);
  }
};

/** PATCH /api/tickets/:id/close */
export const closeTicket = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      res.status(400).json({ error: 'Ticket ID must be a valid integer.' });
      return;
    }

    const ticket = await ticketService.closeTicket(id);
    if (!ticket) {
      res.status(404).json({ error: `Ticket with id ${id} not found.` });
      return;
    }

    res.json(ticket);
  } catch (err) {
    next(err);
  }
};

/** DELETE /api/tickets/:id */
export const deleteTicket = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      res.status(400).json({ error: 'Ticket ID must be a valid integer.' });
      return;
    }

    const ticket = await ticketService.deleteTicket(id);
    if (!ticket) {
      res.status(404).json({ error: `Ticket with id ${id} not found.` });
      return;
    }

    res.json({ message: 'Ticket deleted successfully', id });
  } catch (err) {
    next(err);
  }
};

/** GET /api/tickets/stats */
export const getStats = async (
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const stats = await ticketService.getTicketStats();
    res.json(stats);
  } catch (err) {
    next(err);
  }
};
