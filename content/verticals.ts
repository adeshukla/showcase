import type { Vertical } from '@/content/types';
import { table } from '@/content/verticals/table';
import { keystone } from '@/content/verticals/keystone';
import { cadence } from '@/content/verticals/cadence';
import { ledgerly } from '@/content/verticals/ledgerly';
import { offcut } from '@/content/verticals/offcut';
import { nocturne } from '@/content/verticals/nocturne';
import { meridian } from '@/content/verticals/meridian';
import { wheelhouse } from '@/content/verticals/wheelhouse';
import { quoin } from '@/content/verticals/quoin';
import { murmur } from '@/content/verticals/murmur';
import { coldset } from '@/content/verticals/coldset';
import { cairn } from '@/content/verticals/cairn';

/**
 * The industry templates. A different product from `content/index.ts`.
 *
 * An **experience** exists to demonstrate one animation discipline, and each is
 * deliberately unlike the others. A **vertical** exists to be adopted: a
 * business should be able to see its own trade in one and picture its own copy
 * in the slots. They therefore share a renderer and a signature on purpose —
 * five hand-built pages would not be templates.
 *
 * Order is the hub's display order.
 */
export const verticals: readonly Vertical[] = [table, keystone, cadence, ledgerly, offcut, nocturne, meridian, wheelhouse, quoin, murmur, coldset, cairn];

export function getVertical(slug: string): Vertical | undefined {
  return verticals.find((v) => v.slug === slug);
}
