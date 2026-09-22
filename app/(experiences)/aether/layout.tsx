import ExperienceShell from '@/components/chrome/ExperienceShell';
import { aether } from '@/content/experiences/aether';
import { display, body } from '@/app/fonts/aether';

/** The only place the aether font pairing is loaded — two families, this route
 *  only (docs/03-design-system.md §2). */
export default function AetherLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={`font-scope ${display.variable} ${body.variable}`}>
      <ExperienceShell experience={aether}>{children}</ExperienceShell>
    </div>
  );
}
