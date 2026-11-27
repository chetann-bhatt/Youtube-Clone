export interface Channel {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  banner: string;
  subscribers: string;
  subscriberCount: number;
  verified: boolean;
  description: string;
  joinedDate: string;
  totalViews: string;
}

export interface Comment {
  id: string;
  author: string;
  avatar: string;
  timestamp: string;
  text: string;
  likes: number;
  isLiked?: boolean;
  isDisliked?: boolean;
  isCreatorHearted?: boolean;
  replies?: Comment[];
}

export interface Video {
  id: string;
  youtubeId: string;
  videoUrl?: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  channel: {
    id: string;
    name: string;
    avatar: string;
    subscribers: string;
    verified: boolean;
  };
  views: number;
  timestamp: string;
  duration: string;
  category: string;
  tags: string[];
  likes: number;
  isShort?: boolean;
  commentsCount: number;
  chapters?: { time: string; seconds: number; title: string }[];
}

export interface NotificationItem {
  id: string;
  channelName: string;
  avatar: string;
  text: string;
  time: string;
  thumbnail?: string;
  unread: boolean;
  videoId?: string;
}

export type ViewMode = 
  | 'home' 
  | 'watch' 
  | 'shorts' 
  | 'channel' 
  | 'search' 
  | 'history' 
  | 'watch-later' 
  | 'liked' 
  | 'subscriptions' 
  | 'library' 
  | 'trending' 
  | 'music' 
  | 'gaming'
  | 'news'
  | 'sports'
  | 'my-videos';
