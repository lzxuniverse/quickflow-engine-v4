import {ReferenceVideoHud} from './ReferenceVideoHud';
import {RoadmapChapterView} from './SpecialChapterViews';
import {ProductionBuildView,ArchitectureEndScreen} from './ProductionChapterViews';
import {QuickFlowIntro} from '../style2/QuickFlowIntro';
import {OutroThanksComposition} from '../style2/OutroThanksScene';
import {SubjectIdentityRow} from './SubjectIdentityRow';
import {entityProjectionCues} from './entityProjection';
import {chapterActorActivation} from './chapterActivation';
import {signalTravelFrames} from './workflowTiming';
import {routeSegmentD} from './orthogonalRoute';
import {WorkflowConnection} from './WorkflowConnection';
import {SignalPacket} from './SignalPacket';
import React from 'react';
import {AbsoluteFill,Audio,Sequence,interpolate,staticFile,useCurrentFrame,useVideoConfig} from 'remotion';
import {PROOF_STYLE,proofBadgeMaterial} from './proofStyle';
import {WorkflowSubjectTile} from './WorkflowSubjectTile';
import {HolographicProjection} from './HolographicProjection';
import {storyPortalScale} from './stageChromeGeometry';
import {projectionCues,sequenceGeometry,sequenceTime,architectureDurationFrames,type SequenceBeat,type SequenceWorkflowConfig} from './sequenceWorkflow';

