export const CATEGORIES: { key: string; label: string; labelJp: string }[] = [
  { key: 'all', label: 'Tất cả', labelJp: 'すべて' },
  { key: 'my-pham', label: 'Mỹ phẩm', labelJp: '化粧品' },
  { key: 'gia-dung', label: 'Gia dụng', labelJp: '生活用品' },
  { key: 'thuc-pham', label: 'Thực phẩm & Trà', labelJp: '食品・お茶' },
  { key: 'khac', label: 'Khác', labelJp: 'その他' },
];

export const ORDER_STATUS_LABELS: Record<string, { label: string; color: string }> = {
  new: { label: 'Mới nhận', color: 'bg-stone-100 text-stone-800' },
  confirmed: { label: 'Đã xác nhận', color: 'bg-amber-50 text-amber-800' },
  deposited: { label: 'Đã cọc', color: 'bg-blue-50 text-blue-800' },
  ordered: { label: 'Đã mua tại Nhật', color: 'bg-indigo-50 text-indigo-800' },
  shipping: { label: 'Đang bay về VN', color: 'bg-purple-50 text-purple-800' },
  arrived: { label: 'Đã về kho', color: 'bg-teal-50 text-teal-800' },
  done: { label: 'Hoàn tất', color: 'bg-emerald-50 text-emerald-800' },
  cancelled: { label: 'Đã huỷ', color: 'bg-rose-50 text-rose-800' },
};

export const BATCH_STATUS_LABELS: Record<string, { label: string; color: string }> = {
  draft: { label: 'Bản nháp', color: 'bg-stone-200 text-stone-700' },
  open: { label: 'Đang mở nhận đơn', color: 'bg-vermilion text-paper' },
  closed: { label: 'Đã chốt sổ', color: 'bg-stone-300 text-stone-800' },
  completed: { label: 'Đã hoàn tất', color: 'bg-success text-paper' },
  cancelled: { label: 'Đã huỷ', color: 'bg-rose-200 text-rose-800' },
};
