import Nav from '@/components/chrome/Nav';
import Footer from '@/components/chrome/Footer';
import { display, body } from '@/app/fonts/hub';

/** Hub chrome: the only place the Unbounded + Inter pairing is loaded. */
export default function HubLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`font-scope ${display.variable} ${body.variable} min-h-svh`}>
      <Nav />
      <main id="main" className="pt-16">
        {children}
      </main>
      <Footer />
    </div>
  );
}
