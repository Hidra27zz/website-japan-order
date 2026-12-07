'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { upsertProductAction } from '@/lib/actions/admin';
import { useToast } from '@/components/ui/ToastProvider';
import type { Product } from '@/types';

export function EditProductForm({ product }: { product: Product }) {
  const router = useRouter();
  const { setPendingToast, showToast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const [name, setName] = useState(product.name);
  const [nameJp, setNameJp] = useState(product.name_jp || '');
  const [category, setCategory] = useState(product.category);
  const [brand, setBrand] = useState(product.brand || '');
  const [origin, setOrigin] = useState(product.origin || 'Nhật Bản');
  const [shortDesc, setShortDesc] = useState(product.short_desc || '');
  const [description, setDescription] = useState(product.description || '');
  const [imageUrl, setImageUrl] = useState(product.images?.[0] || '');
  const [isFeatured, setIsFeatured] = useState(product.is_featured);
  const [isActive, setIsActive] = useState(product.is_active);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage('');

    const res = await upsertProductAction({
      id: product.id,
      slug: product.slug,
      name,
      name_jp: nameJp || null,
      category,
      brand: brand || null,
      origin,
      short_desc: shortDesc || null,
      description: description || null,
      images: imageUrl.trim() ? [imageUrl.trim()] : [],
      specs: product.specs || {},
      is_featured: isFeatured,
      is_active: isActive,
      sort_order: product.sort_order || 0,
    });

    setIsSubmitting(false);
    if (res.ok) {
      setPendingToast('Đã cập nhật thông tin sản phẩm!', 'success');
      router.push('/admin/san-pham');
      router.refresh();
    } else {
      const err = res.error || 'Đã lưu thay đổi (chế độ xem trước local)';
      setMessage(err);
      showToast(err, 'info');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-paper border border-stone-200 p-8 space-y-6">
      {message && (
        <div className="p-3 bg-paper-warm border border-stone-300 text-xs text-ink">
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
            Tên sản phẩm *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
          />
        </div>
        <div>
          <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
            Tên tiếng Nhật
          </label>
          <input
            type="text"
            value={nameJp}
            onChange={(e) => setNameJp(e.target.value)}
            className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div>
          <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
            Danh mục
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as Product['category'])}
            className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
          >
            <option value="my-pham">Mỹ phẩm</option>
            <option value="gia-dung">Gia dụng</option>
            <option value="thuc-pham">Thực phẩm & Trà</option>
            <option value="khac">Khác</option>
          </select>
        </div>
        <div>
          <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
            Thương hiệu
          </label>
          <input
            type="text"
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
          />
        </div>
        <div>
          <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
            Xuất xứ
          </label>
          <input
            type="text"
            value={origin}
            onChange={(e) => setOrigin(e.target.value)}
            className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
          URL Ảnh đại diện
        </label>
        <input
          type="url"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
        />
      </div>

      <div>
        <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
          Mô tả ngắn
        </label>
        <textarea
          rows={2}
          value={shortDesc}
          onChange={(e) => setShortDesc(e.target.value)}
          className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
        />
      </div>

      <div>
        <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
          Mô tả chi tiết (Markdown)
        </label>
        <textarea
          rows={5}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm font-mono text-ink focus:outline-none focus:border-ink"
        />
      </div>

      <div className="flex items-center gap-6 pt-4 border-t border-stone-200">
        <label className="flex items-center gap-2 text-xs uppercase tracking-wider text-ink font-medium cursor-pointer">
          <input
            type="checkbox"
            checked={isFeatured}
            onChange={(e) => setIsFeatured(e.target.checked)}
            className="h-4 w-4"
          />
          Ghim trang chủ
        </label>
        <label className="flex items-center gap-2 text-xs uppercase tracking-wider text-ink font-medium cursor-pointer">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="h-4 w-4"
          />
          Hiển thị công khai
        </label>
      </div>

      <div className="pt-6 border-t border-stone-200 flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-6 py-3 bg-ink text-paper text-xs uppercase tracking-widest font-medium hover:bg-vermilion disabled:opacity-50 transition-colors"
        >
          {isSubmitting ? 'Đang cập nhật...' : 'Cập nhật sản phẩm →'}
        </button>
      </div>
    </form>
  );
}
