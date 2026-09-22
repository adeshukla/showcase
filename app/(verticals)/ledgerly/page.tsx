import VerticalPage from '@/components/verticals/VerticalPage';
import { buildMetadata } from '@/lib/seo/metadata';
import { ledgerly } from '@/content/verticals/ledgerly';

export const metadata = buildMetadata({
  title: ledgerly.meta.title,
  description: ledgerly.meta.description,
  path: '/ledgerly',
});

export default function Page() {
  return <VerticalPage vertical={ledgerly} />;
}
