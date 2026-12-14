import type { Metadata } from 'next';
import { listCampaignPrompts } from '@/lib/campaign-prompts';
import { CampaignPromptsGallery } from '@/components/admin/CampaignPromptsGallery';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Prompts de campañas | Admin Goltex.uy',
  robots: { index: false, follow: false },
};

export default async function AdminCampaignsPage() {
  const prompts = await listCampaignPrompts();
  return <CampaignPromptsGallery initialPrompts={prompts} />;
}
