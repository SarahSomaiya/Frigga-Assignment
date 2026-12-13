import mongoose from 'mongoose';

const bookmarkSchema = new mongoose.Schema(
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
  },
  { timestamps: true }
);

bookmarkSchema.index({ user: 1, startup: 1 }, { unique: true });

export const Bookmark = mongoose.model('Bookmark', bookmarkSchema);
