import React from 'react';
import type {ProjectionContent} from './entityProjection';
import {ProjectionWindowFrame} from './ProjectionWindowFrame';
import {ProofCrop} from './ProofArtwork';
import {RoomPreview} from './RoomPreview';
import {labelLines} from './layoutGeometry';

type PlatformContent=ProjectionContent&{kind:'chat'|'hotel';entity?:string};
const Send:React.FC=()=> <span style={{display:'flex',alignItems:'center',justifyContent:'center',width:65,height:42,borderRadius:28,background:'linear-gradient(180deg,#16F8AE,#00996F)',border:'1.5px solid #62FFD3',boxShadow:'inset 0 2px 2px #C1FFE988,0 2px 4px #0006'}}><svg width="31" height="31" viewBox="0 0 24 24"><path d="M3 11L21 3L15 21L11 14L3 11ZM11 14L21 3" fill="#A1FFE1" stroke="#35EFB3" strokeWidth="1.5" strokeLinejoin="round"/></svg></span>;
const priceStyle:React.CSSProperties={display:'inline-block',padding:'9px 20px',borderRadius:19,background:'linear-gradient(180deg,#2DFF8B,#00DC64)',border:'2px solid #80FFB8',boxShadow:'inset 0 2px 2px #C3FFD988,0 5px 9px #01072088',fontSize:40,lineHeight:1.05,fontWeight:800,color:'#00251E',whiteSpace:'nowrap'};

const HotelPanel:React.FC<{content:PlatformContent;tall:boolean;summary?:string}>=({content:p,tall,summary})=>{
  const confirmation=p.facts?.find(([label])=>label==='Confirmation')?.[1];
  const amount=p.facts?.find(([label])=>label==='Price')?.[1]??summary?.match(/\$[\d,.]+/)?.[0];
  return <div style={{height:'100%',boxSizing:'border-box',padding:22,display:'flex',flexDirection:'column',justifyContent:'center',gap:15}}>
    <div style={{display:'flex',flexDirection:tall?'column':'row',alignItems:'center',gap:24,padding:16,borderRadius:24,background:'linear-gradient(125deg,#1C3470,#0D1C49)',border:'1.5px solid #407BE5',boxShadow:'inset 0 2px 2px #759AEE22,0 5px 12px #0006'}}>
      <div style={{width:tall?'100%':235,height:tall?180:144,flexShrink:0,borderRadius:15,overflow:'hidden',border:'1px solid #A9BEF288'}}><RoomPreview/></div>
      <div style={{flex:1,minWidth:0}}>
        <div style={{fontSize:p.room?34:30,lineHeight:1.15,color:'#EDF3FF',fontWeight:750,marginBottom:18,letterSpacing:-.5}}>{p.room?`${p.room.available} rooms available`:confirmation?'Booking confirmed':(p.answer??'Hotel result')}</div>
        <div style={priceStyle}>{p.room?.nightlyRate??confirmation??amount??'Available'}</div>
      </div>
    </div>
    {tall&&<div style={{display:'flex',justifyContent:'space-between',fontSize:25,color:'#B5CCF3'}}><span>{p.facts?.find(([label])=>label==='Stay')?.[1]}</span><span style={{color:'#33FBA7'}}>{amount}</span></div>}
  </div>;
};

export function chatWindowMetrics(content:PlatformContent,designHeight:number){
  const text=content.prompt??content.answer??'';
  const composer=content.action?55:61;
  const mainHeight=designHeight-116-44-composer-16;
  let font=34;
  while(font>22&&labelLines(text,505,font)*font*1.23+(content.prompt?24:0)+(content.facts?.some(([label])=>label==='Confirmation')?60:0)>mainHeight)font--;
  return {font,mainHeight};
}

