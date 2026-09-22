import ExperienceShell from '@/components/chrome/ExperienceShell';
import { tidepool } from '@/content/experiences/tidepool';
import { display, body } from '@/app/fonts/tidepool';

/** The only place the tidepool font pairing is loaded — two families, this route
 *  only (docs/03-design-system.md §2). */
export default function TidepoolLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={`font-scope ${display.variable} ${body.variable}`}>
      <ExperienceShell experience={tidepool}>{children}</ExperienceShell>
    </div>
  );
}
