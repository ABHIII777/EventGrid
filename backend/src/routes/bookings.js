import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { cancelBooking, getUserBookings } from '../services/bookingService.js';

const router = Router();

router.use(authenticate);

router.get('/me', async (req, res, next) => {
  try {
    const bookings = await getUserBookings(req.user.id);
    res.json({ bookings });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/cancel', async (req, res, next) => {
  try {
    const result = await cancelBooking({
      userId: req.user.id,
      bookingId: req.params.id,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
