import ExperienceShell from '@/components/chrome/ExperienceShell';
import { monolith } from '@/content/experiences/monolith';
import { display, body } from '@/app/fonts/monolith';

/** The only place the monolith font pairing is loaded — two families, this route
 *  only (docs/03-design-system.md §2). */
export default function MonolithLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={`font-scope ${display.variable} ${body.variable}`}>
      <ExperienceShell experience={monolith}>{children}</ExperienceShell>
    </div>
  );
}
