import mongoose from 'mongoose';

const runErrorSchema = new mongoose.Schema(
  {
    stage: { type: String, default: 'discovery' },
    target: { type: String, default: '' },
    message: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const discoveryRunSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    triggerType: {
      type: String,
      enum: ['manual', 'scheduled'],
      default: 'manual',
    },
    searchQueries: {
      type: [String],
      default: [],
    },
    filters: {
      query: { type: String, default: '' },
      industry: { type: String, default: 'All' },
      country: { type: String, default: 'All' },
      technologies: { type: [String], default: [] },
    },
    status: {
      type: String,
      enum: ['running', 'completed', 'partial', 'failed'],
      default: 'running',
      index: true,
    },
    startupsFound: {
      type: Number,
      default: 0,
    },
    startupsAdded: {
      type: Number,
      default: 0,
    },
    startupsSkipped: {
      type: Number,
      default: 0,
    },
    startedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    errors: {
      type: [runErrorSchema],
      default: [],
    },
  },
  { timestamps: true, suppressReservedKeysWarning: true }
);

export const DiscoveryRun = mongoose.model('DiscoveryRun', discoveryRunSchema);
