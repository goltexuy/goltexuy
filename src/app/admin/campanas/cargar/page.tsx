import type { Metadata } from 'next';
import { CampaignPromptForm } from '@/components/admin/CampaignPromptForm';

export const metadata: Metadata = {
  title: 'Cargar prompt de campaña | Admin Goltex.uy',
  robots: { index: false, follow: false },
};

export default function AdminCampaignUploadPage() {
  return <CampaignPromptForm />;
}
