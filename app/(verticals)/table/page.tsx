import VerticalPage from '@/components/verticals/VerticalPage';
import { buildMetadata } from '@/lib/seo/metadata';
import { table } from '@/content/verticals/table';

export const metadata = buildMetadata({
  title: table.meta.title,
  description: table.meta.description,
  path: '/table',
});

export default function Page() {
  return <VerticalPage vertical={table} />;
}
