import * as bookingService from '../services/bookingService.js';
import { getStats } from '../services/statsService.js';
import { pageLimit, positivePage } from '../validators/queryValidator.js';

export const mine = async (req, res) => {
  const { tab, sort, category, page, limit } = req.query;
  res.json(
    await bookingService.listBookings(req.user._id, {
      tab: ['upcoming', 'past', 'cancelled'].includes(tab) ? tab : 'upcoming',
      sort,
      category,
      page: positivePage(page),
      limit: pageLimit(limit)
    })
  );
};

export const show = async (req, res) => {
  res.json({ booking: await bookingService.getBooking(req.params.id, req.user._id) });
};

export const byKey = async (req, res) => {
  res.json({ booking: await bookingService.findByKey(req.params.key, req.user._id) });
};

export const cancel = async (req, res) => {
  res.json({ booking: await bookingService.cancelBooking(req.params.id, req.user._id) });
};

export const stats = async (req, res) => {
  res.json(await getStats());
};
