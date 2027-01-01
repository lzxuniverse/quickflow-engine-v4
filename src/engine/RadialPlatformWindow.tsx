import React from 'react';
import type {ProjectionContent} from './entityProjection';
import {ConceptUiIcon} from './ConceptUiIcon';
import {ProjectionWindowFrame,CONCEPT_HEADER_HEIGHT} from './ProjectionWindowFrame';
import {RoomPreview} from './RoomPreview';
import {PRESENTATION_STYLE as palette} from './presentationStyle';
import {labelLines} from './layoutGeometry';

type PlatformContent=ProjectionContent&{kind:'chat'|'hotel';entity?:string};
export const RESULT_PRICE_FONT=56;
const badge:React.CSSProperties={padding:'6px 12px',borderRadius:11,border:'1px solid #28D9A5',background:'linear-gradient(#07513F,#032B21)',color:'#9AFFD8',fontSize:25,fontWeight:650,boxShadow:'inset 0 1px 2px #79FFD733,0 0 8px #05AA7133'};
const Send=()=> <svg aria-label="Send" width={38} height={38} viewBox="0 0 24 24"><path d="M3 11L21 3L15 21L11 14ZM11 14L21 3" fill="#3BF4B8" stroke="#0D735A" strokeWidth={1.6} strokeLinejoin="round"/></svg>;

/** Metrics are shared by rendering and deterministic content-fit checks. */
export function chatWindowMetrics(content:PlatformContent,designHeight:number){
  const facts=content.facts?.filter(([key])=>key!=='Confirmation').slice(0,designHeight>470?3:1).length??0;
  const available=designHeight-CONCEPT_HEADER_HEIGHT-32-(content.action?70:45)-13-facts*44.4-30;
  let font=44;
  while(font>24&&labelLines(content.prompt??content.answer??'',570,font)*font*1.23>available)font--;
  return {font,mainHeight:available};
}

const RoomResult:React.FC<{content:PlatformContent;tall:boolean}>=({content:p,tall})=>{
  const r=p.result,confirmation=r?.confirmation??p.facts?.find(([k])=>k==='Confirmation')?.[1];
  const state=r?.state??(confirmation?'confirmed':'available');
  const status=!r&&!confirmation?p.status:state==='confirmed'?`Confirmed · ${confirmation}`:state==='unavailable'?'No longer available':state==='unknown'?'Outcome unknown':'Not booked';
  const color=state==='confirmed'?'#8BFFD2':'#FFD65B';
  return <div data-live-hotel-result={state} style={{display:'flex',flexDirection:tall?'column':'row',gap:14,padding:8,borderRadius:18,border:'1px solid #28B7A0',background:'radial-gradient(ellipse at 20% 0%,#10645455,transparent 70%),linear-gradient(120deg,#092C2E,#051D25)',boxShadow:'inset 0 2px 4px #6EF5C544',height:tall?408:176,boxSizing:'border-box'}}>
    <div style={{width:tall?'100%':p.kind==='hotel'?160:230,height:tall?160:150,flexShrink:0,overflow:'hidden',borderRadius:12,border:'1px solid #D5A974'}}><RoomPreview/></div>
    <div style={{flex:1,minWidth:0,display:'flex',flexDirection:'column',gap:3,justifyContent:'center',lineHeight:1.1}}>
      <strong style={{fontSize:27,color:palette.text}}>{r?`${r.property} ${state==='available'?'is available.':state==='confirmed'?'· confirmed.':state==='unknown'?'· outcome unknown.':'· unavailable.'}`:'Hotel result'}</strong>
      {r&&<div style={{fontSize:22,color:palette.text,display:'flex',alignItems:'center',gap:7}}><ConceptUiIcon kind="people" size={22}/>{r.guests} · {r.nights?`${r.nights} nights`:r.stay}</div>}
      <div aria-label={r?.total} style={{display:'flex',gap:6,alignItems:'baseline',whiteSpace:'nowrap',color:palette.text}}>{r&&<span style={{fontSize:p.kind==='hotel'?20:26}}>{r.nightlyRate} ·</span>}<strong style={{fontSize:r?RESULT_PRICE_FONT:30}}>{r?r.total.split(' ')[0]:p.facts?.find(([k])=>k==='Price')?.[1]??p.answer??p.status}</strong>{r&&r.total.includes(' ')&&<span style={{fontSize:26,whiteSpace:'pre'}}>{' '+r.total.split(' ').slice(1).join(' ')}</span>}</div>
      <div style={{...badge,padding:'3px 8px',borderColor:color,color,fontSize:18,display:'flex',gap:6,alignItems:'center',background:state==='confirmed'?'linear-gradient(#064332,#032B21)':'linear-gradient(#3B2B10,#211B0B)'}}><ConceptUiIcon kind={state==='confirmed'?'bed':'calendar'} size={20} color={color}/>{status}</div>
    </div>
  </div>;
};

