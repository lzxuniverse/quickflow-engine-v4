import {ReferenceVideoHud} from './ReferenceVideoHud';
import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import {TechnicalArtwork} from './ProofArtwork';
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
  const { width, height, fps } = useVideoConfig();
  const isPortrait = height > width;

  const activeCaption = captions.find(
    (c) => frame >= c.frameRange[0] && frame < c.frameRange[1]
  );

  const chapterTitle = activeCaption?.chapterTitle ?? activeCaption?.kicker ?? '';
  const sceneTitle = activeCaption?.sceneTitle ?? activeCaption?.kicker.replace(/^\d+\s*[•·./-]\s*/, '') ?? '';
  const hudChapters=captions.reduce<{id:string;title:string;start:number;end:number}[]>((all,caption)=>{
    const title=caption.chapterTitle??caption.kicker,last=all.at(-1);
    if(last?.title===title)last.end=caption.frameRange[1];
    else all.push({id:`chapter-${all.length}`,title,start:caption.frameRange[0],end:caption.frameRange[1]});
    return all;
  },[]);
  const accent = activeCaption ? getAccentHex(activeCaption.accent) : QUICKFLOW_THEME.colors.cyan;

  if(frame>=durationInFrames)return null;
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

      {/* Bottom Centered Explanation / Note Card (Style 2 matching screenshot) */}
      {activeCaption && (
        <div
          data-qf-note
          style={{
            position: 'absolute',
            left: '50%',
            bottom: isPortrait ? 120 : 105,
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

      <ReferenceVideoHud frame={frame} fps={fps} width={width} height={height} duration={durationInFrames} sceneStart={activeCaption?.frameRange[0]??0} sceneTitle={sceneTitle} chapterTitle={chapterTitle} chapters={hudChapters}/>

    </div>
  );
};
