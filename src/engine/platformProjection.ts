import type { CalloutDef, NarrationSegment, WorkflowSceneDef } from './types';

/** Reuse supplied word timestamps; never guess word timings from text length. */
export function getPlatformCallouts(scene: WorkflowSceneDef, narration: NarrationSegment[], fps: number): CalloutDef[] {
  const generated: CalloutDef[] = [];
  for (const node of scene.nodes) {
    if (!node.platform) continue;
    const starts = new Set<number>();
    for (const edge of scene.edges) {
      if (edge.from === node.id || edge.to === node.id) starts.add(edge.activeRange[0]);
    }
    const aliases = (node.narrationAliases ?? [node.platform]).map(s => s.toLowerCase());
    for (const segment of narration) {
      for (const word of segment.words ?? []) {
        if (aliases.includes(word.text.toLowerCase().replace(/[^a-z0-9-]/g, ''))) {
          starts.add(segment.startFrame + Math.round(word.startSeconds * fps));
        }
      }
    }
    for (const start of starts) {
      const first = Math.max(scene.frameRange[0] + (scene.portalTarget ? 96 : 0), node.enterFrame ?? scene.frameRange[0]);
      const last = Math.min(scene.frameRange[1] - 64, node.exitFrame ?? scene.frameRange[1]);
      if (start < first || start >= last) continue;
      generated.push({ id: `${scene.id}-${node.id}-${start}`, nodeId: node.id,
        title: node.label ?? node.platform, lines: [node.sublabel ?? ''], accent: node.accent,
        platform: node.platform, platformMeta: node.platformMeta,
        frameRange: [start, Math.min(last, start + fps * 6)] });
    }
  }
  return [...generated, ...scene.callouts];
}
