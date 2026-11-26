import { Request, Response, NextFunction } from 'express';

const VALID_PRIORITIES = ['Low', 'Medium', 'High'];

export const validateCreateTicket = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const { title, priority } = req.body as { title: unknown; priority: unknown };

  if (!title || typeof title !== 'string' || title.trim() === '') {
    res.status(400).json({ error: 'Title is required and cannot be empty.' });
    return;
  }

  if (title.trim().length > 255) {
    res.status(400).json({ error: 'Title must be 255 characters or fewer.' });
    return;
  }

  if (!priority || !VALID_PRIORITIES.includes(priority as string)) {
    res.status(400).json({
      error: `Priority must be one of: ${VALID_PRIORITIES.join(', ')}.`,
    });
    return;
  }

  next();
};
