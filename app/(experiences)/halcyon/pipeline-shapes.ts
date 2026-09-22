/** Shared by the server diagram and the client scene, so neither imports the
 *  other. */
/** The three state shapes, centred on the origin, identical command structure. */
export const STATE_SHAPES = {
  queued: 'M0 -9 C6 -9 9 -9 9 0 C9 9 9 9 0 9 C-9 9 -9 9 -9 0 C-9 -9 -9 -9 0 -9 Z',
  running: 'M0 -12 C4 -8 8 -4 12 0 C8 4 4 8 0 12 C-4 8 -8 4 -12 0 C-8 -4 -4 -8 0 -12 Z',
  passed:
    'M0 -11 C6.08 -11 11 -6.08 11 0 C11 6.08 6.08 11 0 11 C-6.08 11 -11 6.08 -11 0 C-11 -6.08 -6.08 -11 0 -11 Z',
} as const;
