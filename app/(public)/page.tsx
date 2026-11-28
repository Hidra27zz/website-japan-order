import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { getProducts, getBatches } from '@/lib/queries';
import { SectionHeading } from '@/components/public/SectionHeading';
import { ProductCard } from '@/components/public/ProductCard';
import { BatchCard } from '@/components/public/BatchCard';
import { HankoStamp } from '@/components/public/HankoStamp';

export const revalidate = 60;

export default async function HomePage() {
  const [featuredProducts, openBatches] = await Promise.all([
    getProducts({ featured: true, limit: 6 }),
    getBatches('open'),
  ]);

  return (
    <div className="space-y-28 md:space-y-36">
      {/* 01. HERO SECTION */}
      <section className="relative pt-12 md:pt-20 pb-16 md:pb-24 border-b border-stone-200">
        <div className="max-w-[1200px] mx-auto px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6">
              <div className="flex items-center gap-4">
                <span className="font-serif-jp text-lg text-vermilion">01</span>
                <div className="h-[1px] w-10 bg-stone-300" />
                <span className="label-caps text-ink-mute">
                  TOKYO · KYOTO · SAIGON
                </span>
              </div>

              <h1 className="font-serif-jp text-4xl sm:text-5xl md:text-6xl text-ink font-medium leading-[1.15] tracking-tight">
                Hàng Nhật chọn lọc,
                <br />
                gửi trọn tâm tình.
              </h1>

              <p className="text-ink-soft text-base md:text-lg font-light leading-relaxed max-w-xl">
                Không ồn ào thương mại. Chúng tôi chỉ gom mua những món đồ mỹ phẩm dưỡng da, trà vụ mới Uji và gia dụng thủ công được người Nhật tin dùng mỗi ngày.
              </p>

              <div className="pt-4 flex flex-wrap items-center gap-4">
                <Link
                  href="/dot-order"
                  className="px-6 py-3.5 bg-ink text-paper text-xs uppercase tracking-widest font-medium hover:bg-vermilion transition-colors"
                >
                  Xem đợt gom đang mở →
                </Link>
                <Link
                  href="/san-pham"
                  className="px-6 py-3.5 border border-stone-300 text-ink text-xs uppercase tracking-widest font-medium hover:border-ink transition-colors"
                >
                  Khám phá sản phẩm
                </Link>
              </div>

              {/* Japanese subtle proverb */}
              <div className="pt-8 border-t border-stone-200/80 flex items-center gap-4">
                <HankoStamp text="一期" size="sm" />
                <p className="text-xs text-ink-mute font-serif-jp italic">
                  「一期一会」— Nhất kỳ nhất hội: Mỗi chuyến bay, mỗi lần gom hàng đều là một cơ duyên trân quý.
                </p>
              </div>
            </div>

            {/* Right Visual Image */}
            <div className="lg:col-span-5">
              <div className="relative aspect-[4/5] w-full border border-stone-200 bg-paper-warm overflow-hidden shadow-xs">
                <Image
                  src="https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1000&q=80"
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

      {/* 04. TRIẾT LÝ DỊCH VỤ & CAM KẾT */}
      <section className="border-y border-stone-200 bg-paper-warm py-20">
        <div className="max-w-[1200px] mx-auto px-6 md:px-10">
          <SectionHeading
            number="04"
            label="OUR COMMITMENT"
            title="Nguyên Tắc Của Chúng Tôi"
            centered
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-4">
            <div className="p-8 border border-stone-200 bg-paper space-y-3">
              <span className="font-serif-jp text-2xl text-vermilion">壱</span>
              <h3 className="font-serif-jp text-lg text-ink font-medium">
                100% Nội Địa Nhật Bản
              </h3>
              <p className="text-sm text-ink-soft leading-relaxed font-light">
                Chỉ mua tại các chuỗi nhà thuốc Matsukiyo, Don Quijote, Takashimaya và trực tiếp xưởng trà Kyoto. Có hóa đơn rõ ràng.
              </p>
            </div>

            <div className="p-8 border border-stone-200 bg-paper space-y-3">
              <span className="font-serif-jp text-2xl text-vermilion">弐</span>
              <h3 className="font-serif-jp text-lg text-ink font-medium">
                Bay Thẳng Đường Hàng Không
              </h3>
              <p className="text-sm text-ink-soft leading-relaxed font-light">
                Không gom container đi biển nhiều tháng gây ảnh hưởng chất lượng mỹ phẩm. Hàng bay thẳng về Việt Nam sau 5–7 ngày.
              </p>
            </div>

            <div className="p-8 border border-stone-200 bg-paper space-y-3">
              <span className="font-serif-jp text-2xl text-vermilion">参</span>
              <h3 className="font-serif-jp text-lg text-ink font-medium">
                Hỗ Trợ 1:1 Tận Tâm
              </h3>
              <p className="text-sm text-ink-soft leading-relaxed font-light">
                Tư vấn chọn sản phẩm phù hợp loại da, nhận tìm hàng độc quyền theo hình ảnh và trả lời trực tiếp qua chatbox.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
