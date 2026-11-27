import React from 'react';
import { YouTubeProvider, useYouTube } from './context/YouTubeContext';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { HomeFeed } from './components/HomeFeed';
import { WatchPage } from './components/WatchPage';
import { ShortsPage } from './components/ShortsPage';
import { ChannelPage } from './components/ChannelPage';
import { SearchResults } from './components/SearchResults';
import {
  HistoryPage,
  LikedVideosPage,
  SubscriptionsPage,
  WatchLaterPage,
} from './components/LibraryPages';
import { LibraryOverview } from './components/LibraryOverview';
import { MyVideosPage } from './components/MyVideosPage';
import { ExplorePage } from './components/ExplorePage';
import { UploadModal } from './components/UploadModal';
import { ShareModal } from './components/ShareModal';
import { VoiceSearchModal } from './components/VoiceSearchModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { SettingsModal } from './components/SettingsModal';
import { ReportHistoryModal } from './components/ReportHistoryModal';
import { HelpModal } from './components/HelpModal';
import { InfoModal } from './components/InfoModal';

const AppContent: React.FC = () => {
  const { currentView } = useYouTube();

  const renderCurrentView = () => {
    switch (currentView) {
      case 'watch':
        return <WatchPage />;
      case 'shorts':
        return <ShortsPage />;
      case 'channel':
        return <ChannelPage />;
      case 'search':
        return <SearchResults />;
      case 'history':
        return <HistoryPage />;
      case 'watch-later':
        return <WatchLaterPage />;
      case 'liked':
        return <LikedVideosPage />;
      case 'subscriptions':
        return <SubscriptionsPage />;
      case 'library':
        return <LibraryOverview />;
      case 'my-videos':
        return <MyVideosPage />;
      case 'trending':
      case 'music':
      case 'gaming':
      case 'news':
      case 'sports':
        return <ExplorePage />;
      case 'home':
      default:
        return <HomeFeed />;
    }
  };

  const isShorts = currentView === 'shorts';

  return (
    <div className="min-h-screen bg-[#0f0f0f] light:bg-white text-zinc-100 light:text-zinc-900 transition-colors duration-200">
      <Header />

      <div className="flex pb-16 md:pb-0">
        {!isShorts && <Sidebar />}
        <main className="flex-1 min-w-0 overflow-x-hidden">
          {renderCurrentView()}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav />

      {/* Global Modals */}
      <UploadModal />
      <ShareModal />
      <VoiceSearchModal />
      <SettingsModal />
      <ReportHistoryModal />
      <HelpModal />
      <InfoModal />
    </div>
  );
};

export function App() {
  return (
    <YouTubeProvider>
      <AppContent />
    </YouTubeProvider>
  );
}

export default App;
