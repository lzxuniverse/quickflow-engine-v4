import type {SubjectIdentityMark} from './subjectIdentity';
import type { AccentTone } from '../theme/quickflowTheme';
import type { ReviewCue } from '../studio/ReviewCaptions';

export type QuantumIconKind =
  | 'chat-symbol'
  | 'chat-window'
  | 'ai-core'
  | 'flowchart'
  | 'checklist'
  | 'search'
  | 'database'
  | 'gear'
  | 'code'
  | 'globe'
  | 'chart'
  | 'shield'
  | 'store'
  | 'package'
  | 'card'
  | 'bell'
  | 'spark'
  | 'bolt'
  | 'report'
  | 'calendar'
  | 'user'
  | 'dollar'
  | 'iso-cube'
  | 'warehouse-cube'
  | 'handshake'
  | 'mail'
  | 'sheets'
  | 'pipeline'
  | 'monitor-alert';

export type NodeSizeVariant = 'sm' | 'md' | 'lg' | 'wide' | 'hero' | 'tall' | 'group';

export type NodeShape = 'card' | 'diamond' | 'pill' | 'group';

export interface WorkflowNodeDef {
  identityMarks?:SubjectIdentityMark[];
  semanticActor?:string;
  activationFrame?:number;
  signalArrivals?:{at:number;side:'left'|'right'|'top'|'bottom'}[];
  id: string;
  label?: string;
  sublabel?: string;
  icon: QuantumIconKind;
  /** Center X, Y on the 1920x1080 virtual canvas */
  x: number;
  y: number;
  size?: NodeSizeVariant;
  shape?: NodeShape;
  accent: AccentTone;
  /** Diagram tiles stay compact; real application UI belongs in a projection. */
  platform?: PlatformMockupKind;
  platformMeta?: CalloutDef['platformMeta'];
  narrationAliases?: string[];
  /** Resolved by the shared orientation layout, never by individual episode hacks. */
  tilePixels?: number;
  labelPlacement?: 'below' | 'right';
  labelWidth?: number;
  labelFontSize?: number;
  labelSubfontSize?: number;
  /** Optional timeline appearance/disappearance (global frame) */
  enterFrame?: number;
  exitFrame?: number;
}

export interface WorkflowEdgeDef {
  id: string;
  from: string;
  to: string;
  accent: AccentTone;
  /** Frame range during which signal pulse actively travels */
  activeRange: [number, number];
  /**
   * 'circuit' = rounded 90-deg trace
   * 'stream' = horizontal light-streak particles
   * 'token-burst' = glowing particle fan with floating { } / () / x token badges
   * 'spike' = high-energy ECG/anomaly waveform pulse
   */
  style?: 'circuit' | 'stream' | 'token-burst' | 'spike';
  /** Optional inline decision badge on the trace */
  badge?: 'check' | 'cross' | 'arrow';
  /** Optional explicit port sides */
  fromPort?: 'top' | 'bottom' | 'left' | 'right';
  toPort?: 'top' | 'bottom' | 'left' | 'right';
  /** Optional intermediate elbow X */
  midX?: number;
  /** Native-layout route points between the source and destination ports. */
  waypoints?: { x: number; y: number }[];
  dashed?: boolean;
  /** Optional timeline visibility (global frame) */
  enterFrame?: number;
  exitFrame?: number;
}

export type PlatformMockupKind =
  | 'cursor'
  | 'antigravity'
  | 'shopify'
  | 'booking'
  | 'stripe'
  | 'gmail'
  | 'sheets'
  | 'airtable'
  | 'chatgpt'
  | 'gemini'
  | 'postgres'
  | 'github'
  | 'claude'
  | 'policy-hud'
  | 'analytics-hud';