const ChatPanel:React.FC<{content:PlatformContent;elapsed:number;tall:boolean;designHeight:number;summary?:string}>=({content:p,elapsed,tall,designHeight,summary})=>{
  const typed=p.prompt?.slice(0,Math.floor(Math.max(0,elapsed)*1.2));
  const approved=!!p.action&&elapsed>=145;
  const confirmation=p.facts?.find(([label])=>label==='Confirmation')?.[1];
  const price=summary?.match(/\$[\d,.]+/)?.[0];
  const main=p.prompt?typed:(p.answer??summary??p.status);
  const {font}=chatWindowMetrics(p,designHeight);
  return <div style={{height:'100%',boxSizing:'border-box',padding:'20px 28px 24px',display:'flex',flexDirection:'column',gap:16}}>
    <div style={{display:'flex',gap:18,alignItems:'flex-start',flex:1,minHeight:0}}>
      <span style={{width:61,height:61,borderRadius:'50%',flexShrink:0,overflow:'hidden',background:'linear-gradient(145deg,#127A88,#052D43)',border:'1px solid #40BCC3',boxShadow:'inset 0 1px 2px #C0F6FF66,0 3px 5px #0006',padding:7,boxSizing:'border-box'}}><ProofCrop crop={p.prompt?[121,476,135,136]:[190,127,68,66]} label={p.prompt?'You':'ChatGPT'}/></span>
      <div style={{minWidth:0,flex:1}}>
        <div style={{padding:p.prompt?'12px 20px':0,borderRadius:24,background:p.prompt?'linear-gradient(180deg,#147F71,#065344)':undefined,border:p.prompt?'1.5px solid #58E9C7':undefined,boxShadow:p.prompt?'inset 0 2px 2px #AEFFDD55,0 3px 9px #0005':undefined,fontSize:font,fontWeight:p.prompt?600:500,lineHeight:1.23,color:'#E7FFF6'}}>{main}{p.prompt&&elapsed<p.prompt.length/1.2&&<span style={{color:'#49FFBB'}}>▍</span>}</div>
        {(confirmation||price)&&<div style={{marginTop:12,display:'inline-flex',...priceStyle,fontSize:30}}>{confirmation??`${price} total`}</div>}
        {tall&&p.facts?.filter(([label])=>label!=='Confirmation').map(([label,value])=><div key={label} style={{fontSize:25,marginTop:14,color:'#BBD9F7'}}>{label}: {value}</div>)}
      </div>
    </div>
    {p.action?<div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:16,fontSize:22,color:'#B0DBD2'}}><span>{approved?'Approved · request sent':p.status}</span><div style={{...priceStyle,fontSize:28,padding:'12px 18px',transform:`scale(${elapsed>=140&&elapsed<150?.97:1})`}}>{approved?'Approved':p.action}</div></div>:<div style={{height:61,flexShrink:0,boxSizing:'border-box',display:'flex',alignItems:'center',justifyContent:'space-between',padding:'0 12px 0 24px',borderRadius:34,border:'2px solid #93ACD1',background:'linear-gradient(180deg,#2B3F69,#1B284A)',boxShadow:'inset 0 2px 2px #D7EBFF55,0 3px 5px #0007',fontSize:29,color:'#AFC0DA'}}><span>Message ChatGPT...</span><Send/></div>}
  </div>;
};

/** One artboard and one scale factor keep proof proportions at every projection size. */
export const RadialPlatformWindow:React.FC<{projection:PlatformContent;elapsed:number;portrait:boolean;density?:'full'|'compact'|'mini';summary?:string;width?:number;height?:number}>=({projection:p,elapsed,summary,width=680,height=350})=>{
  const chat=p.kind==='chat',designHeight=height*680/width,tall=designHeight>420;
  return <svg data-platform-window-design="proof-v2" viewBox={`0 0 680 ${designHeight}`} width="100%" height="100%" style={{display:'block',overflow:'visible'}}><foreignObject width="680" height={designHeight}>
    <ProjectionWindowFrame accent={chat?'#21F2BB':'#2CBFFF'} chat={chat} compact={false} title={chat?'ChatGPT':'Room availability'} designHeight={designHeight}>
      {chat?<ChatPanel content={p} elapsed={elapsed} tall={tall} designHeight={designHeight} summary={summary}/>:<HotelPanel content={p} tall={tall} summary={summary}/>}
    </ProjectionWindowFrame>
  </foreignObject></svg>;
};
