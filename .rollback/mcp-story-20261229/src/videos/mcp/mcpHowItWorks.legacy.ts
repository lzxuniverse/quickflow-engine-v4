import type { WorkflowVideoConfig } from '../../engine/types';
import { PRIMARY_CHAT_PLATFORM } from '../../engine/platformDefaults';
import narrationManifest from './narration.generated.json';
import reviewCaptions from './review-captions.generated.json';

/**
 * 6-Node Clean Macro Overview Diagram:
 * Shows ONLY the high-level architecture blocks so global audiences grasp the big picture immediately.
 * Each chapter zooms into its relevant macro block(s) and opens a dedicated full-screen sub-diagram.
 */
const MCP_MASTER_DIAGRAM = {
  nodes: [
    { id: 'm-host', label: 'AI Chatbot', sublabel: 'ChatGPT • Claude • Gemini', icon: 'chat-window' as const, x: 250, y: 520, size: 'hero' as const, accent: 'violet' as const },
    { id: 'm-client', label: 'MCP Client', sublabel: '1:1 Session Manager', icon: 'ai-core' as const, x: 650, y: 520, size: 'lg' as const, accent: 'cyan' as const },
    { id: 'm-protocol', label: 'JSON-RPC 2.0', sublabel: 'Transport & Handshake', icon: 'handshake' as const, x: 1010, y: 315, size: 'md' as const, accent: 'blue' as const },
    { id: 'm-caps', label: 'Capabilities', sublabel: 'Tools • Resources • Prompts', icon: 'flowchart' as const, x: 1010, y: 725, size: 'wide' as const, accent: 'cyan' as const },
    { id: 'm-servers', label: 'MCP Servers', sublabel: 'GitHub • Postgres • Shopify', icon: 'warehouse-cube' as const, x: 1380, y: 520, size: 'lg' as const, accent: 'emerald' as const },
    { id: 'm-guard', label: 'Guardrail & Result', sublabel: 'Approval & Grounded Answer', icon: 'shield' as const, x: 1700, y: 520, size: 'md' as const, accent: 'amber' as const },
  ],
  edges: [
    { id: 'me-1', from: 'm-host', to: 'm-client', accent: 'violet' as const, style: 'token-burst' as const, activeRange: [0, 6600] as [number, number] },
    { id: 'me-2', from: 'm-client', to: 'm-protocol', fromPort: 'top' as const, toPort: 'left' as const, accent: 'blue' as const, activeRange: [0, 0] as [number, number], midX: 780 },
    { id: 'me-3', from: 'm-client', to: 'm-caps', fromPort: 'bottom' as const, toPort: 'left' as const, accent: 'cyan' as const, activeRange: [0, 0] as [number, number], midX: 780 },
    { id: 'me-4', from: 'm-protocol', to: 'm-servers', fromPort: 'right' as const, toPort: 'top' as const, accent: 'emerald' as const, activeRange: [0, 0] as [number, number], midX: 1240 },
    { id: 'me-5', from: 'm-caps', to: 'm-servers', fromPort: 'right' as const, toPort: 'bottom' as const, accent: 'cyan' as const, activeRange: [0, 0] as [number, number], midX: 1240 },
    { id: 'me-6', from: 'm-servers', to: 'm-guard', fromPort: 'right' as const, toPort: 'left' as const, accent: 'amber' as const, badge: 'check' as const, activeRange: [0, 0] as [number, number] },
  ],
};

