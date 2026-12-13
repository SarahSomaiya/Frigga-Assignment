import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    summary: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const profileSchema = new mongoose.Schema(
  {
    headline: { type: String, default: '', trim: true },
    education: { type: String, default: '', trim: true },
    university: { type: String, default: '', trim: true },
    graduationYear: { type: String, default: '', trim: true },
    technicalSkills: { type: [String], default: [] },
    programmingLanguages: { type: [String], default: [] },
    projects: { type: [projectSchema], default: [] },
    experience: { type: String, default: '', trim: true },
    careerInterests: { type: [String], default: [] },
    preferredLocations: { type: [String], default: [] },
    resumeSummary: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: 2,
      maxlength: 120,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: [true, 'Password hash is required'],
      select: false,
    },
    profile: {
      type: profileSchema,
      default: () => ({}),
    },
  },
  {
    timestamps: true,
  }
);

userSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.passwordHash;
    delete ret.__v;
    return ret;
  },
});

export const User = mongoose.model('User', userSchema);
