import {architectureDurationFrames} from './engine/sequenceWorkflow';
import React from 'react';
import { Composition } from 'remotion';
import { getTotalDurationFrames } from './engine/types';
import { WorkflowVideoScene } from './engine/WorkflowVideoScene';
import { OutroThanksComposition } from './style2/OutroThanksScene';
import { QuickFlowIntro, quickFlowIntroSpec } from './style2/QuickFlowIntro';
import { QUICKFLOW_THEME } from './theme/quickflowTheme';
import { MCP_HOW_IT_WORKS } from './videos/mcp/mcpHowItWorks';
import { REFUND_FLOW_PREVIEW } from './videos/refundFlowPreview';
import {ArchitectureWorkflowScene} from './engine/SequenceWorkflowScene';
import {MCP_SEQUENCE_DEMO} from './videos/mcp-demo/mcpSequence';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="mcp" component={ArchitectureWorkflowScene} durationInFrames={architectureDurationFrames(MCP_SEQUENCE_DEMO)} fps={MCP_SEQUENCE_DEMO.fps} width={1920} height={1080} defaultProps={{config:MCP_SEQUENCE_DEMO}}/>
      <Composition id="mcp-Vertical" component={ArchitectureWorkflowScene} durationInFrames={architectureDurationFrames(MCP_SEQUENCE_DEMO)} fps={MCP_SEQUENCE_DEMO.fps} width={1080} height={1920} defaultProps={{config:MCP_SEQUENCE_DEMO}}/>
      <Composition
        id={MCP_HOW_IT_WORKS.id}
        component={WorkflowVideoScene}
        durationInFrames={getTotalDurationFrames(MCP_HOW_IT_WORKS)}
        fps={MCP_HOW_IT_WORKS.fps}
        width={QUICKFLOW_THEME.video.width}
        height={QUICKFLOW_THEME.video.height}
        defaultProps={{
          config: MCP_HOW_IT_WORKS,
        }}
      />
      <Composition
        id={`${MCP_HOW_IT_WORKS.id}-Vertical`}
        component={WorkflowVideoScene}
        durationInFrames={getTotalDurationFrames(MCP_HOW_IT_WORKS)}
        fps={MCP_HOW_IT_WORKS.fps}
        width={1080}
        height={1920}
        defaultProps={{
          config: MCP_HOW_IT_WORKS,
        }}
      />
      <Composition
        id={REFUND_FLOW_PREVIEW.id}
        component={WorkflowVideoScene}
        durationInFrames={getTotalDurationFrames(REFUND_FLOW_PREVIEW)}
        fps={REFUND_FLOW_PREVIEW.fps}
        width={QUICKFLOW_THEME.video.width}
        height={QUICKFLOW_THEME.video.height}
        defaultProps={{
          config: REFUND_FLOW_PREVIEW,
        }}
      />
      <Composition
        id={`${REFUND_FLOW_PREVIEW.id}-Vertical`}
        component={WorkflowVideoScene}
        durationInFrames={getTotalDurationFrames(REFUND_FLOW_PREVIEW)}
        fps={REFUND_FLOW_PREVIEW.fps}
        width={1080}
        height={1920}
        defaultProps={{
          config: REFUND_FLOW_PREVIEW,
        }}
      />
      <Composition
        id={quickFlowIntroSpec.id}
        component={QuickFlowIntro}
        durationInFrames={quickFlowIntroSpec.durationInFrames}
        fps={quickFlowIntroSpec.fps}
        width={quickFlowIntroSpec.width}
        height={quickFlowIntroSpec.height}
      />
      <Composition
        id="OutroThanks"
        component={OutroThanksComposition}
        durationInFrames={154}
        fps={QUICKFLOW_THEME.video.fps}
        width={QUICKFLOW_THEME.video.width}
        height={QUICKFLOW_THEME.video.height}
      />
    </>
  );
};
