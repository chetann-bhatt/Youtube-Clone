import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    avatar: {
      type: String,
      default: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
    },
    handle: { type: String, default: '' },
    subscribers: { type: Number, default: 0 },
    subscribedChannels: [{ type: String }],
    history: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Video' }],
    watchLater: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Video' }],
    likedVideos: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Video' }],
  },
  { timestamps: true }
);

export const User = mongoose.model('User', userSchema);
