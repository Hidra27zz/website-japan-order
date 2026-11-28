'use client';

import React, { useState, useTransition } from 'react';
import { updatePageSectionAction } from '@/lib/actions/content';
import type {
  PageSection,
  AnnouncementContent,
  HeroContent,
  CommitmentContent,
  AboutContent,
  CtaFinalContent,
} from '@/types/cms';

interface Props {
  announcementSec?: PageSection<AnnouncementContent> | null;
  heroSec?: PageSection<HeroContent> | null;
  commitmentsSec?: PageSection<CommitmentContent> | null;
  aboutSec?: PageSection<AboutContent> | null;
  ctaSec?: PageSection<CtaFinalContent> | null;
}

export function HomePageEditor({
  announcementSec,
  heroSec,
  commitmentsSec,
  aboutSec,
  ctaSec,
}: Props) {
  const [activeTab, setActiveTab] = useState<
    'announcement' | 'hero' | 'commitments' | 'about' | 'cta'
  >('hero');
  const [isPending, startTransition] = useTransition();
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // States
  const [announcement, setAnnouncement] = useState<AnnouncementContent>(
    announcementSec?.content || {
      enabled: true,
      text: 'Đang mở nhận đơn đợt mới — Chốt đơn ngày 15 hàng tháng, bay air về sau 5-7 ngày!',
      link_text: 'Xem đợt order',
      link_url: '/dot-order',
    }
  );

  const [hero, setHero] = useState<HeroContent>(
    heroSec?.content || {
      badge: 'Dịch vụ Order Hàng Nhật Uy Tín',
      headline: 'Hàng Nhật Nội Địa Tuyển Chọn',
      subheadline:
        'Order trực tiếp từ Tokyo, vận chuyển đường hàng không chỉ 5-7 ngày. Cam kết 100% chính hãng, đầy đủ hoá đơn mua hàng.',
      cta_primary_text: 'Khám phá sản phẩm',
      cta_primary_link: '/san-pham',
      cta_secondary_text: 'Yêu cầu món ngoài shop',
      cta_secondary_link: '/dat-hang',
      stats: [
        { label: 'Khách hàng hài lòng', value: '2,500+' },
        { label: 'Thời gian vận chuyển', value: '5-7 Ngày' },
        { label: 'Chính hãng có bill', value: '100%' },
      ],
    }
  );

  const [commitments, setCommitments] = useState<CommitmentContent>(
    commitmentsSec?.content || {
      heading: 'Vì sao chọn chúng tôi',
      description: 'Tiêu chuẩn mua sắm minh bạch, chu đáo và an tâm tuyệt đối.',
      items: [
        {
          title: 'Chính Hãng 100%',
          description:
            'Mua trực tiếp tại các trung tâm thương mại và hiệu thuốc lớn tại Nhật Bản.',
          icon: 'shield',
        },
        {
          title: 'Bay Air Nhanh Chóng',
          description:
            'Hàng về đều đặn hàng tuần từ 5-7 ngày, bảo quản cẩn thận không lo móp méo.',
          icon: 'plane',
        },
        {
          title: 'Tỷ Giá Minh Bạch',
          description:
            'Báo giá trọn gói không phát sinh phụ phí ẩn, hoá đơn mua hàng rõ ràng.',
          icon: 'tag',
        },
        {
          title: 'Tư Vấn Tận Tâm 1:1',
          description:
            'Hỗ trợ tìm kiếm sản phẩm hiếm, săn sale deal hời và cập nhật liên tục.',
          icon: 'heart',
        },
      ],
    }
  );

  const [about, setAbout] = useState<AboutContent>(
    aboutSec?.content || {
      tagline: 'Về MISE JAPAN',
      title: 'Cầu nối mua sắm trực tiếp từ Nhật Bản về Việt Nam',
      paragraph1:
        'Chúng tôi sinh sống và làm việc trực tiếp tại Nhật Bản, chuyên săn lùng những sản phẩm nội địa chất lượng cao từ mỹ phẩm, thực phẩm chức năng đến đồ gia dụng hữu ích.',
      paragraph2:
        'Mỗi đơn hàng gửi gắm sự tỉ mỉ, đóng gói cẩn thận và kiểm tra kỹ lưỡng trước khi bay về tay bạn.',
      image_url:
        'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1000&q=80',
    }
  );

  const [cta, setCta] = useState<CtaFinalContent>(
    ctaSec?.content || {
      title: 'Cần tìm sản phẩm bạn yêu thích?',
      description:
        'Gửi link hoặc hình ảnh sản phẩm từ Amazon JP, Rakuten, Yahoo Shopping để nhận báo giá nhanh trong 30 phút.',
      button_text: 'Gửi yêu cầu order ngay',
      button_link: '/dat-hang',
    }
  );

  // Save handler
  const handleSave = (sectionKey: string, content: any, title: string) => {
    setStatusMessage(null);
    startTransition(async () => {
      const res = await updatePageSectionAction({
        page: 'home',
        section_key: sectionKey,
        title,
        content,
      });

      if (res.ok) {
        setStatusMessage({
          type: 'success',
          text: `Đã lưu thành công nội dung "${title}"!`,
        });
      } else {
        setStatusMessage({
          type: 'error',
          text: res.error || 'Có lỗi xảy ra khi lưu.',
        });
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="flex border-b border-stone-200 overflow-x-auto gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('hero')}
          className={`px-4 py-3 text-xs uppercase tracking-wider font-semibold border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'hero'
              ? 'border-vermilion text-vermilion bg-paper-warm/50'
              : 'border-transparent text-ink-mute hover:text-ink'
          }`}
        >
          1. Hero Banner
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('announcement')}
          className={`px-4 py-3 text-xs uppercase tracking-wider font-semibold border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'announcement'
              ? 'border-vermilion text-vermilion bg-paper-warm/50'
              : 'border-transparent text-ink-mute hover:text-ink'
          }`}
        >
          2. Thanh thông báo
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('commitments')}
          className={`px-4 py-3 text-xs uppercase tracking-wider font-semibold border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'commitments'
              ? 'border-vermilion text-vermilion bg-paper-warm/50'
              : 'border-transparent text-ink-mute hover:text-ink'
          }`}
        >
          3. Cam kết dịch vụ
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('about')}
          className={`px-4 py-3 text-xs uppercase tracking-wider font-semibold border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'about'
              ? 'border-vermilion text-vermilion bg-paper-warm/50'
              : 'border-transparent text-ink-mute hover:text-ink'
          }`}
        >
          4. Về shop
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('cta')}
          className={`px-4 py-3 text-xs uppercase tracking-wider font-semibold border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'cta'
              ? 'border-vermilion text-vermilion bg-paper-warm/50'
              : 'border-transparent text-ink-mute hover:text-ink'
          }`}
        >
          5. CTA Cuối Trang
        </button>
      </div>

      {/* Status banner */}
      {statusMessage && (
        <div
          className={`p-3 text-xs rounded border ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-rose-50 text-rose-800 border-rose-200'
          }`}
        >
          {statusMessage.text}
        </div>
      )}

      {/* TAB 1: HERO */}
      {activeTab === 'hero' && (
        <div className="bg-white p-6 border border-stone-200 space-y-6">
          <div className="flex justify-between items-center border-b border-stone-100 pb-4">
            <div>
              <h2 className="text-base font-semibold text-ink">Hero Banner</h2>
              <p className="text-xs text-ink-mute">
                Phần hiển thị trên cùng của trang chủ, ấn tượng đầu tiên của khách hàng.
              </p>
            </div>
            <button
              onClick={() => handleSave('hero', hero, 'Hero Banner')}
              disabled={isPending}
              className="px-4 py-2 bg-vermilion text-white text-xs uppercase tracking-wider font-medium hover:bg-vermilion/90 disabled:opacity-50"
            >
              {isPending ? 'Đang lưu...' : 'Lưu Hero'}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-ink-mute uppercase mb-1">
                Huy hiệu nhỏ (Badge)
              </label>
              <input
                type="text"
                value={hero.badge}
                onChange={(e) => setHero({ ...hero, badge: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 text-sm focus:border-vermilion outline-hidden"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-ink-mute uppercase mb-1">
                Tiêu đề chính (Headline)
              </label>
              <input
                type="text"
                value={hero.headline}
                onChange={(e) => setHero({ ...hero, headline: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 text-sm font-semibold focus:border-vermilion outline-hidden"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-ink-mute uppercase mb-1">
                Đoạn giới thiệu phụ (Subheadline)
              </label>
              <textarea
                rows={3}
                value={hero.subheadline}
                onChange={(e) => setHero({ ...hero, subheadline: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 text-sm focus:border-vermilion outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-mute uppercase mb-1">
                Nút chính (Tên nút)
              </label>
              <input
                type="text"
                value={hero.cta_primary_text}
                onChange={(e) =>
                  setHero({ ...hero, cta_primary_text: e.target.value })
                }
                className="w-full px-3 py-2 border border-stone-300 text-sm focus:border-vermilion outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-mute uppercase mb-1">
                Nút chính (Đường dẫn)
              </label>
              <input
                type="text"
                value={hero.cta_primary_link}
                onChange={(e) =>
                  setHero({ ...hero, cta_primary_link: e.target.value })
                }
                className="w-full px-3 py-2 border border-stone-300 text-sm focus:border-vermilion outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-mute uppercase mb-1">
                Nút phụ (Tên nút)
              </label>
              <input
                type="text"
                value={hero.cta_secondary_text}
                onChange={(e) =>
                  setHero({ ...hero, cta_secondary_text: e.target.value })
                }
                className="w-full px-3 py-2 border border-stone-300 text-sm focus:border-vermilion outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-mute uppercase mb-1">
                Nút phụ (Đường dẫn)
              </label>
              <input
                type="text"
                value={hero.cta_secondary_link}
                onChange={(e) =>
                  setHero({ ...hero, cta_secondary_link: e.target.value })
                }
                className="w-full px-3 py-2 border border-stone-300 text-sm focus:border-vermilion outline-hidden"
              />
            </div>
          </div>

          {/* Stats */}
          <div className="pt-4 border-t border-stone-100">
            <h3 className="text-xs uppercase font-semibold text-ink-mute mb-3">
              3 Số Liệu Nổi Bật Dưới Hero
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {hero.stats.map((stat, idx) => (
                <div key={idx} className="p-3 bg-stone-50 border border-stone-200 space-y-2">
                  <span className="text-[10px] uppercase font-bold text-ink-mute">
                    Số liệu #{idx + 1}
                  </span>
                  <input
                    type="text"
                    placeholder="Giá trị (ví dụ: 2,500+)"
                    value={stat.value}
                    onChange={(e) => {
                      const newStats = [...hero.stats];
                      newStats[idx].value = e.target.value;
                      setHero({ ...hero, stats: newStats });
                    }}
                    className="w-full px-2 py-1 bg-white border border-stone-300 text-sm font-semibold"
                  />
                  <input
                    type="text"
                    placeholder="Mô tả nhãn"
                    value={stat.label}
                    onChange={(e) => {
                      const newStats = [...hero.stats];
                      newStats[idx].label = e.target.value;
                      setHero({ ...hero, stats: newStats });
                    }}
                    className="w-full px-2 py-1 bg-white border border-stone-300 text-xs text-ink-mute"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ANNOUNCEMENT */}
      {activeTab === 'announcement' && (
        <div className="bg-white p-6 border border-stone-200 space-y-6">
          <div className="flex justify-between items-center border-b border-stone-100 pb-4">
            <div>
              <h2 className="text-base font-semibold text-ink">Thanh thông báo đầu trang</h2>
              <p className="text-xs text-ink-mute">
                Thanh màu cam/đỏ xuất hiện trên cùng website để thông báo tin quan trọng.
              </p>
            </div>
            <button
              onClick={() =>
                handleSave('announcement', announcement, 'Thanh thông báo đầu trang')
              }
              disabled={isPending}
              className="px-4 py-2 bg-vermilion text-white text-xs uppercase tracking-wider font-medium hover:bg-vermilion/90 disabled:opacity-50"
            >
              {isPending ? 'Đang lưu...' : 'Lưu thông báo'}
            </button>
          </div>

          <div className="space-y-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={announcement.enabled}
                onChange={(e) =>
                  setAnnouncement({ ...announcement, enabled: e.target.checked })
                }
                className="w-4 h-4 text-vermilion rounded"
              />
              <span className="text-xs font-semibold text-ink uppercase">
                Bật hiển thị thanh thông báo
              </span>
            </label>

            <div>
              <label className="block text-xs font-medium text-ink-mute uppercase mb-1">
                Nội dung dòng chữ thông báo
              </label>
              <textarea
                rows={2}
                value={announcement.text}
                onChange={(e) =>
                  setAnnouncement({ ...announcement, text: e.target.value })
                }
                className="w-full px-3 py-2 border border-stone-300 text-sm focus:border-vermilion outline-hidden"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-ink-mute uppercase mb-1">
                  Chữ nút bấm (tuỳ chọn)
                </label>
                <input
                  type="text"
                  placeholder="Ví dụ: Xem đợt order"
                  value={announcement.link_text}
                  onChange={(e) =>
                    setAnnouncement({ ...announcement, link_text: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-stone-300 text-sm focus:border-vermilion outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-ink-mute uppercase mb-1">
                  Đường dẫn liên kết (link)
                </label>
                <input
                  type="text"
                  placeholder="Ví dụ: /dot-order"
                  value={announcement.link_url}
                  onChange={(e) =>
                    setAnnouncement({ ...announcement, link_url: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-stone-300 text-sm focus:border-vermilion outline-hidden"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: COMMITMENTS */}
      {activeTab === 'commitments' && (
        <div className="bg-white p-6 border border-stone-200 space-y-6">
          <div className="flex justify-between items-center border-b border-stone-100 pb-4">
            <div>
              <h2 className="text-base font-semibold text-ink">Cam kết dịch vụ</h2>
              <p className="text-xs text-ink-mute">
                Khối 4 cam kết tạo dựng sự tin tưởng cho khách hàng khi đặt hàng.
              </p>
            </div>
            <button
              onClick={() =>
                handleSave('commitments', commitments, 'Cam kết dịch vụ')
              }
              disabled={isPending}
              className="px-4 py-2 bg-vermilion text-white text-xs uppercase tracking-wider font-medium hover:bg-vermilion/90 disabled:opacity-50"
            >
              {isPending ? 'Đang lưu...' : 'Lưu cam kết'}
            </button>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-ink-mute uppercase mb-1">
                  Tiêu đề section
                </label>
                <input
                  type="text"
                  value={commitments.heading}
                  onChange={(e) =>
                    setCommitments({ ...commitments, heading: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-stone-300 text-sm focus:border-vermilion outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-ink-mute uppercase mb-1">
                  Mô tả ngắn
                </label>
                <input
                  type="text"
                  value={commitments.description}
                  onChange={(e) =>
                    setCommitments({ ...commitments, description: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-stone-300 text-sm focus:border-vermilion outline-hidden"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-stone-100">
              {commitments.items.map((item, idx) => (
                <div key={idx} className="p-4 bg-stone-50 border border-stone-200 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[11px] font-bold uppercase text-ink-mute">
                      Cam kết #{idx + 1}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 bg-stone-200 text-stone-600 rounded">
                      Icon: {item.icon}
                    </span>
                  </div>
                  <div>
                    <label className="block text-[11px] text-ink-mute uppercase mb-1">
                      Tiêu đề
                    </label>
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) => {
                        const newItems = [...commitments.items];
                        newItems[idx].title = e.target.value;
                        setCommitments({ ...commitments, items: newItems });
                      }}
                      className="w-full px-2 py-1 bg-white border border-stone-300 text-sm font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-ink-mute uppercase mb-1">
                      Mô tả chi tiết
                    </label>
                    <textarea
                      rows={2}
                      value={item.description}
                      onChange={(e) => {
                        const newItems = [...commitments.items];
                        newItems[idx].description = e.target.value;
                        setCommitments({ ...commitments, items: newItems });
                      }}
                      className="w-full px-2 py-1 bg-white border border-stone-300 text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: ABOUT */}
      {activeTab === 'about' && (
        <div className="bg-white p-6 border border-stone-200 space-y-6">
          <div className="flex justify-between items-center border-b border-stone-100 pb-4">
            <div>
              <h2 className="text-base font-semibold text-ink">Về shop (Giới thiệu ngắn)</h2>
              <p className="text-xs text-ink-mute">
                Đoạn giới thiệu kèm hình ảnh trên trang chủ.
              </p>
            </div>
            <button
              onClick={() => handleSave('about_block', about, 'Khối giới thiệu ngắn')}
              disabled={isPending}
              className="px-4 py-2 bg-vermilion text-white text-xs uppercase tracking-wider font-medium hover:bg-vermilion/90 disabled:opacity-50"
            >
              {isPending ? 'Đang lưu...' : 'Lưu giới thiệu'}
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-ink-mute uppercase mb-1">
                Tagline nhỏ
              </label>
              <input
                type="text"
                value={about.tagline}
                onChange={(e) => setAbout({ ...about, tagline: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 text-sm focus:border-vermilion outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-mute uppercase mb-1">
                Tiêu đề chính
              </label>
              <input
                type="text"
                value={about.title}
                onChange={(e) => setAbout({ ...about, title: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 text-sm font-semibold focus:border-vermilion outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-mute uppercase mb-1">
                Đoạn văn 1
              </label>
              <textarea
                rows={3}
                value={about.paragraph1}
                onChange={(e) => setAbout({ ...about, paragraph1: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 text-sm focus:border-vermilion outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-mute uppercase mb-1">
                Đoạn văn 2
              </label>
              <textarea
                rows={3}
                value={about.paragraph2}
                onChange={(e) => setAbout({ ...about, paragraph2: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 text-sm focus:border-vermilion outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-mute uppercase mb-1">
                URL Hình ảnh minh hoạ
              </label>
              <input
                type="text"
                value={about.image_url}
                onChange={(e) => setAbout({ ...about, image_url: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 text-sm focus:border-vermilion outline-hidden"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: CTA FINAL */}
      {activeTab === 'cta' && (
        <div className="bg-white p-6 border border-stone-200 space-y-6">
          <div className="flex justify-between items-center border-b border-stone-100 pb-4">
            <div>
              <h2 className="text-base font-semibold text-ink">
                Kêu gọi hành động cuối trang (Final CTA)
              </h2>
              <p className="text-xs text-ink-mute">
                Khối kêu gọi đặt hàng ngoài xuất hiện ở cuối trang chủ.
              </p>
            </div>
            <button
              onClick={() => handleSave('cta_final', cta, 'Kêu gọi hành động cuối trang')}
              disabled={isPending}
              className="px-4 py-2 bg-vermilion text-white text-xs uppercase tracking-wider font-medium hover:bg-vermilion/90 disabled:opacity-50"
            >
              {isPending ? 'Đang lưu...' : 'Lưu CTA'}
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-ink-mute uppercase mb-1">
                Tiêu đề
              </label>
              <input
                type="text"
                value={cta.title}
                onChange={(e) => setCta({ ...cta, title: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 text-sm font-semibold focus:border-vermilion outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-mute uppercase mb-1">
                Đoạn mô tả
              </label>
              <textarea
                rows={3}
                value={cta.description}
                onChange={(e) => setCta({ ...cta, description: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 text-sm focus:border-vermilion outline-hidden"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-ink-mute uppercase mb-1">
                  Chữ trên nút bấm
                </label>
                <input
                  type="text"
                  value={cta.button_text}
                  onChange={(e) => setCta({ ...cta, button_text: e.target.value })}
                  className="w-full px-3 py-2 border border-stone-300 text-sm focus:border-vermilion outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-ink-mute uppercase mb-1">
                  Đường dẫn liên kết (link)
                </label>
                <input
                  type="text"
                  value={cta.button_link}
                  onChange={(e) => setCta({ ...cta, button_link: e.target.value })}
                  className="w-full px-3 py-2 border border-stone-300 text-sm focus:border-vermilion outline-hidden"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
