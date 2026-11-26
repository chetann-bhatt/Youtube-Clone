const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

export interface BackendUploadPayload {
  title: string;
  description?: string;
  category: string;
  duration?: string;
  channelName?: string;
  youtubeId?: string;
  thumbnailUrl?: string;
  videoFile?: File | null;
}

/**
 * Upload video to Node.js / Cloudinary backend with fallback
 */
export const uploadVideoToBackend = async (
  payload: BackendUploadPayload,
  onProgress?: (progress: number) => void
) => {
  try {
    const formData = new FormData();
    formData.append('title', payload.title);
    if (payload.description) formData.append('description', payload.description);
    formData.append('category', payload.category);
    if (payload.duration) formData.append('duration', payload.duration);
    if (payload.channelName) formData.append('channelName', payload.channelName);
    if (payload.youtubeId) formData.append('youtubeId', payload.youtubeId);
    if (payload.thumbnailUrl) formData.append('thumbnailUrl', payload.thumbnailUrl);

    if (payload.videoFile) {
      formData.append('video', payload.videoFile);
    }

    if (onProgress) onProgress(30);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 60000); // 1 min timeout

    const res = await fetch(`${API_BASE_URL}/videos/upload`, {
      method: 'POST',
      body: formData,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (onProgress) onProgress(90);

    if (!res.ok) {
      throw new Error(`Server returned status ${res.status}`);
    }

    const data = await res.json();
    if (onProgress) onProgress(100);
    return data;
  } catch (error) {
    console.warn('Backend API unavailable or error occurred:', error);
    if (onProgress) onProgress(100);
    // Return null to let the frontend smoothly handle local fallback
    return null;
  }
};

/**
 * Fetch videos from backend
 */
export const fetchBackendVideos = async () => {
  try {
    const res = await fetch(`${API_BASE_URL}/videos`, {
      headers: { 'Content-Type': 'application/json' },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return data.data || [];
  } catch {
    return [];
  }
};
