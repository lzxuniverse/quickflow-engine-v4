import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Internals, useCurrentFrame, useRemotionEnvironment, useVideoConfig } from 'remotion';
import captionConfig from '../../config/captions.json';

export type SubtitleLang = 'vi' | 'en' | 'es' | 'fr' | 'de' | 'pt-BR';

export interface ReviewCue {
  fromMs: number;
  toMs: number;
  en: string;
  vi: string;
  es?: string;
  fr?: string;
  de?: string;
  'pt-BR'?: string;
}

const LANG_LABELS: Record<SubtitleLang, string> = {
  vi: 'Tiếng Việt',
  en: 'English',
  es: 'Español',
  fr: 'Français',
  de: 'Deutsch',
  'pt-BR': 'Português (BR)',
};

export const showReviewCaptions = (env: {
  isStudio: boolean;
  isRendering: boolean;
  isClientSideRendering: boolean;
}) => env.isStudio && !env.isRendering && !env.isClientSideRendering;

// Portal renders inside Studio's document.body, never burned into the exported video.
const ReviewPanel: React.FC<{ cues: readonly ReviewCue[]; defaultEnabled: boolean }> = ({
  cues,
  defaultEnabled,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { playbackRate, setPlaybackRate } = Internals.usePlaybackRate();
  const [host, setHost] = useState<HTMLDivElement | null>(null);
  const [enabled, setEnabled] = useState(defaultEnabled);
  const [mobilePreview, setMobilePreview] = useState(false);
  const [language, setLanguage] = useState<SubtitleLang>(
    (captionConfig.studioPreview.language as SubtitleLang) ?? 'vi'
  );

  const toggleMobilePreview = () => {
    setMobilePreview((prev) => {
      const next = !prev;
      window.dispatchEvent(new CustomEvent('quickflow:mobile-preview', { detail: next }));
      return next;
    });
  };

  useEffect(() => {
    setPlaybackRate(captionConfig.studioPreview.playbackRate);
    try {
      localStorage.setItem('remotion.playbackrate', String(captionConfig.studioPreview.playbackRate));
    } catch {
      /* Storage may be disabled. */
    }
  }, [setPlaybackRate]);

  const normalSpeed = () => {
    setPlaybackRate(1);
    try {
      localStorage.setItem('remotion.playbackrate', '1');
    } catch {
      /* Ignore storage error */
    }
  };

  useEffect(() => {
    const node = document.createElement('div');
    node.dataset.studioReviewCaptions = 'true';
    document.body.appendChild(node);
    setHost(node);
    return () => {
      node.remove();
    };
  }, []);

  const ms = (frame / fps) * 1000;
  const cue = cues.find(
    (c) => frame >= Math.round((c.fromMs * fps) / 1000) && frame < Math.round((c.toMs * fps) / 1000)
  );
  if (!host) return null;

  const activeText = cue?.[language] ?? cue?.en;

  return createPortal(
    <aside
      data-testid="studio-review-captions"
      style={{
        position: 'fixed',
        bottom: 18,
        right: 18,
        width: 'min(720px, calc(100vw - 36px))',
        zIndex: 1000,
        background: 'rgba(10, 18, 38, 0.96)',
        border: '1px solid #38BDF8',
        borderRadius: 12,
        color: '#F8FAFC',
        fontFamily: 'Inter, system-ui, sans-serif',
        boxShadow: '0 8px 28px rgba(0,0,0,0.6)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 12px', fontSize: 13 }}>
        <button
          type="button"
          aria-label="Bật/tắt phụ đề xem trước"
          aria-pressed={enabled}
          onClick={() => setEnabled((v) => !v)}
          style={{
            cursor: 'pointer',
            background: enabled ? '#0EA5E9' : '#334155',
            color: 'white',
            border: 0,
            borderRadius: 6,
            padding: '5px 10px',
            fontWeight: 600,
          }}
        >
          CC {enabled ? 'Bật' : 'Tắt'}
        </button>

        <select
          aria-label="Ngôn ngữ phụ đề xem trước"
          value={language}
          onChange={(e) => setLanguage(e.target.value as SubtitleLang)}
          style={{
            background: '#1E293B',
            color: 'white',
            padding: '5px 8px',
            borderRadius: 6,
            border: '1px solid #475569',
          }}
        >
          {(Object.keys(LANG_LABELS) as SubtitleLang[]).map((lang) => (
            <option key={lang} value={lang}>
              {LANG_LABELS[lang]}
            </option>
          ))}
        </select>

        <button
          type="button"
          aria-label="Tốc độ chuẩn 1×"
          onClick={normalSpeed}
          style={{
            cursor: 'pointer',
            background: playbackRate === 1 ? '#1E293B' : '#B45309',
            color: 'white',
            border: 0,
            borderRadius: 6,
            padding: '5px 8px',
          }}
        >
          {playbackRate}×{playbackRate === 1 ? '' : ' → 1×'}
        </button>

        <button
          type="button"
          aria-label="Mô phỏng màn hình điện thoại 390px"
          aria-pressed={mobilePreview}
          onClick={toggleMobilePreview}
          style={{
            cursor: 'pointer',
            background: mobilePreview ? '#8B5CF6' : '#1E293B',
            color: 'white',
            border: mobilePreview ? '1px solid #C4B5FD' : '1px solid #475569',
            borderRadius: 6,
            padding: '5px 10px',
            fontWeight: 600,
          }}
        >
          📱 {mobilePreview ? 'Phone 390px: Bật' : 'Phone 390px'}
        </button>

        <span style={{ color: '#94A3B8', fontSize: 12 }}>
          Chỉ xem trong Studio · Không xuất vào video
        </span>
      </div>

      {enabled && (
        <div
          data-testid="studio-review-caption-text"
          data-frame={frame}
          lang={language}
          style={{
            padding: '2px 16px 12px',
            minHeight: 48,
            fontSize: 18,
            lineHeight: 1.45,
            textAlign: 'center',
            whiteSpace: 'pre-line',
          }}
        >
          {activeText ??
            (!cues.length
              ? 'Chưa có dữ liệu phụ đề duyệt cho video này.'
              : ms < cues[0].fromMs
                ? 'Nhấn Play để xem phụ đề.'
                : '\u00a0')}
        </div>
      )}
    </aside>,
    host
  );
};

export const StudioReviewCaptions: React.FC<{
  cues: readonly ReviewCue[];
  defaultEnabled?: boolean;
}> = ({ cues, defaultEnabled = captionConfig.studioPreview.enabled }) => {
  const env = useRemotionEnvironment();
  return showReviewCaptions(env) ? <ReviewPanel cues={cues} defaultEnabled={defaultEnabled} /> : null;
};
