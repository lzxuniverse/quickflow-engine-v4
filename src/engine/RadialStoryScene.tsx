import React,{useMemo} from 'react';
import {AbsoluteFill,Audio,Sequence,interpolate,staticFile,useCurrentFrame,useVideoConfig} from 'remotion';
import {placeAnchoredProjections} from './anchoredProjections';
import {routeRadialEdge} from './diagramRouting';
import {getPortPoint,getNodeDims} from './nodeGeometry';
import {routePolyline} from './orthogonalRoute';
import {layoutRadialStory,storyCallouts,storyEdges,type RadialBeat,type RadialStoryConfig} from './radialStory';
import {EntityPlatformWindow} from './EntityPlatformWindow';
import {SculptedSubject} from './SculptedSubject';

const clamp={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;

const Diagram:React.FC<{config:RadialStoryConfig;beat:RadialBeat;frame:number;opacity?:number;scale?:number}>=({config,beat,frame,opacity=1,scale=1})=>{
  const {width,height}=useVideoConfig();
  const portrait=height>width;
  const elapsed=frame-beat.start;
  const nodes=useMemo(()=>layoutRadialStory(config,beat,width,height),[config,beat,width,height]);
  const edges=useMemo(()=>storyEdges(beat).map(e=>routeRadialEdge(e,nodes,width,height)),[beat,nodes,width,height]);
  const projections=useMemo(()=>placeAnchoredProjections(storyCallouts(beat),nodes,width,height,{windowWidth:portrait?860:820,windowHeight:portrait?500:370,allowShrink:false}),[beat,nodes,width,height,portrait]);
  const projectionOpacity=Math.min(interpolate(elapsed,[22,38],[0,1],clamp),interpolate(frame,[beat.end-22,beat.end-8],[1,0],clamp));
  return <AbsoluteFill name="Diagram" style={{opacity,transform:`scale(${scale})`,transformOrigin:'50% 55%'}}>
    <svg width={width} height={height} style={{position:'absolute',inset:0}}>
      {edges.map((edge,i)=>{
        const a=nodes.find(n=>n.id===edge.from)!, b=nodes.find(n=>n.id===edge.to)!;
        const route=routePolyline([getPortPoint(a,edge.fromPort??'right'),...(edge.waypoints??[]),getPortPoint(b,edge.toPort??'left')]);
        const progress=interpolate(elapsed,[35+i*40,100+i*40],[0,1],clamp);
        const dot=route.sample(progress),color=i%2?'#9f7bff':'#42d7f2';
        const traveling=progress>0&&progress<1;
        return <g key={edge.id}><path d={route.d} stroke={color} opacity={traveling?.10:.025} strokeWidth="6" fill="none"/><path d={route.d} stroke={color} opacity=".23" strokeWidth="1.5" fill="none"/>
          <path d={route.d} pathLength="1" stroke={color} strokeWidth="2" fill="none" strokeDasharray={`${progress} 1`} opacity={traveling?.8:.12}/>
          {progress>0&&progress<1&&<g><circle cx={dot.x} cy={dot.y} r="13" fill={color} opacity=".13"/><circle cx={dot.x} cy={dot.y} r="4" fill={color}/></g>}
        </g>;
      })}
      {projections.map(p=><g key={p.nodeId} opacity={projectionOpacity}><path d={`M${p.anchorX} ${p.anchorY} L${p.x+24} ${p.y+p.height} L${p.x+p.width-24} ${p.y+p.height} Z`} fill="#5a87dc" opacity=".055"/><path d={`M${p.anchorX} ${p.anchorY}L${p.x+p.width/2} ${p.y+p.height}`} stroke="#6bbff6" strokeWidth="1" opacity=".35"/></g>)}
    </svg>
    {nodes.map((node,i)=>{
      const entity=config.entities.find(e=>e.id===node.id)!;
      const active=beat.active.includes(node.id);
      const pixels=getNodeDims(node).w;
      const entry=interpolate(elapsed,[i*3,i*3+18],[0,1],clamp);
      return <div key={node.id} data-radial-entity={node.id} style={{position:'absolute',left:node.x-pixels/2,top:node.y-pixels/2,width:pixels,height:pixels,opacity:entry,transform:`translateY(${(1-entry)*16}px)`}}>
        {active&&<div style={{position:'absolute',inset:0,borderRadius:'50%',background:`radial-gradient(ellipse,${entity.color}24,transparent 70%)`,filter:'blur(12px)'}}/>}
        <SculptedSubject subject={entity.subject} identity={`${beat.id}-${node.id}`} color={entity.color} active={active} pixels={pixels}/>
        <div style={{position:'absolute',top:pixels+12,left:pixels/2-(node.labelWidth??280)/2,width:node.labelWidth,textAlign:'center',color:active?'#d9e9fa':'#98acc8',fontWeight:650,fontSize:node.labelFontSize,lineHeight:1.2}}>{entity.label}</div>
      </div>;
    })}
    {projections.map(p=><div key={p.nodeId} data-radial-projection={p.nodeId} style={{position:'absolute',left:p.x,top:p.y,width:p.width,height:p.height,opacity:projectionOpacity,transform:`perspective(1600px) rotateX(${(1-projectionOpacity)*7}deg) translateY(${(1-projectionOpacity)*20}px)`,transformOrigin:`${p.anchorX-p.x}px ${p.anchorY-p.y}px`}}><EntityPlatformWindow cue={beat.projection!} elapsed={elapsed*270/(beat.end-beat.start)} portrait={portrait} width={p.width} height={p.height}/></div>)}
  </AbsoluteFill>;
};

const RadialBeatScene:React.FC<{config:RadialStoryConfig;beat:RadialBeat}>=({config,beat})=>{
  const frame=useCurrentFrame()+beat.start;
  const {height,width}=useVideoConfig();
  const portrait=height>width;
  const elapsed=frame-beat.start;
  const portal=beat.focus?Math.min(interpolate(elapsed,[0,24],[0,1],clamp),interpolate(frame,[beat.end-24,beat.end],[1,0],clamp)):1;
  const overview={...config.beats[0],start:beat.start,end:beat.end,active:beat.focus?[beat.focus]:beat.active};
  const portalSubject=beat.focus?layoutRadialStory(config,overview,width,height).find(n=>n.id===beat.focus):undefined;
  const narration=config.narration.find(s=>frame>=s.startFrame&&frame<s.startFrame+s.windowFrames);
  const t=narration?(frame-narration.startFrame)/config.fps:0;
  const words=narration?.words??[];
  const current=words.findIndex(w=>t>=w.startSeconds&&t<=w.endSeconds+.12);
  const group=current<0?-1:Math.floor(current/7)*7;
  const caption=group<0?'':words.slice(group,group+7).map(w=>w.text).join(' ');
  return <AbsoluteFill name="Scene visuals" style={{background:'radial-gradient(ellipse at 50% 48%,#101c45 0%,#06112e 46%,#04091b 100%)',fontFamily:'Inter, Segoe UI, sans-serif',color:'#d5e3f5',overflow:'hidden'}}>
    <div style={{position:'absolute',inset:0,background:'radial-gradient(ellipse at 28% 43%,#175b7c18,transparent 40%),radial-gradient(ellipse at 75% 60%,#6836ae18,transparent 38%)'}}/>
    <div style={{position:'absolute',left:portrait?54:80,top:portrait?65:42,fontSize:portrait?27:26,fontWeight:900,letterSpacing:2,background:'linear-gradient(90deg,#c856ed,#3bd9ee)',backgroundClip:'text',color:'transparent'}}>LZX–QUICKFLOW</div>
    <div style={{position:'absolute',right:portrait?54:80,top:portrait?70:48,fontSize:portrait?22:20,color:'#7296be'}}>MCP / 60-SECOND DEMO</div>
    <div style={{position:'absolute',top:portrait?160:110,left:54,right:54,textAlign:'center',fontSize:portrait?48:48,fontWeight:750,lineHeight:1.15}}>{beat.title}</div>
    {portalSubject&&portal<1&&<AbsoluteFill name="Overview portal" style={{transform:`translate(${(width/2-portalSubject.x)*portal}px,${(height*.55-portalSubject.y)*portal}px)`}}><Diagram config={config} beat={overview} frame={frame} opacity={1-portal} scale={1+portal*.6}/></AbsoluteFill>}
    <Diagram config={config} beat={beat} frame={frame} opacity={portal} scale={beat.focus ? 0.94+portal*0.06 : 1}/>
    <div style={{position:'absolute',bottom:portrait?180:125,left:portrait?60:180,right:portrait?60:180,textAlign:'center',fontSize:portrait?35:30,fontWeight:650,color:'#7edcdd'}}>{beat.caption}</div>
    <div style={{position:'absolute',bottom:portrait?100:70,left:50,right:50,textAlign:'center',fontSize:portrait?31:27,color:'#b9c9dc',minHeight:38}}>{caption}</div>
    <div style={{position:'absolute',bottom:portrait?45:28,left:54,right:54,fontSize:portrait?20:17,color:'#7286a9'}}>{config.sampleLabel}<span style={{float:'right'}}>ChatGPT → MCP → Hotel</span></div>
    <div style={{position:'absolute',bottom:0,left:0,height:4,width:`${100*frame/(config.durationInFrames-1)}%`,background:'linear-gradient(90deg,#9360ec,#37dbdf)'}}/>
  </AbsoluteFill>;
};

export function formatStoryTime(frame:number,fps:number):string {
  const seconds=Math.floor(frame/fps);
  return `${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;
}

/** Semantic, duration-bounded scene tracks remain visible across the whole timeline. */
export const RadialStoryScene:React.FC<{config:RadialStoryConfig}>=({config})=><>
  {config.beats.map((beat,i)=><Sequence key={beat.id} from={beat.start} durationInFrames={beat.end-beat.start} name={`${formatStoryTime(beat.start,config.fps)}–${formatStoryTime(beat.end,config.fps)} | ${i+1}. ${beat.title}`}><RadialBeatScene config={config} beat={beat}/></Sequence>)}
  {config.narration.map(s=><Sequence key={s.id} from={s.startFrame} durationInFrames={s.windowFrames} name={`Voiceover | ${s.id}`}><Audio src={staticFile(s.asset)}/></Sequence>)}
  {config.beats.filter(b=>b.focus).map(b=><Sequence key={`transition-${b.id}`} from={b.start} durationInFrames={20} name="Portal sound" showInTimeline={false}><Audio src={staticFile('audio/engine/flow-travel.wav')} volume={f=>interpolate(f,[0,4,16,20],[0,.10,.10,0],clamp)}/></Sequence>)}
</>;
