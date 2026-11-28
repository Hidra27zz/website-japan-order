import React from 'react';
import { Header } from '@/components/public/Header';
import { Footer } from '@/components/public/Footer';
import { ChatWidget } from '@/components/chat/ChatWidget';
import { AnnouncementBar } from '@/components/public/AnnouncementBar';
import { PopupManager } from '@/components/public/PopupManager';
import { getPageSection, getActivePopup } from '@/lib/queries/content';
import type { AnnouncementContent } from '@/types/cms';

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [announcementSec, activePopup] = await Promise.all([
    getPageSection<AnnouncementContent>('home', 'announcement'),
    getActivePopup(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-paper text-ink">
      <AnnouncementBar announcement={announcementSec?.content} />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <ChatWidget />
      <PopupManager popup={activePopup} />
    </div>
  );
}
