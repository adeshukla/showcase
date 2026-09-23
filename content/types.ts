export type ThemeName =
  | 'aether'
  | 'monolith'
  | 'verso'
  | 'tidepool'
  | 'halcyon'
  // Industry templates. These are a different product from the five brand
  // experiences: an experience exists to demonstrate one animation discipline,
  // a vertical exists to be *adopted* — a restaurant or an agency should be
  // able to see their own business in it and picture their own copy in the
  // slots. content/verticals.ts.
  | 'table'
  | 'keystone'
  | 'cadence'
  | 'ledgerly'
  | 'offcut';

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

/* ---------------------------------------------------------------------------
   Industry templates
   ------------------------------------------------------------------------- */

/** One full-bleed frame of a vertical's pinned gallery. The caption is real
 *  text in the server HTML; the scroll only changes which frame is on top. */
export interface GalleryFrame {
  readonly id: string;
  readonly src: string;
  readonly alt: string;
  /** The short label the progress rail shows for this frame. */
  readonly label: string;
  readonly heading: string;
  readonly body: string;
}

export interface VerticalStat {
  readonly value: string;
  readonly unit?: string;
  readonly label: string;
}

/** A row in the vertical's list section — a menu course, a room, a class, a
 *  plan, a product. One shape, because a template's job is to have a slot the
 *  reader can picture their own content in. */
export interface VerticalRow {
  readonly id: string;
  readonly name: string;
  readonly meta: string;
  readonly detail: string;
  readonly price?: string;
}

export interface Vertical {
  readonly slug: string;
  /** The fictional business this template is dressed as. */
  readonly brand: string;
  /** The industry, in the words a buyer would use: "Restaurant", "Estate agency". */
  readonly industry: string;
  /** One line on who should adopt it and what it is doing for them. */
  readonly premise: string;
  readonly theme: ThemeName;
  readonly meta: { readonly title: string; readonly description: string };
  readonly hero: {
    readonly eyebrow: string;
    readonly headline: string;
    readonly sub: string;
    readonly cta: string;
    readonly plate: Plate;
    /** `bleed` puts the image behind the type under a scrim — right for
     *  photography. `split` sets the image beside the type in a frame, which is
     *  what a product screenshot needs: type over a screenshot is unreadable at
     *  any scrim strength, and a UI is meant to be looked at, not atmosphere. */
    readonly layout?: 'bleed' | 'split';
  };
  /** The signature: a pinned, scroll-driven cross-fade through these frames. */
  readonly gallery: { readonly heading: string; readonly body: string; readonly frames: readonly GalleryFrame[] };
  readonly stats: { readonly heading: string; readonly items: readonly VerticalStat[] };
  readonly rows: {
    readonly heading: string;
    readonly body: string;
    /** Column headings for the row list, in order: name, meta, detail, price. */
    readonly columns: readonly string[];
    readonly items: readonly VerticalRow[];
  };
  readonly close: { readonly heading: string; readonly body: string; readonly cta: string };
  /** What a business adopting this would swap out. Shown on the page, because
   *  the page is a sales tool for the template, not for the fictional brand. */
  readonly adopt: readonly string[];
  readonly credits: readonly string[];
  /** The one technique this page exists to demonstrate. */
  readonly signature: VerticalSignature;
  /** Present only on the verticals whose signature plays video. */
  readonly clips?: readonly VideoClip[];
}

/** A short video loop that *plays*, as opposed to a frame set that is scrubbed.
 *  Encoded twice by scripts/source-clips.mjs; the poster is the server-rendered
 *  still and the reduced-motion fallback. */
export interface VideoClip {
  readonly id: string;
  readonly webm: string;
  readonly mp4: string;
  readonly poster: string;
  readonly alt: string;
  readonly label: string;
  readonly heading: string;
  readonly body: string;
}

/** Names the one technique a vertical exists to show. Each is used by exactly
 *  one page — the point of the five is that they do not share a signature.
 *  docs/DECISIONS.md, 2026-09-23. */
export type VerticalSignature =
  | 'clip-sequence'
  | 'video-type'
  | 'room-wipe'
  | 'stack-cards'
  | 'ui-assembly';
