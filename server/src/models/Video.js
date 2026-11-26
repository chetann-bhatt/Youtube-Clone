import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema(
  {
    author: { type: String, required: true },
    avatar: { type: String, default: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100' },
    text: { type: String, required: true },
    likes: { type: Number, default: 0 },
    timestamp: { type: String, default: 'Just now' },
  },
  { timestamps: true }
);

const videoSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    videoUrl: { type: String, required: true }, // Cloudinary URL or YouTube ID
    youtubeId: { type: String, default: '' },
    thumbnailUrl: { type: String, default: '' },
    duration: { type: String, default: '3:45' },
    category: { type: String, default: 'General' },
    views: { type: Number, default: 0 },
    likes: { type: Number, default: 0 },
    tags: [{ type: String }],
    isShort: { type: Boolean, default: false },
    channel: {
      id: { type: String, default: 'user_channel' },
      name: { type: String, default: 'Creator Studio' },
      avatar: { type: String, default: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100' },
      subscribers: { type: String, default: '1 Subscriber' },
      verified: { type: Boolean, default: false },
    },
    comments: [commentSchema],
  },
  { timestamps: true }
);

export const Video = mongoose.model('Video', videoSchema);
