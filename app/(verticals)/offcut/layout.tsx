import VerticalShell from '@/components/verticals/VerticalShell';
import { offcut } from '@/content/verticals/offcut';

export default function Layout({ children }: { children: React.ReactNode }) {
  return <VerticalShell vertical={offcut}>{children}</VerticalShell>;
}
