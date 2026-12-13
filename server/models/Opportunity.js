import mongoose from 'mongoose';

const opportunitySchema = new mongoose.Schema(
  {
    startup: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Startup',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    roleCategory: {
      type: String,
      default: 'AI Engineer',
      trim: true,
      index: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    location: {
      type: String,
      default: 'Unspecified',
      trim: true,
    },
    employmentType: {
      type: String,
      default: 'Unspecified',
      trim: true,
    },
    applicationUrl: {
      type: String,
      default: null,
      trim: true,
    },
    sourceUrl: {
      type: String,
      required: true,
      trim: true,
    },
    verificationStatus: {
      type: String,
      enum: ['Verified Job Listing', 'Careers Page', 'Unconfirmed Signal'],
      required: true,
      index: true,
    },
    stack: {
      type: [String],
      default: [],
    },
    discoveredAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  { timestamps: true }
);

opportunitySchema.index({ startup: 1, title: 1, sourceUrl: 1 }, { unique: true });

export const Opportunity = mongoose.model('Opportunity', opportunitySchema);
