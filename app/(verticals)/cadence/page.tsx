import VerticalPage from '@/components/verticals/VerticalPage';
import { buildMetadata } from '@/lib/seo/metadata';
import { cadence } from '@/content/verticals/cadence';

export const metadata = buildMetadata({
  title: cadence.meta.title,
  description: cadence.meta.description,
  path: '/cadence',
});

export default function Page() {
  return <VerticalPage vertical={cadence} />;
}
