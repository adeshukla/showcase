import type { Experience, Scene } from '@/content/types';
import { aether } from '@/content/experiences/aether';
import { monolith } from '@/content/experiences/monolith';
import { verso } from '@/content/experiences/verso';
import { tidepool } from '@/content/experiences/tidepool';
import { halcyon } from '@/content/experiences/halcyon';

/** The single place an experience is added to the site.
 *  Order is the hub's display order. docs/02-architecture.md §5. */
export const experiences: readonly Experience[] = [aether, verso, tidepool, halcyon, monolith];

export const liveExperiences = experiences.filter((e) => e.status === 'live');

export function getExperience(slug: string): Experience | undefined {
  return experiences.find((e) => e.slug === slug);
}

/** Look a scene up by id. Throws at build time rather than returning
 *  `Scene | undefined`, because a page referencing a scene that is not in its
 *  content file is a mistake, not a runtime condition. */
export function sceneById(experience: Experience, id: string): Scene {
  const scene = experience.scenes.find((s) => s.id === id);
  if (!scene) throw new Error(`No scene "${id}" on experience "${experience.slug}"`);
  return scene;
}
