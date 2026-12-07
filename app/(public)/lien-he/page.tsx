import React from 'react';
import { SectionHeading } from '@/components/public/SectionHeading';
import { HankoStamp } from '@/components/public/HankoStamp';

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  const { success, error } = await searchParams;

  return (
    <div className="max-w-[1200px] mx-auto px-5 sm:px-6 md:px-10 py-12 md:py-16">
      <SectionHeading
        number="02"
        label="CONTACT & SUPPORT"
        title="Liên Hệ & Yêu Cầu Tìm Hàng"
        subtitle="Nếu bạn đang tìm một sản phẩm nội địa Nhật hiếm hoặc cần tư vấn lộ trình order, hãy để lại tin nhắn cho chúng tôi."
      />

      {success === 'true' && (
        <div className="mt-6 p-4 border-l-2 border-ink bg-paper-warm text-ink text-xs sm:text-sm">
          Đã gửi thông điệp thành công. Shop sẽ kiểm tra và phản hồi bạn qua SĐT/Zalo trong thời gian sớm nhất.
        </div>
      )}

      {error === 'true' && (
        <div className="mt-6 p-4 border-l-2 border-vermilion bg-vermilion-bg/40 text-vermilion text-xs sm:text-sm">
          Có lỗi xảy ra khi gửi tin nhắn. Vui lòng thử lại hoặc liên hệ trực tiếp qua Hotline/Zalo.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-6">
        {/* Form liên hệ */}
        <div className="lg:col-span-7 bg-paper border border-stone-200 p-8 space-y-6">
          <h3 className="font-serif-jp text-xl text-ink font-medium">
            Gửi Tin Nhắn Cho Shop
          </h3>

          <form action="/api/contact" method="POST" className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
                Họ và tên *
              </label>
              <input
                type="text"
                name="name"
                required
                placeholder="Tên của bạn"
                className="w-full bg-paper-warm border border-stone-300 px-4 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
                  Số điện thoại / Zalo *
                </label>
                <input
                  type="tel"
                  name="phone"
                  required
                  placeholder="0901234567"
                  className="w-full bg-paper-warm border border-stone-300 px-4 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  placeholder="name@example.com"
                  className="w-full bg-paper-warm border border-stone-300 px-4 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
                Nội dung yêu cầu hoặc link sản phẩm Nhật cần tìm *
              </label>
              <textarea
                name="content"
                rows={5}
                required
                placeholder="Mô tả tên sản phẩm, hãng sản xuất, hoặc dán link/ảnh sản phẩm tại Nhật..."
                className="w-full bg-paper-warm border border-stone-300 px-4 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
              />
            </div>

            <button
              type="submit"
              className="px-6 py-3.5 bg-ink text-paper text-xs uppercase tracking-widest font-medium hover:bg-vermilion transition-colors"
            >
              Gửi thông điệp →
            </button>
          </form>
        </div>

        {/* Thông tin trực tiếp */}
        <div className="lg:col-span-5 space-y-8">
          <div className="bg-paper-warm p-8 border border-stone-200 space-y-6">
            <div className="flex items-center gap-3">
              <HankoStamp text="LIÊN HỆ" size="sm" />
              <h4 className="label-caps text-ink">KÊNH KẾT NỐI TRỰC TIẾP</h4>
            </div>

            <div className="space-y-4 text-xs text-ink-soft">
              <div>
                <span className="block text-ink-mute uppercase tracking-wider mb-1">
                  Hotline & Zalo cá nhân
                </span>
                <p className="font-mono text-base font-semibold text-ink">0901 234 567</p>
                <p className="text-[11px] text-ink-mute mt-0.5">Phản hồi 8:00 - 22:00 hàng ngày</p>
              </div>

              <div>
                <span className="block text-ink-mute uppercase tracking-wider mb-1">
                  Kho nhận hàng tại TP.HCM
                </span>
                <p className="text-ink font-medium">
                  Khu vực Quận 1 & Bình Thạnh, TP. Hồ Chí Minh
                </p>
                <p className="text-[11px] text-ink-mute mt-0.5">
                  Khách có thể qua nhận trực tiếp hoặc book Grab/GHTK
                </p>
              </div>

              <div>
                <span className="block text-ink-mute uppercase tracking-wider mb-1">
                  Hỗ trợ nhanh tại website
                </span>
                <p className="text-ink">
                  Bạn có thể bấm vào biểu tượng <strong>"Chat hỗ trợ"</strong> ở góc dưới bên phải màn hình để nhắn tin trực tiếp với shop.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
