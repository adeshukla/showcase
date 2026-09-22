import VerticalPage from '@/components/verticals/VerticalPage';
import { buildMetadata } from '@/lib/seo/metadata';
import { keystone } from '@/content/verticals/keystone';

export const metadata = buildMetadata({
  title: keystone.meta.title,
  description: keystone.meta.description,
  path: '/keystone',
});

export default function Page() {
  return <VerticalPage vertical={keystone} />;
}
