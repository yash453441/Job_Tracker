import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  company: { type: String, required: true },
  position: { type: String, required: true },
  location: { type: String },
  jobUrl: { type: String },
  status: {
    type: String,
    enum: ['Wishlist', 'Applied', 'Phone Screen', 'Interview', 'Offer', 'Rejected', 'Withdrawn'],
    default: 'Wishlist',
  },
  salary: { min: Number, max: Number, currency: { type: String, default: 'USD' } },
  notes: { type: String },
  appliedDate: { type: Date },
  resumeVersion: { type: mongoose.Schema.Types.ObjectId, ref: 'Resume' },
  coverLetter: { type: String },
  priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
}, { timestamps: true });

export default mongoose.model('Job', jobSchema);
