import {legacyChapterActivation} from './chapterActivation';
import {PROOF_STYLE} from './proofStyle';
import React, { useEffect, useMemo, useState } from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useRemotionEnvironment,
  useVideoConfig,
} from 'remotion';
import { QUICKFLOW_THEME } from '../theme/quickflowTheme';
import { StudioReviewCaptions, showReviewCaptions } from '../studio/ReviewCaptions';
import { QuickFlowIntro, quickFlowIntroSpec } from '../style2/QuickFlowIntro';
import { OutroThanksComposition } from '../style2/OutroThanksScene';
import { REFUND_FLOW_PREVIEW } from '../videos/refundFlowPreview';
import { CircuitEdge } from './CircuitEdge';
import { BuildItWithAiView, RoadmapChapterView } from './SpecialChapterViews';
import { Style2HudOverlay } from './Style2HudOverlay';
import type { CameraKeyframe, MasterDiagramDef, WorkflowSceneDef, WorkflowVideoConfig, NarrationSegment } from './types';
import { CalloutCard, WorkflowNodeCard } from './WorkflowNodeCard';
import { getPlatformCallouts } from './platformProjection';
import { activeEntityCallouts, placeAnchoredProjections } from './anchoredProjections';
import { layoutWorkflowScene, layoutMasterDiagram } from './responsiveLayout';

