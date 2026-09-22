import VerticalShell from '@/components/verticals/VerticalShell';
import { keystone } from '@/content/verticals/keystone';

export default function Layout({ children }: { children: React.ReactNode }) {
  return <VerticalShell vertical={keystone}>{children}</VerticalShell>;
}
