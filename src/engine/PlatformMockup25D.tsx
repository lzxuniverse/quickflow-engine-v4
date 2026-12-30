import {RadialPlatformWindow} from './RadialPlatformWindow';
import {ProofArtwork} from './ProofArtwork';
import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { QUICKFLOW_THEME, getAccentHex } from '../theme/quickflowTheme';
import type { CalloutDef, PlatformMockupKind } from './types';
import {getPlatformAppearance, readableBrandText} from './platformAppearance';

interface PlatformMockup25DProps {
  callout: CalloutDef;
  width?: number;
  height?: number;
  timelineFrame?:number;
}

const PLATFORM_BRAND: Record<
  PlatformMockupKind,
  { name: string; domain: string; color: string; short: string }
> = {
  cursor: { name: 'Cursor', domain: 'Workspace / MCP', color: '#D4D4D4', short: '↗' },
  antigravity: { name: 'Antigravity', domain: 'Workspace / Agent', color: '#8AB4F8', short: 'A' },
  shopify: { name: 'Shopify Admin', domain: 'admin.shopify.com/orders', color: '#95BF47', short: 'S' },
  booking: { name: 'Booking.com', domain: 'booking.com/hotels', color: '#006CE4', short: 'B.' },
  stripe: { name: 'Stripe Dashboard', domain: 'dashboard.stripe.com/payments', color: '#635BFF', short: 'S' },
  gmail: { name: 'Gmail', domain: 'mail.google.com', color: '#EA4335', short: 'M' },
  sheets: { name: 'Google Sheets', domain: 'sheets.google.com', color: '#0F9D58', short: '⊞' },
  airtable: { name: 'Airtable', domain: 'airtable.com/base', color: '#FCB400', short: '◈' },
  chatgpt: { name: 'ChatGPT', domain: 'chatgpt.com', color: '#10A37F', short: '✦' },
  gemini: { name: 'Gemini', domain: 'gemini.google.com', color: '#4285F4', short: '✦' },
  postgres: { name: 'PostgreSQL', domain: 'pgadmin · pr_audit', color: '#336791', short: 'DB' },
  github: { name: 'GitHub', domain: 'github.com/lzx/quickflow-v4/pulls', color: '#238636', short: 'GH' },
  claude: { name: 'Claude', domain: 'claude.ai/chat', color: '#D97757', short: 'C' },
  'policy-hud': { name: 'MCP Security Gate', domain: 'mcp.host/permissions', color: '#10B981', short: '✓' },
  'analytics-hud': { name: 'JSON-RPC Inspector', domain: 'mcp.protocol/2025-03-26', color: '#38BDF8', short: '{}' },
};

