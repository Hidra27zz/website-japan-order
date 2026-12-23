'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { upsertProductAction } from '@/lib/actions/admin';
import Link from 'next/link';
import { useToast } from '@/components/ui/ToastProvider';

export default function AdminNewProductPage() {
  const router = useRouter();
  const { setPendingToast, showToast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [nameJp, setNameJp] = useState('');
  const [category, setCategory] = useState<'my-pham' | 'gia-dung' | 'thuc-pham' | 'khac'>('my-pham');
  const [brand, setBrand] = useState('');
  const [origin, setOrigin] = useState('Nhật Bản');
  const [shortDesc, setShortDesc] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isActive, setIsActive] = useState(true);

  // Key-value specs
  const [specs, setSpecs] = useState<{ key: string; value: string }[]>([
    { key: 'Dung tích', value: '' },
    { key: 'Xuất xứ', value: 'Nội địa Nhật Bản' },
  ]);

  const handleAddSpec = () => {
    setSpecs((prev) => [...prev, { key: '', value: '' }]);
  };

  const handleRemoveSpec = (index: number) => {
    setSpecs((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg('');

    const specsObj: Record<string, string> = {};
    specs.forEach((s) => {
      if (s.key.trim()) specsObj[s.key.trim()] = s.value.trim();
    });

    const res = await upsertProductAction({
      name,
      slug: slug || undefined,
      name_jp: nameJp || null,
      category,
      brand: brand || null,
      origin: origin || 'Nhật Bản',
      short_desc: shortDesc || null,
      description: description || null,
      images: imageUrl.trim() ? [imageUrl.trim()] : [],
      specs: specsObj,
      is_featured: isFeatured,
      is_active: isActive,
      sort_order: 0,
    });

    setIsSubmitting(false);

    if (res.ok) {
      setPendingToast('Đã thêm sản phẩm mới thành công!', 'success');
      router.refresh();
      router.push('/admin/san-pham');
    } else {
      const err = res.error || 'Lỗi khi lưu sản phẩm';
      setErrorMsg(err);
      showToast(err, 'error');
    }
  };

  return (
    <div className="max-w-4xl space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <span className="label-caps text-ink-mute">PRODUCT CREATOR</span>
          <h1 className="font-serif-jp text-3xl font-medium text-ink mt-1">
            Thêm Sản Phẩm Mới
          </h1>
        </div>
        <Link
          href="/admin/san-pham"
          className="text-xs uppercase tracking-widest text-ink-mute hover:text-ink"
        >
          ← Quay lại
        </Link>
      </div>

      {errorMsg && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 text-xs">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-paper border border-stone-200 p-8 space-y-6">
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
              placeholder="Ví dụ: Tinh chất dưỡng da SK-II"
              className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
              Tên gốc / Tên tiếng Nhật (nếu có)
            </label>
            <input
              type="text"
              value={nameJp}
              onChange={(e) => setNameJp(e.target.value)}
              placeholder="SK-II Facial Treatment Essence..."
              className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div>
            <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
              Danh mục *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as any)}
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
              placeholder="Shiseido, Tiger, Hario..."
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
            URL Ảnh đại diện (Supabase Storage hoặc liên kết online)
          </label>
          <input
            type="url"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="https://images.unsplash.com/..."
            className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
          />
        </div>

        <div>
          <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
            Mô tả ngắn (Hiển thị thẻ card)
          </label>
          <textarea
            rows={2}
            value={shortDesc}
            onChange={(e) => setShortDesc(e.target.value)}
            placeholder="Tóm tắt 1-2 câu về công dụng..."
            className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
          />
        </div>

        <div>
          <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
            Mô tả chi tiết & Hướng dẫn (Hỗ trợ Markdown)
          </label>
          <textarea
            rows={6}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="## Công dụng&#10;- Bổ sung dưỡng chất...&#10;## Cách dùng..."
            className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-ink font-mono text-xs"
          />
        </div>

        {/* Thông số specs */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <label className="label-caps text-ink">BẢNG THÔNG SỐ (SPECS)</label>
            <button
              type="button"
              onClick={handleAddSpec}
              className="text-xs uppercase tracking-wider text-vermilion hover:underline font-medium"
            >
              + Thêm dòng thuộc tính
            </button>
          </div>
          <div className="space-y-2">
            {specs.map((s, index) => (
              <div key={index} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Tên thuộc tính (Dung tích, HSD...)"
                  value={s.key}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSpecs((prev) =>
                      prev.map((item, i) => (i === index ? { ...item, key: val } : item))
                    );
                  }}
                  className="w-1/3 bg-paper-warm border border-stone-300 px-3 py-1.5 text-xs text-ink"
                />
                <input
                  type="text"
                  placeholder="Giá trị"
                  value={s.value}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSpecs((prev) =>
                      prev.map((item, i) => (i === index ? { ...item, value: val } : item))
                    );
                  }}
                  className="flex-1 bg-paper-warm border border-stone-300 px-3 py-1.5 text-xs text-ink"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveSpec(index)}
                  className="px-2 text-ink-mute hover:text-rose-600 text-xs"
                >
                  Xoá
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-6 pt-4 border-t border-stone-200">
          <label className="flex items-center gap-2 text-xs uppercase tracking-wider text-ink font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="h-4 w-4"
            />
            Ghim trang chủ (Featured)
          </label>

          <label className="flex items-center gap-2 text-xs uppercase tracking-wider text-ink font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4"
            />
            Hiển thị công khai (Active)
          </label>
        </div>

        <div className="pt-6 border-t border-stone-200 flex justify-end gap-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-3 bg-ink text-paper text-xs uppercase tracking-widest font-medium hover:bg-vermilion disabled:opacity-50 transition-colors"
          >
            {isSubmitting ? 'Đang lưu...' : 'Lưu sản phẩm mới →'}
          </button>
        </div>
      </form>
    </div>
  );
}
