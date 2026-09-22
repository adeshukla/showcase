import VerticalShell from '@/components/verticals/VerticalShell';
import { ledgerly } from '@/content/verticals/ledgerly';

export default function Layout({ children }: { children: React.ReactNode }) {
  return <VerticalShell vertical={ledgerly}>{children}</VerticalShell>;
}