function evaluateCamera2D(frame: number, keyframes: CameraKeyframe[]) {
  if (keyframes.length === 0) return { x: 960, y: 540, zoom: 1 };
  if (frame <= keyframes[0].frame) return keyframes[0];
  const last = keyframes[keyframes.length - 1];
  if (frame >= last.frame) return last;

  let idx = 0;
  for (let i = 0; i < keyframes.length - 1; i++) {
    if (frame >= keyframes[i].frame && frame <= keyframes[i + 1].frame) {
      idx = i;
      break;
    }
  }
  const a = keyframes[idx];
  const b = keyframes[idx + 1];
  const easing = Easing.inOut(Easing.cubic);

  const lerp = (v0: number, v1: number) =>
    interpolate(frame, [a.frame, b.frame], [v0, v1], {
      easing,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

  return {
    x: lerp(a.x, b.x),
    y: lerp(a.y, b.y),
    zoom: lerp(a.zoom, b.zoom),
  };
}

interface SceneLayerProps {
  narration?:NarrationSegment[];
  scene: WorkflowSceneDef;
  isFirst: boolean;
  isLast: boolean;
}

const SceneLayer: React.FC<SceneLayerProps> = ({ scene, isFirst, isLast, narration=[] }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const [startF, endF] = scene.frameRange;
  const fade = scene.transitionFrames ?? 18;

  const nodesById = useMemo(
    () => Object.fromEntries(scene.nodes.map((n) => [n.id, n])),
    [scene.nodes]
  );

  const activeCallouts=useMemo(()=>activeEntityCallouts(scene.callouts,frame,scene.id).filter(c=>{
    const node=nodesById[c.nodeId];
    return node && frame>=(node.enterFrame??-Infinity) && frame<=(node.exitFrame??Infinity);
  }),[scene.callouts,scene.id,frame,nodesById]);
  const projections=useMemo(()=>placeAnchoredProjections(activeCallouts,scene.nodes,width,height),[activeCallouts,scene.nodes,width,height]);
  const activations=useMemo(()=>new Map(scene.nodes.map(n=>[n.id,legacyChapterActivation(scene,narration,fps,n.id)])),[scene,narration,fps]);
  const activeNodeIds=new Set([...activations].filter(([,at])=>at!==undefined&&frame>=at).map(([id])=>id));

  if (frame < startF - fade || frame > endF + fade) return null;

  const enterOpacity = isFirst
    ? 1
    : interpolate(frame, [startF, startF + fade], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
  const exitOpacity = isLast
    ? 1
    : interpolate(frame, [endF - fade, endF], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
  const sceneOpacity = Math.min(enterOpacity, exitOpacity);

  const isPortrait = height > width;
  const portal = scene.portalTarget;
  const pt = portal?.transitionFrames ?? 32;
  const holdOverview = 30; // 1.0s overview before highlight+glide
  const glideDur = 34; // ~1.1s highlight + slow glide
  const subOpenStart = startF + holdOverview + glideDur;
  const subCloseEnd = endF - 18;
  const easing = Easing.inOut(Easing.cubic);

  // Portal Zoom-In (0.84 -> 1.0) & Zoom-Out (1.0 -> 0.84) when opening/closing a chapter sub-diagram
  const portalScale = portal
    ? frame < subOpenStart + pt
      ? interpolate(frame, [subOpenStart, subOpenStart + pt], [0.84, 1], {
          easing,
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : frame > subCloseEnd - pt
        ? interpolate(frame, [subCloseEnd - pt, subCloseEnd], [1, 0.84], {
            easing,
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        : 1
    : 1;

  const portalOpacity = portal
    ? Math.min(
        interpolate(frame, [subOpenStart, subOpenStart + pt], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        }),
        interpolate(frame, [subCloseEnd - pt, subCloseEnd], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      )
    : sceneOpacity;

  const nativeLayout = Boolean(scene.layoutViewport);
  const cam = nativeLayout ? { x: width/2, y: height/2, zoom: 1 } : portal ? { x: 960, y: 540, zoom: 1 } : evaluateCamera2D(frame, scene.cameraKeyframes);
  const effectiveZoom = (nativeLayout ? 1 : isPortrait ? Math.min(width / 1920, height / 1080) : cam.zoom) * portalScale;
  const translateX = width / 2 - cam.x * effectiveZoom;
  const translateY = height / 2 - cam.y * effectiveZoom;

  if (scene.specialKind === 'roadmap' && scene.roadmapItems) {
    return (
      <div style={{ position: 'absolute', inset: 0, opacity: sceneOpacity }}>
        <RoadmapChapterView items={scene.roadmapItems} frameRange={scene.frameRange} />
      </div>
    );
  }

  if (scene.specialKind === 'build-ai' && scene.buildPrompts) {
    return (
      <div style={{ position: 'absolute', inset: 0, opacity: sceneOpacity }}>
        <BuildItWithAiView variants={scene.buildPrompts} frameRange={scene.frameRange} />
      </div>
    );
  }

  return (
    <div
      data-qf-scene={scene.id}
      style={{
        position: 'absolute',
        width: nativeLayout ? width : 1920,
        height: nativeLayout ? height : 1080,
        opacity: portal ? portalOpacity : sceneOpacity,
        transformOrigin: '0 0',
        transform: `translate(${translateX}px, ${translateY}px) scale(${effectiveZoom})`,
      }}
    >
      <svg
        width={nativeLayout ? width : 1920}
        height={nativeLayout ? height : 1080}
        style={{ position: 'absolute', inset: 0, overflow: 'visible', pointerEvents: 'none' }}
      >
        {scene.edges.map((edge) => (
          <CircuitEdge key={edge.id} edge={edge} nodesById={nodesById} />
        ))}
      </svg>

      {scene.nodes.map((node) => (
        <WorkflowNodeCard key={node.id} node={{...node,activationFrame:activations.get(node.id),signalArrivals:scene.edges.filter(e=>e.to===node.id).map(e=>({at:e.activeRange[1],side:e.toPort??'left'}))}} isActive={activeNodeIds.has(node.id)} />
      ))}

      {projections.map(placement=><CalloutCard key={placement.callout.id} callout={placement.callout}
        node={nodesById[placement.nodeId]} nodes={scene.nodes} placement={placement} />)}

    </div>
  );
};

const MasterOverviewLayer: React.FC<{
  master: MasterDiagramDef;
  scenes: WorkflowSceneDef[];
}> = ({ master: originalMaster, scenes }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isPortrait = height > width;
  const master = useMemo(() => layoutMasterDiagram(originalMaster,width,height),[originalMaster,width,height]);
  const easing = Easing.inOut(Easing.cubic);

  const nodesById = useMemo(
    () => Object.fromEntries(master.nodes.map((n) => [n.id, n])),
    [master.nodes]
  );

  const activeScene = scenes.find(
    (s) => frame >= s.frameRange[0] && frame <= s.frameRange[1]
  );
  if (!activeScene || !activeScene.portalTarget) return null;

  const [startF, endF] = activeScene.frameRange;
  const portal = activeScene.portalTarget;
  const pt = portal.transitionFrames ?? 32;
  const holdOverview = 30;
  const glideDur = 34;
  const glideStart = startF + holdOverview;
  const subOpenStart = glideStart + glideDur;
  const subCloseEnd = endF - 18;

  const highlightedNodes = master.nodes.filter(n => portal.highlightNodeIds?.includes(n.id));
  const targetX = highlightedNodes.length ? highlightedNodes.reduce((sum,n)=>sum+n.x,0)/highlightedNodes.length : width/2;
  const targetY = highlightedNodes.length ? highlightedNodes.reduce((sum,n)=>sum+n.y,0)/highlightedNodes.length : height/2;
  let camX = width/2;
  let camY = height/2;
  let zoom = 1.0;
  let opacity = 0;
  const highlightActive =
    frame >= glideStart - 8 && frame <= subOpenStart + pt;
  const highlightedIds = new Set(highlightActive ? portal.highlightNodeIds ?? [] : []);

  if (frame < glideStart) {
    // Beat 1: Calm full overview (1.0x)
    opacity = 1;
  } else if (frame < subOpenStart) {
    // Beat 2: Highlight target macro blocks & slowly glide/zoom toward them (1.0x -> 1.42x)
    const p = interpolate(frame, [glideStart, subOpenStart], [0, 1], {
      easing,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    camX = width/2 + (targetX - width/2) * p;
    camY = height/2 + (targetY - height/2) * p;
    zoom = 1 + 0.42 * p;
    opacity = 1;
  } else if (frame <= subOpenStart + pt) {
    // Beat 3: Zoom deeper (1.42x -> 2.0x) & cross-fade into the dedicated Chapter Sub-Diagram
    const p = interpolate(frame, [subOpenStart, subOpenStart + pt], [0, 1], {
      easing,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    camX = targetX;
    camY = targetY;
    zoom = 1.42 + 0.58 * p;
    opacity = 1 - p;
  } else if (frame >= subCloseEnd - pt && frame <= subCloseEnd) {
    // Beat 4: Smoothly zoom back out to Full Master Overview (2.0x -> 1.0x)
    const p = interpolate(frame, [subCloseEnd - pt, subCloseEnd], [0, 1], {
      easing,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    camX = targetX + (width/2 - targetX) * p;
    camY = targetY + (height/2 - targetY) * p;
    zoom = 2.0 - 1.0 * p;
    opacity = p;
  } else if (frame > subCloseEnd) {
    opacity = 1;
  }

  if (opacity <= 0.01) return null;

  const baseScale = 1;
  const effectiveZoom = zoom * baseScale;
  const translateX = width / 2 - camX * effectiveZoom;
  const translateY = height / 2 - camY * effectiveZoom;

  return (
    <div
      style={{
        position: 'absolute',
        width,
        height,
        opacity,
        transformOrigin: '0 0',
        transform: `translate(${translateX}px, ${translateY}px) scale(${effectiveZoom})`,
      }}
    >
      <svg
        width={width}
        height={height}
        style={{ position: 'absolute', inset: 0, overflow: 'visible', pointerEvents: 'none' }}
      >
        {master.edges.map((edge) => (
          <CircuitEdge key={`m-${edge.id}`} edge={edge} nodesById={nodesById} />
        ))}
      </svg>
      {master.nodes.map((node) => (
        <WorkflowNodeCard
          key={`m-${node.id}`}
          node={{...node,signalArrivals:master.edges.filter(e=>e.to===node.id).map(e=>({at:e.activeRange[1],side:e.toPort??'left'}))}}
          isActive={highlightedIds.has(node.id)}
        />
      ))}
    </div>
  );
};

interface WorkflowVideoSceneProps {
  config?: WorkflowVideoConfig;
}

export const WorkflowVideoScene: React.FC<WorkflowVideoSceneProps> = ({
  config = REFUND_FLOW_PREVIEW,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const env = useRemotionEnvironment();
  const isStudioPreview = showReviewCaptions(env);
  const [mobilePreview, setMobilePreview] = useState(false);

  useEffect(() => {
    if (!isStudioPreview) return;
    const handler = (e: Event) => {
      const custom = e as CustomEvent<boolean>;
      setMobilePreview(Boolean(custom.detail));
    };
    window.addEventListener('quickflow:mobile-preview', handler);
    return () => window.removeEventListener('quickflow:mobile-preview', handler);
  }, [isStudioPreview]);

  const isPortrait = height > width;

  const scenes: WorkflowSceneDef[] = useMemo(() => {
    if (config.scenes && config.scenes.length > 0) {
      return config.scenes.map(scene => layoutWorkflowScene(scene,width,height)).map(scene => ({ ...scene,
        callouts: getPlatformCallouts(scene, config.narrationSegments ?? [], config.fps),
      }));
    }
    return [
      {
        id: 'default-scene',
        frameRange: [0, config.durationInFrames],
        nodes: config.nodes ?? [],
        edges: config.edges ?? [],
        callouts: config.callouts ?? [],
        cameraKeyframes: config.cameraKeyframes ?? [],
      },
    ];
  }, [config,width,height]);

  const includeIntro = config.includeIntro !== false;
  const includeOutro = config.includeOutro !== false;
  const introFrames = includeIntro ? quickFlowIntroSpec.durationInFrames : 0;
  const outroFrames = includeOutro ? 154 : 0;
  const closingStart = config.durationInFrames;

  return (
    <AbsoluteFill style={{ backgroundColor: QUICKFLOW_THEME.colors.bgDeep }}>
      {/* Main Content starts immediately at frame 0 (Ch 1 Hook -> ... -> Ch 7 Build It With AI) */}
      <Sequence from={0} durationInFrames={config.durationInFrames}>
        <MainWorkflowContent
          config={config}
          scenes={scenes}
          isPortrait={isPortrait}
          isStudioPreview={isStudioPreview}
          mobilePreview={mobilePreview}
          width={width}
          height={height}
        />
      </Sequence>

      {/* Closing Order matching quickflow-engine-new: QuickFlowIntro (10s) -> OutroThanks (~5.1s) */}
      {includeIntro && (
        <Sequence from={closingStart} durationInFrames={introFrames}>
          <Fit16x9Wrapper isPortrait={isPortrait} bg="#05060F">
            <QuickFlowIntro />
          </Fit16x9Wrapper>
        </Sequence>
      )}

      {includeOutro && (
        <Sequence from={closingStart + introFrames} durationInFrames={outroFrames}>
          <Fit16x9Wrapper isPortrait={isPortrait} bg="#070B14">
            <OutroThanksComposition />
          </Fit16x9Wrapper>
        </Sequence>
      )}
    </AbsoluteFill>
  );
};

const Fit16x9Wrapper: React.FC<{ isPortrait: boolean; bg: string; children: React.ReactNode }> = ({
  isPortrait,
  bg,
  children,
}) => {
  if (!isPortrait) return <>{children}</>;
  return (
    <AbsoluteFill
      style={{
        backgroundColor: bg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          width: 1920,
          height: 1080,
          transform: `scale(${1080 / 1920})`,
          transformOrigin: 'center center',
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

interface MainWorkflowContentProps {
  config: WorkflowVideoConfig;
  scenes: WorkflowSceneDef[];
  isPortrait: boolean;
  isStudioPreview: boolean;
  mobilePreview: boolean;
  width: number;
  height: number;
}

const MainWorkflowContent: React.FC<MainWorkflowContentProps> = ({
  config,
  scenes,
  isPortrait,
  isStudioPreview,
  mobilePreview,
  width,
  height,
}) => {
  const frame = useCurrentFrame();
  const allEdges = useMemo(() => scenes.flatMap((s) => s.edges), [scenes]);

  return (
    <AbsoluteFill
      style={{
        background: PROOF_STYLE.background,
        fontFamily: QUICKFLOW_THEME.fonts.sans,
        overflow: 'hidden',
      }}
    >
      {/* Subtle ambient glow */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at 22% 52%, rgba(34, 211, 238, 0.10) 0%, transparent 40%), radial-gradient(circle at 65% 48%, rgba(56, 189, 248, 0.14) 0%, transparent 46%)',
          pointerEvents: 'none',
        }}
      />

      {/* Clean Macro Overview Map (only visible before/after portal zoom into each chapter) */}
      {config.masterDiagram && (
        <MasterOverviewLayer master={config.masterDiagram} scenes={scenes} />
      )}

      {/* Multi-Scene / Dedicated Chapter Sub-Diagrams */}
      {scenes.map((scene, idx) => (
        <SceneLayer
          key={scene.id}
          scene={scene}
          narration={config.narrationSegments}
          isFirst={idx === 0}
          isLast={idx === scenes.length - 1}
        />
      ))}

      {/* Voiceover Narration Audio */}
      {config.narrationSegments?.map((seg) => (
        <Sequence key={seg.id} from={seg.startFrame} durationInFrames={seg.windowFrames}>
          <Audio src={staticFile(seg.asset)} volume={1} />
        </Sequence>
      ))}

      {/* Synchronized Line-Connection & Arrival SFX */}
      {config.enableFlowSfx &&
        allEdges.map((edge) => {
          const [startF, endF] = edge.activeRange;
          const travelDur = Math.max(15, Math.min(60, endF - startF));
          const arrivalFrame = Math.max(startF + 10, endF - 8);
          const arrivalAsset =
            edge.badge === 'check'
              ? 'audio/engine/flow-verified.wav'
              : edge.badge === 'cross' || edge.accent === 'crimson'
                ? 'audio/engine/flow-rejected.wav'
                : 'audio/engine/flow-arrival.wav';
          return (
            <React.Fragment key={`sfx-${edge.id}`}>
              <Sequence from={startF} durationInFrames={travelDur}>
                <Audio src={staticFile('audio/engine/flow-travel.wav')} volume={0.28} />
              </Sequence>
              <Sequence from={arrivalFrame} durationInFrames={18}>
                <Audio src={staticFile(arrivalAsset)} volume={0.35} />
              </Sequence>
            </React.Fragment>
          );
        })}

      {/* Style 2 HUD: ChannelName (top-left), ChapterTitle (top-right), SceneTitle, Bottom Note Card & Segmented Progress Bar */}
      <Style2HudOverlay captions={config.captions} durationInFrames={config.durationInFrames} />

      {/* Studio-Only 390px Portrait Phone Simulator Overlay */}
      {isStudioPreview && mobilePreview && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(2, 6, 18, 0.92)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
            zIndex: 50,
          }}
        >
          <div
            style={{
              padding: '28px 18px 36px',
              borderRadius: 48,
              background: '#0F172A',
              border: '3px solid #334155',
              boxShadow: '0 32px 80px rgba(0,0,0,0.85)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 14,
            }}
          >
            <div style={{ width: 96, height: 14, borderRadius: 99, background: '#020617' }} />
            <div
              style={{
                width: 390,
                height: isPortrait ? 693 : 220,
                borderRadius: 12,
                overflow: 'hidden',
                border: '1px solid #38BDF8',
                position: 'relative',
                background: '#040B20',
              }}
            >
              <div
                style={{
                  width,
                  height,
                  transformOrigin: '0 0',
                  transform: `scale(${390 / width})`,
                  position: 'relative',
                }}
              >
                {config.masterDiagram && <MasterOverviewLayer master={config.masterDiagram} scenes={scenes} />}
                {scenes.map((scene, idx) => (
                  <SceneLayer
                    key={`m-${scene.id}`}
                    scene={scene}
                    narration={config.narrationSegments}
                    isFirst={idx === 0}
                    isLast={idx === scenes.length - 1}
                  />
                ))}
                <Style2HudOverlay captions={config.captions} durationInFrames={config.durationInFrames} />
              </div>
            </div>
            <div style={{ fontSize: 16, color: '#94A3B8', fontWeight: 600 }}>
              📱 Phone Portrait Simulation (390px wide · {isPortrait ? '9:16' : '16:9'})
            </div>
          </div>
        </div>
      )}

      {/* Studio-Only Subtitle Review Overlay (never burned into MP4) */}
      {config.reviewCues && <StudioReviewCaptions cues={config.reviewCues} />}
    </AbsoluteFill>
  );
};
