import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'みせ — Hàng Nhật Chọn Lọc & Đợt Order Định Kỳ',
  description:
    'Website giới thiệu sản phẩm nội địa Nhật Bản (mỹ phẩm, đồ gia dụng, thực phẩm Uji) và các đợt order hàng xách tay chính hãng.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@400;500;600&family=Zen+Kaku+Gothic+New:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen selection:bg-vermilion selection:text-paper font-sans-jp">
        {children}
      </body>
    </html>
  );
}
