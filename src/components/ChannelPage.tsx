import React, { useState } from 'react';
import { Bell, CheckCircle, Search } from 'lucide-react';
import { useYouTube } from '../context/YouTubeContext';
import { VideoCard } from './VideoCard';
import { Video } from '../types';

export const ChannelPage: React.FC = () => {
  const {
    currentChannel,
    allVideos,
    shorts,
    subscribedChannelIds,
    toggleSubscribe,
  } = useYouTube();

  const [activeTab, setActiveTab] = useState<'videos' | 'shorts' | 'about'>('videos');

  if (!currentChannel) {
    return (
      <div className="flex items-center justify-center min-h-[50vh] text-zinc-400">
        <p>Channel not found.</p>
      </div>
    );
  }

  const isSubscribed = subscribedChannelIds.includes(currentChannel.id);
  const channelVideos = allVideos.filter(v => v.channel.id === currentChannel.id);
  const channelShorts = shorts.filter(s => s.channel.id === currentChannel.id);

  return (
    <div className="w-full max-w-[1400px] mx-auto pb-12">
      {/* Banner */}
      <div className="h-32 sm:h-48 md:h-64 w-full overflow-hidden bg-zinc-800">
        <img
          src={currentChannel.banner}
          alt={currentChannel.name}
          className="w-full h-full object-cover"
        />
      </div>

      {/* Channel Header Information */}
      <div className="px-4 sm:px-8 pt-6 pb-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
          <img
            src={currentChannel.avatar}
            alt={currentChannel.name}
            className="w-20 h-20 sm:w-32 sm:h-32 rounded-full object-cover ring-4 ring-zinc-800"
          />

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-bold text-white light:text-zinc-900">
                {currentChannel.name}
              </h1>
              {currentChannel.verified && (
                <CheckCircle className="w-5 h-5 text-zinc-400 fill-zinc-400 text-zinc-900" />
              )}
            </div>

            <p className="text-sm text-zinc-400 light:text-zinc-600 mt-1">
              <span>{currentChannel.handle}</span> •{' '}
              <span>{currentChannel.subscribers} subscribers</span> •{' '}
              <span>{channelVideos.length} videos</span>
            </p>

            <p className="text-xs sm:text-sm text-zinc-400 light:text-zinc-500 mt-2 line-clamp-2 max-w-2xl">
              {currentChannel.description}
            </p>

            {/* Subscribe Button */}
            <div className="mt-4 flex items-center gap-3">
              <button
                onClick={() => toggleSubscribe(currentChannel.id)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-all ${
                  isSubscribed
                    ? 'bg-zinc-800 hover:bg-zinc-700 text-white light:bg-zinc-200 light:text-zinc-900'
                    : 'bg-white hover:bg-zinc-200 text-zinc-900 light:bg-zinc-900 light:text-white'
                }`}
              >
                {isSubscribed ? (
                  <>
                    <Bell className="w-4 h-4 fill-current" />
                    <span>Subscribed</span>
                  </>
                ) : (
                  <span>Subscribe</span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Channel Navigation Tabs */}
        <div className="flex items-center gap-8 border-b border-zinc-800 light:border-zinc-200 mt-8 text-sm font-medium">
          <button
            onClick={() => setActiveTab('videos')}
            className={`pb-3 relative transition-colors ${
              activeTab === 'videos'
                ? 'text-white light:text-zinc-900 font-bold border-b-2 border-white light:border-zinc-900'
                : 'text-zinc-400 hover:text-white light:hover:text-black'
            }`}
          >
            Videos
          </button>
          <button
            onClick={() => setActiveTab('shorts')}
            className={`pb-3 relative transition-colors ${
              activeTab === 'shorts'
                ? 'text-white light:text-zinc-900 font-bold border-b-2 border-white light:border-zinc-900'
                : 'text-zinc-400 hover:text-white light:hover:text-black'
            }`}
          >
            Shorts
          </button>
          <button
            onClick={() => setActiveTab('about')}
            className={`pb-3 relative transition-colors ${
              activeTab === 'about'
                ? 'text-white light:text-zinc-900 font-bold border-b-2 border-white light:border-zinc-900'
                : 'text-zinc-400 hover:text-white light:hover:text-black'
            }`}
          >
            About
          </button>
        </div>
      </div>

      {/* Tab Content */}
      <div className="px-4 sm:px-8 mt-6">
        {activeTab === 'videos' && (
          <div>
            {channelVideos.length === 0 ? (
              <p className="text-zinc-400 py-10">No videos uploaded by this channel yet.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8">
                {channelVideos.map(video => (
                  <VideoCard key={video.id} video={video} />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'shorts' && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {channelShorts.length === 0 ? (
              <p className="text-zinc-400 col-span-full py-10">No shorts available for this channel.</p>
            ) : (
              channelShorts.map(short => (
                <div key={short.id} className="cursor-pointer group">
                  <div className="aspect-[9/16] rounded-xl overflow-hidden bg-zinc-800">
                    <img
                      src={short.thumbnailUrl}
                      alt={short.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                  </div>
                  <p className="text-xs font-semibold mt-2 line-clamp-2 text-white light:text-zinc-900">
                    {short.title}
                  </p>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'about' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 py-4">
            <div className="md:col-span-2 space-y-4">
              <h3 className="font-bold text-base text-white light:text-zinc-900">Description</h3>
              <p className="text-sm text-zinc-300 light:text-zinc-700 whitespace-pre-line leading-relaxed">
                {currentChannel.description}
              </p>
            </div>
            <div className="space-y-4 border-t md:border-t-0 md:border-l border-zinc-800 md:pl-8 pt-4 md:pt-0">
              <h3 className="font-bold text-base text-white light:text-zinc-900">Stats</h3>
              <div className="text-sm space-y-3 text-zinc-300 light:text-zinc-700">
                <p>Joined {currentChannel.joinedDate}</p>
                <p>{currentChannel.totalViews}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
