import VerticalShell from '@/components/verticals/VerticalShell';
import { cadence } from '@/content/verticals/cadence';

export default function Layout({ children }: { children: React.ReactNode }) {
  return <VerticalShell vertical={cadence}>{children}</VerticalShell>;
}
