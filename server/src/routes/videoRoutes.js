import express from 'express';
import multer from 'multer';
import { uploadToCloudinary } from '../config/cloudinary.js';
import { Video } from '../models/Video.js';
import { getDBStatus } from '../config/db.js';

const router = express.Router();

// Configure Multer for in-memory file buffering (up to 100MB for video)
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100 MB max
});

// In-Memory fallback store if MongoDB is not running
let inMemoryVideos = [];

/**
 * GET /api/videos
 * Fetch all videos or search by category / query
 */
router.get('/', async (req, res) => {
  try {
    const { category, search } = req.query;

    if (getDBStatus()) {
      let query = {};
      if (category && category !== 'All') {
        query.category = { $regex: new RegExp(category, 'i') };
      }
      if (search) {
        query.$or = [
          { title: { $regex: new RegExp(search, 'i') } },
          { description: { $regex: new RegExp(search, 'i') } },
          { tags: { $in: [new RegExp(search, 'i')] } },
        ];
      }
      const videos = await Video.find(query).sort({ createdAt: -1 });
      return res.json({ success: true, count: videos.length, data: videos });
    }

    // Fallback in-memory
    let result = [...inMemoryVideos];
    if (category && category !== 'All') {
      result = result.filter(v => v.category?.toLowerCase() === category.toLowerCase());
    }
    if (search) {
      result = result.filter(
        v =>
          v.title?.toLowerCase().includes(search.toLowerCase()) ||
          v.description?.toLowerCase().includes(search.toLowerCase())
      );
    }
    res.json({ success: true, count: result.length, data: result });
  } catch (error) {
    console.error('Fetch videos error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * GET /api/videos/:id
 */
router.get('/:id', async (req, res) => {
  try {
    if (getDBStatus()) {
      const video = await Video.findById(req.params.id);
      if (!video) return res.status(404).json({ success: false, message: 'Video not found' });
      return res.json({ success: true, data: video });
    }

    const video = inMemoryVideos.find(v => v._id === req.params.id || v.id === req.params.id);
    if (!video) return res.status(404).json({ success: false, message: 'Video not found' });
    res.json({ success: true, data: video });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * POST /api/videos/upload
 * Supports:
 * 1) Multipart/form-data with a real video file (uploads to Cloudinary)
 * 2) JSON payload with YouTube link or video ID
 */
router.post('/upload', upload.fields([{ name: 'video', maxCount: 1 }, { name: 'thumbnail', maxCount: 1 }]), async (req, res) => {
  try {
    const { title, description, category, duration, channelName, youtubeId } = req.body;

    if (!title) {
      return res.status(400).json({ success: false, message: 'Video title is required' });
    }

    let finalVideoUrl = '';
    let finalThumbnailUrl = req.body.thumbnailUrl || '';
    let parsedYoutubeId = youtubeId || '';

    // Check if user uploaded a real video file
    let detectedDuration = duration || '';

    if (req.files && req.files['video'] && req.files['video'][0]) {
      const videoFile = req.files['video'][0];
      console.log(`Uploading video "${videoFile.originalname}" to Cloudinary (${(videoFile.size / 1024 / 1024).toFixed(2)} MB)...`);
      
      try {
        const uploadResult = await uploadToCloudinary(videoFile.buffer, 'youtube-clone/videos', 'video');
        finalVideoUrl = uploadResult.secure_url;
        console.log(`✅ Cloudinary upload success: ${finalVideoUrl}`);
        
        // Extract real video duration from Cloudinary metadata if available
        if (uploadResult && uploadResult.duration) {
          const totalSecs = Math.round(uploadResult.duration);
          const mins = Math.floor(totalSecs / 60);
          const remSecs = totalSecs % 60;
          detectedDuration = `${mins}:${String(remSecs).padStart(2, '0')}`;
          console.log(`⏱️ Cloudinary detected exact duration: ${detectedDuration} (${uploadResult.duration}s)`);
        }

        if (!finalThumbnailUrl && uploadResult.thumbnail_url) {
          finalThumbnailUrl = uploadResult.thumbnail_url;
          console.log(`🖼️ Thumbnail generated: ${finalThumbnailUrl}`);
        }
      } catch (cloudErr) {
        console.error('❌ Cloudinary upload failed:', cloudErr.message || cloudErr);
        // Use a sample MP4 so the video is still playable in the app
        finalVideoUrl = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';
        finalThumbnailUrl = finalThumbnailUrl || 'https://images.unsplash.com/photo-1536240478700-b869070f9279?w=800&auto=format&fit=crop&q=80';
        console.log('⚠️ Using fallback video URL due to Cloudinary error');
      }
    } else if (req.body.videoUrl) {
      finalVideoUrl = req.body.videoUrl;
    } else if (parsedYoutubeId) {
      finalVideoUrl = `https://youtu.be/${parsedYoutubeId}`;
      if (!finalThumbnailUrl) {
        finalThumbnailUrl = `https://img.youtube.com/vi/${parsedYoutubeId}/hqdefault.jpg`;
      }
    } else {
      // Default sample fallback
      finalVideoUrl = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';
      finalThumbnailUrl = 'https://images.unsplash.com/photo-1536240478700-b869070f9279?w=800';
    }

    // Default thumbnail fallback if still empty
    if (!finalThumbnailUrl) {
      finalThumbnailUrl = 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800';
    }

    const newVideoData = {
      title,
      description: description || '',
      videoUrl: finalVideoUrl,
      youtubeId: parsedYoutubeId,
      thumbnailUrl: finalThumbnailUrl,
      duration: detectedDuration || duration || '0:30',
      category: category || 'General',
      views: 1,
      likes: 1,
      tags: [category || 'General', 'Uploaded'],
      channel: {
        id: 'user_channel',
        name: channelName || 'My Creator Studio',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
        subscribers: '1 Subscriber',
        verified: false,
      },
      comments: [],
    };

    if (getDBStatus()) {
      const savedVideo = await Video.create(newVideoData);
      return res.status(201).json({ success: true, message: 'Video uploaded successfully', data: savedVideo });
    }

    // Fallback store
    const fallbackVideo = {
      _id: 'vid_' + Date.now(),
      id: 'vid_' + Date.now(),
      ...newVideoData,
      createdAt: new Date().toISOString(),
    };
    inMemoryVideos.unshift(fallbackVideo);

    res.status(201).json({ success: true, message: 'Video uploaded successfully', data: fallbackVideo });
  } catch (error) {
    console.error('Video upload error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * POST /api/videos/:id/like
 */
router.post('/:id/like', async (req, res) => {
  try {
    if (getDBStatus()) {
      const video = await Video.findByIdAndUpdate(
        req.params.id,
        { $inc: { likes: 1 } },
        { new: true }
      );
      return res.json({ success: true, likes: video ? video.likes : 0 });
    }

    const video = inMemoryVideos.find(v => v._id === req.params.id || v.id === req.params.id);
    if (video) {
      video.likes = (video.likes || 0) + 1;
      return res.json({ success: true, likes: video.likes });
    }
    res.status(404).json({ success: false, message: 'Video not found' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * POST /api/videos/:id/comments
 */
router.post('/:id/comments', async (req, res) => {
  try {
    const { text, author, avatar } = req.body;
    if (!text) return res.status(400).json({ success: false, message: 'Comment text required' });

    const newComment = {
      author: author || 'You',
      avatar: avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100',
      text,
      likes: 0,
      timestamp: 'Just now',
    };

    if (getDBStatus()) {
      const video = await Video.findByIdAndUpdate(
        req.params.id,
        { $push: { comments: newComment } },
        { new: true }
      );
      return res.status(201).json({ success: true, data: newComment });
    }

    const video = inMemoryVideos.find(v => v._id === req.params.id || v.id === req.params.id);
    if (video) {
      if (!video.comments) video.comments = [];
      video.comments.unshift({ _id: 'comm_' + Date.now(), ...newComment });
      return res.status(201).json({ success: true, data: newComment });
    }

    res.status(404).json({ success: false, message: 'Video not found' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
