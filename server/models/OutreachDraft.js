import mongoose from 'mongoose';

export const DRAFT_PURPOSES = [
  'Internship Inquiry',
  'Full-time Job Inquiry',
  'Technical Collaboration',
  'Professional Introduction',
];

export const DRAFT_TONES = ['Professional', 'Friendly', 'Concise'];

export const DRAFT_STATUSES = ['draft', 'reviewed', 'archived'];

const sourceRefSchema = new mongoose.Schema(
  {
    sourceType: { type: String, default: '' },
    title: { type: String, default: '' },
    url: { type: String, default: '' },
  },
  { _id: false }
);

const outreachDraftSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    startup: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Startup',
      required: true,
      index: true,
    },
    purpose: {
      type: String,
      enum: DRAFT_PURPOSES,
      required: true,
    },
    tone: {
      type: String,
      enum: DRAFT_TONES,
      required: true,
    },
    subject: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },
    body: {
      type: String,
      required: true,
      trim: true,
      maxlength: 10000,
    },
    status: {
      type: String,
      enum: DRAFT_STATUSES,
      default: 'draft',
    },
    personalizationPoints: {
      type: [String],
      default: [],
    },
    profilePoints: {
      type: [String],
      default: [],
    },
    sourcesUsed: {
      type: [sourceRefSchema],
      default: [],
    },
  },
  { timestamps: true }
);

outreachDraftSchema.index({ user: 1, updatedAt: -1 });

export const OutreachDraft = mongoose.model('OutreachDraft', outreachDraftSchema);
