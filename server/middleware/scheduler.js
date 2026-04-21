import cron from 'node-cron';
import nodemailer from 'nodemailer';
import Interview from '../models/Interview.js';
import User from '../models/User.js';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
});

export const scheduleReminders = () => {
  // Run every hour
  cron.schedule('0 * * * *', async () => {
    const now = new Date();
    const in24h = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    const upcoming = await Interview.find({
      scheduledAt: { $gte: now, $lte: in24h },
      status: 'Scheduled',
      reminderSent: false,
    }).populate('job user');

    for (const interview of upcoming) {
      const user = await User.findById(interview.user);
      await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: user.email,
        subject: `Reminder: ${interview.type} Interview with ${interview.job.company}`,
        html: `
          <h2>Interview Reminder</h2>
          <p>You have a <strong>${interview.type}</strong> interview scheduled.</p>
          <p><strong>Company:</strong> ${interview.job.company}</p>
          <p><strong>Position:</strong> ${interview.job.position}</p>
          <p><strong>Time:</strong> ${new Date(interview.scheduledAt).toLocaleString()}</p>
          ${interview.meetingLink ? `<p><strong>Link:</strong> <a href="${interview.meetingLink}">${interview.meetingLink}</a></p>` : ''}
          ${interview.notes ? `<p><strong>Notes:</strong> ${interview.notes}</p>` : ''}
        `,
      });
      await Interview.findByIdAndUpdate(interview._id, { reminderSent: true });
    }
  });
};
