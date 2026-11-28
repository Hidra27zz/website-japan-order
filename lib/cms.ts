import fs from 'fs';
import path from 'path';
import type { PageSection, Policy, Faq, MenuItem, Popup } from '@/types/cms';

export interface CmsLocalData {
  sections: PageSection[];
  policies: Policy[];
  faqs: Faq[];
  menu_items: MenuItem[];
  popups: Popup[];
}

const CMS_FILE_PATH = path.join(process.cwd(), 'data', 'cms.json');

export function getLocalCmsData(): CmsLocalData {
  try {
    if (fs.existsSync(CMS_FILE_PATH)) {
      const raw = fs.readFileSync(CMS_FILE_PATH, 'utf-8');
      return JSON.parse(raw);
    }
  } catch (error) {
    console.error('Error reading local CMS data:', error);
  }

  return {
    sections: [],
    policies: [],
    faqs: [],
    menu_items: [],
    popups: [],
  };
}

export function saveLocalCmsData(data: Partial<CmsLocalData>): void {
  try {
    const current = getLocalCmsData();
    const updated: CmsLocalData = {
      sections: data.sections || current.sections,
      policies: data.policies || current.policies,
      faqs: data.faqs || current.faqs,
      menu_items: data.menu_items || current.menu_items,
      popups: data.popups || current.popups,
    };
    fs.writeFileSync(CMS_FILE_PATH, JSON.stringify(updated, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error writing local CMS data:', error);
  }
}
