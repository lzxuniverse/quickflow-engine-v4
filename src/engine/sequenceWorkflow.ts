import type {SubjectIdentityMark} from './subjectIdentity';
import type {NarrationSegment,PlatformMockupKind,RoadmapChapterItem,BuildPromptVariant} from './types';
import type {ActorProjection,EntityProjectionCue} from './entityProjection';
import type {RadialBeat,SculptedSubject} from './radialStory';
import {layoutWorkflowGraph} from './workflowGraphLayout';

export type GraphPoint={x:number;y:number};
export type OrientationPoints={landscape:GraphPoint;portrait:GraphPoint};
export type StoryPresentation='experience'|'architecture'|'data'|'comparison';
export interface StoryFocus {entity:string;from:number;until?:number}
export interface ArchitectureGroup {id:string;label:string;actors:string[];color:string}
export interface SequenceActor {identityMarks?:SubjectIdentityMark[];platform?:PlatformMockupKind;projection?:ActorProjection;narrationAliases?:string[];semanticActor?:string;id:string;label:string;role:string;subject:SculptedSubject;color:string;visual?:'user'|'chatgpt'|'link'|'hotel'|'room-data'|'client'|'server';position?:OrientationPoints;windowAnchor?:OrientationPoints;pixels?:number}
export interface WorkflowMessage {from:string;to:string;label:string;detail:string;at:number;travelFrames?:number;kind:'request'|'result';labelPosition?:OrientationPoints;technical?:string}
export interface ArchitectureConnection {from:string;to:string;label?:string}
export type ProjectionCue=EntityProjectionCue;
export interface SequenceBeat {presentation?:StoryPresentation;focus?:StoryFocus[];groups?:ArchitectureGroup[];actorPixels?:number;chapterId?:string;view?:'workflow'|'roadmap'|'build-ai';roadmapItems?:RoadmapChapterItem[];buildPrompt?:BuildPromptVariant;portal?:'in'|'out';activationCues?:{entity:string;at:number}[];id:string;start:number;end:number;title:string;caption:string;messages:WorkflowMessage[];connections?:ArchitectureConnection[];platform?:ProjectionCue;platforms?:ProjectionCue[];visibleActors?:string[];actorPositions?:Record<string,OrientationPoints>}
export interface ArchitectureChapterInfo {id:string;title:string;start:number;end:number}
export interface SequenceWorkflowConfig {chapters?:ArchitectureChapterInfo[];closing?:boolean;production?:boolean;durationInFrames:number;fps:number;previewPlaybackRate?:number;actors:SequenceActor[];overviewActors?:string[];connections?:ArchitectureConnection[];beats:SequenceBeat[];narration:NarrationSegment[];sampleLabel:string}

export const architectureClosingFrames=(config:SequenceWorkflowConfig)=>config.closing?300+154+270:0;
export const architectureDurationFrames=(config:SequenceWorkflowConfig)=>config.durationInFrames+architectureClosingFrames(config);

export type ArchitectureWorkflowConfig=SequenceWorkflowConfig;
export type ArchitectureChapter=SequenceBeat;
export const architectureGeometry=layoutWorkflowGraph;

export function projectionCues(beat:SequenceBeat):ProjectionCue[] {return beat.platforms??(beat.platform?[beat.platform]:[]);}

/** Compatibility name; all active geometry is content-authored architecture with no row/node-count cap. */
export const sequenceGeometry=layoutWorkflowGraph;

export function sequenceTime(frame:number,fps:number):string {
  const total=Math.round(frame/fps*100),whole=Math.floor(total/100),fraction=total%100;
  return `${String(Math.floor(whole/60)).padStart(2,'0')}:${String(whole%60).padStart(2,'0')}${fraction?'.'+String(fraction).padStart(2,'0'):''}`;
}
