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
  | 'offcut'
  | 'nocturne'
  | 'meridian'
  | 'wheelhouse'
  | 'quoin'
  | 'murmur'
  | 'coldset'
  | 'cairn';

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
  /** One paragraph the page slows down for, resolved word by word as the
   *  reader scrolls through it. See `Vertical.statement`. */
  readonly statement?: string;
  /** Present only on /halcyon: its slow paragraph, as terminal output. */
  readonly readout?: { readonly command: string; readonly lines: readonly string[] };
  /** Present only on /verso: the specimen ramp. */
  readonly ramp?: {
    readonly heading: string;
    readonly body: string;
    readonly rows: readonly {
      readonly size: string;
      readonly track: string;
      readonly text: string;
    }[];
  };
  /** Present only on /monolith: a line that closes to its fit, and a body. */
  readonly tighten?: { readonly lead: string; readonly body: string };
  /** Present only on /halcyon: the pipeline's median run, broken into the
   *  stages that make it up, drawn as bars. */
  readonly waits?: {
    readonly heading: string;
    readonly body: string;
    readonly total: string;
    readonly bars: readonly {
      readonly id: string;
      readonly label: string;
      readonly detail: string;
      readonly seconds: number;
      readonly blocking: boolean;
    }[];
  };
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
  /** Six months behind the figure, where there is one. /ledgerly draws it as a
   *  sparkline: a single number says a product works, a shape says when it
   *  started working, which is the question a buyer is actually asking. */
  readonly series?: readonly number[];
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
  /** Present only where the row has a capacity worth drawing — /cadence's
   *  timetable. `price` stays the human label ("3 left"); this is the figure
   *  behind it, so the bar and the words cannot disagree. */
  readonly capacity?: { readonly taken: number; readonly total: number };
}

/** The bounds of a native range input the reader drives. Authored in
 *  content because the *limits* are a claim about the trade — a frame
 *  builder who will not build under 68 degrees should say so in the slider,
 *  not in a footnote. */
