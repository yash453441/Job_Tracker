import express from 'express';
import Resume from '../models/Resume.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

router.get('/', async (req, res) => {
  try {
    const resumes = await Resume.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(resumes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    if (req.body.isDefault) await Resume.updateMany({ user: req.user._id }, { isDefault: false });
    const resume = await Resume.create({ ...req.body, user: req.user._id });
    res.status(201).json(resume);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    if (req.body.isDefault) await Resume.updateMany({ user: req.user._id }, { isDefault: false });
    const resume = await Resume.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, req.body, { new: true });
    if (!resume) return res.status(404).json({ message: 'Resume not found' });
    res.json(resume);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await Resume.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ message: 'Resume deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
