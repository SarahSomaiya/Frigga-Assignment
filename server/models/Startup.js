import mongoose from 'mongoose';

export const STARTUP_INDUSTRIES = [
  'Generative AI',
  'AI Agents',
  'Machine Learning',
  'Computer Vision',
  'NLP',
  'Robotics',
  'Enterprise AI',
];

const sourceUrlSchema = new mongoose.Schema(
  {
    sourceType: { type: String, default: 'Web Discovery' },
    title: { type: String, default: '' },
    url: { type: String, required: true },
    snippet: { type: String, default: '' },
    capturedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, default: 'Product', trim: true },
    summary: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const startupSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Startup name is required'],
      trim: true,
      maxlength: 180,
    },
    normalizedDomain: {
      type: String,
      required: [true, 'Normalized domain is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    website: {
      type: String,
      required: [true, 'Website URL is required'],
      trim: true,
    },
    tagline: {
      type: String,
      default: '',
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    products: {
      type: [productSchema],
      default: [],
    },
    industry: {
      type: String,
      enum: STARTUP_INDUSTRIES,
      default: 'Generative AI',
      index: true,
    },
    technologies: {
      type: [String],
      default: [],
    },
    location: {
      type: String,
      default: 'Unspecified',
      trim: true,
    },
    country: {
      type: String,
      default: 'Unspecified',
      trim: true,
      index: true,
    },
    city: {
      type: String,
      default: '',
      trim: true,
    },
    careersUrl: {
      type: String,
      default: null,
      trim: true,
    },
    contactPageUrl: {
      type: String,
      default: null,
      trim: true,
    },
    socialLinks: {
      github: { type: String, default: null },
      linkedin: { type: String, default: null },
      x: { type: String, default: null },
    },
    discoveryStatus: {
      type: String,
      enum: ['Discovered', 'Qualified'],
      default: 'Qualified',
    },
    enrichmentStatus: {
      type: String,
      enum: ['Pending', 'Enriched', 'Partial', 'Failed'],
      default: 'Pending',
      index: true,
    },
    enrichmentError: {
      type: String,
      default: null,
    },
    lastEnrichedAt: {
      type: Date,
      default: null,
    },
    sourceUrls: {
      type: [sourceUrlSchema],
      default: [],
    },
    discoveredAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

startupSchema.index({ name: 'text', description: 'text', technologies: 'text', location: 'text' });

export const Startup = mongoose.model('Startup', startupSchema);
