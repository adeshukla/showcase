import VerticalShell from '@/components/verticals/VerticalShell';
import { table } from '@/content/verticals/table';

export default function Layout({ children }: { children: React.ReactNode }) {
  return <VerticalShell vertical={table}>{children}</VerticalShell>;
}
