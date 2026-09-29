import VerticalShell from '@/components/verticals/VerticalShell';
import { cairn } from '@/content/verticals/cairn';

export default function Layout({ children }: { children: React.ReactNode }) {
  return <VerticalShell vertical={cairn}>{children}</VerticalShell>;
}
