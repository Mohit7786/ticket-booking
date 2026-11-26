import { Priority, Status } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { TicketStatsRow } from '../types/ticket.types';

/** Return all tickets, optionally filtered by status */
export const getAllTickets = (statusFilter?: string) => {
  const isValidStatus = statusFilter === 'Open' || statusFilter === 'Closed';
  return prisma.ticket.findMany({
    where: isValidStatus ? { status: statusFilter as Status } : {},
    orderBy: { createdAt: 'desc' },
  });
};

/** Create a new ticket with status=Open */
export const createTicket = (title: string, priority: Priority) =>
  prisma.ticket.create({
    data: { title: title.trim(), priority, status: 'Open' },
  });

/**
 * Update a ticket's fields (title, priority, and/or status).
 * Returns null if the ticket does not exist.
 */
export const updateTicket = async (
  id: number,
  data: { title?: string; priority?: Priority; status?: Status },
) => {
  const exists = await prisma.ticket.findUnique({ where: { id } });
  if (!exists) return null;

  return prisma.ticket.update({
    where: { id },
    data: {
      ...(data.title !== undefined && { title: data.title.trim() }),
      ...(data.priority !== undefined && { priority: data.priority }),
      ...(data.status !== undefined && { status: data.status }),
    },
  });
};

/**
 * Close a ticket by ID.
 * Returns null if the ticket does not exist.
 */
export const closeTicket = async (id: number) => {
  const exists = await prisma.ticket.findUnique({ where: { id } });
  if (!exists) return null;

  return prisma.ticket.update({
    where: { id },
    data: { status: 'Closed' },
  });
};

/**
 * Delete a ticket by ID.
 * Returns null if the ticket does not exist.
 */
export const deleteTicket = async (id: number) => {
  const exists = await prisma.ticket.findUnique({ where: { id } });
  if (!exists) return null;

  return prisma.ticket.delete({
    where: { id },
  });
};

/**
 * SQL: count of Open tickets grouped by priority, ordered High→Medium→Low.
 * Uses $queryRaw to demonstrate intentional raw SQL where ORM is insufficient.
 */
export const getTicketStats = () =>
  prisma.$queryRaw<TicketStatsRow[]>`
    SELECT priority, COUNT(*)::int AS open_count
    FROM tickets
    WHERE status = 'Open'
    GROUP BY priority
    ORDER BY CASE priority
      WHEN 'High'   THEN 1
      WHEN 'Medium' THEN 2
      ELSE               3
    END
  `;