export const MCP_HOW_IT_WORKS_LEGACY: WorkflowVideoConfig = {
  id: 'McpHowItWorks',
  title: 'How Model Context Protocol (MCP) Works — Macro Overview + Portal Sub-Diagrams',
  durationInFrames: 6600,
  fps: 30,
  enableFlowSfx: true,
  narrationSegments: narrationManifest.segments,
  reviewCues: reviewCaptions.cues,
  masterDiagram: MCP_MASTER_DIAGRAM,
  scenes: [
    // =========================================================================
    // CH 1 (0 - 865f): Hook — N x M Spaghetti -> Universal MCP Standard
    // =========================================================================
    {
      id: 'scene-1-hook',
      frameRange: [0, 865],
      portalTarget: { x: 450, y: 520, highlightNodeIds: ['m-host', 'm-client'], transitionFrames: 32 },
      nodes: [
        { id: 'app-1', platform: PRIMARY_CHAT_PLATFORM.kind, platformMeta: { primaryText: 'Connect my AI app to tools with MCP.', responseText: 'One standard connection replaces custom integrations.' }, label: `${PRIMARY_CHAT_PLATFORM.name} App`, icon: 'chat-window', x: 360, y: 270, size: 'md', accent: 'violet' },
        { id: 'app-2', platform: 'cursor', label: 'Cursor IDE', icon: 'code', x: 360, y: 500, size: 'md', accent: 'blue' },
        { id: 'app-3', label: 'AI Agent', icon: 'ai-core', x: 360, y: 730, size: 'md', accent: 'cyan' },
        {
          id: 'mcp-hub',
          label: 'MCP Standard',
          sublabel: 'Universal Protocol',
          icon: 'handshake',
          x: 960,
          y: 500,
          size: 'lg',
          accent: 'cyan',
          enterFrame: 430,
        },
        { id: 'tool-1', label: 'GitHub', icon: 'code', x: 1560, y: 270, size: 'md', accent: 'violet' },
        { id: 'tool-2', label: 'PostgreSQL', icon: 'database', x: 1560, y: 500, size: 'md', accent: 'cyan' },
        { id: 'tool-3', label: 'Store API', icon: 'store', x: 1560, y: 730, size: 'md', accent: 'amber' },
      ],
      edges: [
        { id: 'sp-11', from: 'app-1', to: 'tool-1', accent: 'crimson', dashed: true, activeRange: [45, 220], exitFrame: 435 },
        { id: 'sp-12', from: 'app-1', to: 'tool-2', accent: 'amber', dashed: true, activeRange: [85, 280], exitFrame: 435, midX: 760 },
        { id: 'sp-13', from: 'app-1', to: 'tool-3', accent: 'crimson', dashed: true, activeRange: [125, 340], exitFrame: 435, midX: 1120 },
        { id: 'sp-21', from: 'app-2', to: 'tool-1', accent: 'amber', dashed: true, activeRange: [165, 360], exitFrame: 435, midX: 840 },
        { id: 'sp-23', from: 'app-2', to: 'tool-3', accent: 'crimson', dashed: true, activeRange: [205, 410], exitFrame: 435, midX: 1020 },
        { id: 'sp-31', from: 'app-3', to: 'tool-1', accent: 'amber', dashed: true, activeRange: [245, 420], exitFrame: 435, midX: 1180 },
        { id: 'sp-32', from: 'app-3', to: 'tool-2', accent: 'crimson', dashed: true, activeRange: [265, 425], exitFrame: 435, midX: 900 },

        { id: 'cl-a1', from: 'app-1', to: 'mcp-hub', fromPort: 'right', toPort: 'left', accent: 'cyan', enterFrame: 445, activeRange: [470, 660], midX: 640 },
        { id: 'cl-a2', from: 'app-2', to: 'mcp-hub', fromPort: 'right', toPort: 'left', accent: 'cyan', enterFrame: 445, activeRange: [490, 680] },
        { id: 'cl-a3', from: 'app-3', to: 'mcp-hub', fromPort: 'right', toPort: 'left', accent: 'cyan', enterFrame: 445, activeRange: [510, 700], midX: 640 },
        { id: 'cl-t1', from: 'mcp-hub', to: 'tool-1', fromPort: 'right', toPort: 'left', accent: 'emerald', badge: 'check', enterFrame: 460, activeRange: [600, 810], midX: 1280 },
        { id: 'cl-t2', from: 'mcp-hub', to: 'tool-2', fromPort: 'right', toPort: 'left', accent: 'emerald', badge: 'check', enterFrame: 460, activeRange: [620, 830] },
        { id: 'cl-t3', from: 'mcp-hub', to: 'tool-3', fromPort: 'right', toPort: 'left', accent: 'emerald', badge: 'check', enterFrame: 460, activeRange: [640, 850], midX: 1280 },
      ],
      callouts: [],
      cameraKeyframes: [{ frame: 0, x: 960, y: 500, zoom: 1.0 }],
    },

    // =========================================================================
    // OUR JOURNEY (865 - 1105f): Episode Roadmap
    // =========================================================================
    {
      id: 'scene-roadmap',
      frameRange: [865, 1105],
      transitionFrames: 18,
      specialKind: 'roadmap',
      roadmapItems: [
        { id: 'ch1', title: 'The N × M Problem', outcome: 'Why universal protocol beats glue code', frameRange: [865, 905] },
        { id: 'ch2', title: 'Host, Client & Server', outcome: '1:1 stateful architecture', frameRange: [905, 945] },
        { id: 'ch3', title: 'Transport & Handshake', outcome: 'JSON-RPC 2.0 initialize flow', frameRange: [945, 985] },
        { id: 'ch4', title: 'Discovery & Execution', outcome: 'tools/list & tools/call in action', frameRange: [985, 1025] },
        { id: 'ch5', title: 'When Things Go Wrong', outcome: 'Permission denials & timeouts', frameRange: [1025, 1065] },
        { id: 'ch6', title: 'Build It With AI', outcome: '3 ready-to-run agent prompts', frameRange: [1065, 1105] },
      ],
      nodes: [],
      edges: [],
      callouts: [],
      cameraKeyframes: [{ frame: 865, x: 960, y: 540, zoom: 1 }],
    },

    // =========================================================================
    // CH 2 (1105 - 1785f): Setup — Host -> 1:1 Clients -> Independent Servers
    // =========================================================================
    {
      id: 'scene-2-setup',
      frameRange: [1105, 1785],
      portalTarget: { x: 650, y: 520, highlightNodeIds: ['m-host', 'm-client', 'm-servers'], transitionFrames: 32 },
      nodes: [
        { id: 'host-app', platform: PRIMARY_CHAT_PLATFORM.kind, narrationAliases: ['host', PRIMARY_CHAT_PLATFORM.name.toLowerCase()], platformMeta: { primaryText: 'How do my tools connect?', responseText: 'The Host embeds one MCP Client per server connection.' }, label: 'AI Chatbot (Web)', sublabel: 'ChatGPT / Claude / Gemini', icon: 'chat-window', x: 340, y: 540, size: 'hero', accent: 'violet' },
        { id: 'client-1', label: 'MCP Client #1', sublabel: '1:1 Session', icon: 'ai-core', x: 820, y: 270, size: 'sm', accent: 'cyan', enterFrame: 1160 },
        { id: 'client-2', label: 'MCP Client #2', sublabel: '1:1 Session', icon: 'ai-core', x: 820, y: 500, size: 'sm', accent: 'cyan', enterFrame: 1220 },
        { id: 'client-3', label: 'MCP Client #3', sublabel: '1:1 Session', icon: 'ai-core', x: 820, y: 730, size: 'sm', accent: 'cyan', enterFrame: 1280 },
        { id: 'srv-github', platform: 'github', narrationAliases: ['github'], label: 'GitHub MCP', sublabel: 'Repos & PRs', icon: 'code', x: 1580, y: 270, size: 'md', accent: 'violet', enterFrame: 1320 },
        { id: 'srv-postgres', platform: 'postgres', narrationAliases: ['postgresql'], label: 'Postgres MCP', sublabel: 'SQL & Schemas', icon: 'database', x: 1580, y: 500, size: 'md', accent: 'cyan', enterFrame: 1360 },
        { id: 'srv-shopify', platform: 'shopify', label: 'Shopify MCP', sublabel: 'Orders & Catalog', icon: 'store', x: 1580, y: 730, size: 'md', accent: 'amber', enterFrame: 1400 },
      ],
      edges: [
        { id: 'h-c1', from: 'host-app', to: 'client-1', fromPort: 'right', toPort: 'left', accent: 'violet', enterFrame: 1170, activeRange: [1180, 1400], midX: 620 },
        { id: 'h-c2', from: 'host-app', to: 'client-2', fromPort: 'right', toPort: 'left', accent: 'cyan', enterFrame: 1230, activeRange: [1240, 1460] },
        { id: 'h-c3', from: 'host-app', to: 'client-3', fromPort: 'right', toPort: 'left', accent: 'blue', enterFrame: 1290, activeRange: [1300, 1520], midX: 620 },
        { id: 'c1-s1', from: 'client-1', to: 'srv-github', fromPort: 'right', toPort: 'left', accent: 'violet', badge: 'arrow', enterFrame: 1330, activeRange: [1340, 1600] },
        { id: 'c2-s2', from: 'client-2', to: 'srv-postgres', fromPort: 'right', toPort: 'left', accent: 'cyan', badge: 'arrow', enterFrame: 1370, activeRange: [1380, 1640] },
        { id: 'c3-s3', from: 'client-3', to: 'srv-shopify', fromPort: 'right', toPort: 'left', accent: 'amber', badge: 'arrow', enterFrame: 1410, activeRange: [1420, 1700] },
      ],
      callouts: [
        {
          id: 'c-host-claude',
          nodeId: 'host-app',
          title: PRIMARY_CHAT_PLATFORM.name,
          badge: PRIMARY_CHAT_PLATFORM.domain.toUpperCase(),
          platform: PRIMARY_CHAT_PLATFORM.kind,
          platformMeta: {
            primaryText: 'How do my tools connect?',
            responseText: 'The Host embeds one MCP Client for each independent server.',
          },
          lines: ['Host manages UI & LLM', 'Embeds dedicated MCP Clients'],
          accent: 'violet',
          frameRange: [1150, 1480],
          offsetX: 20,
          offsetY: -315,
        },
        {
          id: 'c-srv-shopify',
          nodeId: 'srv-shopify',
          title: 'Shopify MCP',
          badge: 'ADAPTER',
          platform: 'shopify',
          platformMeta: {
            domain: 'admin.shopify.com/orders',
            primaryText: 'Order #4305 • Wireless Hub',
            status: 'RETURN WINDOW: 24H',
          },
          lines: ['Wraps platform API', 'Speaks standard MCP'],
          accent: 'amber',
          frameRange: [1490, 1745],
          offsetX: -390,
          offsetY: -105,
        },
      ],
      cameraKeyframes: [{ frame: 1105, x: 960, y: 500, zoom: 1.0 }],
    },

    // =========================================================================
    // CH 3 (1785 - 2705f): Follow the Flow — Transport & initialize Handshake
    // =========================================================================
    {
      id: 'scene-3-handshake',
      frameRange: [1785, 2705],
      portalTarget: { x: 1010, y: 315, highlightNodeIds: ['m-client', 'm-protocol', 'm-servers'], transitionFrames: 32 },
      nodes: [
        { id: 'c3-client', label: 'MCP Client', sublabel: 'Session Starter', icon: 'ai-core', x: 380, y: 500, size: 'lg', accent: 'cyan' },
        { id: 'tr-stdio', label: 'Local stdio', sublabel: 'Fast Local Pipe', icon: 'code', x: 960, y: 265, size: 'md', accent: 'cyan', enterFrame: 1850 },
        { id: 'tr-http', label: 'Streamable HTTP', sublabel: 'Remote Cloud / SSE', icon: 'globe', x: 960, y: 715, size: 'md', accent: 'blue', enterFrame: 1940 },
        { id: 'hs-gate', label: 'initialize', sublabel: 'Capability Negotiation', icon: 'handshake', x: 960, y: 495, size: 'md', shape: 'diamond', accent: 'emerald', enterFrame: 2120 },
        { id: 'c3-server', label: 'MCP Server', sublabel: 'Ready for Discovery', icon: 'warehouse-cube', x: 1540, y: 500, size: 'lg', accent: 'violet' },
      ],
      edges: [
        { id: 'e3-s1', from: 'c3-client', to: 'tr-stdio', fromPort: 'top', toPort: 'left', accent: 'cyan', enterFrame: 1860, activeRange: [1880, 2120], midX: 580 },
        { id: 'e3-s2', from: 'tr-stdio', to: 'c3-server', fromPort: 'right', toPort: 'top', accent: 'cyan', enterFrame: 1880, activeRange: [1960, 2180], midX: 1340 },
        { id: 'e3-h1', from: 'c3-client', to: 'tr-http', fromPort: 'bottom', toPort: 'left', accent: 'blue', enterFrame: 1950, activeRange: [1970, 2220], midX: 580 },
        { id: 'e3-h2', from: 'tr-http', to: 'c3-server', fromPort: 'right', toPort: 'bottom', accent: 'blue', enterFrame: 1970, activeRange: [2040, 2280], midX: 1340 },
        { id: 'e3-hs1', from: 'c3-client', to: 'hs-gate', fromPort: 'right', toPort: 'left', accent: 'emerald', enterFrame: 2140, activeRange: [2160, 2450] },
        { id: 'e3-hs2', from: 'hs-gate', to: 'c3-server', fromPort: 'right', toPort: 'left', accent: 'emerald', badge: 'check', enterFrame: 2200, activeRange: [2320, 2650] },
      ],
      callouts: [],
      cameraKeyframes: [{ frame: 1785, x: 960, y: 500, zoom: 1.0 }],
    },

    // =========================================================================
    // CH 4A (2705 - 3625f): Under the Hood — Discovery Pillars -> LLM Context
    // =========================================================================
    {
      id: 'scene-4a-discovery',
      frameRange: [2705, 3625],
      portalTarget: { x: 1010, y: 725, highlightNodeIds: ['m-caps', 'm-servers'], transitionFrames: 32 },
      nodes: [
        { id: 'd-server', label: 'MCP Server', sublabel: 'Capability Registry', icon: 'warehouse-cube', x: 960, y: 245, size: 'md', accent: 'cyan' },
        { id: 'd-tools', label: 'tools/list', sublabel: 'Executable Functions', icon: 'gear', x: 480, y: 495, size: 'md', accent: 'violet', enterFrame: 2780 },
        { id: 'd-resources', label: 'resources/list', sublabel: 'Read-Only Files & Data', icon: 'database', x: 960, y: 495, size: 'md', accent: 'cyan', enterFrame: 2920 },
        { id: 'd-prompts', label: 'prompts/list', sublabel: 'Reusable Templates', icon: 'checklist', x: 1440, y: 495, size: 'wide', accent: 'emerald', enterFrame: 3060 },
        { id: 'd-llm', label: 'LLM Context Window', sublabel: 'JSON Schemas Injected', icon: 'flowchart', x: 960, y: 760, size: 'wide', accent: 'blue', enterFrame: 3180 },
      ],
      edges: [
        { id: 'ed-t', from: 'd-server', to: 'd-tools', fromPort: 'left', toPort: 'top', accent: 'violet', enterFrame: 2790, activeRange: [2800, 3100], midX: 660 },
        { id: 'ed-r', from: 'd-server', to: 'd-resources', fromPort: 'bottom', toPort: 'top', accent: 'cyan', enterFrame: 2930, activeRange: [2940, 3240] },
        { id: 'ed-p', from: 'd-server', to: 'd-prompts', fromPort: 'right', toPort: 'top', accent: 'emerald', enterFrame: 3070, activeRange: [3080, 3360], midX: 1260 },
        { id: 'ed-t-llm', from: 'd-tools', to: 'd-llm', fromPort: 'left', toPort: 'left', accent: 'violet', enterFrame: 3200, activeRange: [3220, 3540], midX: 340 },
        { id: 'ed-r-llm', from: 'd-resources', to: 'd-llm', fromPort: 'right', toPort: 'top', accent: 'cyan', enterFrame: 3200, activeRange: [3260, 3560], midX: 1110 },
        { id: 'ed-p-llm', from: 'd-prompts', to: 'd-llm', fromPort: 'right', toPort: 'right', accent: 'emerald', enterFrame: 3200, activeRange: [3300, 3580], midX: 1640 },
      ],
      callouts: [],
      cameraKeyframes: [{ frame: 2705, x: 960, y: 500, zoom: 1.0 }],
    },

    // =========================================================================
    // CH 4B (3625 - 4575f): Under the Hood — Live tools/call Execution
    // =========================================================================
    {
      id: 'scene-4b-execution',
      frameRange: [3625, 4575],
      portalTarget: { x: 1380, y: 520, highlightNodeIds: ['m-host', 'm-servers', 'm-guard'], transitionFrames: 32 },
      nodes: [
        { id: 'ex-host', platform: PRIMARY_CHAT_PLATFORM.kind, narrationAliases: ['host'], platformMeta: { primaryText: 'Check open PRs and log them to Postgres.', responseText: 'I will fetch pull requests, then record the audit after approval.' }, label: 'AI Chatbot (Web)', sublabel: 'ChatGPT / Claude / Gemini', icon: 'chat-window', x: 270, y: 550, size: 'hero', accent: 'violet' },
        { id: 'ex-client', label: 'tools/call', sublabel: 'JSON-RPC Request', icon: 'ai-core', x: 730, y: 550, size: 'lg', accent: 'cyan' },
        { id: 'ex-guard', label: 'User Approval', sublabel: 'Security Guardrail', icon: 'shield', x: 1110, y: 550, size: 'md', shape: 'diamond', accent: 'emerald' },
        { id: 'ex-gh', platform: 'github', label: 'GitHub MCP', sublabel: 'list_pull_requests()', icon: 'code', x: 1510, y: 320, size: 'md', accent: 'violet' },
        { id: 'ex-pg', platform: 'postgres', narrationAliases: ['postgresql'], label: 'PostgreSQL MCP', sublabel: 'insert_pr_audit()', icon: 'database', x: 1510, y: 715, size: 'md', accent: 'cyan' },
      ],
      edges: [
        { id: 'e5-1', from: 'ex-host', to: 'ex-client', accent: 'violet', style: 'token-burst', activeRange: [3660, 3920] },
        { id: 'e5-2', from: 'ex-client', to: 'ex-guard', fromPort: 'right', toPort: 'left', accent: 'cyan', activeRange: [3840, 4080] },
        { id: 'e5-3', from: 'ex-guard', to: 'ex-gh', fromPort: 'top', toPort: 'left', accent: 'emerald', badge: 'check', activeRange: [4040, 4340], midX: 1260 },
        { id: 'e5-4', from: 'ex-guard', to: 'ex-pg', fromPort: 'bottom', toPort: 'left', accent: 'cyan', badge: 'check', activeRange: [4220, 4520], midX: 1260 },
      ],
      callouts: [
        {
          id: 'c5-claude',
          nodeId: 'ex-host',
          title: `${PRIMARY_CHAT_PLATFORM.name} Web`,
          platform: PRIMARY_CHAT_PLATFORM.kind,
          platformMeta: {
            primaryText: 'Check open PRs in quickflow-v4 & log to Postgres',
          },
          lines: ['User types natural-language prompt', 'ChatGPT selects MCP tools automatically'],
          accent: 'violet',
          frameRange: [3710, 4010],
          offsetX: 40,
          offsetY: -315,
        },
        {
          id: 'c5-gh',
          nodeId: 'ex-gh',
          title: 'GitHub MCP Server',
          badge: 'EXECUTING',
          platform: 'github',
          lines: ['list_pull_requests()', 'Returning structured JSON'],
          accent: 'violet',
          frameRange: [4030, 4290],
          offsetX: -365,
          offsetY: -15,
        },
        {
          id: 'c5-pg',
          nodeId: 'ex-pg',
          title: 'PostgreSQL MCP Server',
          badge: 'INSERT OK',
          platform: 'postgres',
          lines: ['insert_pr_audit()', 'Persisted 2 PR records'],
          accent: 'cyan',
          frameRange: [4310, 4540],
          offsetX: -365,
          offsetY: 45,
        },
      ],
      cameraKeyframes: [{ frame: 3625, x: 960, y: 500, zoom: 1.0 }],
    },

    // =========================================================================
    // CH 5 (4575 - 5175f): When Things Go Wrong — Denied Approval / Error -32001
    // =========================================================================
    {
      id: 'scene-5-wrong',
      frameRange: [4575, 5175],
      portalTarget: { x: 1700, y: 520, highlightNodeIds: ['m-servers', 'm-guard'], transitionFrames: 32 },
      nodes: [
        { id: 'w-client', label: 'tools/call', sublabel: 'delete_repo()', icon: 'ai-core', x: 400, y: 500, size: 'lg', accent: 'amber' },
        { id: 'w-guard', label: 'Permission Gate', sublabel: 'User Denied Action', icon: 'shield', x: 960, y: 500, size: 'md', shape: 'diamond', accent: 'crimson' },
        { id: 'w-alert', label: 'Blocked & Logged', sublabel: 'Error -32001', icon: 'bolt', x: 1520, y: 500, size: 'lg', accent: 'crimson' },
      ],
      edges: [
        { id: 'ew-1', from: 'w-client', to: 'w-guard', fromPort: 'right', toPort: 'left', accent: 'amber', activeRange: [4620, 4840] },
        { id: 'ew-2', from: 'w-guard', to: 'w-alert', fromPort: 'right', toPort: 'left', accent: 'crimson', style: 'spike', badge: 'cross', activeRange: [4800, 5120] },
      ],
      callouts: [
        {
          id: 'cw-err',
          nodeId: 'w-alert',
          title: 'Execution Blocked',
          badge: 'USER DENIED',
          lines: ['JSON-RPC Error -32001: Permission rejected', 'Destructive call never reaches GitHub Server'],
          accent: 'crimson',
          frameRange: [4780, 5120],
          offsetX: -170,
          offsetY: -175,
        },
      ],
      cameraKeyframes: [{ frame: 4575, x: 960, y: 500, zoom: 1.0 }],
    },

    // =========================================================================
    // CH 6 (5175 - 5850f): Takeaways — Build Once, Run Anywhere
    // =========================================================================
    {
      id: 'scene-6-takeaways',
      frameRange: [5175, 5850],
      portalTarget: { x: 1540, y: 520, highlightNodeIds: ['m-servers', 'm-guard'], transitionFrames: 32 },
      nodes: [
        { id: 's6-srv', label: '1 MCP Server', sublabel: 'Build Once', icon: 'iso-cube', x: 380, y: 500, size: 'lg', accent: 'cyan' },
        { id: 's6-report', label: 'Grounded Answer', sublabel: 'Verified Context', icon: 'report', x: 960, y: 310, size: 'tall', accent: 'emerald' },
        { id: 's6-h1', platform: 'claude', platformMeta: { primaryText: 'Use the connected MCP server.', responseText: 'The same tools work through this MCP-compatible Host.' }, label: 'Claude Desktop', icon: 'chat-window', x: 1520, y: 260, size: 'md', accent: 'violet', enterFrame: 5360 },
        { id: 's6-h2', platform: 'cursor', label: 'Cursor IDE', icon: 'code', x: 1520, y: 500, size: 'md', accent: 'blue', enterFrame: 5440 },
        { id: 's6-h3', platform: 'antigravity', label: 'Antigravity IDE', icon: 'spark', x: 1520, y: 740, size: 'md', accent: 'emerald', enterFrame: 5520 },
      ],
      edges: [
        { id: 'e6-r', from: 's6-srv', to: 's6-report', fromPort: 'top', toPort: 'left', accent: 'emerald', badge: 'check', activeRange: [5220, 5500], midX: 620 },
        { id: 'e6-h1', from: 's6-srv', to: 's6-h1', fromPort: 'right', toPort: 'left', accent: 'violet', enterFrame: 5370, activeRange: [5380, 5680], midX: 1220 },
        { id: 'e6-h2', from: 's6-srv', to: 's6-h2', fromPort: 'right', toPort: 'left', accent: 'blue', enterFrame: 5450, activeRange: [5460, 5740] },
        { id: 'e6-h3', from: 's6-srv', to: 's6-h3', fromPort: 'right', toPort: 'left', accent: 'emerald', enterFrame: 5530, activeRange: [5540, 5800], midX: 1220 },
      ],
      callouts: [],
      cameraKeyframes: [{ frame: 5175, x: 960, y: 500, zoom: 1.0 }],
    },

    // =========================================================================
    // CH 7 (5850 - 6600f): Build It With AI (3 Complete Language Prompts)
    // =========================================================================
    {
      id: 'scene-7-build-ai',
      frameRange: [5850, 6600],
      transitionFrames: 20,
      specialKind: 'build-ai',
      buildPrompts: [
        {
          language: 'TypeScript / Node.js',
          title: 'MCP Server + Host Client (TypeScript)',
          prompt:
            'Inspect this repository first. Build a local MCP Server in TypeScript using @modelcontextprotocol/sdk over stdio exposing two tools: list_open_prs(repo) and log_pr_audit(prId, status). Include strict Zod input validation, a permission-denied (-32001) failure test, and an automated integration test verifying initialize -> tools/list -> tools/call.',
        },
        {
          language: 'Python',
          title: 'MCP Server + Async Client (Python)',
          prompt:
            'Inspect this repository first. Implement an MCP Server using the official mcp Python SDK (FastMCP) over stdio exposing list_open_prs and log_pr_audit with Pydantic schemas. Add a simulated user-approval rejection path returning JSON-RPC error -32001 and pytest verification covering initialize, tools/list, and tools/call.',
        },
        {
          language: 'Go',
          title: 'MCP JSON-RPC 2.0 Server (Go)',
          prompt:
            'Inspect this repository first. Create a minimal MCP Server in Go over stdio handling JSON-RPC 2.0 initialize, tools/list, and tools/call for list_open_prs and log_pr_audit. Enforce an explicit approval check that returns error -32001 when denied, and add go test unit tests for both success and rejection flows.',
        },
      ],
      nodes: [],
      edges: [],
      callouts: [],
      cameraKeyframes: [{ frame: 5850, x: 960, y: 540, zoom: 1 }],
    },
  ],
  captions: [
    {
      frameRange: [0, 865],
      chapterTitle: 'The Starting Question',
      sceneTitle: 'ONE UNIVERSAL PROTOCOL FOR AI',
      kicker: 'The N × M Problem',
      headline: 'MCP replaces N × M custom glue integrations with one universal protocol.',
      accent: 'violet',
    },
    {
      frameRange: [865, 1105],
      chapterTitle: 'Our Journey',
      sceneTitle: 'OUR JOURNEY',
      kicker: 'Episode Roadmap',
      headline: 'Six chapters from the N × M problem to building your own MCP server.',
      accent: 'cyan',
    },
    {
      frameRange: [1105, 1785],
      chapterTitle: 'The Real-World Setup',
      sceneTitle: 'HOST, CLIENT & SERVER',
      kicker: 'Core Architecture',
      headline: 'MCP Host embeds 1:1 MCP Clients that connect to independent MCP Servers.',
      accent: 'cyan',
    },
    {
      frameRange: [1785, 2705],
      chapterTitle: 'Follow the Flow',
      sceneTitle: 'JSON-RPC 2.0 HANDSHAKE',
      kicker: 'Transport & Initialize',
      headline: 'stdio or Streamable HTTP negotiates capabilities via initialize.',
      accent: 'blue',
    },
    {
      frameRange: [2705, 3625],
      chapterTitle: 'Under the Hood',
      sceneTitle: 'CAPABILITY DISCOVERY',
      kicker: 'Schemas Injected',
      headline: 'tools/list, resources/list, and prompts/list inject JSON Schemas into LLM context.',
      accent: 'cyan',
    },
    {
      frameRange: [3625, 4575],
      chapterTitle: 'Under the Hood',
      sceneTitle: 'LIVE TOOL EXECUTION',
      kicker: 'tools/call in Action',
      headline: 'User approval gates tools/call before GitHub & PostgreSQL servers execute.',
      accent: 'emerald',
    },
    {
      frameRange: [4575, 5175],
      chapterTitle: 'When Things Go Wrong',
      sceneTitle: 'PERMISSION DENIED & GUARDRAILS',
      kicker: 'Failure & Safety',
      headline: 'Denied user approval stops destructive tool calls with JSON-RPC error -32001.',
      accent: 'crimson',
    },
    {
      frameRange: [5175, 5850],
      chapterTitle: 'Takeaways',
      sceneTitle: 'BUILD ONCE, USE EVERYWHERE',
      kicker: 'Core Principle',
      headline: 'Build an MCP Server once — every compatible AI Host can use it immediately.',
      accent: 'emerald',
    },
    {
      frameRange: [5850, 6600],
      chapterTitle: 'Build It With AI',
      sceneTitle: 'BUILD IT WITH AI',
      kicker: '3 Language Prompts',
      headline: 'Choose your stack and copy the full prompt from the description into your AI agent.',
      accent: 'violet',
    },
  ],
};
