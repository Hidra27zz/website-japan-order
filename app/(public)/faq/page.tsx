import React from 'react';
import Link from 'next/link';
import { getFaqs } from '@/lib/queries/content';
import { FaqAccordion } from '@/components/public/FaqAccordion';
import { HankoStamp } from '@/components/public/HankoStamp';

export const metadata = {
  title: 'Câu Hỏi Thường Gặp (FAQ) | MISE JAPAN',
  description:
    'Giải đáp tất cả thắc mắc về nguồn gốc sản phẩm Nhật Bản, quy trình đặt hàng, phí ship bay air và thanh toán.',
};

export const revalidate = 60;

export default async function PublicFaqPage() {
  const faqs = await getFaqs();

  return (
    <div className="max-w-[1200px] mx-auto px-6 md:px-10 py-12 md:py-20">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-ink-mute uppercase tracking-wider mb-8">
        <Link href="/" className="hover:text-vermilion">
          Trang chủ
        </Link>
        <span>/</span>
        <span className="text-vermilion font-medium">Hỏi đáp thường gặp</span>
      </nav>

      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-4 mb-16">
        <div className="inline-flex items-center justify-center gap-3">
          <HankoStamp text="HỎI ĐÁP" size="sm" />
          <span className="text-xs uppercase tracking-widest text-ink-mute font-medium">
            Trung Tâm Hỗ Trợ Khách Hàng
          </span>
        </div>
        <h1 className="text-3xl md:text-4xl font-bold text-ink">
          Câu Hỏi Thường Gặp
        </h1>
        <p className="text-ink-soft text-sm md:text-base leading-relaxed">
          Tổng hợp giải đáp chi tiết về cam kết chính hãng, vận chuyển đường hàng không và chính sách bảo hành khi mua sắm tại MISE JAPAN.
        </p>
      </div>

      {/* Accordion Component */}
      <div className="max-w-3xl mx-auto">
        <FaqAccordion faqs={faqs} />

        {/* CTA Banner */}
        <div className="mt-16 p-8 bg-paper-warm border border-stone-200 text-center space-y-4">
          <h3 className="text-lg font-semibold text-ink">
            Bạn vẫn còn câu hỏi chưa được giải đáp?
          </h3>
          <p className="text-xs text-ink-soft max-w-md mx-auto">
            Đội ngũ tư vấn trực tiếp từ Nhật Bản sẵn sàng hỗ trợ bạn tìm kiếm món hàng yêu thích bất kỳ lúc nào.
          </p>
          <div className="flex justify-center gap-4 pt-2">
            <Link
              href="/dat-hang"
              className="px-6 py-2.5 bg-vermilion text-white text-xs uppercase tracking-wider font-semibold hover:bg-vermilion/90"
            >
              Yêu cầu báo giá món khác
            </Link>
            <a
              href="https://zalo.me/0901234567"
              target="_blank"
              rel="noreferrer"
              className="px-6 py-2.5 border border-stone-300 text-ink text-xs uppercase tracking-wider font-semibold hover:border-ink"
            >
              Nhắn tin Zalo ngay
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
