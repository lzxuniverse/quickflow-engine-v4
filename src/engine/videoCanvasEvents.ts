import type {EventManager} from '@react-three/fiber';

/** Video subjects have no pointer interaction. No DOM target is ever connected.
 * Fiber's default manager calls target.addEventListener even when the Canvas
 * wrapper has already unmounted during a Studio/portal lifecycle transition.
 * Merely setting enabled:false on that default manager does not remove connect.
 */
export function createVideoCanvasEvents():EventManager<HTMLElement> {
  return {enabled:false,priority:0};
}
