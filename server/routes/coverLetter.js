import express from 'express';
import OpenAI from 'openai';
import { protect } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

router.post('/generate', async (req, res) => {
  try {
    const { company, position, jobDescription, resumeContent, tone = 'professional' } = req.body;
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    const prompt = `Write a ${tone} cover letter for a ${position} position at ${company}.
${jobDescription ? `Job Description: ${jobDescription}` : ''}
${resumeContent ? `Candidate Background: ${resumeContent}` : ''}
Keep it concise (3-4 paragraphs), compelling, and tailored to the role.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 600,
    });

    res.json({ coverLetter: completion.choices[0].message.content });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
