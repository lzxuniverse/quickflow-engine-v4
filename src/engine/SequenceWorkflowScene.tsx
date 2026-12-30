import {ReferenceVideoHud} from './ReferenceVideoHud';
import {RoadmapChapterView} from './SpecialChapterViews';
import {ProductionBuildView,ArchitectureEndScreen} from './ProductionChapterViews';
import {QuickFlowIntro} from '../style2/QuickFlowIntro';
import {OutroThanksComposition} from '../style2/OutroThanksScene';
import {SubjectIdentityRow} from './SubjectIdentityRow';
import {entityProjectionCues} from './entityProjection';
import {chapterActorActivation,SIGNAL_TRAVEL_FRAMES} from './chapterActivation';
import {routeSegmentD} from './orthogonalRoute';
import {SignalPacket} from './SignalPacket';
import React from 'react';
import {AbsoluteFill,Audio,Sequence,interpolate,staticFile,useCurrentFrame,useVideoConfig} from 'remotion';
import {PROOF_STYLE,proofBadgeMaterial} from './proofStyle';
import {WorkflowSubjectTile} from './WorkflowSubjectTile';
import {HolographicProjection} from './HolographicProjection';
import {projectionCues,sequenceGeometry,sequenceTime,architectureDurationFrames,type SequenceBeat,type SequenceWorkflowConfig} from './sequenceWorkflow';

