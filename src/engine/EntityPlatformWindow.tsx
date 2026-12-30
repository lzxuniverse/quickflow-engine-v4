import React from 'react';
import type {EntityProjectionCue,ApplicationProjection} from './entityProjection';
import {RadialPlatformWindow} from './RadialPlatformWindow';
import {PlatformMockup25D} from './PlatformMockup25D';
import {PROOF_STYLE} from './proofStyle';
import {labelLines} from './layoutGeometry';

/** Fit authored application content to its reserved projection, including multiline fields. */
export function applicationContentScale(app:ApplicationProjection,height:number){
  const lines=(text:string,width:number,size:number)=>text.split('\n').reduce((n,line)=>n+Math.max(1,labelLines(line,width,size)),0);
  let body=36+(app.headline?lines(app.headline,636,29)*39.15+16:0);
  if(app.layout==='dashboard'||app.layout==='form'){
    const columns=app.layout==='dashboard'?2:1,fieldWidth=columns===2?283:608;
    for(let i=0;i<(app.fields?.length??0);i+=columns)body+=Math.max(...app.fields!.slice(i,i+columns).map(([key,value])=>28+lines(key,fieldWidth,18)*24.3+lines(value,fieldWidth,29)*39.15))+14;
  }
  if(app.layout==='editor'||app.layout==='inbox')for(const m of app.messages??[])body+=24+lines(m.author,612,18)*24.3+lines(m.text,612,24)*32.4+12;
  if(app.layout==='table')body+=(1+(app.rows?.length??0))*((app.columns?.length??2)>2?74:64);
  if(app.actions)body+=69;
  return Math.min(1,(height-64-(app.tabs?48:0)-8)/body);
}

/** Declarative application layouts allow new real platforms without adding entity-specific engine branches. */
export const ApplicationProjectionWindow:React.FC<{app:ApplicationProjection;width:number;height:number;detail?:boolean}>=({app,width,height,detail=false})=>{
  const h=height*680/width,accent=app.accent,contentScale=applicationContentScale(app,h);
  return <svg data-application-projection={app.id} viewBox={`0 0 680 ${h}`} width="100%" height="100%" style={{display:'block',overflow:'visible'}}><foreignObject width={680} height={h}>
    <div style={{width:680,height:h,boxSizing:'border-box',overflow:'hidden',borderRadius:28,border:`2px solid ${accent}`,background:`radial-gradient(ellipse at 15% 0%,${accent}24,transparent 65%),#06112D`,boxShadow:`inset 0 2px 2px #9CE7FF66,0 0 18px ${accent}44`,fontFamily:PROOF_STYLE.font,color:PROOF_STYLE.text}}>
      <div style={{height:64,boxSizing:'border-box',display:'flex',alignItems:'center',gap:12,padding:'0 22px',background:`linear-gradient(135deg,${accent}44,#101F48)`,borderBottom:`1px solid ${accent}66`}}>
        {!detail&&<span style={{display:'flex',gap:6}}>{['#FA656C','#FFD15E','#37DB93'].map(color=><span key={color} style={{width:11,height:11,borderRadius:7,background:color}}/>)}</span>}
        <strong style={{fontSize:28}}>{app.title}</strong><span style={{marginLeft:'auto',fontSize:16,color:'#B4CDF1'}}>{app.domain}</span>
      </div>
      {app.tabs&&<div style={{display:'flex',gap:22,padding:'10px 22px',borderBottom:`1px solid ${accent}44`,fontSize:20,color:accent}}>{app.tabs.map(tab=><span key={tab}>{tab}</span>)}</div>}
      <div style={{padding:'18px 22px',width:680,boxSizing:'border-box',fontSize:24,lineHeight:1.35,transform:`scale(${contentScale})`,transformOrigin:'top center'}}>
        {app.headline&&<div style={{fontSize:29,fontWeight:700,color:accent,marginBottom:16}}>{app.headline}</div>}
        {app.layout==='table'&&<table style={{borderCollapse:'collapse',width:'100%',fontSize:21}}><thead><tr>{app.columns?.map(c=><th key={c} style={{padding:9,textAlign:'left',background:`${accent}22`,color:accent,borderBottom:`1px solid ${accent}66`}}>{c}</th>)}</tr></thead><tbody>{app.rows?.map((row,i)=><tr key={i}>{row.map((cell,j)=><td key={j} style={{padding:9,borderBottom:'1px solid #45608C66'}}>{cell}</td>)}</tr>)}</tbody></table>}
        {(app.layout==='editor'||app.layout==='inbox')&&app.messages?.map((m,i)=><div key={i} style={{marginBottom:12,padding:12,borderRadius:12,background:`${accent}16`,fontFamily:app.layout==='editor'?'Consolas,monospace':undefined}}><span style={{color:accent,fontSize:18}}>{m.author}</span><div style={{whiteSpace:'pre-wrap'}}>{m.text}</div></div>)}
        {(app.layout==='dashboard'||app.layout==='form')&&<div style={{display:'grid',gridTemplateColumns:app.layout==='dashboard'?'1fr 1fr':'1fr',gap:14}}>{app.fields?.map(([label,value])=><div key={label} style={{padding:14,borderRadius:14,border:`1px solid ${accent}66`,background:`${accent}16`}}><div style={{fontSize:18,color:'#ACC7EB'}}>{label}</div><div style={{fontSize:29,color:accent,fontWeight:650}}>{value}</div></div>)}</div>}
        {app.actions&&<div style={{display:'flex',gap:12,marginTop:18}}>{app.actions.map(action=><span key={action} style={{padding:'8px 16px',borderRadius:14,background:`${accent}33`,border:`1px solid ${accent}`,color:accent,fontWeight:650}}>{action}</span>)}</div>}
      </div>
    </div>
  </foreignObject></svg>;
};

/** Dispatch by authored projection content, never by ChatGPT/Hotel entity IDs. */
export const EntityPlatformWindow:React.FC<{cue:EntityProjectionCue;elapsed:number;portrait:boolean;width:number;height:number}>=({cue,elapsed,portrait,width,height})=>{
  if(cue.kind==='chat'||cue.kind==='hotel')return <RadialPlatformWindow projection={{...cue,kind:cue.kind}} elapsed={elapsed} portrait={portrait} width={width} height={height} summary={cue.summary}/>;
  if(cue.kind==='application'){
    if(!cue.application)throw new Error(`Missing application definition for ${cue.entity}`);
    return <ApplicationProjectionWindow app={cue.application} width={width} height={height}/>;
  }
  if(cue.kind==='detail')return <ApplicationProjectionWindow detail width={width} height={height} app={{id:cue.entity,title:cue.title??'Workflow detail',accent:'#5ADCF4',layout:'form',headline:cue.answer??cue.summary,fields:cue.facts??[['Status',cue.status]],actions:cue.action?[cue.action]:undefined}}/>;
  if(!cue.platform)throw new Error(`Missing real platform for ${cue.entity}`);
  return <PlatformMockup25D timelineFrame={elapsed} width={width} height={height} callout={{id:`projection-${cue.entity}`,nodeId:cue.entity,title:cue.title??cue.platform,lines:cue.facts?.map(([label,value])=>`${label}: ${value}`)??[cue.answer??cue.status],accent:'cyan',platform:cue.platform,frameRange:[0,180],platformMeta:{primaryText:cue.prompt,responseText:cue.answer,status:cue.status,...cue.platformMeta}}}/>;
};
