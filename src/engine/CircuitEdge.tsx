import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { getAccentHex } from '../theme/quickflowTheme';
import { getNodeDims, resolvePorts } from './nodeGeometry';
import { routePolyline } from './orthogonalRoute';
import type { WorkflowEdgeDef, WorkflowNodeDef } from './types';

interface CircuitEdgeProps {
  edge: WorkflowEdgeDef;
  nodesById: Record<string, WorkflowNodeDef>;
}

function buildRoundedOrthogonalPath(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  midXOverride?: number
): { d: string; sample: (t: number) => { x: number; y: number } } {
  const dy = y2 - y1;
  const dx = x2 - x1;

  if (Math.abs(dy) < 10) {
    return {
      d: `M ${x1} ${y1} L ${x2} ${y2}`,
      sample: (t: number) => ({ x: x1 + dx * t, y: y1 + dy * t }),
    };
  }
  if (Math.abs(dx) < 10 && midXOverride === undefined) {
    return {
      d: `M ${x1} ${y1} L ${x2} ${y2}`,
      sample: (t: number) => ({ x: x1 + dx * t, y: y1 + dy * t }),
    };
  }

  const mx = midXOverride ?? (x1 + x2) / 2;
  const r = 16;
  const dirX1 = mx >= x1 ? 1 : -1;
  const dirX2 = x2 >= mx ? 1 : -1;
  const dirY = dy >= 0 ? 1 : -1;

  const rClamped = Math.min(
    r,
    Math.abs(mx - x1) * 0.45,
    Math.abs(x2 - mx) * 0.45,
    Math.abs(dy) * 0.45
  );

  const d = [
    `M ${x1} ${y1}`,
    `L ${mx - dirX1 * rClamped} ${y1}`,
    `Q ${mx} ${y1} ${mx} ${y1 + dirY * rClamped}`,
    `L ${mx} ${y2 - dirY * rClamped}`,
    `Q ${mx} ${y2} ${mx + dirX2 * rClamped} ${y2}`,
    `L ${x2} ${y2}`,
  ].join(' ');

  const seg1 = Math.abs(mx - x1);
  const seg2 = Math.abs(y2 - y1);
  const seg3 = Math.abs(x2 - mx);
  const total = Math.max(1, seg1 + seg2 + seg3);

  const sample = (t: number) => {
    const dist = t * total;
    if (dist <= seg1) {
      return { x: x1 + dirX1 * dist, y: y1 };
    }
    if (dist <= seg1 + seg2) {
      return { x: mx, y: y1 + dirY * (dist - seg1) };
    }
    return { x: mx + dirX2 * (dist - seg1 - seg2), y: y2 };
  };

  return { d, sample };
}

