'use server';

import { revalidatePath } from 'next/cache';
import { saveSiteSettings, type SiteSettings } from '@/lib/settings';
import { getAdminSession } from '@/lib/auth/session';

export async function updateSiteSettingsAction(formData: FormData) {
  const admin = await getAdminSession();
  if (!admin) {
    return { ok: false, error: 'Bạn không có quyền thực hiện thao tác này.' };
  }

  try {
    const newSettings: Partial<SiteSettings> = {
      storeName: formData.get('storeName') as string,
      storeSlogan: formData.get('storeSlogan') as string,
      hotline: formData.get('hotline') as string,
      zalo: formData.get('zalo') as string,
      facebookUrl: formData.get('facebookUrl') as string,
      warehouseAddress: formData.get('warehouseAddress') as string,

      bankName: formData.get('bankName') as string,
      bankAccount: formData.get('bankAccount') as string,
      bankOwner: formData.get('bankOwner') as string,
      shippingFee: parseInt(formData.get('shippingFee') as string, 10) || 30000,
      depositPercent: parseInt(formData.get('depositPercent') as string, 10) || 50,

      heroBadge: formData.get('heroBadge') as string,
      heroTitle: formData.get('heroTitle') as string,
      heroDescription: formData.get('heroDescription') as string,
      announcementText: formData.get('announcementText') as string,

      commitment1Title: formData.get('commitment1Title') as string,
      commitment1Desc: formData.get('commitment1Desc') as string,
      commitment2Title: formData.get('commitment2Title') as string,
      commitment2Desc: formData.get('commitment2Desc') as string,
      commitment3Title: formData.get('commitment3Title') as string,
      commitment3Desc: formData.get('commitment3Desc') as string,
    };

    await saveSiteSettings(newSettings);

    revalidatePath('/', 'layout');
    revalidatePath('/admin/cai-dat');

    return { ok: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Lỗi cập nhật cấu hình';
    return { ok: false, error: msg };
  }
}
