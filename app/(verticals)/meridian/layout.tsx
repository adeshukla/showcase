import VerticalShell from '@/components/verticals/VerticalShell';
import { meridian } from '@/content/verticals/meridian';

export default function Layout({ children }: { children: React.ReactNode }) {
  return <VerticalShell vertical={meridian}>{children}</VerticalShell>;
}
