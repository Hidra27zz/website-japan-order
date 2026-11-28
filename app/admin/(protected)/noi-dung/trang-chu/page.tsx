import React from 'react';
import { getPageSection } from '@/lib/queries/content';
import { HomePageEditor } from '@/components/admin/cms/HomePageEditor';
import type {
  AnnouncementContent,
  HeroContent,
  CommitmentContent,
  AboutContent,
  CtaFinalContent,
} from '@/types/cms';

export const metadata = {
  title: 'Quản lý Nội dung Trang chủ | MISE ADMIN',
};

export default async function AdminHomePageCms() {
  const [announcementSec, heroSec, commitmentsSec, aboutSec, ctaSec] =
    await Promise.all([
      getPageSection<AnnouncementContent>('home', 'announcement'),
      getPageSection<HeroContent>('home', 'hero'),
      getPageSection<CommitmentContent>('home', 'commitments'),
      getPageSection<AboutContent>('home', 'about_block'),
      getPageSection<CtaFinalContent>('home', 'cta_final'),
    ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-ink">Quản Lý Trang Chủ</h1>
          <p className="text-xs text-ink-mute mt-1">
            Chỉnh sửa nội dung Hero banner, thanh thông báo, cam kết và các khối giới thiệu
          </p>
        </div>
      </div>

      <HomePageEditor
        announcementSec={announcementSec}
        heroSec={heroSec}
        commitmentsSec={commitmentsSec}
        aboutSec={aboutSec}
        ctaSec={ctaSec}
      />
    </div>
  );
}