const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
const Exchange:React.FC<{config:SequenceWorkflowConfig;beat:SequenceBeat}>=({config,beat})=>{
  const elapsed=useCurrentFrame(),frame=elapsed+beat.start;
  const {width,height}=useVideoConfig();
  const portrait=height>width;
  if(beat.view==='roadmap'||beat.view==='build-ai')return <SpecialBeat config={config} beat={beat}/>;
  const {actors,rows,connections,projections}=sequenceGeometry(width,height,config,beat,elapsed);
  const segment=config.narration.find(s=>frame>=s.startFrame&&frame<s.startFrame+s.windowFrames);
  const t=segment?(frame-segment.startFrame)/config.fps:0,words=segment?.words??[];
  const word=words.findIndex(w=>t>=w.startSeconds&&t<=w.endSeconds+.12);
  const subtitle=word<0?'':words.slice(Math.floor(word/7)*7,Math.floor(word/7)*7+7).map(w=>w.text).join(' ');
  return <AbsoluteFill name="Architecture and real workflow" style={{fontFamily:PROOF_STYLE.font,background:PROOF_STYLE.background,color:'#E2EFFF',overflow:'hidden'}}>
    <div style={{position:'absolute',inset:0,background:'radial-gradient(ellipse at 30% 54%,#0CA48614,transparent 30%),radial-gradient(ellipse at 80% 53%,#176FF51A,transparent 32%)'}}/>
    <div style={{position:'absolute',inset:0,transform:beat.portal?`scale(${interpolate(elapsed,[0,18],[beat.portal==='in'?1.08:.94,1],clamp)})`:undefined,opacity:beat.portal?interpolate(elapsed,[0,12],[.55,1],clamp):1,transformOrigin:'50% 64%'}}>
    <svg width={width} height={height} style={{position:'absolute',inset:0}}>
      {connections.map((edge,i)=><path key={`relation-${i}`} d={edge.d} fill="none" stroke="#3987CF" strokeOpacity=".4" strokeWidth="2.5"/>)}
      {rows.map((row,i)=>{
        const p=interpolate(elapsed,[row.at,row.at+SIGNAL_TRAVEL_FRAMES],[0,1],clamp);
        if(p===0)return null;
        const color=row.kind==='result'?'#32F4AA':row.from==='client'||row.from==='mcp'?'#B169FF':'#35DCFA';
        const point=row.path.sample(p),prior=row.path.sample(Math.max(0,p-.015)),rotation=Math.atan2(point.y-prior.y,point.x-prior.x)*180/Math.PI;
        return <g key={`${row.from}-${row.to}`}>
          <path d={row.path.d} fill="none" stroke={color} strokeWidth="10" opacity=".14" style={{filter:`blur(4px)`}}/><path d={row.path.d} pathLength="1" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeDasharray={`${p} 1`}/>
          <path d="M-13 -8L0 0L-13 8" transform={`translate(${point.x} ${point.y}) rotate(${rotation})`} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
          {p>0&&p<1&&<>
            <path d={routeSegmentD(row.path,p,Math.min(1,p+22/Math.max(1,row.path.length)))} fill="none" stroke="#79E9F3" strokeWidth="5" strokeLinecap="round"/>
            <SignalPacket x={point.x} y={point.y} color={color} opacity={Math.min(1,p*12,(1-p)*12)}/>
          </>}
        </g>;
      })}
    </svg>
    {rows.map((row,i)=>elapsed>=row.at&&(!config.production||!rows.some(other=>other.at>row.at&&elapsed>=other.at))&&<div key={`message-${i}`} style={{position:'absolute',left:row.labelX-row.labelWidth/2,top:row.labelTop,width:row.labelWidth,textAlign:'center',lineHeight:1.25,overflowWrap:'anywhere'}}><div style={{...proofBadgeMaterial(row.kind==='result'),display:'inline-block',boxSizing:'border-box',maxWidth:'100%',padding:'5px 13px',borderRadius:22,fontSize:portrait&&config.production?32:portrait?25:26,fontWeight:600,color:'#DFF9FF'}}>{row.label}</div><div style={{fontSize:portrait&&config.production?28:portrait?22:21,color:'#AFCFFC',marginTop:6}}>{row.detail}</div>{row.technical&&<div style={{fontSize:18,color:'#B48DE9',marginTop:4}}>{row.technical}</div>}</div>)}
    {actors.map(a=>{
      const activeSince=chapterActorActivation(config,beat,a.id);
      const active=activeSince!==undefined&&frame>=activeSince;
      const receipts=rows.filter(row=>row.to===a.id).map((row,i)=>{const end=row.path.sample(1);return {id:`${a.id}-receive-${i}`,at:beat.start+row.at+SIGNAL_TRAVEL_FRAMES,port:{x:end.x-a.x+a.pixels/2,y:end.y-a.y+a.tileHeight/2}};});
      const tileHeight=a.tileHeight;
      return <div key={a.id} style={{position:'absolute',left:a.x-a.pixels/2,top:a.y-tileHeight/2,width:a.pixels}}>
        <WorkflowSubjectTile actor={a} active={active} width={a.pixels} height={tileHeight} frame={frame} fps={config.fps} activeSince={activeSince??frame} receipts={receipts}/>
        <div style={{position:'absolute',top:tileHeight+12,left:a.pixels/2-(portrait?(config.production?150:115):135),width:portrait?(config.production?300:230):270,textAlign:'center',fontSize:portrait?(config.production?38:29):(config.production?34:31),fontWeight:750,lineHeight:1.15,color:'#DEEBFF'}}><div>{a.label}</div><SubjectIdentityRow marks={a.identityMarks??[]}/></div>
        {(a.id==='client'||a.id==='server')&&<div style={{position:'absolute',top:tileHeight+52,left:a.pixels/2-140,width:280,textAlign:'center',fontSize:19,color:'#A5C5F1'}}>{a.role}</div>}
      </div>;
    })}
    {projections.map(p=><HolographicProjection key={p.cue.entity} rect={p} cue={p.cue} elapsed={elapsed} end={beat.end-beat.start} color={actors.find(a=>a.id===p.cue.entity)!.color} portrait={portrait} canvasWidth={width} canvasHeight={height}/>)}
    </div>
    <div style={{position:'absolute',left:55,width:portrait?width-110:1200,bottom:portrait?205:100,textAlign:portrait?'center':'left',fontSize:portrait?29:25,fontWeight:450,color:'#A9D4EC'}}>{beat.caption}</div>
    <div style={{position:'absolute',left:55,width:portrait?width-110:1200,bottom:portrait?120:65,zIndex:1,textAlign:portrait?'center':'left',fontSize:portrait?29:24,color:'#B8CEF0'}}>{subtitle}</div>
    <ArchitectureHud config={config} beat={beat}/>
    <div style={{position:'absolute',left:55,right:55,bottom:20,zIndex:1,fontSize:17,color:'#7287A5'}}>{config.sampleLabel}<span style={{float:'right'}}>{sequenceTime(frame,config.fps)} / {sequenceTime(architectureDurationFrames(config),config.fps)}</span></div>
  </AbsoluteFill>;
};

