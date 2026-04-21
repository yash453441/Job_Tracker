import mongoose from 'mongoose';

const resumeSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  version: { type: String, required: true },
  fileUrl: { type: String },
  content: { type: String },
  tags: [String],
  isDefault: { type: Boolean, default: false },
}, { timestamps: true });

export default mongoose.model('Resume', resumeSchema);