export interface CalloutDef {
  id: string;
  nodeId: string;
  title: string;
  badge?: string;
  lines: string[];
  accent: AccentTone;
  frameRange: [number, number];
  /** Real-world platform/tool 2.5D mini-UI mockup when active */
  platform?: PlatformMockupKind;
  /** Optional structured metadata shown inside the platform mockup */
  platformMeta?: {
    domain?: string;
    primaryText?: string;
    secondaryText?: string;
    amount?: string;
    status?: string;
    responseText?: string;
  };
  /** Pixel offset from node center */
  offsetX?: number;
  offsetY?: number;
  clickAtFrame?: number;
}

export interface CameraKeyframe {
  frame: number;
  /** World point centered on screen */
  x: number;
  y: number;
  /** 1.0 = full 1920x1080 map, 1.45 = zoomed into a cluster */
  zoom: number;
}

export interface SceneCaption {
  frameRange: [number, number];
  chapterTitle?: string;
  sceneTitle?: string;
  kicker: string;
  headline: string;
  accent: AccentTone;
}

export interface RoadmapChapterItem {
  id: string;
  title: string;
  outcome: string;
  frameRange: [number, number];
}

export interface BuildPromptVariant {
  language: string;
  title: string;
  prompt: string;
}

export interface NarrationSegment {
  id: string;
  startFrame: number;
  windowFrames: number;
  text: string;
  asset: string;
  audioDurationSeconds?: number;
  words?: { text: string; startSeconds: number; endSeconds: number }[];
}

export interface PortalTarget {
  /** Center X, Y on the Master Overview Diagram to zoom into before opening this chapter's sub-diagram */
  x: number;
  y: number;
  /** Macro node IDs on masterDiagram to highlight/pulse before opening the chapter sub-diagram */
  highlightNodeIds?: string[];
  /** Transition duration in frames (default: 32) */
  transitionFrames?: number;
}

export interface WorkflowSceneDef {
  activationCues?:{nodeId:string;frame:number}[];
  layoutViewport?: { width: number; height: number };
  id: string;
  frameRange: [number, number];
  transitionFrames?: number;
  specialKind?: 'roadmap' | 'build-ai';
  /** If set, zooms into (x, y) on masterDiagram and opens this scene as a full-screen sub-diagram */
  portalTarget?: PortalTarget;
  roadmapItems?: RoadmapChapterItem[];
  buildPrompts?: BuildPromptVariant[];
  nodes: WorkflowNodeDef[];
  edges: WorkflowEdgeDef[];
  callouts: CalloutDef[];
  cameraKeyframes: CameraKeyframe[];
}

export interface MasterDiagramDef {
  nodes: WorkflowNodeDef[];
  edges: WorkflowEdgeDef[];
}

export interface WorkflowVideoConfig {
  id: string;
  title: string;
  durationInFrames: number;
  fps: number;
  /** Single-map mode (backward-compatible) */
  nodes?: WorkflowNodeDef[];
  edges?: WorkflowEdgeDef[];
  callouts?: CalloutDef[];
  cameraKeyframes?: CameraKeyframe[];
  /** Multi-scene mode: distinct diagrams per chapter with smooth transitions */
  scenes?: WorkflowSceneDef[];
  /** Clean high-level Master Overview Diagram (5-6 core blocks) used between portal-zoom chapters */
  masterDiagram?: MasterDiagramDef;
  captions: SceneCaption[];
  narrationSegments?: NarrationSegment[];
  reviewCues?: readonly ReviewCue[];
  enableFlowSfx?: boolean;
  /** Attach QuickFlowIntro (300f = 10s) automatically before main content (default: true) */
  includeIntro?: boolean;
  /** Attach QuickFlowOutroThanks (154f = 5.1s) automatically after main content (default: true) */
  includeOutro?: boolean;
}

export function getTotalDurationFrames(config: WorkflowVideoConfig): number {
  const intro = config.includeIntro === false ? 0 : 300;
  const outro = config.includeOutro === false ? 0 : 154;
  return intro + config.durationInFrames + outro;
}
