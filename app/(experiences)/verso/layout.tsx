import ExperienceShell from '@/components/chrome/ExperienceShell';
import { verso } from '@/content/experiences/verso';
import { display, body, specimen } from '@/app/fonts/verso';

/** The only place the verso font pairing is loaded — two families, this route
 *  only (docs/03-design-system.md §2). */
export default function VersoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={`font-scope ${display.variable} ${body.variable} ${specimen.variable}`}>
      <ExperienceShell experience={verso}>{children}</ExperienceShell>
    </div>
  );
}
