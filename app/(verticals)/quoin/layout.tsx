import VerticalShell from '@/components/verticals/VerticalShell';
import { quoin } from '@/content/verticals/quoin';

export default function Layout({ children }: { children: React.ReactNode }) {
  return <VerticalShell vertical={quoin}>{children}</VerticalShell>;
}
