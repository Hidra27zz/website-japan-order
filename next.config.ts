import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },

  // ─── Images ───────────────────────────────────────────────────────────────
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
    // avif trước webp để có file size nhỏ hơn trên browser hỗ trợ
    formats: ['image/avif', 'image/webp'],
    // Device sizes phù hợp mobile VN (nhiều máy 360-414px)
    deviceSizes: [360, 414, 640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256],
    // Tắt blur placeholder mặc định (tránh layout shift)
    minimumCacheTTL: 86400, // 24h cache ảnh đã optimize
  },

  // ─── Redirects chống 404 các đường dẫn cũ ─────────────────────────────────
  async redirects() {
    return [
      {
        source: '/tra-cuu',
        destination: '/tra-cuu-don',
        permanent: true,
      },
    ];
  },

  // ─── Headers bảo mật & cache cho Vercel ───────────────────────────────────
  async headers() {
    return [
      {
        // Cache font tự host từ next/font (1 năm immutable)
        source: '/_next/static/media/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        // Static assets (JS/CSS chunks)
        source: '/_next/static/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        // Security headers cho tất cả routes
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ];
  },

  // ─── Compiler optimizations ───────────────────────────────────────────────
  compiler: {
    // Xóa console.log trên production
    removeConsole: process.env.NODE_ENV === 'production'
      ? { exclude: ['error', 'warn'] }
      : false,
  },

  // ─── Experimental (Next 15) ───────────────────────────────────────────────
  experimental: {
    // Tắt cache tạm ở client router cho dynamic pages để Admin/Public luôn thấy dữ liệu mới ngay sau khi lưu
    staleTimes: {
      dynamic: 0,
      static: 30,
    },
    // Optimize package imports — giảm bundle size
    optimizePackageImports: [
      'react-icons',
      'lucide-react',
      '@heroicons/react',
    ],
  },
};

export default nextConfig;
