import express from 'express';
import Job from '../models/Job.js';
import Interview from '../models/Interview.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

router.get('/', async (req, res) => {
  try {
    const userId = req.user._id;
    const jobs = await Job.find({ user: userId });
    const interviews = await Interview.find({ user: userId });

    const statusCounts = jobs.reduce((acc, job) => {
      acc[job.status] = (acc[job.status] || 0) + 1;
      return acc;
    }, {});

    const priorityCounts = jobs.reduce((acc, job) => {
      acc[job.priority] = (acc[job.priority] || 0) + 1;
      return acc;
    }, {});

    // Applications per month (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const monthly = {};
    jobs
      .filter(j => j.appliedDate && new Date(j.appliedDate) >= sixMonthsAgo)
      .forEach(j => {
        const key = new Date(j.appliedDate).toLocaleString('default', { month: 'short', year: '2-digit' });
        monthly[key] = (monthly[key] || 0) + 1;
      });

    const responseRate = jobs.length
      ? Math.round((jobs.filter(j => !['Wishlist', 'Applied'].includes(j.status)).length / jobs.length) * 100)
      : 0;

    const offerRate = jobs.length
      ? Math.round((jobs.filter(j => j.status === 'Offer').length / jobs.length) * 100)
      : 0;

    res.json({
      total: jobs.length,
      statusCounts,
      priorityCounts,
      monthly,
      responseRate,
      offerRate,
      totalInterviews: interviews.length,
      upcomingInterviews: interviews.filter(i => i.status === 'Scheduled' && new Date(i.scheduledAt) > new Date()).length,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
