import VerticalShell from '@/components/verticals/VerticalShell';
import { sillage } from '@/content/verticals/sillage';

export default function Layout({ children }: { children: React.ReactNode }) {
  return <VerticalShell vertical={sillage}>{children}</VerticalShell>;
}
