import VerticalShell from '@/components/verticals/VerticalShell';
import { nocturne } from '@/content/verticals/nocturne';

export default function Layout({ children }: { children: React.ReactNode }) {
  return <VerticalShell vertical={nocturne}>{children}</VerticalShell>;
}
