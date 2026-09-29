import VerticalShell from '@/components/verticals/VerticalShell';
import { coldset } from '@/content/verticals/coldset';

export default function Layout({ children }: { children: React.ReactNode }) {
  return <VerticalShell vertical={coldset}>{children}</VerticalShell>;
}
