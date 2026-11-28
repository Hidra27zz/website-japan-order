'use client';

import React, { useState, useTransition } from 'react';
import { updateSiteSettingsAction } from '@/lib/actions/settings';
import type { SiteSettings } from '@/lib/settings';

export function SettingsForm({ initialSettings }: { initialSettings: SiteSettings }) {
  const [activeTab, setActiveTab] = useState<'store' | 'home' | 'payment'>('store');
  const [isPending, startTransition] = useTransition();
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');

    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const res = await updateSiteSettingsAction(formData);
      if (res.ok) {
        setSuccessMsg('Đã lưu cấu hình và cập nhật nội dung trang khách hàng thành công!');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setErrorMsg(res.error || 'Có lỗi xảy ra khi lưu.');
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-medium flex items-center gap-2">
          <span>✓</span>
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 bg-rose-50 border border-rose-300 text-rose-800 text-xs font-medium flex items-center gap-2">
          <span>⚠️</span>
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-stone-200 bg-paper">
        <button
          type="button"
          onClick={() => setActiveTab('store')}
          className={`py-3 px-5 text-xs uppercase tracking-wider font-semibold border-b-2 transition-colors ${
            activeTab === 'store'
              ? 'border-ink text-ink bg-paper-warm/50'
              : 'border-transparent text-ink-mute hover:text-ink'
          }`}
        >
          1. Thông tin Cửa hàng & Liên hệ
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('home')}
          className={`py-3 px-5 text-xs uppercase tracking-wider font-semibold border-b-2 transition-colors ${
            activeTab === 'home'
              ? 'border-ink text-ink bg-paper-warm/50'
              : 'border-transparent text-ink-mute hover:text-ink'
          }`}
        >
          2. Nội dung Trang chủ (Khách xem)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('payment')}
          className={`py-3 px-5 text-xs uppercase tracking-wider font-semibold border-b-2 transition-colors ${
            activeTab === 'payment'
              ? 'border-ink text-ink bg-paper-warm/50'
              : 'border-transparent text-ink-mute hover:text-ink'
          }`}
        >
          3. Thanh toán & Tiền cọc
        </button>
      </div>

      {/* TAB 1: CỬA HÀNG & LIÊN HỆ */}
      <div className={`space-y-5 bg-paper border border-stone-200 p-6 md:p-8 ${activeTab === 'store' ? 'block' : 'hidden'}`}>
        <h3 className="text-base font-semibold text-ink pb-2 border-b border-stone-200">
          Thông tin thương hiệu hiển thị trên Header, Footer
        </h3>

        <div>
          <label className="block text-xs uppercase tracking-wider text-ink mb-1 font-medium">
            Tên cửa hàng / Thương hiệu
          </label>
          <input
            type="text"
            name="storeName"
            defaultValue={initialSettings.storeName}
            required
            className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
          />
        </div>

        <div>
          <label className="block text-xs uppercase tracking-wider text-ink mb-1 font-medium">
            Slogan / Dòng phụ đề thương hiệu
          </label>
          <input
            type="text"
            name="storeSlogan"
            defaultValue={initialSettings.storeSlogan}
            className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs uppercase tracking-wider text-ink mb-1 font-medium">
              Hotline tư vấn
            </label>
            <input
              type="text"
              name="hotline"
              defaultValue={initialSettings.hotline}
              className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider text-ink mb-1 font-medium">
              Số Zalo liên hệ
            </label>
            <input
              type="text"
              name="zalo"
              defaultValue={initialSettings.zalo}
              className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs uppercase tracking-wider text-ink mb-1 font-medium">
            Link Facebook / Fanpage
          </label>
          <input
            type="url"
            name="facebookUrl"
            defaultValue={initialSettings.facebookUrl}
            className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
          />
        </div>

        <div>
          <label className="block text-xs uppercase tracking-wider text-ink mb-1 font-medium">
            Địa chỉ kho nhận hàng tại Việt Nam
          </label>
          <input
            type="text"
            name="warehouseAddress"
            defaultValue={initialSettings.warehouseAddress}
            className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
          />
        </div>
      </div>

      {/* TAB 2: NỘI DUNG TRANG CHỦ */}
      <div className={`space-y-5 bg-paper border border-stone-200 p-6 md:p-8 ${activeTab === 'home' ? 'block' : 'hidden'}`}>
        <h3 className="text-base font-semibold text-ink pb-2 border-b border-stone-200">
          Tùy chỉnh biểu ngữ & lời giới thiệu trên Trang chủ
        </h3>

        <div>
          <label className="block text-xs uppercase tracking-wider text-ink mb-1 font-medium">
            Huy hiệu đầu trang (Hero Badge)
          </label>
          <input
            type="text"
            name="heroBadge"
            defaultValue={initialSettings.heroBadge}
            className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
          />
        </div>

        <div>
          <label className="block text-xs uppercase tracking-wider text-ink mb-1 font-medium">
            Tiêu đề lớn Trang chủ (Hero Title)
          </label>
          <input
            type="text"
            name="heroTitle"
            defaultValue={initialSettings.heroTitle}
            className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink font-semibold focus:outline-none focus:border-ink"
          />
        </div>

        <div>
          <label className="block text-xs uppercase tracking-wider text-ink mb-1 font-medium">
            Đoạn mô tả giới thiệu
          </label>
          <textarea
            rows={3}
            name="heroDescription"
            defaultValue={initialSettings.heroDescription}
            className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
          />
        </div>

        <div>
          <label className="block text-xs uppercase tracking-wider text-ink mb-1 font-medium">
            Dòng cam kết uy tín (Hiện dưới nút bấm)
          </label>
          <input
            type="text"
            name="announcementText"
            defaultValue={initialSettings.announcementText}
            className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
          />
        </div>

        <div className="pt-4 border-t border-stone-200 space-y-4">
          <p className="font-semibold text-xs uppercase tracking-wider text-ink">
            3 Nguyên tắc cam kết (Hiển thị 3 cột cuối trang chủ)
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-3 bg-paper-warm border border-stone-200 space-y-2">
              <label className="text-[11px] font-bold uppercase text-vermilion">Nguyên tắc 01</label>
              <input
                type="text"
                name="commitment1Title"
                defaultValue={initialSettings.commitment1Title}
                className="w-full bg-paper border border-stone-300 px-2 py-1.5 text-xs text-ink"
              />
              <textarea
                rows={3}
                name="commitment1Desc"
                defaultValue={initialSettings.commitment1Desc}
                className="w-full bg-paper border border-stone-300 px-2 py-1.5 text-xs text-ink"
              />
            </div>

            <div className="p-3 bg-paper-warm border border-stone-200 space-y-2">
              <label className="text-[11px] font-bold uppercase text-vermilion">Nguyên tắc 02</label>
              <input
                type="text"
                name="commitment2Title"
                defaultValue={initialSettings.commitment2Title}
                className="w-full bg-paper border border-stone-300 px-2 py-1.5 text-xs text-ink"
              />
              <textarea
                rows={3}
                name="commitment2Desc"
                defaultValue={initialSettings.commitment2Desc}
                className="w-full bg-paper border border-stone-300 px-2 py-1.5 text-xs text-ink"
              />
            </div>

            <div className="p-3 bg-paper-warm border border-stone-200 space-y-2">
              <label className="text-[11px] font-bold uppercase text-vermilion">Nguyên tắc 03</label>
              <input
                type="text"
                name="commitment3Title"
                defaultValue={initialSettings.commitment3Title}
                className="w-full bg-paper border border-stone-300 px-2 py-1.5 text-xs text-ink"
              />
              <textarea
                rows={3}
                name="commitment3Desc"
                defaultValue={initialSettings.commitment3Desc}
                className="w-full bg-paper border border-stone-300 px-2 py-1.5 text-xs text-ink"
              />
            </div>
          </div>
        </div>
      </div>

      {/* TAB 3: THANH TOÁN & TIỀN CỌC */}
      <div className={`space-y-5 bg-paper border border-stone-200 p-6 md:p-8 ${activeTab === 'payment' ? 'block' : 'hidden'}`}>
        <h3 className="text-base font-semibold text-ink pb-2 border-b border-stone-200">
          Thông tin ngân hàng nhận cọc (Hiện sau khi khách đặt hàng thành công)
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs uppercase tracking-wider text-ink mb-1 font-medium">
              Ngân hàng
            </label>
            <input
              type="text"
              name="bankName"
              defaultValue={initialSettings.bankName}
              placeholder="Vietcombank"
              className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-ink mb-1 font-medium">
              Số tài khoản
            </label>
            <input
              type="text"
              name="bankAccount"
              defaultValue={initialSettings.bankAccount}
              placeholder="0123456789"
              className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm font-mono text-ink focus:outline-none focus:border-ink"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-ink mb-1 font-medium">
              Chủ tài khoản
            </label>
            <input
              type="text"
              name="bankOwner"
              defaultValue={initialSettings.bankOwner}
              placeholder="NGUYEN THI MINH"
              className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm uppercase text-ink focus:outline-none focus:border-ink"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-stone-200">
          <div>
            <label className="block text-xs uppercase tracking-wider text-ink mb-1 font-medium">
              Phí ship nội địa VN mặc định (₫)
            </label>
            <input
              type="number"
              name="shippingFee"
              defaultValue={initialSettings.shippingFee}
              className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-ink mb-1 font-medium">
              Tỷ lệ cọc yêu cầu tối thiểu (%)
            </label>
            <input
              type="number"
              name="depositPercent"
              defaultValue={initialSettings.depositPercent}
              min={10}
              max={100}
              className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
            />
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="pt-2 flex items-center justify-between">
        <button
          type="submit"
          disabled={isPending}
          className="px-8 py-3.5 bg-ink text-paper text-xs uppercase tracking-widest font-semibold hover:bg-vermilion disabled:opacity-50 transition-colors shadow-xs cursor-pointer"
        >
          {isPending ? 'Đang lưu cấu hình...' : 'Lưu tất cả thay đổi →'}
        </button>

        <span className="text-xs text-ink-mute">
          Thay đổi sẽ có hiệu lực tức thì trên toàn bộ trang khách hàng.
        </span>
      </div>
    </form>
  );
}