/** Fixed reading geometry for the compact result card, independent of resize animation. */
export function resultCardHeight(designHeight:number){return designHeight>540?408:176;}

const ChatPanel:React.FC<{content:PlatformContent;elapsed:number;designHeight:number}>=({content:p,elapsed,designHeight})=>{
  const {font}=chatWindowMetrics(p,designHeight),approved=p.approvedAt!==undefined&&elapsed>=p.approvedAt;
  const main=p.prompt?p.prompt.slice(0,Math.floor(elapsed*1.25)):(p.answer??p.status);
  return <div style={{height:'100%',padding:p.result?'10px 12px':'16px 22px',boxSizing:'border-box',display:'flex',flexDirection:'column',gap:13}}>
    <div style={{flex:1,minHeight:0,display:'flex',flexDirection:'column',justifyContent:'center',gap:12}}>
      {p.result?<>{p.prompt&&<div style={{height:36,flexShrink:0,display:'flex',alignItems:'center',gap:10,padding:'0 12px',border:'1px solid #28B7A0',borderRadius:14,background:'#082C2C',fontSize:25,fontWeight:650}}><ConceptUiIcon kind="user"/>{p.prompt}</div>}<RoomResult content={p} tall={designHeight>540}/></>:<div data-chat-message style={{padding:'14px 20px',borderRadius:20,border:p.prompt?'2px solid #4FE8B0':'2px solid #6EBCD3',background:p.prompt?'radial-gradient(ellipse at 30% 0%,#13645388,transparent 85%),linear-gradient(120deg,#0C3B34,#032B21)':'#06213D',fontSize:font,lineHeight:1.23,color:p.prompt?palette.bubbleInk:palette.text,fontWeight:550}}>{main}{p.prompt&&main.length<p.prompt.length&&<span style={{color:'#78FDEE'}}>▍</span>}</div>}
      {!p.result&&p.facts?.filter(([key])=>key!=='Confirmation').slice(0,designHeight>470?3:1).map(([key,value])=><div key={key} style={{fontSize:27,color:palette.muted}}>{key}: {value}</div>)}
    </div>
    {!p.result&&(p.action?<div style={{...badge,display:'flex',justifyContent:'space-between',alignItems:'center',fontSize:26}}><span>{approved?'Exact offer approved':p.status}</span><span style={{padding:'6px 12px',borderRadius:10,background:'linear-gradient(#0CA77A,#03523D)',color:'#BFFFE2'}}>{approved?'Approved':p.action}</span></div>:<div style={{height:45,flexShrink:0,display:'flex',justifyContent:'flex-end'}}><div style={{height:45,width:76,borderRadius:17,border:'2px solid #40FFC7',background:'linear-gradient(#0CCB8C,#036D4C)',boxShadow:'inset 0 2px 4px #B8FFE999,0 0 13px #1DF2AF77',display:'flex',justifyContent:'center',alignItems:'center'}}><Send/></div></div>)}
  </div>;
};

export const RadialPlatformWindow:React.FC<{projection:PlatformContent;elapsed:number;portrait:boolean;density?:'full'|'compact'|'mini';summary?:string;width?:number;height?:number}>=({projection:p,elapsed,width=680,height=400})=>{
  const chat=p.kind==='chat',designHeight=height*680/width;
  return <svg data-qf-platform={chat?'chatgpt':'booking'} data-platform-window-design="cinematic-workflow-v2" viewBox={`0 0 680 ${designHeight}`} width="100%" height="100%" style={{display:'block',overflow:'visible'}}><foreignObject width={680} height={designHeight}>
    <ProjectionWindowFrame accent={chat?'#BE83F6':'#65E7F4'} chat={chat} compact={false} title={chat?'ChatGPT':'Hotel Admin'} designHeight={designHeight}>
      {chat?<ChatPanel content={p} elapsed={elapsed} designHeight={designHeight}/>:<div style={{padding:12,boxSizing:'border-box',height:'100%',display:'flex',gap:12}}><aside style={{width:94,flexShrink:0,borderRight:'1px solid #287086',paddingRight:8}}><div style={{display:'flex',alignItems:'center',gap:5,padding:'6px 4px',borderRadius:8,border:'1px solid #17CE9C',background:'linear-gradient(#076144,#032B21)',fontSize:17,fontWeight:700}}><ConceptUiIcon kind="bed" size={20}/>Inventory</div></aside><div style={{flex:1,minWidth:0,display:'flex',flexDirection:'column',justifyContent:'center',gap:8}}><strong style={{fontSize:27}}>Room availability</strong><RoomResult content={p} tall={designHeight>540}/></div></div>}
    </ProjectionWindowFrame>
  </foreignObject></svg>;
};
