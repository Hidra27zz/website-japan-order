import React from 'react';
import { getBatches } from '@/lib/queries';
import { SectionHeading } from '@/components/public/SectionHeading';
import { BatchCard } from '@/components/public/BatchCard';

export const revalidate = 60;

export default async function BatchesPage() {
  const allBatches = await getBatches();
  const openBatches = allBatches.filter((b) => b.status === 'open');
  const pastBatches = allBatches.filter((b) => b.status !== 'open');

  return (
    <div className="max-w-[1200px] mx-auto px-6 md:px-10 py-12 md:py-16 space-y-20">
      <SectionHeading
        number="02"
        label="SCHEDULE & FLIGHTS"
        title="Các Đợt Order Hàng Nhật"
        subtitle="Mỗi tháng chúng tôi có từ 1 đến 2 đợt gom hàng xách tay trực tiếp từ các trung tâm thương mại và hiệu thuốc lớn tại Nhật."
      />

      {/* Đợt đang mở */}
      <section>
        <div className="flex items-center gap-3 mb-6">
          <span className="h-2 w-2 rounded-full bg-vermilion" />
          <h3 className="label-caps text-ink">ĐANG MỞ NHẬN ĐƠN</h3>
        </div>

        {openBatches.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {openBatches.map((batch) => (
              <BatchCard key={batch.id} batch={batch} />
            ))}
          </div>
        ) : (
          <div className="p-12 border border-dashed border-stone-300 text-center bg-paper-warm/50">
            <p className="font-serif-jp text-lg text-ink">
              Hiện tại không có đợt gom nào đang mở.
            </p>
            <p className="text-xs text-ink-mute mt-1">
              Bạn có thể theo dõi đợt mới qua chat hoặc gửi yêu cầu đặt trước.
            </p>
          </div>
        )}
      </section>

      {/* Đợt đã hoàn tất */}
      {pastBatches.length > 0 && (
        <section className="pt-8 border-t border-stone-200">
          <h3 className="label-caps text-ink-mute mb-6">CÁC ĐỢT GOM TRƯỚC ĐÂY</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 opacity-80 hover:opacity-100 transition-opacity">
            {pastBatches.map((batch) => (
              <BatchCard key={batch.id} batch={batch} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
