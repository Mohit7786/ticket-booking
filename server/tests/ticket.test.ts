import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../src/index';
import { prisma } from '../src/lib/prisma';

// ── Lifecycle ─────────────────────────────────────────────────────────────────
beforeAll(async () => {
  await prisma.$connect();
});

afterAll(async () => {
  await prisma.$disconnect();
});

// Clean slate before every test
beforeEach(async () => {
  await prisma.ticket.deleteMany();
});

// ── Validation ────────────────────────────────────────────────────────────────
describe('POST /api/tickets — input validation', () => {
  it('returns 400 when title is missing', async () => {
    const res = await request(app).post('/api/tickets').send({ priority: 'High' });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('returns 400 when title is an empty string', async () => {
    const res = await request(app)
      .post('/api/tickets')
      .send({ title: '', priority: 'High' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/title/i);
  });

  it('returns 400 when title is whitespace only', async () => {
    const res = await request(app)
      .post('/api/tickets')
      .send({ title: '   ', priority: 'Medium' });
    expect(res.status).toBe(400);
  });

  it('returns 400 when priority is invalid', async () => {
    const res = await request(app)
      .post('/api/tickets')
      .send({ title: 'Valid title', priority: 'Critical' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/priority/i);
  });

  it('returns 400 when priority is missing', async () => {
    const res = await request(app)
      .post('/api/tickets')
      .send({ title: 'Valid title' });
    expect(res.status).toBe(400);
  });
});

// ── Create ────────────────────────────────────────────────────────────────────
describe('POST /api/tickets — create', () => {
  it('creates a ticket and returns 201 with correct shape', async () => {
    const res = await request(app)
      .post('/api/tickets')
      .send({ title: 'Fix login bug', priority: 'High' });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      title: 'Fix login bug',
      priority: 'High',
      status: 'Open',
    });
    expect(res.body.id).toBeDefined();
    expect(res.body.createdAt).toBeDefined();
  });

  it('trims leading/trailing whitespace from title', async () => {
    const res = await request(app)
      .post('/api/tickets')
      .send({ title: '  Padded title  ', priority: 'Low' });

    expect(res.status).toBe(201);
    expect(res.body.title).toBe('Padded title');
  });
});

// ── Filtering ─────────────────────────────────────────────────────────────────
describe('GET /api/tickets — filtering', () => {
  beforeEach(async () => {
    await prisma.ticket.createMany({
      data: [
        { title: 'Open ticket 1', priority: 'Low', status: 'Open' },
        { title: 'Open ticket 2', priority: 'High', status: 'Open' },
        { title: 'Closed ticket', priority: 'Medium', status: 'Closed' },
      ],
    });
  });

  it('returns all tickets when no filter is applied', async () => {
    const res = await request(app).get('/api/tickets');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(3);
  });

  it('returns only Open tickets when filtered by status=Open', async () => {
    const res = await request(app).get('/api/tickets?status=Open');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    res.body.forEach((t: { status: string }) => expect(t.status).toBe('Open'));
  });

  it('returns only Closed tickets when filtered by status=Closed', async () => {
    const res = await request(app).get('/api/tickets?status=Closed');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].status).toBe('Closed');
  });
});

// ── Status update ─────────────────────────────────────────────────────────────
describe('PATCH /api/tickets/:id/close — status update', () => {
  it('closes an open ticket and returns the updated ticket', async () => {
    const ticket = await prisma.ticket.create({
      data: { title: 'To be closed', priority: 'Medium', status: 'Open' },
    });

    const res = await request(app).patch(`/api/tickets/${ticket.id}/close`);
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('Closed');
    expect(res.body.id).toBe(ticket.id);
  });

  it('returns 404 when ticket does not exist', async () => {
    const res = await request(app).patch('/api/tickets/999999/close');
    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty('error');
  });

  it('returns 400 when ticket ID is not a valid integer', async () => {
    const res = await request(app).patch('/api/tickets/abc/close');
    expect(res.status).toBe(400);
  });
});

// ── General update (title & priority) ─────────────────────────────────────────
describe('PATCH /api/tickets/:id — update', () => {
  it('updates title and priority successfully', async () => {
    const ticket = await prisma.ticket.create({
      data: { title: 'Old Title', priority: 'Low', status: 'Open' },
    });

    const res = await request(app)
      .patch(`/api/tickets/${ticket.id}`)
      .send({ title: 'New Updated Title', priority: 'High' });

    expect(res.status).toBe(200);
    expect(res.body.title).toBe('New Updated Title');
    expect(res.body.priority).toBe('High');
  });

  it('rejects empty title update with 400', async () => {
    const ticket = await prisma.ticket.create({
      data: { title: 'Title', priority: 'Low', status: 'Open' },
    });

    const res = await request(app)
      .patch(`/api/tickets/${ticket.id}`)
      .send({ title: '   ' });

    expect(res.status).toBe(400);
  });
});

// ── Delete ────────────────────────────────────────────────────────────────────
describe('DELETE /api/tickets/:id — delete', () => {
  it('deletes a ticket and returns 200', async () => {
    const ticket = await prisma.ticket.create({
      data: { title: 'To be deleted', priority: 'Low', status: 'Open' },
    });

    const res = await request(app).delete(`/api/tickets/${ticket.id}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('message');

    const check = await prisma.ticket.findUnique({ where: { id: ticket.id } });
    expect(check).toBeNull();
  });

  it('returns 404 when deleting non-existent ticket', async () => {
    const res = await request(app).delete('/api/tickets/999999');
    expect(res.status).toBe(404);
  });
});
