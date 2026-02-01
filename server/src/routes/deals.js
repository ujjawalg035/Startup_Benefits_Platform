import express from 'express';
import Deal from '../models/Deal.js';
import Claim from '../models/Claim.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const { category, accessLevel, search } = req.query;
    const filter = {};

    if (category && category !== 'all') filter.category = category;
    if (accessLevel === 'locked') filter.isLocked = true;
    else if (accessLevel === 'unlocked') filter.isLocked = false;

    if (search && search.trim()) {
      const term = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { title: { $regex: term, $options: 'i' } },
        { description: { $regex: term, $options: 'i' } },
        { partnerName: { $regex: term, $options: 'i' } },
      ];
    }

    const deals = await Deal.find(filter)
      .sort({ createdAt: -1 })
      .lean();

    res.json({ deals });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const deal = await Deal.findById(req.params.id).lean();
    if (!deal) {
      return res.status(404).json({ message: 'Deal not found.' });
    }
    res.json({ deal });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/claim', protect, async (req, res, next) => {
  try {
    const deal = await Deal.findById(req.params.id);
    if (!deal) {
      return res.status(404).json({ message: 'Deal not found.' });
    }
    if (deal.isLocked && !req.user.verified) {
      return res.status(403).json({
        message: 'This deal requires verification. Please verify your account to claim it.',
      });
    }
    const existing = await Claim.findOne({ user: req.user._id, deal: deal._id });
    if (existing) {
      return res.status(400).json({ message: 'You have already claimed this deal.' });
    }
    const claim = await Claim.create({
      user: req.user._id,
      deal: deal._id,
      status: 'pending',
    });
    await Deal.findByIdAndUpdate(deal._id, { $inc: { claimCount: 1 } });
    const populated = await claim.populate('deal');
    res.status(201).json({ claim: populated });
  } catch (err) {
    next(err);
  }
});

export default router;
