'use client';

import React from 'react';

export default function AdminSettingsPage() {
  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <span className="label-caps text-ink-mute">STORE CONFIGURATION</span>
        <h1 className="font-serif-jp text-3xl font-medium text-ink mt-1">
          Cài Đặt Cửa Hàng
        </h1>
      </div>

      <div className="bg-paper border border-stone-200 p-8 space-y-6">
        <h3 className="font-serif-jp text-xl text-ink font-medium pb-2 border-b border-stone-200">
          Thông Tin Liên Hệ & Chuyển Khoản
        </h3>

        <form className="space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
              Tên cửa hàng
            </label>
            <input
              type="text"
              defaultValue="みせ — Hàng Nhật Chọn Lọc & Gom Order Định Kỳ"
              className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
                Số Hotline / Zalo
              </label>
              <input
                type="text"
                defaultValue="0901 234 567"
                className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
                Link Fanpage Facebook
              </label>
              <input
                type="url"
                defaultValue="https://facebook.com/mise.japangoods"
                className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
              Địa chỉ kho nhận hàng tại VN
            </label>
            <input
              type="text"
              defaultValue="Quận 1, TP. Hồ Chí Minh"
              className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
              Thông tin số tài khoản nhận tiền cọc (Hiện trên màn hình đặt hàng)
            </label>
            <textarea
              rows={3}
              defaultValue="Vietcombank - 0123456789 - NGUYEN THI MINH (Chi nhánh TP.HCM)"
              className="w-full bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-widest text-ink mb-1.5 font-medium">
              Cước vận chuyển nội địa mặc định (VNĐ)
            </label>
            <input
              type="number"
              defaultValue={30000}
              className="w-48 bg-paper-warm border border-stone-300 px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-ink"
            />
          </div>

          <div className="pt-4 border-t border-stone-200">
            <button
              type="button"
              onClick={() => alert('Đã lưu cấu hình cửa hàng thành công.')}
              className="px-6 py-3 bg-ink text-paper text-xs uppercase tracking-widest font-medium hover:bg-vermilion transition-colors"
            >
              Lưu thay đổi →
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
