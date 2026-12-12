import { Router } from 'express';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import {
  createEvent,
  deleteEvent,
  listUpcomingEvents,
  searchEvents,
  updateEvent,
} from '../services/eventService.js';

const router = Router();

router.use(authenticate);

router.get('/', async (_req, res, next) => {
  try {
    const eventsList = await listUpcomingEvents();
    res.json({ events: eventsList });
  } catch (err) {
    next(err);
  }
});

router.get('/search', async (req, res, next) => {
  try {
    const eventsList = await searchEvents(req.query);
    res.json({ events: eventsList });
  } catch (err) {
    next(err);
  }
});

router.post('/', requireAdmin, async (req, res, next) => {
  try {
    const event = await createEvent(req.body || {});
    res.status(201).json({ event });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', requireAdmin, async (req, res, next) => {
  try {
    const event = await updateEvent(req.params.id, req.body || {});
    res.json({ event });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', requireAdmin, async (req, res, next) => {
  try {
    const event = await deleteEvent(req.params.id);
    res.json({ message: 'Event deleted successfully', event });
  } catch (err) {
    next(err);
  }
});

export default router;
