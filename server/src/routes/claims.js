import express from 'express';
import Claim from '../models/Claim.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/', async (req, res, next) => {
  try {
    const claims = await Claim.find({ user: req.user._id })
      .populate('deal')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ claims });
  } catch (err) {
    next(err);
  }
});

export default router;
