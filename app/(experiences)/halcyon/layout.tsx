import ExperienceShell from '@/components/chrome/ExperienceShell';
import { halcyon } from '@/content/experiences/halcyon';
import { display, body } from '@/app/fonts/halcyon';

/** The only place the halcyon font pairing is loaded — two families, this route
 *  only (docs/03-design-system.md §2). */
export default function HalcyonLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={`font-scope ${display.variable} ${body.variable}`}>
      <ExperienceShell experience={halcyon}>{children}</ExperienceShell>
    </div>
  );
}
