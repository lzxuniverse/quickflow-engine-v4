import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { ReadableHeadline } from '../style2/ReadableHeadline';
import {TechnicalArtwork,ProofCrop} from './ProofArtwork';
import {proofBadgeMaterial} from './proofStyle';
import { ChannelName } from '../style2/ChannelName';
import { EngineTypography } from '../style2/typography';
import { getAccentHex, QUICKFLOW_THEME } from '../theme/quickflowTheme';
import type { SceneCaption } from './types';

interface Style2HudOverlayProps {
  captions: SceneCaption[];
  durationInFrames: number;
}

export const Style2HudOverlay: React.FC<Style2HudOverlayProps> = ({
  captions,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isPortrait = height > width;

  const activeCaption = captions.find(
    (c) => frame >= c.frameRange[0] && frame <= c.frameRange[1]
  );

  const chapterTitle = activeCaption?.chapterTitle ?? activeCaption?.kicker ?? '';
  const sceneTitle = activeCaption?.sceneTitle ?? '';
  const accent = activeCaption ? getAccentHex(activeCaption.accent) : QUICKFLOW_THEME.colors.cyan;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        fontFamily: QUICKFLOW_THEME.fonts.sans,
      }}
    >
      {/* Top Safe-Zone Scrim so zoomed diagram never collides with Header/Title */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: isPortrait ? 250 : 185,
          background:
            'linear-gradient(180deg, #040B20 55%, rgba(4, 11, 32, 0.88) 78%, rgba(4, 11, 32, 0) 100%)',
        }}
      />

      {/* Bottom Safe-Zone Scrim so zoomed diagram never collides with Note Card / Progress Bar */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: isPortrait ? 260 : 175,
          background:
            'linear-gradient(0deg, #040B20 58%, rgba(4, 11, 32, 0.88) 80%, rgba(4, 11, 32, 0) 100%)',
        }}
      />

      {/* Top Bar SVG: Exact Style 2 ChannelName (top-left), Chapter Title (top-right), Scene Title */}
      <svg
        viewBox={`0 0 ${isPortrait ? 1080 : 1920} ${isPortrait ? 260 : 185}`}
        width={isPortrait ? 1080 : 1920}
        height={isPortrait ? 260 : 185}
        style={{ position: 'absolute', top: 0, left: 0 }}
      >
        <EngineTypography />
        <g data-region="brand">
          <svg x={isPortrait?44:64} y={22} width={isPortrait?310:370} height={42}><ProofCrop crop={[33,18,365,37]} label="LZX–QUICKFLOW"/></svg>
        </g>

        {chapterTitle && (
          <text
            x={isPortrait ? 1036 : 1856}
            y={50}
            textAnchor="end"
            fill="#38BDF8"
            fontSize={isPortrait ? 22 : 24}
            fontWeight={700}
            fontFamily="Inter, system-ui, sans-serif"
          >
            {chapterTitle}
          </text>
        )}

        {sceneTitle && (
          <ReadableHeadline
            text={sceneTitle}
            x={isPortrait ? 44 : 64}
            y={76}
            fontSize={isPortrait ? 38 : 48}
            maxWidth={isPortrait ? 992 : 1780}
            maxHeight={isPortrait ? 92 : 76}
            maxLines={isPortrait ? 2 : 1}
          />
        )}
      </svg>

      {/* Bottom Centered Explanation / Note Card (Style 2 matching screenshot) */}
      {activeCaption && (
        <div
          data-qf-note
          style={{
            position: 'absolute',
            left: '50%',
            bottom: isPortrait ? 120 : 54,
            transform: 'translateX(-50%)',
            width: isPortrait ? 'calc(100% - 140px)' : 'min(1500px, calc(100% - 160px))',
            padding: isPortrait ? '18px 24px' : '16px 28px',
            borderRadius: 16,
            background: 'linear-gradient(135deg,#10285C,#061236)',
            border: `1.5px solid ${accent}AA`,
            boxShadow: `0 18px 44px rgba(0, 0, 0, 0.58), inset 0 1px 0 rgba(255,255,255,0.08)`,
            backdropFilter: 'blur(12px)',
            display: 'flex',
            alignItems: 'center',
            gap: 20,
          }}
        >
          {/* Icon Badge */}
          <div
            style={{
              width: isPortrait ? 50 : 46,
              height: isPortrait ? 50 : 46,
              borderRadius: 12,
              background: `${accent}1E`,
              border: `1.5px solid ${accent}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <TechnicalArtwork kind="report"/>
          </div>

          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontSize: isPortrait ? 28 : 24,
                fontWeight: 700,
                color: accent,
                marginBottom: 3,
              }}
            >
              {activeCaption.kicker}
            </div>
            <div
              style={{
                fontSize: isPortrait ? 34 : 30,
                fontWeight: 500,
                color: '#F1F5F9',
                lineHeight: 1.3,
              }}
            >
              {activeCaption.headline}
            </div>
          </div>
        </div>
      )}

      {/* Bottom Segmented Chapter Progress Bar */}
      <div
        style={{
          position: 'absolute',
          left: isPortrait ? 44 : 180,
          right: isPortrait ? 44 : 180,
          bottom: isPortrait ? 78 : 22,
          display: 'flex',
          gap: 10,
          alignItems: 'center',
        }}
      >
        {captions.map((cap, idx) => {
          const [s, e] = cap.frameRange;
          const total = Math.max(1, e - s);
          const pct = frame < s ? 0 : frame > e ? 100 : ((frame - s) / total) * 100;
          const segAccent = getAccentHex(cap.accent);
          return (
            <div
              key={idx}
              style={{
                flex: Math.max(1, (e - s) / Math.max(1, durationInFrames)),
                height: 4,
                borderRadius: 99,
                background: 'rgba(148, 163, 184, 0.22)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${pct}%`,
                  height: '100%',
                  background: segAccent,
                  boxShadow: pct > 0 && pct < 100 ? `0 0 8px ${segAccent}` : undefined,
                }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};
