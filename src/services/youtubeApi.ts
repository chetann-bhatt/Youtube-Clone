import { Video } from '../types';

const BASE_URL = 'https://www.googleapis.com/youtube/v3';

/**
 * Convert ISO 8601 duration (e.g. PT14M28S, PT1H2M10S, PT45S) into standard mm:ss or hh:mm:ss
 */
export const parseISODuration = (iso: string): string => {
  if (!iso) return '3:45';
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return '3:45';

  const hours = parseInt(match[1] || '0', 10);
  const minutes = parseInt(match[2] || '0', 10);
  const seconds = parseInt(match[3] || '0', 10);

  const formattedSeconds = seconds < 10 ? `0${seconds}` : `${seconds}`;

  if (hours > 0) {
    const formattedMinutes = minutes < 10 ? `0${minutes}` : `${minutes}`;
    return `${hours}:${formattedMinutes}:${formattedSeconds}`;
  }

  return `${minutes}:${formattedSeconds}`;
};

/**
 * Format YouTube API publishedAt into relative time ("2 days ago", "1 month ago")
 */
export const formatPublishedTime = (publishedAt: string): string => {
  if (!publishedAt) return 'Recently';
  const diff = Date.now() - new Date(publishedAt).getTime();
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const months = Math.floor(days / 30);
  const years = Math.floor(days / 365);

  if (years > 0) return `${years} year${years > 1 ? 's' : ''} ago`;
  if (months > 0) return `${months} month${months > 1 ? 's' : ''} ago`;
  if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
  if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
  return 'Just now';
};

/**
 * Fetch most popular / trending videos from YouTube Data API v3
 */
export const fetchLiveTrendingVideos = async (apiKey: string): Promise<Video[]> => {
  if (!apiKey) return [];

  try {
    const url = `${BASE_URL}/videos?part=snippet,contentDetails,statistics&chart=mostPopular&regionCode=IN&maxResults=24&key=${apiKey}`;
    const res = await fetch(url);
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData?.error?.message || `YouTube API returned status ${res.status}`);
    }

    const data = await res.json();
    if (!data.items) return [];

    return data.items.map((item: any) => ({
      id: item.id,
      youtubeId: item.id,
      title: item.snippet.title,
      description: item.snippet.description,
      thumbnailUrl:
        item.snippet.thumbnails.maxres?.url ||
        item.snippet.thumbnails.standard?.url ||
        item.snippet.thumbnails.high?.url ||
        item.snippet.thumbnails.medium?.url,
      channel: {
        id: item.snippet.channelId,
        name: item.snippet.channelTitle,
        avatar: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100`,
        subscribers: 'Official Channel',
        verified: true,
      },
      views: parseInt(item.statistics?.viewCount || '0', 10),
      timestamp: formatPublishedTime(item.snippet.publishedAt),
      duration: parseISODuration(item.contentDetails?.duration),
      category: 'Trending',
      tags: item.snippet.tags || ['Trending', 'YouTube'],
      likes: parseInt(item.statistics?.likeCount || '0', 10),
      commentsCount: parseInt(item.statistics?.commentCount || '0', 10),
    }));
  } catch (error) {
    console.error('Error fetching trending YouTube videos:', error);
    throw error;
  }
};

/**
 * Search videos directly from YouTube Data API v3
 */
export const searchLiveYouTubeVideos = async (
  query: string,
  apiKey: string
): Promise<Video[]> => {
  if (!apiKey || !query.trim()) return [];

  try {
    const url = `${BASE_URL}/search?part=snippet&maxResults=24&q=${encodeURIComponent(
      query
    )}&type=video&key=${apiKey}`;
    const res = await fetch(url);
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData?.error?.message || `YouTube API returned status ${res.status}`);
    }

    const data = await res.json();
    if (!data.items) return [];

    return data.items.map((item: any) => ({
      id: item.id.videoId,
      youtubeId: item.id.videoId,
      title: item.snippet.title,
      description: item.snippet.description,
      thumbnailUrl:
        item.snippet.thumbnails.high?.url || item.snippet.thumbnails.medium?.url,
      channel: {
        id: item.snippet.channelId,
        name: item.snippet.channelTitle,
        avatar: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100`,
        subscribers: 'Official Channel',
        verified: true,
      },
      views: 250000,
      timestamp: formatPublishedTime(item.snippet.publishedAt),
      duration: '10:00',
      category: 'Search',
      tags: [query, 'YouTube'],
      likes: 12000,
      commentsCount: 500,
    }));
  } catch (error) {
    console.error('Error searching YouTube Data API:', error);
    throw error;
  }
};