const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
const Exchange:React.FC<{config:SequenceWorkflowConfig;beat:SequenceBeat}>=({config,beat})=>{
  const elapsed=useCurrentFrame(),frame=elapsed+beat.start;
  const {width,height}=useVideoConfig();
  const portrait=height>width;
  if(beat.view==='roadmap'||beat.view==='build-ai')return <SpecialBeat config={config} beat={beat}/>;
  const {actors,nodes,rows,connections,projections,groups}=sequenceGeometry(width,height,config,beat,elapsed);
  const current=rows.filter(r=>elapsed>=r.at).at(-1);
  const declared=beat.focus?.filter(f=>elapsed>=f.from&&(f.until===undefined||elapsed<f.until)).at(-1)?.entity;
  const focus=current?(elapsed<current.at+signalTravelFrames(current)?current.from:current.to):declared;
  const portalActor=actors.find(a=>a.id===(beat.focus?.[0]?.entity??beat.visibleActors?.[0]));
  return <AbsoluteFill name="Architecture and real workflow" style={{fontFamily:PROOF_STYLE.font,background:PROOF_STYLE.background,color:'#E2EFFF',overflow:'hidden'}}>
    <div style={{position:'absolute',inset:0,background:'radial-gradient(ellipse at 30% 54%,#0CA48614,transparent 30%),radial-gradient(ellipse at 80% 53%,#176FF51A,transparent 32%)'}}/>
    <div style={{position:'absolute',inset:0,transform:beat.portal?`scale(${storyPortalScale(elapsed,beat.portal)})`:undefined,opacity:beat.portal?interpolate(elapsed,[0,14],[.55,1],clamp):1,transformOrigin:`${portalActor?.x??width/2}px ${portalActor?.y??height*.64}px`}}>
    <svg width={width} height={height} style={{position:'absolute',inset:0}}>
      {groups.map(group=><g key={group.id} data-architecture-group={group.id}><rect {...group.rect} rx={24} fill={group.color} fillOpacity={.035} stroke={group.color} strokeOpacity={.55} strokeWidth={1.5}/><text x={group.header.x+18} y={group.header.y+27} fill={group.color} fontSize={portrait?24:22} fontWeight={600}>{group.label}</text></g>)}
      {connections.map((edge,i)=><WorkflowConnection key={`relation-${i}`} d={edge.d}/>)}
      {rows.map((row,i)=>{
        const p=interpolate(elapsed,[row.at,row.at+signalTravelFrames(row)],[0,1],clamp);
        if(p===0)return null;
        const color=row.kind==='result'?'#32F4AA':row.from==='client'||row.from==='mcp'?'#B169FF':'#35DCFA';
        const point=row.path.sample(p);
        return <g key={`${row.from}-${row.to}`}>
          <path d={row.path.d} fill="none" stroke={color} strokeWidth="10" opacity=".14" style={{filter:`blur(4px)`}}/><path d={row.path.d} pathLength="1" fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" strokeDasharray={`${p} 1`}/>
          {p>0&&p<1&&<>
            <path d={routeSegmentD(row.path,p,Math.min(1,p+22/Math.max(1,row.path.length)))} fill="none" stroke="#79E9F3" strokeWidth="5" strokeLinecap="round"/>
            <SignalPacket x={point.x} y={point.y} color={color} opacity={Math.min(1,p*12,(1-p)*12)}/>
          </>}
        </g>;
      })}
    </svg>
    {rows.map((row,i)=>elapsed>=row.at&&(!config.production||!rows.some(other=>other.at>row.at&&elapsed>=other.at))&&<div key={`message-${i}`} style={{position:'absolute',left:row.labelX-row.labelWidth/2,top:row.labelTop,width:row.labelWidth,textAlign:'center',lineHeight:1.25}}><div style={{...proofBadgeMaterial(row.kind==='result'),display:'inline-block',boxSizing:'border-box',width:row.annotationLines?'100%':undefined,height:row.annotationLines?row.textBounds.height:undefined,maxWidth:'100%',padding:'5px 13px',borderRadius:22,fontSize:row.annotationFont??(portrait&&config.production?32:portrait?25:26),fontWeight:600,color:row.kind==='result'?'#BEFFE2':'#F0F2F3'}}>{row.annotationLines?row.annotationLines.map((line,index)=><div key={index} style={{whiteSpace:'nowrap',height:row.annotationFont!*1.25,lineHeight:`${row.annotationFont!*1.25}px`}}>{line}</div>):row.annotationLabel??row.label}</div>{!row.annotationLabel&&<div style={{fontSize:portrait&&config.production?28:portrait?22:21,color:'#AFCFFC',marginTop:6}}>{row.detail}</div>}{!row.annotationLabel&&row.technical&&<div style={{fontSize:18,color:'#B48DE9',marginTop:4}}>{row.technical}</div>}</div>)}
    {actors.map(a=>{
      const activeSince=chapterActorActivation(config,beat,a.id);
      const active=activeSince!==undefined&&frame>=activeSince;
      const receipts=rows.filter(row=>row.to===a.id).map((row,i)=>{const end=row.path.sample(1);return {id:`${a.id}-receive-${i}`,at:beat.start+row.at+signalTravelFrames(row),port:{x:end.x-a.x+a.pixels/2,y:end.y-a.y+a.tileHeight/2}};});
      const tileHeight=a.tileHeight,labelNode=nodes.find(n=>n.id===a.id)!;
      return <div key={a.id} data-story-focus={a.id===focus} style={{position:'absolute',left:a.x-a.pixels/2,top:a.y-tileHeight/2,width:a.pixels}}>
        {a.id===focus&&<div style={{position:'absolute',inset:'18% -12% 0',borderRadius:'50%',background:`radial-gradient(ellipse,${a.color}20,transparent 68%)`,pointerEvents:'none'}}/>}
        <WorkflowSubjectTile actor={a} active={active} width={a.pixels} height={tileHeight} frame={frame} fps={config.fps} activeSince={activeSince??frame} receipts={receipts}/>
        <div style={{position:'absolute',top:tileHeight+12,left:a.pixels/2-labelNode.labelWidth!/2,width:labelNode.labelWidth,textAlign:'center',fontSize:portrait?(config.production?38:29):(config.production?34:31),fontWeight:750,lineHeight:1.15,color:'#DEEBFF'}}><div>{a.label}</div><SubjectIdentityRow marks={a.identityMarks??[]}/></div>
        {(a.id==='client'||a.id==='server')&&<div style={{position:'absolute',top:tileHeight+52,left:a.pixels/2-140,width:280,textAlign:'center',fontSize:19,color:'#A5C5F1'}}>{a.role}</div>}
      </div>;
    })}
    {projections.map(p=><HolographicProjection key={p.cue.entity} rect={p} cue={p.cue} elapsed={elapsed} end={beat.end-beat.start} color={actors.find(a=>a.id===p.cue.entity)!.color} portrait={portrait} canvasWidth={width} canvasHeight={height}/>)}
    </div>
    <ArchitectureHud config={config} beat={beat}/>
  </AbsoluteFill>;
};

const ArchitectureHud:React.FC<{config:SequenceWorkflowConfig;beat:SequenceBeat}>=({config,beat})=>{
  const elapsed=useCurrentFrame(),{width,height}=useVideoConfig();
  const chapters=config.chapters??config.beats.map(b=>({id:b.id,title:b.title,start:b.start,end:b.end}));
  return <ReferenceVideoHud frame={beat.start+elapsed} fps={config.fps} width={width} height={height} duration={architectureDurationFrames(config)} sceneTitle={beat.title} sceneStart={beat.start} chapters={chapters}/>;
};
const SpecialBeat:React.FC<{config:SequenceWorkflowConfig;beat:SequenceBeat}>=({config,beat})=>{
  const elapsed=useCurrentFrame(),frame=beat.start+elapsed,{width,height}=useVideoConfig(),portrait=height>width;
  return <AbsoluteFill style={{background:PROOF_STYLE.background,color:'#EAF3FF',fontFamily:PROOF_STYLE.font}}>
    {beat.view==='roadmap'?<RoadmapChapterView items={beat.roadmapItems??[]} frameRange={[0,beat.end-beat.start]}/>:beat.buildPrompt?<ProductionBuildView prompt={beat.buildPrompt} duration={beat.end-beat.start}/>:null}
    <ArchitectureHud config={config} beat={beat}/>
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