const ArchitectureHud:React.FC<{config:SequenceWorkflowConfig;beat:SequenceBeat}>=({config,beat})=>{
  const elapsed=useCurrentFrame(),{width,height}=useVideoConfig();
  const chapters=config.chapters??config.beats.map(b=>({id:b.id,title:b.title,start:b.start,end:b.end}));
  return <ReferenceVideoHud frame={beat.start+elapsed} fps={config.fps} width={width} height={height} duration={architectureDurationFrames(config)} sceneTitle={beat.title} sceneStart={beat.start} chapters={chapters}/>;
};
const SpecialBeat:React.FC<{config:SequenceWorkflowConfig;beat:SequenceBeat}>=({config,beat})=>{
  const elapsed=useCurrentFrame(),frame=beat.start+elapsed,{width,height}=useVideoConfig(),portrait=height>width;
  const segment=config.narration.find(s=>frame>=s.startFrame&&frame<s.startFrame+s.windowFrames),t=segment?(frame-segment.startFrame)/config.fps:0;
  const index=segment?.words?.findIndex(w=>t>=w.startSeconds&&t<=w.endSeconds+.12)??-1;
  const subtitle=index<0?'':segment!.words!.slice(Math.floor(index/7)*7,Math.floor(index/7)*7+7).map(w=>w.text).join(' ');
  return <AbsoluteFill style={{background:PROOF_STYLE.background,color:'#EAF3FF',fontFamily:PROOF_STYLE.font}}>
    {beat.view==='roadmap'?<RoadmapChapterView items={beat.roadmapItems??[]} frameRange={[0,beat.end-beat.start]}/>:beat.buildPrompt?<ProductionBuildView prompt={beat.buildPrompt} duration={beat.end-beat.start}/>:null}
    <ArchitectureHud config={config} beat={beat}/>
    <div style={{position:'absolute',left:55,right:55,bottom:portrait?205:100,fontSize:portrait?32:25,color:'#A9D4EC',textAlign:'center'}}>{beat.caption}</div>
    <div style={{position:'absolute',left:55,right:55,bottom:portrait?120:65,zIndex:1,fontSize:portrait?32:24,color:'#B8CEF0',textAlign:'center'}}>{subtitle}</div>
  </AbsoluteFill>;
};
/** Preserve the authored closing artwork/audio; fit its existing stage uniformly in portrait. */
const ClosingFit:React.FC<{children:React.ReactNode}>=({children})=>{
  const {width,height}=useVideoConfig();if(width>height)return <>{children}</>;
  return <AbsoluteFill style={{background:PROOF_STYLE.background,justifyContent:'center',alignItems:'center'}}><div style={{width:1920,height:1080,position:'absolute',transform:`scale(${width/1920})`}}>{children}</div></AbsoluteFill>;
};

/** Content-authored architecture, explicit workflow/data paths, and entity-owned application projections. */
export const SequenceWorkflowScene:React.FC<{config:SequenceWorkflowConfig}>=({config})=><>
  {config.beats.map(beat=><Sequence key={beat.id} name={`${sequenceTime(beat.start,config.fps)}–${sequenceTime(beat.end,config.fps)} | ${beat.title}`} from={beat.start} durationInFrames={beat.end-beat.start}><Exchange config={config} beat={beat}/></Sequence>)}
  {config.narration.map(s=><Sequence key={s.id} name={`Voiceover | ${s.id}`} from={s.startFrame} durationInFrames={s.windowFrames}><Audio src={staticFile(s.asset)}/></Sequence>)}
  {config.beats.flatMap(beat=>entityProjectionCues(config,beat).map(cue=><Sequence key={`${beat.id}-${cue.entity}-activate`} from={beat.start+(cue.start??0)+12} durationInFrames={48} name="Hologram activation" showInTimeline={false}><Audio src={staticFile('audio/engine/flow-travel.wav')} volume={f=>interpolate(f,[0,8,36,48],[0,.1,.07,0],clamp)}/></Sequence>))}
  {config.closing&&<>
    <Sequence from={config.durationInFrames} durationInFrames={300} name="Closing · QuickFlow Intro"><ClosingFit><QuickFlowIntro/></ClosingFit></Sequence>
    <Sequence from={config.durationInFrames+300} durationInFrames={154} name="Closing · Thanks"><ClosingFit><OutroThanksComposition/></ClosingFit></Sequence>
    <Sequence from={config.durationInFrames+454} durationInFrames={270} name="Closing · End screen"><ArchitectureEndScreen/></Sequence>
  </>}
</>;

export const ArchitectureWorkflowScene=SequenceWorkflowScene;
