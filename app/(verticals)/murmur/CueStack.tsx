/**
 * CueStack — the show's cue list, spaced by the clock rather than by the list.
 *
 * A Server Component. No JavaScript, no scroll hook, no state.
 *
 * **The spacing is the content.** Every other list on this site puts equal
 * space between its rows, because in a menu or a rate card the gap between two
 * items means nothing. Here it means ninety seconds, or eighteen minutes, and
 * the shape of the run-up — a long dead wait, then everything at once — is the
 * single thing an operator would tell you about the job. So the rows are laid
 * out at their real timecodes and the gaps are drawn to scale.
 *
 * One gap cannot be: the eighteen minutes between arming and the last wind
 * call would be four times the height of everything else put together. That
 * one is drawn with a **broken axis**, the zig-zag a draughtsman puts in a
 * dimension that has been shortened, with the real duration written on it.
 * Compressing it silently would be a lie; leaving it at scale would make the
 * section unreadable. The break says both things at once.
 */

export interface Cue {
  id: string;
  /** Signed timecode relative to launch, "-00:02:00" or "00:03:40". */
  tc: string;
  cue: string;
  detail: string;
}

/** Pixels per second of show time. */
const SCALE = 0.42;
/** Longer than this and the gap is drawn broken. */
const CAP = 150;

function seconds(tc: string): number {
  const sign = tc.startsWith('-') ? -1 : 1;
  const [h = '0', m = '0', s = '0'] = tc.replace('-', '').split(':');
  return sign * (Number(h) * 3600 + Number(m) * 60 + Number(s));
}

function human(gap: number): string {
  const m = Math.round(gap / 60);
  return m >= 1 ? `${m} min` : `${gap} s`;
}

export default function CueStack({ items }: { items: readonly Cue[] }) {
  const times = items.map((item) => seconds(item.tc));

  return (
    <ol className="mt-12 grid" aria-label="Cue stack, spaced by timecode">
      {items.map((item, i) => {
        const gap = i === 0 ? 0 : times[i]! - times[i - 1]!;
        const drawn = gap * SCALE;
        const broken = drawn > CAP;
        const before = i === 0 ? 0 : Math.min(drawn, CAP);
        const live = times[i]! >= 0;

        return (
          <li key={item.id} className="grid grid-cols-[auto_1fr] gap-x-[clamp(1rem,3vw,2.25rem)]">
            {/* The gutter: a continuous rule whose length is the wait. */}
            <div className="relative flex w-[5.5rem] flex-col items-end sm:w-[7rem]">
              {i > 0 ? (
                <div
                  className="relative w-px bg-[var(--rule)]"
                  style={{ height: `${before}px`, marginRight: '0.4rem' }}
                >
                  {broken ? (
                    <>
                      {/* The break mark, and the time it stands for. */}
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 18 22"
                        className="absolute top-1/2 left-1/2 h-[22px] w-[18px] -translate-x-1/2 -translate-y-1/2 overflow-visible"
                      >
                        <rect x="0" y="4" width="18" height="14" fill="var(--bg)" />
                        <path
                          d="M 1 16 L 9 11 L 1 6"
                          fill="none"
                          stroke="var(--rule)"
                          strokeWidth="1.2"
                        />
                        <path
                          d="M 9 16 L 17 11 L 9 6"
                          fill="none"
                          stroke="var(--rule)"
                          strokeWidth="1.2"
                        />
                      </svg>
                      <span className="absolute top-1/2 right-[1.4rem] -translate-y-1/2 font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] whitespace-nowrap text-[var(--muted)]">
                        {human(gap)}
                      </span>
                    </>
                  ) : null}
                </div>
              ) : null}

              <span
                className={`font-[family-name:var(--font-mono)] text-[length:var(--text-2xs)] tabular-nums ${
                  live ? 'text-[var(--accent)]' : 'text-[var(--muted)]'
                }`}
              >
                {item.tc}
              </span>
            </div>

            <div className="grid grid-cols-[auto_1fr] gap-x-4">
              {/* The spine, with a mark at each cue. Filled once the clock has
                  passed zero, which is the only state this section has. */}
              <div className="relative flex w-3 justify-center">
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 w-px bg-[var(--rule)]"
                  style={i === 0 ? { top: '0.55rem' } : i === items.length - 1 ? { bottom: 'auto', height: '0.55rem' } : undefined}
                />
                <span
                  aria-hidden="true"
                  className={`relative mt-[0.35rem] h-[7px] w-[7px] rounded-full ${
                    live ? 'bg-[var(--accent)]' : 'border border-[var(--muted)] bg-[var(--bg)]'
                  }`}
                />
              </div>

              <div className="pb-1">
                <h3 className="text-[length:var(--text-lg)] leading-none">{item.cue}</h3>
                <p className="mt-2 max-w-[54ch] text-[length:var(--text-sm)] text-[var(--muted)]">
                  {item.detail}
                </p>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
