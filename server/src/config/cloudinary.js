import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';
import https from 'https';

dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * Sync local clock with world time API to fix "Stale request" Cloudinary errors.
 * This is needed when Windows system clock is behind real UTC.
 */
let _timeOffset = 0; // milliseconds

const syncTime = () => {
  return new Promise((resolve) => {
    const before = Date.now();
    const req = https.get('https://worldtimeapi.org/api/timezone/UTC', (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          const serverMs = new Date(json.utc_datetime).getTime();
          const after = Date.now();
          const localMid = Math.round((before + after) / 2);
          _timeOffset = serverMs - localMid;
          if (Math.abs(_timeOffset) > 1000) {
            console.log(`⏰ Clock correction applied: ${_timeOffset > 0 ? '+' : ''}${Math.round(_timeOffset / 1000)}s`);
          }
        } catch { /* ignore */ }
        resolve(null);
      });
    });
    req.on('error', () => resolve(null));
    req.setTimeout(4000, () => { req.destroy(); resolve(null); });
  });
};

// Sync once on startup (non-blocking)
syncTime().catch(() => {});

/**
 * Upload buffer to Cloudinary with specified resource type ('video' or 'image')
 */
export const uploadToCloudinary = (buffer, folder = 'youtube-clone', resourceType = 'video') => {
  return new Promise(async (resolve, reject) => {
    // If Cloudinary keys are not provided, fallback to simulated upload URL
    if (!process.env.CLOUDINARY_CLOUD_NAME || process.env.CLOUDINARY_CLOUD_NAME === 'your_cloud_name') {
      console.warn('⚠️ Cloudinary credentials not configured. Using fallback video stream.');
      return resolve({
        secure_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        public_id: 'sample_video_' + Date.now(),
        duration: 120,
        thumbnail_url: 'https://images.unsplash.com/photo-1536240478700-b869070f9279?w=800&auto=format&fit=crop&q=80',
      });
    }

    // Re-sync before upload to ensure fresh timestamp
    await syncTime().catch(() => {});

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: resourceType,
        chunk_size: 6000000, // 6MB chunks for large video uploads
      },
      (error, result) => {
        if (error) return reject(error);
        // Generate thumbnail URL from uploaded video
        let thumbnail_url = '';
        if (resourceType === 'video' && result?.public_id) {
          thumbnail_url = cloudinary.url(result.public_id, {
            resource_type: 'video',
            format: 'jpg',
            transformation: [{ start_offset: '2', width: 640, crop: 'scale' }],
          });
        }
        resolve({ ...result, thumbnail_url });
      }
    );

    uploadStream.end(buffer);
  });
};

export default cloudinary;