export const CircuitEdge: React.FC<CircuitEdgeProps> = ({ edge, nodesById }) => {
  const frame = useCurrentFrame();
  if (edge.enterFrame !== undefined && frame < edge.enterFrame) return null;
  if (edge.exitFrame !== undefined && frame > edge.exitFrame) return null;

  const from = nodesById[edge.from];
  const to = nodesById[edge.to];
  if (!from || !to) return null;

  const edgeOpacity =
    (edge.enterFrame !== undefined
      ? interpolate(frame, [edge.enterFrame, edge.enterFrame + 14], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1) *
    (edge.exitFrame !== undefined
      ? interpolate(frame, [edge.exitFrame - 12, edge.exitFrame], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1);

  const color = getAccentHex(edge.accent);
  const [startF, endF] = edge.activeRange;
  const isActive = frame >= startF && frame <= endF;
  const t = isActive ? ((frame - startF) / Math.max(1, endF - startF)) % 1 : 0;

  if (edge.style === 'stream') {
    const sx = from.x + getNodeDims(from).w / 2 + 12;
    const ex = to.x - getNodeDims(to).w / 2 - 12;
    const cy = (from.y + to.y) / 2;
    const streaks = [-28, -14, 0, 14, 28];

    return (
      <g opacity={edgeOpacity}>
        {streaks.map((offsetY, i) => {
          const progress = isActive ? (t + i * 0.16) % 1 : 0.4 + i * 0.08;
          const headX = sx + (ex - sx) * progress;
          const tailX = Math.max(sx, headX - (90 + (i % 3) * 34));
          const streakColor = i % 2 === 0 ? '#38BDF8' : '#A855F7';
          return (
            <g key={i} opacity={isActive ? 0.96 : 0.48}>
              <line
                x1={tailX}
                y1={cy + offsetY}
                x2={headX}
                y2={cy + offsetY}
                stroke={streakColor}
                strokeWidth={i === 2 ? 3.2 : 2}
                strokeLinecap="round"
              />
              <circle cx={headX} cy={cy + offsetY} r={i === 2 ? 4.5 : 2.6} fill={color} />
            </g>
          );
        })}
      </g>
    );
  }

  if (edge.style === 'token-burst') {
    const sx = from.x + getNodeDims(from).w / 2 + 12;
    const ex = to.x - getNodeDims(to).w / 2 - 12;
    const cy = (from.y + to.y) / 2;
    const tokens = [
      { label: '{ }', dy: -46, phase: 0.05, bg: '#1E3A8A', border: '#38BDF8' },
      { label: '•', dy: -16, phase: 0.3, bg: '#78350F', border: '#F59E0B' },
      { label: '×', dy: 16, phase: 0.55, bg: '#1E3A8A', border: '#38BDF8' },
      { label: '( )', dy: 46, phase: 0.8, bg: '#312E81', border: '#8B5CF6' },
    ];

    return (
      <g opacity={edgeOpacity}>
        {[-28, -10, 10, 28].map((oy, idx) => (
          <path
            key={`ray-${idx}`}
            d={`M ${sx} ${cy} Q ${(sx + ex) / 2} ${cy + oy * 1.4} ${ex} ${cy + oy * 0.4}`}
            fill="none"
            stroke={idx % 2 === 0 ? '#38BDF8' : '#8B5CF6'}
            strokeWidth={isActive ? 2.2 : 1.2}
            opacity={isActive ? 0.55 : 0.25}
          />
        ))}
        {tokens.map((tok, i) => {
          const p = isActive ? (t + tok.phase) % 1 : 0.32 + i * 0.14;
          const x = sx + (ex - sx) * p;
          const y = cy + tok.dy * Math.sin(p * Math.PI);
          return (
            <g key={i} transform={`translate(${x}, ${y})`} opacity={isActive ? 0.98 : 0.72}>
              <rect
                x={-16}
                y={-13}
                width={32}
                height={26}
                rx={7}
                fill={tok.bg}
                stroke={tok.border}
                strokeWidth={1.6}
              />
              <text
                x={0}
                y={5}
                textAnchor="middle"
                fontSize={13}
                fontWeight={700}
                fill="#F8FAFC"
                fontFamily="monospace"
              >
                {tok.label}
              </text>
            </g>
          );
        })}
      </g>
    );
  }

  if (edge.style === 'spike') {
    const { start, end } = resolvePorts(from, to, edge.fromPort, edge.toPort);
    const mx = (start.x + end.x) / 2;
    const my = (start.y + end.y) / 2;
    const amp = isActive ? 28 + Math.sin(frame * 0.35) * 8 : 14;
    const spikePath = `M ${start.x} ${start.y} L ${mx - 54} ${my} L ${mx - 36} ${my - amp * 0.6} L ${mx - 20} ${my + amp} L ${mx} ${my - amp * 1.15} L ${mx + 20} ${my + amp * 0.8} L ${mx + 38} ${my - amp * 0.45} L ${mx + 56} ${my} L ${end.x} ${end.y}`;

    return (
      <g opacity={edgeOpacity}>
        <path
          d={spikePath}
          fill="none"
          stroke={color}
          strokeWidth={isActive ? 7 : 3}
          opacity={isActive ? 0.3 : 0.12}
          strokeLinejoin="round"
        />
        <path
          d={spikePath}
          fill="none"
          stroke={color}
          strokeWidth={isActive ? 5.5 : 2.5}
          opacity={isActive ? 0.98 : 0.5}
          strokeLinejoin="round"
        />
        <circle cx={start.x} cy={start.y} r={4} fill={color} />
        <circle cx={end.x} cy={end.y} r={4} fill={color} />
      </g>
    );
  }

  const { start, end } = resolvePorts(from, to, edge.fromPort, edge.toPort);
  const { d, sample } = edge.waypoints ? routePolyline([start,...edge.waypoints,end]) : buildRoundedOrthogonalPath(start.x, start.y, end.x, end.y, edge.midX);
  const pulsePt = sample(t);
  const badgePt = sample(0.45);

  return (
    <g opacity={edgeOpacity}>
      {/* Outer glow trace */}
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={isActive ? 15 : 5}
        opacity={isActive ? 0.28 : 0.1}
        strokeLinecap="round"
      />
      {/* Main circuit trace */}
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={isActive ? 5.5 : 2.5}
        opacity={isActive ? 0.98 : 0.44}
        strokeDasharray={edge.dashed ? '8 6' : undefined}
        strokeLinecap="round"
      />

      {isActive && (()=>{const previous=sample(.98),angle=Math.atan2(end.y-previous.y,end.x-previous.x)*180/Math.PI;return <path d="M-16 -10L0 0L-16 10" fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" transform={`translate(${end.x} ${end.y}) rotate(${angle})`}/>;})()}
      {/* Port terminal dots snapped cleanly to card edges */}
      <circle
        cx={start.x}
        cy={start.y}
        r={isActive ? 4.5 : 3.2}
        fill={color}
        opacity={isActive ? 1 : 0.7}
      />
      <circle
        cx={end.x}
        cy={end.y}
        r={isActive ? 4.5 : 3.2}
        fill={color}
        opacity={isActive ? 1 : 0.7}
      />

      {/* Optional inline decision badge (✓, ×, →) */}
      {edge.badge && (
        <g transform={`translate(${badgePt.x}, ${badgePt.y})`}>
          <circle r={13} fill="#071436" stroke={color} strokeWidth={2} />
          <text
            x={0}
            y={4.5}
            textAnchor="middle"
            fontSize={13}
            fontWeight={800}
            fill={color}
          >
            {edge.badge === 'check' ? '✓' : edge.badge === 'cross' ? '×' : '→'}
          </text>
        </g>
      )}

      {/* Traveling light packet with smooth fade-in/out & arrival ripple */}
      {isActive && (
        <g opacity={Math.min(1, t * 5, (1 - t) * 5)}>
          <circle cx={pulsePt.x} cy={pulsePt.y} r={14} fill={color} opacity={0.35} />
          <circle cx={pulsePt.x} cy={pulsePt.y} r={5.5} fill={color} />
        </g>
      )}
      {isActive && t > 0.86 && (
        <circle
          cx={end.x}
          cy={end.y}
          r={6 + ((t - 0.86) / 0.14) * 18}
          fill="none"
          stroke={color}
          strokeWidth={2}
          opacity={1 - (t - 0.86) / 0.14}
        />
      )}
    </g>
  );
};
