import type { Tab, Toy } from './toys'
import { getUniverse } from './universes'

/**
 * Every toy reads the same way: a purple label above, the character's name as
 * the white headline below. Franchises named after their own character repeat
 * the name across both lines — that repetition is intentional, so the grid
 * stays visually consistent.
 *
 * Franchise Firsts is a shelf of universes, so it labels the universe and
 * makes the character the caption; Rookies does the reverse.
 */
export function getToyDisplay(toy: Toy, tab?: Tab): { title: string; badge: string } {
  const universe = getUniverse(toy.franchise)
  if (tab === 'universe') return { title: universe, badge: toy.character.trim() }
  return {
    title: toy.character.trim(),
    badge: universe,
  }
}
