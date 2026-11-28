import React from 'react';
import Link from 'next/link';
import { HankoStamp } from './HankoStamp';

export function Footer() {
  return (
    <footer className="bg-paper-warm border-t border-stone-200 pt-16 pb-12 mt-28">
      <div className="max-w-[1200px] mx-auto px-6 md:px-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 pb-16 border-b border-stone-200">
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <HankoStamp text="CHÍNH HÃNG" size="sm" />
              <span className="text-xl font-bold tracking-tight text-ink font-sans">
                MISE JAPAN — Hàng Nhật Nội Địa
              </span>
            </div>
            <p className="text-ink-soft text-sm leading-relaxed max-w-md font-light">
              Tuyển chọn các sản phẩm làm đẹp, đồ gia dụng và thực phẩm chất lượng cao trực tiếp từ các cửa hàng, hiệu thuốc và xưởng thủ công truyền thống tại Nhật Bản.
            </p>
            <p className="text-xs text-ink-mute tracking-wider uppercase pt-2">
              Bay xách tay trực tiếp Tokyo & Kyoto — TP. Hồ Chí Minh
            </p>
          </div>

          <div>
            <h4 className="label-caps text-ink mb-4">Danh mục & Tra cứu</h4>
            <ul className="space-y-2.5 text-sm text-ink-soft">
              <li>
                <Link href="/san-pham?category=my-pham" className="hover:text-vermilion transition-colors">
                  Mỹ phẩm & Chăm sóc da
                </Link>
              </li>
              <li>
                <Link href="/san-pham?category=gia-dung" className="hover:text-vermilion transition-colors">
                  Gia dụng & Nhà bếp tối giản
                </Link>
              </li>
              <li>
                <Link href="/san-pham?category=thuc-pham" className="hover:text-vermilion transition-colors">
                  Matcha & Thực phẩm Uji
                </Link>
              </li>
              <li>
                <Link href="/dot-order" className="hover:text-vermilion transition-colors">
                  Lịch các đợt order
                </Link>
              </li>
              <li>
                <Link href="/tra-cuu-don" className="text-vermilion font-medium hover:underline">
                  Tra cứu tiến độ đơn hàng
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="label-caps text-ink mb-4">Tài khoản & Hỗ trợ</h4>
            <ul className="space-y-2.5 text-sm text-ink-soft">
              <li>
                <Link href="/dang-nhap" className="hover:text-vermilion transition-colors">
                  Đăng nhập tài khoản
                </Link>
              </li>
              <li>
                <Link href="/dang-nhap" className="hover:text-vermilion transition-colors">
                  Tạo tài khoản thành viên mới
                </Link>
              </li>
              <li>
                <Link href="/tra-cuu-don" className="hover:text-vermilion transition-colors">
                  Kiểm tra tiến độ đơn hàng
                </Link>
              </li>
              <li className="pt-2 border-t border-stone-200/60">
                <a
                  href="https://zalo.me/0901234567"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-vermilion font-medium underline block text-xs"
                >
                  Hotline/Zalo: 0901 234 567 ↗
                </a>
              </li>
              <li className="text-xs text-ink-mute">
                Tư vấn trực tiếp 8:00 – 22:00 hàng ngày
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col md:flex-row items-center justify-between text-xs text-ink-mute gap-4">
          <p>© {new Date().getFullYear()} MISE Japan Goods — Hàng xách tay chính hãng.</p>
          <p className="tracking-widest uppercase">Tokyo · Osaka · Kyoto · Saigon</p>
        </div>
      </div>
    </footer>
  );
}
