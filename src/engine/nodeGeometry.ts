import type { NodeSizeVariant, WorkflowNodeDef } from './types';

export interface NodeDimensions {
  w: number;
  h: number;
  pad: number;
  radius: number;
}

export const NODE_SIZE_MAP: Record<NodeSizeVariant, NodeDimensions> = {
  sm: { w: 96, h: 96, pad: 16, radius: 20 },
  md: { w: 134, h: 134, pad: 20, radius: 26 },
  lg: { w: 192, h: 192, pad: 22, radius: 32 },
  wide: { w: 264, h: 148, pad: 16, radius: 24 },
  tall: { w: 220, h: 270, pad: 18, radius: 26 },
  hero: { w: 328, h: 252, pad: 14, radius: 26 },
  group: { w: 540, h: 160, pad: 16, radius: 24 },
};

export type PortSide = 'top' | 'bottom' | 'left' | 'right';

export function getNodeDims(node: WorkflowNodeDef): NodeDimensions {
  // Shared by cards, circuit ports and projectors: a tile is never a miniature app.
  if (node.shape === 'group' || node.size === 'group') return NODE_SIZE_MAP.group;
  if (node.tilePixels) return { w: node.tilePixels, h: node.tilePixels, pad: node.tilePixels * 0.15, radius: node.tilePixels * 0.2 };
  return node.size === 'sm' ? NODE_SIZE_MAP.sm : NODE_SIZE_MAP.md;
}

export function getPortPoint(node: WorkflowNodeDef, side: PortSide): { x: number; y: number } {
  const { w, h } = getNodeDims(node);
  switch (side) {
    case 'top':
      return { x: node.x, y: node.y - h / 2 };
    case 'bottom':
      return { x: node.x, y: node.y + h / 2 };
    case 'left':
      return { x: node.x - w / 2, y: node.y };
    case 'right':
      return { x: node.x + w / 2, y: node.y };
  }
}

/** Pick the cleanest opposing border ports between two nodes */
export function resolvePorts(
  from: WorkflowNodeDef,
  to: WorkflowNodeDef,
  fromOverride?: PortSide,
  toOverride?: PortSide
): { start: { x: number; y: number }; end: { x: number; y: number }; fromSide: PortSide; toSide: PortSide } {
  const dx = to.x - from.x;
  const dy = to.y - from.y;

  let fromSide: PortSide = fromOverride ?? (Math.abs(dx) >= Math.abs(dy) ? (dx >= 0 ? 'right' : 'left') : dy >= 0 ? 'bottom' : 'top');
  let toSide: PortSide = toOverride ?? (Math.abs(dx) >= Math.abs(dy) ? (dx >= 0 ? 'left' : 'right') : dy >= 0 ? 'top' : 'bottom');

  return {
    start: getPortPoint(from, fromSide),
    end: getPortPoint(to, toSide),
    fromSide,
    toSide,
  };
}
