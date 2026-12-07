import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { getProducts, getBatches } from '@/lib/queries';
import { getPageSection } from '@/lib/queries/content';
import { getSiteSettings } from '@/lib/settings';
import { SectionHeading } from '@/components/public/SectionHeading';
import { ProductCard } from '@/components/public/ProductCard';
import { BatchCard } from '@/components/public/BatchCard';
import { HankoStamp } from '@/components/public/HankoStamp';
import type {
  HeroContent,
  CommitmentContent,
  AboutContent,
  CtaFinalContent,
} from '@/types/cms';

export const revalidate = 60;

export default async function HomePage() {
  const [
    featuredProducts,
    openBatches,
    settings,
    heroSec,
    commitmentsSec,
    aboutSec,
    ctaSec,
  ] = await Promise.all([
    getProducts({ featured: true, limit: 6 }),
    getBatches('open'),
    getSiteSettings(),
    getPageSection<HeroContent>('home', 'hero'),
    getPageSection<CommitmentContent>('home', 'commitments'),
    getPageSection<AboutContent>('home', 'about_block'),
    getPageSection<CtaFinalContent>('home', 'cta_final'),
  ]);

  // Fallbacks
  const hero: HeroContent = heroSec?.content || {
    badge: settings.heroBadge || 'Dịch vụ Order Hàng Nhật Uy Tín',
    headline: settings.heroTitle || 'Hàng Nhật Nội Địa Tuyển Chọn',
    subheadline:
      settings.heroDescription ||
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
  };

  const commitments: CommitmentContent = commitmentsSec?.content || {
    heading: 'Vì sao chọn chúng tôi',
    description: 'Tiêu chuẩn mua sắm minh bạch, chu đáo và an tâm tuyệt đối.',
    items: [
      {
        title: settings.commitment1Title || 'Chính Hãng 100%',
        description:
          settings.commitment1Desc ||
          'Mua trực tiếp tại các trung tâm thương mại và hiệu thuốc lớn tại Nhật Bản.',
        icon: 'shield',
      },
      {
        title: settings.commitment2Title || 'Bay Air Nhanh Chóng',
        description:
          settings.commitment2Desc ||
          'Hàng về đều đặn hàng tuần từ 5-7 ngày, bảo quản cẩn thận không lo móp méo.',
        icon: 'plane',
      },
      {
        title: settings.commitment3Title || 'Tỷ Giá Minh Bạch',
        description:
          settings.commitment3Desc ||
          'Báo giá trọn gói không phát sinh phụ phí ẩn, hoá đơn mua hàng rõ ràng.',
        icon: 'tag',
      },
    ],
  };

  const about: AboutContent = aboutSec?.content || {
    tagline: 'Về MISE JAPAN',
    title: 'Cầu nối mua sắm trực tiếp từ Nhật Bản về Việt Nam',
    paragraph1:
      'Chúng tôi sinh sống và làm việc trực tiếp tại Nhật Bản, chuyên săn lùng những sản phẩm nội địa chất lượng cao từ mỹ phẩm, thực phẩm chức năng đến đồ gia dụng hữu ích.',
    paragraph2:
      'Mỗi đơn hàng gửi gắm sự tỉ mỉ, đóng gói cẩn thận và kiểm tra kỹ lưỡng trước khi bay về tay bạn.',
    image_url:
      'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1000&q=80',
  };

  const cta: CtaFinalContent = ctaSec?.content || {
    title: 'Cần tìm sản phẩm bạn yêu thích?',
    description:
      'Gửi link hoặc hình ảnh sản phẩm từ Amazon JP, Rakuten, Yahoo Shopping để nhận báo giá nhanh trong 30 phút.',
    button_text: 'Gửi yêu cầu order ngay',
    button_link: '/dat-hang',
  };

  const gridColsMap: Record<number, string> = {
    1: 'md:grid-cols-1',
    2: 'md:grid-cols-2',
    3: 'md:grid-cols-3',
    4: 'md:grid-cols-4',
  };
  const commitmentsColsClass = gridColsMap[Math.min(commitments.items?.length || 3, 4)] || 'md:grid-cols-3';

  return (
    <div className="space-y-20 md:space-y-32">
      {/* 01. HERO SECTION */}
      <section className="relative pt-10 md:pt-20 pb-14 md:pb-24 border-b border-stone-200">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6">
              <div className="flex items-center gap-4">
                <span className="text-lg text-vermilion font-semibold">01</span>
                <div className="h-[1px] w-10 bg-stone-300" />
                <span className="label-caps text-ink-mute">{hero.badge}</span>
              </div>

              <h1 className="text-3xl sm:text-5xl md:text-6xl text-ink font-semibold leading-[1.15] tracking-tight">
                {hero.headline}
              </h1>

              <p className="text-ink-soft text-base md:text-lg font-light leading-relaxed max-w-xl">
                {hero.subheadline}
              </p>

              <div className="pt-4 flex flex-wrap items-center gap-4">
                <Link
                  href={hero.cta_primary_link || '/san-pham'}
                  className="px-6 py-3.5 bg-ink text-paper text-xs uppercase tracking-widest font-medium hover:bg-vermilion transition-colors"
                >
                  {hero.cta_primary_text || 'Khám phá sản phẩm'} →
                </Link>
                <Link
                  href={hero.cta_secondary_link || '/dat-hang'}
                  className="px-6 py-3.5 border border-stone-300 text-ink text-xs uppercase tracking-widest font-medium hover:border-ink transition-colors"
                >
                  {hero.cta_secondary_text || 'Yêu cầu món ngoài shop'}
                </Link>
              </div>

              {/* Stats & Trust */}
              <div className="pt-8 border-t border-stone-200/80 grid grid-cols-3 gap-4">
                {hero.stats?.map((s, idx) => (
                  <div key={idx} className="space-y-1">
                    <span className="text-xl md:text-2xl font-bold text-ink block">
                      {s.value}
                    </span>
                    <span className="text-[11px] text-ink-mute uppercase tracking-wider block">
                      {s.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Visual Image */}
            <div className="lg:col-span-5">
              <div className="relative aspect-[4/5] w-full border border-stone-200 bg-paper-warm overflow-hidden shadow-xs">
                <Image
                  src={about.image_url || 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1000&q=80'}
                  alt="Tokyo Japan Architecture"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover"
                />
                <div className="absolute bottom-4 right-4 bg-paper/90 backdrop-blur-xs px-3 py-1.5 border border-stone-200 text-[10px] tracking-widest uppercase">
                  Tokyo Shinjuku · 2026
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 02. ĐỢT GOM HÀNG ĐANG MỞ (OPEN BATCHES) */}
      <section className="max-w-[1200px] mx-auto px-6 md:px-10">
        <SectionHeading
          number="02"
          label="SCHEDULED BATCHES"
          title="Đợt Order Đang Mở Nhận Đơn"
          subtitle="Các chuyến hàng bay định kỳ 2 lần mỗi tháng. Hàng được mua trực tiếp tại trung tâm thương mại Ginza và hiệu thuốc Tokyo."
        />

        {openBatches.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {openBatches.map((batch) => (
              <BatchCard key={batch.id} batch={batch} />
            ))}
          </div>
        ) : (
          <div className="p-12 border border-dashed border-stone-300 text-center bg-paper-warm/50">
            <p className="font-serif-jp text-xl text-ink mb-2">
              Hiện tại chưa có đợt gom hàng mới
            </p>
            <p className="text-sm text-ink-mute max-w-md mx-auto">
              Chuyến bay tiếp theo đang được chuẩn bị. Bạn có thể nhắn tin trực tiếp với shop để gửi yêu cầu tìm sản phẩm riêng biệt.
            </p>
          </div>
        )}
      </section>

      {/* 03. SẢN PHẨM NỔI BẬT (FEATURED PRODUCTS) */}
      <section className="max-w-[1200px] mx-auto px-6 md:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <SectionHeading
            number="03"
            label="CURATED COLLECTION"
            title="Sản Phẩm Được Yêu Thích"
            subtitle="Những dòng chăm sóc da chuẩn salon và thực phẩm trà mộc được tuyển chọn nghiêm ngặt."
            className="mb-0"
          />
          <Link
            href="/san-pham"
            className="mt-6 md:mt-0 text-xs uppercase tracking-widest text-ink hover:text-vermilion font-medium transition-colors"
          >
            Xem toàn bộ {featuredProducts.length > 0 ? '60+' : ''} sản phẩm →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {featuredProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* 04. VỀ SHOP (ABOUT BLOCK) */}
      <section className="max-w-[1200px] mx-auto px-6 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center bg-paper-warm p-8 md:p-14 border border-stone-200">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center gap-3">
              <HankoStamp text="VỀ SHOP" size="sm" />
              <span className="text-xs uppercase tracking-widest text-ink-mute font-medium">
                {about.tagline}
              </span>
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-ink">
              {about.title}
            </h2>
            <p className="text-ink-soft text-sm md:text-base leading-relaxed">
              {about.paragraph1}
            </p>
            {about.paragraph2 && (
              <p className="text-ink-soft text-sm md:text-base leading-relaxed">
                {about.paragraph2}
              </p>
            )}
            <div className="pt-2">
              <Link
                href="/san-pham"
                className="text-xs uppercase tracking-wider font-semibold text-vermilion hover:underline"
              >
                Khám phá danh mục hàng tuyển chọn →
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5 relative aspect-[4/3] w-full border border-stone-200 bg-white overflow-hidden shadow-xs">
            <Image
              src={about.image_url || 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1000&q=80'}
              alt={about.title}
              fill
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* 05. TRIẾT LÝ DỊCH VỤ & CAM KẾT */}
      <section className="border-y border-stone-200 bg-paper-warm py-20">
        <div className="max-w-[1200px] mx-auto px-6 md:px-10">
          <SectionHeading
            number="05"
            label="OUR COMMITMENT"
            title={commitments.heading || 'Nguyên Tắc Của Chúng Tôi'}
            subtitle={commitments.description}
            centered
          />

          <div className={`grid grid-cols-1 ${commitmentsColsClass} gap-6 md:gap-8 pt-4`}>
            {commitments.items?.map((item, idx) => (
              <div key={idx} className="p-8 border border-stone-200 bg-paper space-y-3">
                <span className="text-2xl text-vermilion font-bold">
                  0{idx + 1}
                </span>
                <h3 className="text-lg text-ink font-semibold">{item.title}</h3>
                <p className="text-sm text-ink-soft leading-relaxed font-light">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 06. CTA FINAL */}
      <section className="max-w-[1200px] mx-auto px-6 md:px-10 pb-16">
        <div className="bg-ink text-paper p-8 md:p-14 text-center space-y-4">
          <h2 className="text-2xl md:text-3xl font-bold">{cta.title}</h2>
          <p className="text-stone-300 text-sm md:text-base max-w-xl mx-auto leading-relaxed">
            {cta.description}
          </p>
          <div className="pt-4">
            <Link
              href={cta.button_link || '/dat-hang'}
              className="inline-block px-8 py-3.5 bg-vermilion text-white text-xs uppercase tracking-widest font-semibold hover:bg-vermilion/90 transition-colors"
            >
              {cta.button_text || 'Gửi yêu cầu order ngay'} →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
