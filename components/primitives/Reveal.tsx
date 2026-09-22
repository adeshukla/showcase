'use client';

/**
 * Reveal
 * Owner: Motion. GSAP owns nothing inside this component.
 * Reduced motion: children render at their final state with no wrapper
 *   animation and no Motion element at all — the branch happens at mount.
 * Mobile / low tier: identical. This is the cheap primitive; it is what a
 *   low-tier device is left with after everything heavier is stripped.
 *
 * The default for ~90% of entrance animations on this site. Do not hand-write a
 * reveal without a reason (docs/04-animation-system.md §3).
 *
 * `stagger` wraps each direct child in its own element so it can be offset, and
 * that wrapper becomes the flex/grid item of this container. **When the
 * container is a list, pass `itemAs="li"` and give Reveal the item *content*,
 * not `<li>` elements** — otherwise the wrapper div sits between `<ul>` and
 * `<li>` and destroys the list semantics. Lighthouse flags exactly that as
 * `list` / `listitem`, and it is the reason `itemAs` exists.
 */

import { Children, type ReactNode } from 'react';
import { motion, useReducedMotion, type Variants } from 'motion/react';

export type RevealVariant = 'rise' | 'fade' | 'mask' | 'scale';

/** Deliberately a closed set: `motion.create(tag)` during render would mint a
 *  new component type on every render. */
const TAGS = {
  div: motion.div,
  section: motion.section,
  article: motion.article,
  ul: motion.ul,
  ol: motion.ol,
  li: motion.li,
  header: motion.header,
  figure: motion.figure,
} as const;

export type RevealTag = keyof typeof TAGS;

/** The wrapper each staggered child gets. Must be a legal child of `as`. */
const ITEM_TAGS = { div: motion.div, li: motion.li, figure: motion.figure } as const;

export type RevealItemTag = keyof typeof ITEM_TAGS;

export interface RevealProps {
  children: ReactNode;
  as?: RevealTag;
  variant?: RevealVariant;
  /** Seconds before this reveal starts. */
  delay?: number;
  /** Seconds between direct children. 0 animates the container as one block.
   *  40–80 ms is the house range; above 100 ms it feels sluggish. */
  stagger?: number;
  /** Element wrapped around each staggered child. Use "li" whenever `as` is
   *  "ul" or "ol", and pass content rather than `<li>` elements. */
  itemAs?: RevealItemTag;
  className?: string;
}

/** Distances stay in the 16–48px band (docs/04-animation-system.md §8). */
const VARIANTS: Record<RevealVariant, Variants> = {
  rise: { hidden: { opacity: 0, y: 24 }, shown: { opacity: 1, y: 0 } },
  fade: { hidden: { opacity: 0 }, shown: { opacity: 1 } },
  mask: {
    hidden: { opacity: 0, clipPath: 'inset(0 0 100% 0)' },
    shown: { opacity: 1, clipPath: 'inset(0 0 0% 0)' },
  },
  scale: { hidden: { opacity: 0, scale: 0.96 }, shown: { opacity: 1, scale: 1 } },
};

/** --ease-out-expo. */
const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;
const DURATION = 0.45;
const VIEWPORT = { once: true, margin: '-15% 0px' } as const;

export default function Reveal({
  children,
  as = 'div',
  variant = 'rise',
  delay = 0,
  stagger = 0,
  itemAs = 'div',
  className,
}: RevealProps) {
  const reduced = useReducedMotion();
  const Tag = TAGS[as];
  const Item = ITEM_TAGS[itemAs];
  const item = VARIANTS[variant];

  // Branch at mount, not by disabling an animation after it has started.
  if (reduced) {
    const Plain = as;
    const PlainItem = itemAs;
    // The wrapper still has to exist when staggering, or a <ul> ends up holding
    // raw content instead of <li> and the reduced-motion path quietly has worse
    // semantics than the animated one.
    return (
      <Plain className={className}>
        {stagger > 0
          ? Children.toArray(children).map((child, index) => (
              <PlainItem key={index}>{child}</PlainItem>
            ))
          : children}
      </Plain>
    );
  }

  if (stagger > 0) {
    return (
      <Tag
        className={className}
        initial="hidden"
        whileInView="shown"
        viewport={VIEWPORT}
        variants={{
          hidden: {},
          shown: { transition: { staggerChildren: stagger, delayChildren: delay } },
        }}
      >
        {Children.toArray(children).map((child, index) => (
          <Item
            key={index}
            variants={item}
            transition={{ duration: DURATION, ease: EASE_OUT_EXPO }}
          >
            {child}
          </Item>
        ))}
      </Tag>
    );
  }

  return (
    <Tag
      className={className}
      initial="hidden"
      whileInView="shown"
      viewport={VIEWPORT}
      variants={item}
      transition={{ duration: DURATION, ease: EASE_OUT_EXPO, delay }}
    >
      {children}
    </Tag>
  );
}
