import mongoose from 'mongoose';

const contactSchema = new mongoose.Schema(
  {
    startup: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Startup',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['email', 'contact_page', 'social'],
      required: true,
    },
    value: {
      type: String,
      required: true,
      trim: true,
    },
    sourceUrl: {
      type: String,
      required: true,
      trim: true,
    },
    verificationStatus: {
      type: String,
      enum: ['Verified', 'Extracted', 'Unverified'],
      default: 'Extracted',
    },
    discoveredAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

contactSchema.index({ startup: 1, type: 1, value: 1 }, { unique: true });

export const Contact = mongoose.model('Contact', contactSchema);
