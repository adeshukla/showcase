export type ThemeName = 'aether' | 'monolith' | 'verso' | 'tidepool' | 'halcyon';

/** `planned` renders as a non-navigable "in progress" card on the hub and is
 *  excluded from the sitemap. docs/DECISIONS.md — Monolith ships as v1.1. */
export type ExperienceStatus = 'live' | 'planned';

export interface Poster {
  readonly src: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
}

/** A planned image. Dimensions are declared before the file exists so the
 *  layout box is already reserved and P1-09 drops the file in with zero CLS. */
export interface Plate {
  /** Path under `public/`. The file may not exist yet. */
  readonly src: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
  /** Shown in place of the image until it is sourced, and used as the brief
   *  when sourcing it. */
  readonly note: string;
}

export interface Scene {
  readonly id: string;
  /** Import key used by SceneMount, e.g. `aether/sequence`. */
  readonly mount?: string;
  readonly headline: string;
  readonly body: string;
  /** What this scene becomes under `prefers-reduced-motion: reduce`. */
  readonly reducedMotion: string;
  /** What this scene becomes below 1024px or on a low-tier device. */
  readonly fallback: string;
}

export interface Experience {
  readonly slug: string;
  readonly brand: string;
  readonly tagline: string;
  /** The signature animation discipline this page exists to demonstrate. */
  readonly technique: string;
  readonly theme: ThemeName;
  readonly status: ExperienceStatus;
  readonly meta: { readonly title: string; readonly description: string };
  readonly hero: { readonly eyebrow: string; readonly headline: string; readonly sub: string };
  /** Absent until the route's imagery is sourced (P1-09); the hub falls back
   *  to a themed card. */
  readonly poster?: Poster;
  readonly scenes: readonly Scene[];
  /** Credit ids from content/credits.ts. */
  readonly credits: readonly string[];
}

/**
 * A caption inside a scrubbed scene. Every one of these is in the server HTML
 * from the start — animation changes opacity and transform, never presence
 * (docs/05-performance-and-accessibility.md §2).
 */
export interface Caption {
  readonly id: string;
  /** Scroll progress, 0–1, at which this caption is at full opacity. */
  readonly at: number;
  readonly text: string;
}

export interface SpecRow {
  readonly label: string;
  readonly value: string;
}

export interface Tier {
  readonly name: string;
  readonly price: string;
  readonly note: string;
  readonly features: readonly string[];
  readonly highlighted?: boolean;
}

export type CreditKind = 'video' | 'image' | 'model' | 'hdri' | 'lottie' | 'font' | 'icons' | 'svg';

export interface Credit {
  readonly id: string;
  /** Paths relative to `public/`, `*` and `**` supported. Empty for non-public
   *  assets such as fonts served by next/font. */
  readonly files: readonly string[];
  readonly kind: CreditKind;
  readonly title: string;
  readonly author: string;
  readonly source: string;
  readonly licence: string;
  readonly attributionRequired: boolean;
  readonly notes?: string;
}
