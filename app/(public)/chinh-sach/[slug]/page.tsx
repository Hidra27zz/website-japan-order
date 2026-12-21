import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPolicyBySlug, getPolicies } from '@/lib/queries/content';
import { HankoStamp } from '@/components/public/HankoStamp';

export const revalidate = 0;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const policy = await getPolicyBySlug(slug);
  if (!policy) return { title: 'Không tìm thấy chính sách' };
  return {
    title: `${policy.title} | MISE JAPAN`,
    description: `Chi tiết về ${policy.title.toLowerCase()} tại dịch vụ mua hàng Nhật Bản MISE JAPAN`,
  };
}

export default async function PolicyDetailPage({ params }: Props) {
  const { slug } = await params;
  const [policy, allPolicies] = await Promise.all([
    getPolicyBySlug(slug),
    getPolicies(false),
  ]);

  if (!policy || !policy.is_active) {
    notFound();
  }

  return (
    <div className="max-w-[1200px] mx-auto px-6 md:px-10 py-12 md:py-20">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-ink-mute uppercase tracking-wider mb-8">
        <Link href="/" className="hover:text-vermilion">
          Trang chủ
        </Link>
        <span>/</span>
        <span className="text-ink font-medium">Chính sách</span>
        <span>/</span>
        <span className="text-vermilion font-medium">{policy.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left sidebar nav */}
        <div className="lg:col-span-4 space-y-6">
          <div className="p-6 bg-paper-warm border border-stone-200">
            <div className="flex items-center gap-3 mb-4">
              <HankoStamp text="CHÍNH SÁCH" size="sm" />
              <h3 className="font-semibold text-sm uppercase tracking-wider text-ink">
                Danh Mục Chính Sách
              </h3>
            </div>
            <ul className="space-y-2 text-sm">
              {allPolicies.map((p) => {
                const isActive = p.slug === slug;
                return (
                  <li key={p.id}>
                    <Link
                      href={`/chinh-sach/${p.slug}`}
                      className={`block px-3 py-2 transition-all ${
                        isActive
                          ? 'bg-vermilion text-white font-semibold shadow-xs'
                          : 'text-ink-soft hover:text-ink hover:bg-stone-100'
                      }`}
                    >
                      {p.title}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="mt-8 pt-6 border-t border-stone-200 text-xs text-ink-mute space-y-2">
              <p className="font-semibold text-ink uppercase tracking-wider">
                Cần hỗ trợ trực tiếp?
              </p>
              <p>Hotline/Zalo: 0901 234 567</p>
              <p>Tư vấn nhiệt tình từ 8:00 – 22:00 mỗi ngày.</p>
            </div>
          </div>
        </div>

        {/* Right Content */}
        <div className="lg:col-span-8 bg-white p-8 md:p-12 border border-stone-200">
          <h1 className="text-2xl md:text-3xl font-bold text-ink mb-6 pb-6 border-b border-stone-100">
            {policy.title}
          </h1>

          <div className="prose prose-stone max-w-none text-ink-soft text-sm md:text-base leading-relaxed space-y-4 whitespace-pre-line">
            {policy.content_markdown}
          </div>

          <div className="mt-12 pt-8 border-t border-stone-100 flex flex-wrap items-center justify-between gap-4 text-xs text-ink-mute">
            <span>Cập nhật gần nhất: {new Date(policy.updated_at).toLocaleDateString('vi-VN')}</span>
            <Link href="/dat-hang" className="text-vermilion font-semibold hover:underline">
              Đặt hàng ngay →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
