import VerticalShell from '@/components/verticals/VerticalShell';
import { murmur } from '@/content/verticals/murmur';

export default function Layout({ children }: { children: React.ReactNode }) {
  return <VerticalShell vertical={murmur}>{children}</VerticalShell>;
}
