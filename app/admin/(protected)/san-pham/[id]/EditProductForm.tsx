'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { upsertProductAction, deleteProductAction } from '@/lib/actions/admin';
import { useToast } from '@/components/ui/ToastProvider';
import type { Product } from '@/types';

export function EditProductForm({ product }: { product: Product }) {
  const router = useRouter();
  const { setPendingToast, showToast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [name, setName] = useState(product.name);
  const [slug, setSlug] = useState(product.slug);
  const [nameJp, setNameJp] = useState(product.name_jp || '');
  const [category, setCategory] = useState(product.category);
  const [brand, setBrand] = useState(product.brand || '');
  const [origin, setOrigin] = useState(product.origin || 'Nhật Bản');
  const [shortDesc, setShortDesc] = useState(product.short_desc || '');
  const [description, setDescription] = useState(product.description || '');
  const [imageUrl, setImageUrl] = useState(product.images?.[0] || '');
  const [sortOrder, setSortOrder] = useState(String(product.sort_order ?? 0));
  const [isFeatured, setIsFeatured] = useState(product.is_featured);
  const [isActive, setIsActive] = useState(product.is_active);

  const initialSpecEntries = Object.entries(product.specs || {}).map(([key, value]) => ({
    key,
    value: String(value ?? ''),
  }));
  const [specs, setSpecs] = useState<{ key: string; value: string }[]>(
    initialSpecEntries.length > 0 ? initialSpecEntries : [{ key: 'Xuất xứ', value: 'Nội địa Nhật Bản' }]
  );

  const handleAddSpec = () => setSpecs((prev) => [...prev, { key: '', value: '' }]);
  const handleRemoveSpec = (index: number) =>
    setSpecs((prev) => prev.filter((_, i) => i !== index));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg('');

    const specsObj: Record<string, string> = {};
    specs.forEach((s) => {
      if (s.key.trim()) specsObj[s.key.trim()] = s.value.trim();
    });

    const extraImages = (product.images || []).slice(1);
    const images = imageUrl.trim() ? [imageUrl.trim(), ...extraImages] : extraImages;

    const res = await upsertProductAction({
      id: product.id,
      slug: slug.trim() || product.slug,
      name: name.trim(),
      name_jp: nameJp.trim() || null,
      category,
      brand: brand.trim() || null,
      origin: origin.trim() || 'Nhật Bản',
      short_desc: shortDesc.trim() || null,
      description: description.trim() || null,
      images,
      specs: specsObj,
      is_featured: isFeatured,
      is_active: isActive,
      sort_order: parseInt(sortOrder, 10) || 0,
    });

    setIsSubmitting(false);
    if (res.ok) {
      setPendingToast('Đã cập nhật thông tin sản phẩm!', 'success');
      router.refresh();
      router.push('/admin/san-pham');
    } else {
      const err = res.error || 'Không thể lưu thay đổi sản phẩm.';
      setErrorMsg(err);
      showToast(err, 'error');
    }
  };

  const handleDelete = async () => {
    if (!confirm(`Bạn có chắc muốn xoá sản phẩm "${product.name}"?`)) return;
    setIsDeleting(true);
    setErrorMsg('');
    const res = await deleteProductAction(product.id);
    setIsDeleting(false);

    if (res.ok) {
      setPendingToast('Đã xoá sản phẩm.', 'info');
      router.refresh();
      router.push('/admin/san-pham');
    } else {
      const err = res.error || 'Không thể xoá sản phẩm.';
      setErrorMsg(err);
      showToast(err, 'error');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-paper border border-stone-200 p-8 space-y-6">
      {errorMsg && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
          {errorMsg}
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
        <div className="sm:col-span-2">
          <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
            Đường dẫn (Slug)
          </label>
          <input
            type="text"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm font-mono text-ink focus:outline-none focus:border-ink"
          />
        </div>
        <div>
          <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
            Thứ tự ưu tiên
          </label>
          <input
            type="number"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm font-mono text-ink focus:outline-none focus:border-ink"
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
          placeholder="https://images.unsplash.com/..."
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

      {/* Bảng thông số specs */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <label className="label-caps text-ink">BẢNG THÔNG SỐ (SPECS)</label>
          <button
            type="button"
            onClick={handleAddSpec}
            className="text-xs uppercase tracking-wider text-vermilion hover:underline font-medium"
          >
            + Thêm thuộc tính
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

      <div className="pt-6 border-t border-stone-200 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={handleDelete}
          disabled={isDeleting || isSubmitting}
          className="px-4 py-2.5 border border-rose-300 text-rose-700 text-xs uppercase tracking-widest font-medium hover:bg-rose-50 disabled:opacity-50 transition-colors"
        >
          {isDeleting ? 'Đang xoá...' : 'Xoá sản phẩm'}
        </button>

        <button
          type="submit"
          disabled={isSubmitting || isDeleting}
          className="px-6 py-3 bg-ink text-paper text-xs uppercase tracking-widest font-medium hover:bg-vermilion disabled:opacity-50 transition-colors"
        >
          {isSubmitting ? 'Đang cập nhật...' : 'Cập nhật sản phẩm →'}
        </button>
      </div>
    </form>
  );
}
