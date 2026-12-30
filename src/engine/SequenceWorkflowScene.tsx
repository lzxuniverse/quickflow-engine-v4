import {SubjectIdentityRow} from './SubjectIdentityRow';
import {entityProjectionCues} from './entityProjection';
import {chapterActorActivation,SIGNAL_TRAVEL_FRAMES} from './chapterActivation';
import {routeSegmentD} from './orthogonalRoute';
import {SignalPacket} from './SignalPacket';
import {ProofCrop} from './ProofArtwork';
import React from 'react';
import {AbsoluteFill,Audio,Sequence,interpolate,staticFile,useCurrentFrame,useVideoConfig} from 'remotion';
import {PROOF_STYLE,proofBadgeMaterial} from './proofStyle';
import {WorkflowSubjectTile} from './WorkflowSubjectTile';
import {HolographicProjection} from './HolographicProjection';
import {projectionCues,sequenceGeometry,sequenceTime,type SequenceBeat,type SequenceWorkflowConfig} from './sequenceWorkflow';

const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
const Exchange:React.FC<{config:SequenceWorkflowConfig;beat:SequenceBeat}>=({config,beat})=>{
  const elapsed=useCurrentFrame(),frame=elapsed+beat.start;
  const {width,height}=useVideoConfig();
  const {actors,rows,connections,projections,portrait}=sequenceGeometry(width,height,config,beat,elapsed);
  const segment=config.narration.find(s=>frame>=s.startFrame&&frame<s.startFrame+s.windowFrames);
  const t=segment?(frame-segment.startFrame)/config.fps:0,words=segment?.words??[];
  const word=words.findIndex(w=>t>=w.startSeconds&&t<=w.endSeconds+.12);
  const subtitle=word<0?'':words.slice(Math.floor(word/7)*7,Math.floor(word/7)*7+7).map(w=>w.text).join(' ');
  return <AbsoluteFill name="Architecture and real workflow" style={{fontFamily:PROOF_STYLE.font,background:PROOF_STYLE.background,color:'#E2EFFF',overflow:'hidden'}}>
    <div style={{position:'absolute',inset:0,background:'radial-gradient(ellipse at 30% 54%,#0CA48614,transparent 30%),radial-gradient(ellipse at 80% 53%,#176FF51A,transparent 32%)'}}/>
    <div style={{position:'absolute',left:36,top:portrait?55:26,width:portrait?320:380,height:40}}><ProofCrop crop={[33,18,365,37]} label="LZX–QUICKFLOW"/></div>
    <div style={{position:'absolute',top:portrait?150:29,left:portrait?55:460,right:55,textAlign:'center',fontSize:portrait?39:43,fontWeight:800,lineHeight:1.2}}>{beat.title}</div>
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
    {rows.map((row,i)=>elapsed>=row.at&&<div key={`message-${i}`} style={{position:'absolute',left:row.labelX-row.labelWidth/2,top:row.labelTop,width:row.labelWidth,textAlign:'center',lineHeight:1.25,overflowWrap:'anywhere'}}><div style={{...proofBadgeMaterial(row.kind==='result'),display:'inline-block',boxSizing:'border-box',maxWidth:'100%',padding:'5px 13px',borderRadius:22,fontSize:portrait?25:26,fontWeight:600,color:'#DFF9FF'}}>{row.label}</div><div style={{fontSize:portrait?22:21,color:'#AFCFFC',marginTop:6}}>{row.detail}</div>{row.technical&&<div style={{fontSize:18,color:'#B48DE9',marginTop:4}}>{row.technical}</div>}</div>)}
    {actors.map(a=>{
      const activeSince=chapterActorActivation(config,beat,a.id);
      const active=activeSince!==undefined&&frame>=activeSince;
      const receipts=rows.filter(row=>row.to===a.id).map((row,i)=>{const end=row.path.sample(1);return {id:`${a.id}-receive-${i}`,at:beat.start+row.at+SIGNAL_TRAVEL_FRAMES,port:{x:end.x-a.x+a.pixels/2,y:end.y-a.y+a.tileHeight/2}};});
      const tileHeight=a.tileHeight;
      return <div key={a.id} style={{position:'absolute',left:a.x-a.pixels/2,top:a.y-tileHeight/2,width:a.pixels}}>
        <WorkflowSubjectTile actor={a} active={active} width={a.pixels} height={tileHeight} frame={frame} fps={config.fps} activeSince={activeSince??frame} receipts={receipts}/>
        <div style={{position:'absolute',top:tileHeight+12,left:a.pixels/2-(portrait?115:135),width:portrait?230:270,textAlign:'center',fontSize:portrait?29:31,fontWeight:750,lineHeight:1.15,color:'#DEEBFF'}}><div>{a.label}</div><SubjectIdentityRow marks={a.identityMarks??[]}/></div>
        {(a.id==='client'||a.id==='server')&&<div style={{position:'absolute',top:tileHeight+52,left:a.pixels/2-140,width:280,textAlign:'center',fontSize:19,color:'#A5C5F1'}}>{a.role}</div>}
      </div>;
    })}
    {projections.map(p=><HolographicProjection key={p.cue.entity} rect={p} cue={p.cue} elapsed={elapsed} end={beat.end-beat.start} color={actors.find(a=>a.id===p.cue.entity)!.color} portrait={portrait} canvasWidth={width} canvasHeight={height}/>)}
    <div style={{position:'absolute',left:55,width:portrait?width-110:1200,bottom:portrait?205:100,textAlign:portrait?'center':'left',fontSize:portrait?29:25,fontWeight:450,color:'#A9D4EC'}}>{beat.caption}</div>
    <div style={{position:'absolute',left:55,width:portrait?width-110:1200,bottom:portrait?120:47,textAlign:portrait?'center':'left',fontSize:portrait?29:24,color:'#B8CEF0'}}>{subtitle}</div>
    <div style={{position:'absolute',left:55,right:55,bottom:20,fontSize:17,color:'#7287A5'}}>{config.sampleLabel}<span style={{float:'right'}}>{sequenceTime(frame,config.fps)} / {sequenceTime(config.durationInFrames,config.fps)}</span></div>
  </AbsoluteFill>;
};

/** Content-authored architecture, explicit workflow/data paths, and entity-owned application projections. */
export const SequenceWorkflowScene:React.FC<{config:SequenceWorkflowConfig}>=({config})=><>
  {config.beats.map(beat=><Sequence key={beat.id} name={`${sequenceTime(beat.start,config.fps)}–${sequenceTime(beat.end,config.fps)} | ${beat.title}`} from={beat.start} durationInFrames={beat.end-beat.start}><Exchange config={config} beat={beat}/></Sequence>)}
  {config.narration.map(s=><Sequence key={s.id} name={`Voiceover | ${s.id}`} from={s.startFrame} durationInFrames={s.windowFrames}><Audio src={staticFile(s.asset)}/></Sequence>)}
  {config.beats.flatMap(beat=>entityProjectionCues(config,beat).map(cue=><Sequence key={`${beat.id}-${cue.entity}-activate`} from={beat.start+(cue.start??0)+12} durationInFrames={48} name="Hologram activation" showInTimeline={false}><Audio src={staticFile('audio/engine/flow-travel.wav')} volume={f=>interpolate(f,[0,8,36,48],[0,.1,.07,0],clamp)}/></Sequence>))}
</>;

export const ArchitectureWorkflowScene=SequenceWorkflowScene;
