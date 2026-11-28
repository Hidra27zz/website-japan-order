import type { Metadata } from 'next';
import './globals.css';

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
    <html lang="vi">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400;1,600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen selection:bg-vermilion selection:text-paper font-sans">
        {children}
      </body>
    </html>
  );
}
