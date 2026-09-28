import VerticalShell from '@/components/verticals/VerticalShell';
import { wheelhouse } from '@/content/verticals/wheelhouse';

export default function Layout({ children }: { children: React.ReactNode }) {
  return <VerticalShell vertical={wheelhouse}>{children}</VerticalShell>;
}
