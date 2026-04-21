import mongoose from 'mongoose';

const interviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  type: { type: String, enum: ['Phone', 'Video', 'Onsite', 'Technical', 'HR', 'Final'], required: true },
  scheduledAt: { type: Date, required: true },
  duration: { type: Number, default: 60 },
  location: { type: String },
  meetingLink: { type: String },
  notes: { type: String },
  status: { type: String, enum: ['Scheduled', 'Completed', 'Cancelled', 'Rescheduled'], default: 'Scheduled' },
  reminderSent: { type: Boolean, default: false },
}, { timestamps: true });

export default mongoose.model('Interview', interviewSchema);
