import React, { useId } from 'react';
import { AbsoluteFill, Audio, staticFile } from 'remotion';
import { CanonicalHeadline } from './canonical';
import { MotionGroup } from './staging';
import { palette as C, sceneDesign, typography } from './tokens';
import { EngineTypography } from './typography';

/** Exact ~5s closing outro scene copied from quickflow-engine-new */
export const OutroThanks: React.FC<{
  headline?: string;
  cta?: string;
  closingLine?: string;
  at?: number;
}> = ({
  headline = 'THANKS FOR WATCHING',
  cta = 'LIKE • SUBSCRIBE • SHARE',
  closingLine = 'SEE YOU IN THE NEXT QUICKFLOW',
  at,
}) => {
  const key = useId().replace(/:/g, '');
  const glow = `outro-glow-${key}`;
  return (
    <MotionGroup at={at}>
      <g data-layout="outro-thanks">
        <defs>
          <filter id={glow} x="-20%" y="-40%" width="140%" height="180%">
            <feGaussianBlur stdDeviation="7" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <CanonicalHeadline
          role="closing"
          text={headline}
          x={80}
          y={282}
          fontSize={105}
          maxWidth={1760}
          maxHeight={150}
          maxLines={1}
        />
        <g filter={`url(#${glow})`}>
          <rect
            x="400"
            y="450"
            width="1120"
            height="114"
            rx="57"
            fill="#0B182E"
            fillOpacity="0.65"
            stroke={sceneDesign.titleTo}
            strokeWidth="4"
          />
        </g>
        <CanonicalHeadline
          role="closing"
          treatment="flat"
          text={cta}
          x={440}
          y={468}
          fontSize={56}
          maxWidth={1040}
          maxHeight={82}
          maxLines={1}
        />
        <CanonicalHeadline
          role="closing"
          treatment="flat"
          text={closingLine}
          x={130}
          y={586}
          fontSize={48}
          maxWidth={1660}
          maxHeight={108}
          maxLines={1}
        />
      </g>
    </MotionGroup>
  );
};

/** Standalone previewable ~5s OutroThanks composition with voiceover. */
export const OutroThanksComposition: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg, fontFamily: typography.family }}>
    <svg
      data-testid="outro-thanks-scene"
      viewBox="0 0 1920 1080"
      width="1920"
      height="1080"
      style={{ fontFamily: typography.family }}
    >
      <EngineTypography />
      <OutroThanks />
    </svg>
    <Audio src={staticFile('audio/engine/outro-thanks.mp3')} volume={1} />
  </AbsoluteFill>
);
