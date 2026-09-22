import VerticalPage from '@/components/verticals/VerticalPage';
import { buildMetadata } from '@/lib/seo/metadata';
import { offcut } from '@/content/verticals/offcut';

export const metadata = buildMetadata({
  title: offcut.meta.title,
  description: offcut.meta.description,
  path: '/offcut',
});

export default function Page() {
  return <VerticalPage vertical={offcut} />;
}
