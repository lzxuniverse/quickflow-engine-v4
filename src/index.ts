import { getRemotionEnvironment,registerRoot } from 'remotion';
import { RemotionRoot } from './Root';
import {repairStoredPreview,preferTimeRuler} from './studio/previewPlaybackState';
import {MCP_SEQUENCE_DEMO} from './videos/mcp-demo/mcpSequence';
import {PROOF_STYLE} from './engine/proofStyle';

// One-time recovery for the owner's requested standalone preview, never a render.
if(typeof window!=='undefined'&&getRemotionEnvironment().isStudio) {
  const id=decodeURIComponent(window.location.pathname.replace(/^\//,''));
  if(['mcp','mcp-Vertical'].includes(id)) {
    try {
      const playbackChanged=repairStoredPreview(id,window.localStorage,window.sessionStorage,MCP_SEQUENCE_DEMO.previewPlaybackRate??1,`${MCP_SEQUENCE_DEMO.durationInFrames}.${PROOF_STYLE.id}`);
      const rulerChanged=preferTimeRuler(window.localStorage,window.sessionStorage);
      if(playbackChanged||rulerChanged) {
        queueMicrotask(()=>window.location.reload());
      }
    } catch { /* Studio remains usable if browser storage is unavailable. */ }
  }
}

registerRoot(RemotionRoot);
