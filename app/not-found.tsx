import Link from 'next/link';
import { HankoStamp } from '@/components/public/HankoStamp';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-6 py-24 bg-paper text-ink">
      <div className="max-w-md w-full text-center space-y-6 border border-stone-200 p-10 bg-paper-warm/40">
        <HankoStamp text="404" size="md" />
        <div className="space-y-2">
          <p className="label-caps text-vermilion">404 — KHÔNG TÌM THẤY TRANG</p>
          <h1 className="font-serif-jp text-3xl font-medium text-ink">
            Trang này không tồn tại
          </h1>
          <p className="text-sm text-ink-soft font-light leading-relaxed">
            Đường dẫn bạn truy cập có thể đã bị thay đổi hoặc sản phẩm đã ngừng kinh doanh.
          </p>
        </div>
        <div className="pt-4 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="px-5 py-2.5 bg-ink text-paper text-xs uppercase tracking-widest font-medium hover:bg-vermilion transition-colors"
          >
            Về trang chủ
          </Link>
          <Link
            href="/san-pham"
            className="px-5 py-2.5 border border-stone-300 text-ink text-xs uppercase tracking-widest font-medium hover:border-ink transition-colors"
          >
            Xem sản phẩm
          </Link>
        </div>
      </div>
    </div>
  );
}