const ClockedPlatformMockup:React.FC<PlatformMockup25DProps>=(props)=>{
  const frame=useCurrentFrame();return <PlatformMockupBody {...props} frame={frame}/>;
};
export const PlatformMockup25D:React.FC<PlatformMockup25DProps>=(props)=>props.timelineFrame===undefined?<ClockedPlatformMockup {...props}/>:<PlatformMockupBody {...props} frame={props.timelineFrame}/>;
const PlatformMockupBody: React.FC<PlatformMockup25DProps&{frame:number}> = ({ callout, width = 672, height = 300, frame }) => {
  const appearance=callout.platform?getPlatformAppearance(callout.platform):undefined;
  const accent = appearance?.accent ?? getAccentHex(callout.accent);

  // Abstract / non-platform blocks: render a clean minimal text note instead of a browser window
  if (!callout.platform) {
    return (
      <div
        style={{
          minWidth: 260,
          maxWidth: 360,
          padding: '12px 16px',
          borderRadius: 14,
          background: 'rgba(10, 20, 46, 0.94)',
          border: `1.5px solid ${accent}`,
          boxShadow: `0 14px 36px rgba(0,0,0,0.65), 0 0 22px ${accent}38`,
          fontFamily: QUICKFLOW_THEME.fonts.sans,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 19, fontWeight: 700, color: '#F8FAFC' }}>{callout.title}</span>
          {callout.badge && (
            <span
              style={{
                fontSize: 10.5,
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: 999,
                background: `${accent}24`,
                color: accent,
                border: `1px solid ${accent}66`,
              }}
            >
              {callout.badge}
            </span>
          )}
        </div>
        {callout.lines.map((line, i) => (
          <div key={i} style={{ fontSize: 13, color: i === 0 ? '#E2E8F0' : '#94A3B8', marginTop: 5 }}>
            {line}
          </div>
        ))}
      </div>
    );
  }

  const kind = callout.platform;
  const brand = PLATFORM_BRAND[kind];

  const [startF, endF] = callout.frameRange;
  const localFrame = Math.max(0, frame - startF);
  const totalDur = Math.max(1, endF - startF);
  const progress = Math.min(1, localFrame / Math.max(30, totalDur * 0.65));
  const meta = callout.platformMeta;

  const isWebChat = kind === 'claude' || kind === 'chatgpt' || kind === 'gemini';
  const compact=width/(height/250)<480;

  // ChatGPT and hotel windows share the proof artboard with the architecture renderer.
  if(kind==='chatgpt') return <RadialPlatformWindow width={width} height={height} elapsed={localFrame} portrait={height>width} projection={{entity:callout.nodeId,kind:'chat',prompt:progress<.72?(meta?.primaryText??callout.title):undefined,answer:progress>=.72?(meta?.responseText??callout.lines.join('. ')):undefined,status:meta?.status??'Connected'}}/>;
  if(kind==='booking') return <RadialPlatformWindow width={width} height={height} elapsed={localFrame} portrait={height>width} projection={{entity:callout.nodeId,kind:'hotel',answer:meta?.primaryText??callout.title,status:meta?.status??'Hotel result',facts:meta?.amount?[['Price',meta.amount]]:undefined}}/>;


  return (
    <div
      data-qf-platform={kind}
      data-platform-color-mode="dark"
      style={{
        ...({
          '--platform-text':appearance!.text,'--platform-muted':appearance!.muted,
          '--platform-surface':appearance!.surface,'--platform-accent':appearance!.accent,
          '--platform-border':appearance!.border,'--platform-success':'#24EFA8',
        } as React.CSSProperties),
        colorScheme:'dark',
        width: width / (height / 250),
        height: 250,
        boxSizing: 'border-box',
        zoom: height / 250,
        borderRadius: 16,
        background: appearance!.background,
        backdropFilter: 'blur(18px)',
        border: `2px solid ${accent}`,
        color:appearance!.text,
        boxShadow: `inset 0 2px 2px #9ADCFF66,0 5px 0 #010720,0 0 18px ${accent}44,0 16px 32px #0008`,
        overflow: 'hidden',
        fontFamily: QUICKFLOW_THEME.fonts.sans,
      }}
    >
      {/* Colorful dark application chrome; the surrounding diagram stays dark. */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '9px 14px',
          background: appearance!.sidebar,
          borderBottom: '1px solid rgba(148, 163, 184, 0.22)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ display: 'flex', gap: 5 }}>
            <span style={{ width: 8, height: 8, borderRadius: 99, background: '#EF4444' }} />
            <span style={{ width: 8, height: 8, borderRadius: 99, background: '#F59E0B' }} />
            <span style={{ width: 8, height: 8, borderRadius: 99, background: '#10B981' }} />
          </div>
          <span
            style={{
              width: 20,
              height: 20,
              borderRadius: 5,
              background: brand.color,
              color: readableBrandText(brand.color),
              fontSize: 12,
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {brand.short}
          </span>
          <span style={{ fontSize: 18, fontWeight: 700, color: appearance!.headerText }}>{brand.name}</span>
        </div>
        <span style={{ display:compact?'none':undefined, fontSize: 12, color: appearance!.headerMuted, fontFamily: QUICKFLOW_THEME.fonts.mono }}>
          {meta?.domain ?? brand.domain}
        </span>
      </div>

      {/* Focused Application UI Body */}
      <div style={{ padding: isWebChat ? '14px 16px' : '10px 16px' }}>
        {!isWebChat && (
          <div style={{ display: 'flex', gap: 14, paddingBottom: 9, marginBottom: 10, borderBottom: `1px solid ${brand.color}66`, fontSize: 12, color: 'var(--platform-muted)' }}>
            {(kind === 'github' ? ['⌘ quickflow-v4', 'Code', 'Pull requests', 'Actions']
              : kind === 'postgres' ? ['pgAdmin 4', 'Query Tool', 'Data Output', 'Messages']
              : kind === 'shopify' ? ['Shopify', 'Home', 'Orders', 'Products', 'Customers']
              : kind === 'cursor' || kind === 'antigravity' ? ['Explorer', 'mcp-server.ts', 'Terminal', 'Agent']
              : [brand.name, callout.title]).filter((_,index)=>!compact||index===0||index===2).map((tab, index) => <span key={tab} style={{ color: index === 1 ? accent : undefined, fontWeight: index === 1 ? 800 : 500 }}>{tab}</span>)}
          </div>
        )}
        {(kind === 'cursor' || kind === 'antigravity') && (
          <div style={{ display: 'grid', gridTemplateColumns: compact?'1fr':'95px 1fr', gap: 12, fontSize: compact?16:18, lineHeight: 1.5 }}>
            {!compact && <div style={{ color: 'var(--platform-muted)', borderRight: '1px solid var(--platform-border)' }}>WORKSPACE<br />src/<br /> mcp-server.ts<br />package.json</div>}
            <div><div style={{ fontFamily: QUICKFLOW_THEME.fonts.mono, color: 'var(--platform-accent)' }}>MCP server · Connected</div><div style={{ color: 'var(--platform-text)', marginTop: 12 }}>{meta?.primaryText ?? 'Use the connected MCP tools in this workspace.'}</div><div style={{ color: 'var(--platform-success)', marginTop: 12 }}>{progress > 0.6 ? meta?.responseText ?? 'Tool response received.' : 'Agent is calling the MCP server…'}</div></div>
          </div>
        )}
        {isWebChat && (
          <WebChatbotUI
            brandName={brand.name}
            modelLabel={
              kind === 'gemini'
                  ? 'Gemini ▾'
                  : 'Claude ▾'
            }
            promptText={meta?.primaryText ?? 'Check open PRs in quickflow-v4 & log to Postgres'}
            progress={progress}
            accent={accent}
            brandColor={brand.color}
            responseText={meta?.responseText ?? callout.lines.join('. ')}
            kind={kind}
            compact={compact}
          />
        )}

        {kind === 'github' && <GitHubPrWindowUI progress={progress} compact={compact} />}

        {kind === 'postgres' && <PostgresTableWindowUI progress={progress} compact={compact} />}

        {kind === 'shopify' && (
          <ShopifyOrdersWindowUI
            orderText={meta?.primaryText ?? 'Order #4305 • Wireless Hub'}
            status={meta?.status ?? 'RETURN WINDOW: 24H'}
            accent={accent}
            compact={compact}
          />
        )}

        {kind === 'stripe' && (
          <StripeLedgerWindowUI
            amount={meta?.amount ?? '$49.00'}
            status={meta?.status ?? 'DECLINED'}
            accent={accent}
          />
        )}

        {kind === 'policy-hud' && (
          <ApprovalModalUI
            title={callout.title}
            detail={callout.lines[0] ?? 'Allow MCP Server to execute tool?'}
            subdetail={callout.lines[1] ?? ''}
            isDenied={callout.accent === 'crimson'}
            progress={progress}
            accent={accent}
          />
        )}

        {kind === 'analytics-hud' && (
          <JsonRpcInspectorUI
            title={callout.title}
            line1={callout.lines[0] ?? 'tools/list • resources/list • prompts/list'}
            line2={callout.lines[1] ?? 'Schemas injected into LLM context'}
            progress={progress}
            accent={accent}
          />
        )}

      </div>
    </div>
  );
};

/* ---------- 1. Authentic Web Chatbot (ChatGPT / Claude / Gemini Web) ---------- */
const WebChatbotUI: React.FC<{
  brandName: string;
  modelLabel: string;
  promptText: string;
  progress: number;
  accent: string;
  brandColor: string;
  responseText: string;
  kind: PlatformMockupKind;
  compact:boolean;
}> = ({ brandName, modelLabel, promptText, progress, accent, brandColor, responseText, kind, compact }) => {
  const palette=getPlatformAppearance(kind);
  const typedLen = Math.floor(
    interpolate(progress, [0.05, 0.52], [0, promptText.length], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );
  const sent = progress >= 0.58;
  const replying = progress >= 0.72;

  return (
    <div style={{ display: 'flex', height: 200, margin: '-14px -16px' }}>
      {/* Authentic Compact Left Sidebar */}
      <div
        style={{
          width: 118,
          padding: '10px 8px',
          background: palette.sidebar,
          borderRight: '1px solid rgba(148, 163, 184, 0.16)',
          display: compact ? 'none' : 'flex',
          flexDirection: 'column',
          gap: 6,
          flexShrink: 0,
        }}
      >
        <div
          style={{
            padding: '5px 8px',
            borderRadius: 7,
            background: 'rgba(255, 255, 255, 0.08)',
            border: '1px solid rgba(148, 163, 184, 0.22)',
            fontSize: 11,
            fontWeight: 700,
            color: 'var(--platform-text)',
          }}
        >
          ✎ New chat
        </div>
        <div style={{ fontSize: 9.5, fontWeight: 700, color: 'var(--platform-muted)', marginTop: 4, paddingLeft: 4 }}>
          Today
        </div>
        {['PR Audit', 'MCP Config', 'DB Schema'].map((item, idx) => (
          <div
            key={item}
            style={{
              padding: '4px 7px',
              borderRadius: 6,
              background: idx === 0 ? palette.surface : 'transparent',
              color: idx === 0 ? palette.text : palette.muted,
              fontSize: 10.5,
              fontWeight: idx === 0 ? 600 : 400,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {item}
          </div>
        ))}
      </div>

      {/* Main Web Chat Pane */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '8px 12px 10px' }}>
        {/* Model Switcher + User Avatar Row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
          <span
            style={{
              padding: '3px 8px',
              borderRadius: 7,
              background: 'rgba(255, 255, 255, 0.07)',
              fontSize: 11.5,
              fontWeight: 700,
              color: 'var(--platform-text)',
            }}
          >
            {modelLabel}
          </span>
          <span
            style={{
              width: 20,
              height: 20,
              borderRadius: 99,
              background: palette.surface,
              border: `1px solid ${palette.border}`,
              color: 'var(--platform-text)',
              fontSize: 10,
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            U
          </span>
        </div>

        {/* Chat Thread */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8, justifyContent: 'center' }}>
          {sent ? (
            <div
              style={{
                alignSelf: 'flex-end',
                padding: '7px 12px',
                borderRadius: kind === 'claude' ? 8 : 16,
                background: palette.surface,
                border: '1px solid rgba(148, 163, 184, 0.25)',
                color: 'var(--platform-text)',
                fontSize: 16,
                fontWeight: 500,
                maxWidth: '90%',
                lineHeight: 1.3,
              }}
            >
              {promptText}
            </div>
          ) : (
            <div style={{ textAlign: 'center', fontSize: 19, fontWeight: 700, color: 'var(--platform-text)' }}>
              {kind === 'claude' ? 'How can I help you today?' : kind === 'gemini' ? 'Hello, how can I help?' : 'What can I help with?'}
            </div>
          )}

          {replying && (
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
              <div
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 99,
                  background: brandColor,
                  color: readableBrandText(brandColor),
                  fontSize: 12,
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  marginTop: 1,
                }}
              >
                ✦
              </div>
              <div style={{ color: palette.text, fontSize: 16, lineHeight: 1.25, fontFamily: kind === 'claude' ? 'Georgia, serif' : undefined }}>
                {responseText.slice(0, Math.floor(responseText.length * Math.min(1, (progress - 0.72) / 0.28)))}
              </div>
            </div>
          )}
        </div>

        {/* Signature ChatGPT Pill Composer */}
        <div
          style={{
            marginTop: 8,
            padding: '6px 8px 6px 12px',
            borderRadius: kind === 'claude' ? 12 : 22,
            background: palette.surface,
            border: `1.5px solid ${sent ? 'rgba(148, 163, 184, 0.28)' : accent}`,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <span style={{ fontSize: 18, color: 'var(--platform-muted)', fontWeight: 600 }}>+</span>
          <span style={{ flex: 1, fontSize: 16, color: sent ? palette.muted : palette.text }}>
            {sent
              ? `Message ${brandName}...`
              : promptText.slice(0, typedLen) + (typedLen < promptText.length ? '▍' : '')}
          </span>
          <span
            style={{
              padding: '2px 7px',
              borderRadius: 99,
              background: `${palette.accent}20`,
              color: palette.accent,
              fontSize: 10.5,
              fontWeight: 700,
            }}
          >
            Tools
          </span>
          <div
            style={{
              width: 24,
              height: 24,
              borderRadius: 99,
              background: 'var(--platform-accent)',
              color: '#FFFFFF',
              fontSize: 13,
              fontWeight: 900,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            ↑
          </div>
        </div>
      </div>
    </div>
  );
};

/* ---------- 2. Compact GitHub Pull Requests UI ---------- */
const GitHubPrWindowUI: React.FC<{ progress: number; compact:boolean }> = ({ progress,compact }) => {
  const prs = [
    { id: '#142', title: 'feat: add stdio & http transport' },
    { id: '#139', title: 'fix: enforce -32001 gate' },
  ];
  const visibleCount = progress < 0.35 ? 1 : 2;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 16, fontWeight: 800, color: 'var(--platform-text)' }}>2 Open Pull Requests</span>
        <span style={{ display:compact?'none':undefined, fontSize: 13.5, color: 'var(--platform-success)', fontWeight: 700, fontFamily: QUICKFLOW_THEME.fonts.mono }}>
          list_pull_requests()
        </span>
      </div>
      {prs.slice(0, visibleCount).map((pr, i) => (
        <div
          key={pr.id}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '9px 12px',
            borderRadius: 10,
            background: i === 0 ? '#173F36' : 'var(--platform-surface)',
            border: '1px solid var(--platform-border)',
          }}
        >
          <div style={{ fontSize: compact?15:18, fontWeight: 700, color: 'var(--platform-text)' }}>
            <span style={{ color: 'var(--platform-success)' }}>●</span> {pr.id} {pr.title}
          </div>
          <span style={{ display:compact?'none':undefined, fontSize: 12, color: 'var(--platform-muted)', fontWeight: 700, fontFamily: QUICKFLOW_THEME.fonts.mono }}>
            JSON
          </span>
        </div>
      ))}
    </div>
  );
};

/* ---------- 3. Compact PostgreSQL Query + Live Table Rows ---------- */
const PostgresTableWindowUI: React.FC<{ progress: number; compact:boolean }> = ({ progress,compact }) => {
  const rows = [
    { id: 142, title: 'add stdio transport', status: 'LOGGED ✓' },
    { id: 139, title: 'enforce -32001 gate', status: 'LOGGED ✓' },
  ];
  const visibleRows = progress < 0.4 ? 1 : 2;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
      <div
        style={{
          padding: '8px 11px',
          borderRadius: 9,
          background: 'var(--platform-surface)',
          border: '1px solid var(--platform-border)',
          fontFamily: QUICKFLOW_THEME.fonts.mono,
          fontSize: 18,
          fontWeight: 600,
          color: 'var(--platform-accent)',
        }}
      >
        {progress < 0.4 ? 'INSERT INTO pr_audit VALUES ...' : 'INSERT 0 2 · Query completed'}
      </div>
      <div
        style={{
          borderRadius: 10,
          overflow: 'hidden',
          border: '1px solid rgba(148,163,184,0.24)',
          background: 'var(--platform-surface)',
        }}
      >
        {rows.slice(0, visibleRows).map((r, i) => (
          <div
            key={r.id}
            style={{
              display: 'grid',
              gridTemplateColumns: compact?'36px 1fr 26px':'64px 1fr 94px',
              padding: '8px 12px',
              fontSize: compact?14:18,
              fontWeight: 600,
              borderTop: i > 0 ? '1px solid rgba(148,163,184,0.16)' : 'none',
              color: 'var(--platform-text)',
            }}
          >
            <span style={{ color: 'var(--platform-accent)', fontWeight: 800 }}>#{r.id}</span>
            <span>{r.title}</span>
            <span style={{ color: 'var(--platform-success)', fontWeight: 800 }}>{compact?'✓':r.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ---------- 4. Real Shopify Admin Orders Screen ---------- */
const ShopifyOrdersWindowUI: React.FC<{ orderText: string; status: string; accent: string; compact:boolean }> = ({
  orderText,
  status,
  accent,
  compact,
}) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
    <div
      style={{
        display: 'flex',
        flexDirection:compact?'column':'row',
        gap:compact?8:0,
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '11px 14px',
        borderRadius: 12,
        background: 'var(--platform-surface)',
        border: '1px solid var(--platform-border)',
      }}
    >
      <div>
        <div style={{ fontSize: compact?18:22, fontWeight: 800, color: 'var(--platform-text)' }}>{orderText}</div>
        {!compact && <div style={{ fontSize: 18, color: 'var(--platform-muted)', marginTop: 3 }}>Customer: Minh Nguyen • Paid $49.00</div>}
      </div>
      <span
        style={{
          padding: '5px 11px',
          borderRadius: 999,
          background: '#594014',
          border: '1px solid #E5C45D',
          color: '#694400',
          fontSize: 12.5,
          fontWeight: 800,
        }}
      >
        {status}
      </span>
    </div>
    <div style={{ display: 'flex', gap: 10 }}>
      <div style={{ flex: 1, padding: '8px 12px', borderRadius: 9, background: 'var(--platform-surface)', fontSize: compact?14:18, color: 'var(--platform-text)' }}>
        Fulfillment: <strong style={{ color: 'var(--platform-success)' }}>Delivered</strong>
      </div>
      <div style={{ flex: 1, padding: '8px 12px', borderRadius: 9, background: 'var(--platform-surface)', fontSize: compact?14:18, color: 'var(--platform-text)' }}>
        MCP Tool: <strong style={{ color: 'var(--platform-accent)' }}>get_order()</strong>
      </div>
    </div>
  </div>
);

/* ---------- 6. Real Stripe Ledger ---------- */
const StripeLedgerWindowUI: React.FC<{ amount: string; status: string; accent: string }> = ({
  amount,
  status,
  accent,
}) => (
  <div
    style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '12px 14px',
      borderRadius: 12,
      background: 'rgba(99, 91, 255, 0.14)',
      border: '1px solid rgba(99, 91, 255, 0.45)',
    }}
  >
    <div>
      <div style={{ fontSize: 11.5, color: 'var(--platform-accent)', fontWeight: 700 }}>ch_3Px9K2 • VISA •••• 4242</div>
      <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--platform-text)', marginTop: 2 }}>{amount}</div>
    </div>
    <span
      style={{
        padding: '5px 12px',
        borderRadius: 999,
        background: `${accent}26`,
        border: `1px solid ${accent}`,
        color: accent,
        fontSize: 12,
        fontWeight: 800,
      }}
    >
      {status}
    </span>
  </div>
);

/* ---------- 7. Real Interactive Permission Approval Modal ---------- */
const ApprovalModalUI: React.FC<{
  title: string;
  detail: string;
  subdetail: string;
  isDenied: boolean;
  progress: number;
  accent: string;
}> = ({ title, detail, subdetail, isDenied, progress, accent }) => {
  const clicked = progress >= 0.45;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
      <div style={{ fontSize: 19, fontWeight: 700, color: 'var(--platform-text)' }}>{title}</div>
      <div
        style={{
          padding: '10px 12px',
          borderRadius: 10,
          background: 'rgba(4, 10, 26, 0.9)',
          border: `1px solid ${accent}55`,
          fontFamily: QUICKFLOW_THEME.fonts.mono,
          fontSize: 12.5,
          color: 'var(--platform-text)',
        }}
      >
        <div>{detail}</div>
        {subdetail && <div style={{ color: 'var(--platform-muted)', marginTop: 4 }}>{subdetail}</div>}
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
        <div
          style={{
            padding: '6px 14px',
            borderRadius: 8,
            background: isDenied && clicked ? '#B42318' : '#54212D',
            border: '1px solid #B42318',
            color: isDenied && clicked ? '#FFFFFF' : '#A51D25',
            fontSize: 12.5,
            fontWeight: 700,
          }}
        >
          {isDenied && clicked ? 'Denied ✕' : 'Deny'}
        </div>
        <div
          style={{
            padding: '6px 14px',
            borderRadius: 8,
            background: !isDenied && clicked ? '#137333' : '#154B3C',
            border: '1px solid #137333',
            color: !isDenied && clicked ? '#FFFFFF' : '#116638',
            fontSize: 12.5,
            fontWeight: 700,
          }}
        >
          {!isDenied && clicked ? 'Allowed ✓' : 'Allow Once'}
        </div>
      </div>
    </div>
  );
};

/* ---------- 8. Real JSON-RPC Live Payload Inspector ---------- */
const JsonRpcInspectorUI: React.FC<{
  title: string;
  line1: string;
  line2: string;
  progress: number;
  accent: string;
}> = ({ title, line1, line2, accent }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{ fontSize: 18, fontWeight: 700, color: 'var(--platform-text)' }}>{title}</span>
      <span style={{ fontSize: 11.5, color: accent, fontFamily: QUICKFLOW_THEME.fonts.mono }}>200 OK</span>
    </div>
    <div
      style={{
        padding: '10px 12px',
        borderRadius: 10,
        background: 'var(--platform-surface)',
        border: `1px solid ${accent}44`,
        fontFamily: QUICKFLOW_THEME.fonts.mono,
        fontSize: 12,
        color: 'var(--platform-accent)',
        lineHeight: 1.5,
      }}
    >
      <div>{`> ${line1}`}</div>
      <div style={{ color: 'var(--platform-success)' }}>{`< ${line2}`}</div>
    </div>
  </div>
);