export interface SliderRange {
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly initial: number;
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
    /** Absent on a vertical whose hero carries no photograph. /nocturne's is
     *  set entirely in type, which is what a venue's own posters are. */
    readonly plate?: Plate;
    /** `bleed` puts the image behind the type under a scrim — right for
     *  photography. `split` sets the image beside the type in a frame, which is
     *  what a product screenshot needs: type over a screenshot is unreadable at
     *  any scrim strength, and a UI is meant to be looked at, not atmosphere. */
    readonly layout?: 'bleed' | 'split';
  };
  /** The photographic section, where there is one. Optional: not every trade
   *  sells on a photograph, and a page that has none should not be made to
   *  carry six pictures of nothing in particular. */
  readonly gallery?: { readonly heading: string; readonly body: string; readonly frames: readonly GalleryFrame[] };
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
  /** One paragraph the page slows down for, set large and resolved word by
   *  word as the reader scrolls through it (components/primitives/ScrubText).
   *  It is the argument the business would make out loud, not a feature. */
  readonly statement?: string;
  /** Present only on /nocturne. */
  readonly posters?: readonly GigPoster[];
  /** Present only on /meridian. */
  readonly legs?: readonly RouteLeg[];
  /** Present only on /quoin: a clip that runs at the reader's scroll speed. */
  readonly press?: {
    readonly heading: string;
    readonly body: string;
    readonly src: string;
    readonly webm: string;
    readonly poster: string;
    readonly alt: string;
    readonly rate: number;
  };
  /** Present only on /quoin: one ink per pass, in the order they are printed. */
  readonly passes?: {
    readonly heading: string;
    readonly body: string;
    readonly items: readonly {
      readonly id: string;
      readonly ink: string;
      readonly pantone: string;
      readonly day: string;
      readonly note: string;
      readonly hex: string;
      readonly shape: string;
    }[];
  };
  /** Present only on /quoin. */
  readonly papers?: {
    readonly heading: string;
    readonly body: string;
    readonly items: readonly {
      readonly id: string;
      readonly name: string;
      readonly gsm: number;
      readonly colour: string;
      readonly note: string;
    }[];
  };
  /** Present only on /murmur: the fleet, flown from the scroll in a shader. */
  readonly swarm?: {
    readonly heading: string;
    readonly body: string;
    readonly captions: readonly Caption[];
    readonly alt: string;
  };
  /** Present only on /murmur: the airspace the show occupies, in metres.
   *  `ceiling` is zero for the rings that only exist on the ground. */
  readonly envelope?: {
    readonly heading: string;
    readonly body: string;
    readonly rings: readonly {
      readonly id: string;
      readonly label: string;
      readonly radius: number;
      readonly ceiling: number;
      readonly note: string;
    }[];
  };
  /** Present only on /murmur: the cue stack, laid out at its real timecodes. */
  readonly cues?: {
    readonly heading: string;
    readonly body: string;
    readonly items: readonly {
      readonly id: string;
      readonly tc: string;
      readonly cue: string;
      readonly detail: string;
    }[];
  };
  /** Present only on /murmur. `floor` marks the one limit that is a minimum
   *  rather than a maximum — visibility, where *under* the line stops it. */
  readonly minima?: {
    readonly heading: string;
    readonly body: string;
    readonly items: readonly {
      readonly id: string;
      readonly label: string;
      readonly limit: number;
      readonly unit: string;
      readonly reading: number;
      readonly floor?: boolean;
      readonly note: string;
    }[];
  };
  /** Present only on /coldset: the fit calculator's two sliders. */
  readonly fit?: {
    readonly heading: string;
    readonly body: string;
    readonly height: SliderRange;
    readonly inseam: SliderRange;
    readonly note: string;
  };
  /** Present only on /coldset: the geometry bench. */
  readonly geometry?: {
    readonly heading: string;
    readonly body: string;
    readonly presets: readonly {
      readonly id: string;
      readonly label: string;
      readonly head: number;
      readonly reach: number;
      readonly chainstay: number;
      readonly offset: number;
    }[];
    readonly head: SliderRange;
    readonly reach: SliderRange;
    readonly chainstay: SliderRange;
  };
  /** Present only on /coldset: the joint, cut and brazed in WebGL. */
  readonly mitre?: {
    readonly heading: string;
    readonly body: string;
    readonly captions: readonly Caption[];
    readonly alt: string;
  };
  /** Present only on /coldset. `wall` is the butted profile in millimetres:
   *  end, centre, end. */
  readonly tubes?: {
    readonly heading: string;
    readonly body: string;
    readonly items: readonly {
      readonly id: string;
      readonly name: string;
      readonly wall: readonly number[];
      readonly grams: number;
      readonly extra: number;
      readonly note: string;
    }[];
  };
  /** Present only on /coldset. */
  readonly paint?: {
    readonly heading: string;
    readonly body: string;
    readonly finishes: readonly {
      readonly id: string;
      readonly name: string;
      readonly main: string;
      readonly accent: string;
    }[];
  };
  /** Present only on /cairn: the ground, drawn as a contour drawing. */
  readonly terrain?: {
    readonly heading: string;
    readonly body: string;
    readonly captions: readonly Caption[];
    readonly alt: string;
  };
  /** Present only on /cairn. Terms are one standard deviation in millimetres
   *  and combine in quadrature, never by addition. */
  readonly budget?: {
    readonly heading: string;
    readonly body: string;
    readonly terms: readonly {
      readonly id: string;
      readonly label: string;
      readonly mm: number;
      readonly note: string;
    }[];
  };
  /** Present only on /cairn: the deliverable, bottom-up. `items[0]` is the
   *  measurement; everything after it is derived from it. */
  readonly layers?: {
    readonly heading: string;
    readonly body: string;
    readonly items: readonly {
      readonly id: string;
      readonly name: string;
      readonly format: string;
      readonly size: string;
      readonly note: string;
    }[];
  };
  /** Present only on /wheelhouse: a take the reader scrubs rather than watches. */
  readonly throwing?: {
    readonly heading: string;
    readonly body: string;
    readonly src: string;
    readonly poster: string;
    readonly alt: string;
    readonly stages: readonly { readonly at: number; readonly label: string; readonly detail: string }[];
  };
  /** Present only on /wheelhouse: how far a piece moves between wheel and shelf. */
  readonly shrinkage?: {
    readonly heading: string;
    readonly body: string;
    readonly stages: readonly {
      readonly id: string;
      readonly label: string;
      readonly when: string;
      readonly when2?: string;
      /** Millimetres, at that stage. */
      readonly width: number;
      readonly height: number;
      readonly note: string;
    }[];
  };
  /** Present only on /wheelhouse. */
  readonly glazes?: {
    readonly heading: string;
    readonly body: string;
    readonly items: readonly {
      readonly id: string;
      readonly name: string;
      readonly hex: string;
      readonly speckle: string;
      readonly cone: string;
      readonly note: string;
    }[];
  };
  /** Present only on /ledgerly. */
  readonly cashflow?: {
    readonly heading: string;
    readonly body: string;
    /** Balance on day zero, in pounds. */
    readonly opening: number;
    /** Fixed outgoings per day, in pounds. */
    readonly perDay: number;
    readonly days: number;
    readonly invoices: readonly {
      readonly id: string;
      readonly client: string;
      readonly amount: number;
      readonly sent: number;
      readonly due: number;
      /** Null means it is still unpaid on the last day. */
      readonly paid: number | null;
    }[];
  };
}

/**
 * A gig poster, set entirely in type. There is no image field and that is the
 * design: a venue's own posters are typographic, so building them as live DOM
 * costs no bytes, stays sharp at any zoom, needs no licence, and every act name
 * is real indexable text rather than a picture of a word.
 */
export interface GigPoster {
  readonly id: string;
  readonly act: string;
  readonly support?: string;
  /** Short and already formatted — "Fri 14 Nov". */
  readonly date: string;
  readonly room: string;
  /** "On sale", "Last 40", "Sold out". Drives nothing but the label. */
  readonly status: string;
}

/**
 * One leg of a route on /meridian's map. `x`/`y` are percentages of the map's
 * own box, so the stop markers and the drawn path are authored in one
 * coordinate space and cannot drift apart.
 */
export interface RouteLeg {
  readonly id: string;
  readonly day: string;
  readonly place: string;
  readonly detail: string;
  readonly ascent: string;
  /** The day's distance in kilometres. The scene walks the route at a constant
   *  speed in *distance*, so a long flat day takes longer to scroll than a
   *  short steep one — which is what it is like. */
  readonly km: number;
  /** Altitude in metres at the start, the day's turning point, and the night's
   *  bed. Three points is enough for every shape a walking day has: a climb, a
   *  climb and a descent, or a descent and a climb. */
  readonly profile: readonly [number, number, number];
  /** The photograph this leg cross-fades to. */
  readonly plate: string;
  readonly alt: string;
  readonly x: number;
  readonly y: number;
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
  | 'ui-assembly'
  | 'poster-wall'
  | 'route-draw'
  | 'scrub-video'
  | 'scroll-speed-video'
  | 'swarm-morph'
  | 'mitre-braze'
  | 'contour-terrain';
