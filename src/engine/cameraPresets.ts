import type { CameraKeyframe } from './types';

export interface ChapterCameraFocus {
  /** [startFrame, endFrame] of this chapter */
  frameRange: [number, number];
  /** Target center X, Y to zoom into and lock on */
  x: number;
  y: number;
  /** Target zoom level while locked (e.g. 1.45) */
  zoom: number;
  /** Transition duration in frames for zoom-in and zoom-out (default: 24 = 0.8s @ 30fps) */
  transitionFrames?: number;
}

/**
 * Generates Step-and-Lock camera keyframes:
 * Overview (1.0x) -> Smooth Zoom-In -> LOCKED FIXED CAMERA during chapter -> Smooth Zoom-Out to Overview (1.0x).
 * Eliminates continuous camera drifting / eye strain.
 */
export function buildStepAndLockCamera(
  chapters: readonly ChapterCameraFocus[],
  overview: { x: number; y: number; zoom: number } = { x: 960, y: 540, zoom: 1.0 }
): CameraKeyframe[] {
  const keyframes: CameraKeyframe[] = [{ frame: 0, ...overview }];

  for (const ch of chapters) {
    const [startF, endF] = ch.frameRange;
    const t = ch.transitionFrames ?? 24;
    const holdOverview = Math.min(18, Math.floor((endF - startF) * 0.08));
    const zoomInStart = startF + holdOverview;
    const lockStart = Math.min(endF - t - 10, zoomInStart + t);
    const lockEnd = Math.max(lockStart + 10, endF - t - 8);
    const zoomOutEnd = endF - 4;

    keyframes.push({ frame: zoomInStart, ...overview });
    keyframes.push({ frame: lockStart, x: ch.x, y: ch.y, zoom: ch.zoom });
    keyframes.push({ frame: lockEnd, x: ch.x, y: ch.y, zoom: ch.zoom });
    keyframes.push({ frame: zoomOutEnd, ...overview });
  }

  return keyframes;
}
