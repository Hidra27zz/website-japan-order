import type { Metadata } from 'next';
import { Be_Vietnam_Pro } from 'next/font/google';
import { ToastProvider } from '@/components/ui/ToastProvider';
import './globals.css';

// Font được thiết kế riêng cho tiếng Việt — hỗ trợ toàn bộ dấu câu (ngã, huyền, sắc, nặng, hỏi)
// Dùng next/font/google để self-host, đảm bảo subset vietnamese U+1EA0-U+1EF9 load đúng
const beVietnamPro = Be_Vietnam_Pro({
  subsets: ['vietnamese', 'latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  style: ['normal', 'italic'],
  variable: '--font-sans',
  display: 'swap',
  preload: true,
});

export const metadata: Metadata = {
  title: 'MISE JAPAN — Hàng Nhật Nội Địa & Gom Order Xách Tay',
  description:
    'Website giới thiệu sản phẩm nội địa Nhật Bản (mỹ phẩm, đồ gia dụng, thực phẩm Uji) và các đợt gom order hàng xách tay chính hãng 100%.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" className={beVietnamPro.variable}>
      <body className="min-h-screen selection:bg-vermilion selection:text-paper font-sans">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
