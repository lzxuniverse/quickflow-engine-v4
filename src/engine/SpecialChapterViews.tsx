import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { QUICKFLOW_THEME } from '../theme/quickflowTheme';
import type { BuildPromptVariant, RoadmapChapterItem } from './types';
import {centeredCardPlacement} from './stageChromeGeometry';

export const RoadmapChapterView: React.FC<{
  items: RoadmapChapterItem[];
  frameRange: [number, number];
}> = ({ items }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isPortrait = height > width;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: isPortrait ? '240px 44px 180px' : '185px 110px 140px',
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: isPortrait ? '1fr' : 'repeat(6, minmax(0, 1fr))',
          gap: isPortrait ? 18 : 26,
          width: '100%',
          maxWidth: 1640,
        }}
      >
        {items.map((item, idx) => {
          const isFocused = frame >= item.frameRange[0] && frame <= item.frameRange[1];
          return (
            <div
              key={item.id}
              style={{
                ...(isPortrait?{}:centeredCardPlacement(idx,items.length)),
                padding: isPortrait ? '18px 22px' : '24px 26px',
                borderRadius: 18,
                background: isFocused
                  ? 'linear-gradient(155deg, #122658 0%, #091433 100%)'
                  : 'rgba(11, 19, 36, 0.85)',
                border: `1.5px solid ${isFocused ? '#38BDF8' : 'rgba(96, 165, 250, 0.22)'}`,
                boxShadow: isFocused
                  ? '0 16px 40px rgba(0,0,0,0.6), 0 0 26px rgba(56,189,248,0.28)'
                  : '0 12px 28px rgba(0,0,0,0.4)',
                display: 'flex',
                alignItems: 'center',
                gap: 18,
              }}
            >
              <div
                style={{
                  fontSize: isPortrait ? 30 : 38,
                  fontWeight: 800,
                  background: 'linear-gradient(90deg, #D946EF, #38BDF8)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  minWidth: 52,
                  textAlign: 'center',
                }}
              >
                {String(idx + 1).padStart(2, '0')}
              </div>
              <div style={{ width: 1, height: 54, background: 'rgba(148,163,184,0.22)' }} />
              <div>
                <div style={{ fontSize: 32, fontWeight: 700, color: '#F8FAFC' }}>
                  {item.title}
                </div>
                <div style={{ fontSize: 26, color: '#CBD5E1', marginTop: 4 }}>
                  {item.outcome}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const BuildItWithAiView: React.FC<{
  variants: BuildPromptVariant[];
  frameRange: [number, number];
}> = ({ variants, frameRange }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isPortrait = height > width;
  const [startF, endF] = frameRange;
  const perTab = Math.max(1, (endF - startF) / Math.max(1, variants.length));
  const activeIdx = Math.min(
    variants.length - 1,
    Math.max(0, Math.floor((frame - startF) / perTab))
  );
  const current = variants[activeIdx];

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: isPortrait ? '240px 44px 190px' : '185px 140px 145px',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 1520,
          borderRadius: 22,
          background: 'rgba(9, 17, 38, 0.94)',
          border: '1.5px solid rgba(56, 189, 248, 0.45)',
          boxShadow: '0 24px 64px rgba(0,0,0,0.7), 0 0 36px rgba(56,189,248,0.16)',
          overflow: 'hidden',
        }}
      >
        {/* Language Tabs */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${variants.length}, 1fr)`,
            borderBottom: '1px solid rgba(148,163,184,0.18)',
            background: 'rgba(5, 11, 26, 0.9)',
          }}
        >
          {variants.map((v, idx) => {
            const active = idx === activeIdx;
            return (
              <div
                key={v.language}
                style={{
                  padding: '14px 20px',
                  textAlign: 'center',
                  fontSize: 30,
                  fontWeight: 700,
                  color: active ? '#38BDF8' : '#64748B',
                  borderBottom: active ? '3px solid #38BDF8' : '3px solid transparent',
                  background: active ? 'rgba(56,189,248,0.08)' : 'transparent',
                }}
              >
                {v.language}
              </div>
            );
          })}
        </div>

        {/* Full Prompt Composer */}
        <div style={{ padding: isPortrait ? '24px 26px' : '30px 38px' }}>
          <div style={{ fontSize: 28, fontWeight: 700, color: '#A78BFA', marginBottom: 10 }}>
            {current.title} — Copy full prompt from description into your AI coding agent
          </div>
          <div
            style={{
              fontFamily: QUICKFLOW_THEME.fonts.mono,
              fontSize: isPortrait ? 32 : 30,
              lineHeight: 1.5,
              color: '#E2E8F0',
              whiteSpace: 'pre-wrap',
            }}
          >
            {current.prompt}
          </div>
        </div>
      </div>
    </div>
  );
};
