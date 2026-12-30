import React from 'react';
import {Check, Hotel, Send, ShieldCheck} from 'lucide-react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {ChannelName} from '../style2/ChannelName';
import {getPlatformAppearance} from './platformAppearance';
import {PRIMARY_CHAT_PLATFORM} from './platformDefaults';
import type {AudienceStoryBeat} from './types';

/** A single everyday action per scene. Internal protocol machinery stays off-screen. */
export const AudienceStoryScene:React.FC<{beat:AudienceStoryBeat;frameRange:[number,number]}>=({beat:sourceBeat,frameRange})=>{
  const frame=useCurrentFrame(),{width,height}=useVideoConfig(),portrait=height>width;
  const sceneLocal=frame-frameRange[0],duration=frameRange[1]-frameRange[0];
  if(sceneLocal<0||frame>=frameRange[1])return null;
  const steps=sourceBeat.steps??[];
  const selected=steps.reduce<(typeof steps)[number]|undefined>((last,step)=>step.at*duration<=sceneLocal?step:last,undefined);
  const next=selected?steps.find(step=>step.at>selected.at):undefined;
  const beat=selected?.beat??sourceBeat;
  const local=sceneLocal-(selected?Math.round(selected.at*duration):0);
  const viewDuration=selected?Math.round(((next?.at??1)-selected.at)*duration):duration;
  const opacity=Math.min(1,Math.max(0,sceneLocal/10),Math.max(0,(duration-sceneLocal)/10));
  const chat=getPlatformAppearance(PRIMARY_CHAT_PLATFORM.kind);
  const cardWidth=portrait?width-108:Math.min(1320,width-360);
  const bodyFont=portrait?44:48;
  const card:React.CSSProperties={width:cardWidth,boxSizing:'border-box',borderRadius:28,background:'#FFFFFF',color:'#17212F',
    boxShadow:'0 20px 60px rgba(0,0,0,.3)',padding:portrait?'38px 34px':'42px 52px'};
  const user=beat.userMessage??beat.primary;
  // Short typing motion once; no perpetual camera, particle or UI animation.
  const typingFrames=Math.min(100,viewDuration*0.25);
  const typed=user.slice(0,Math.min(user.length,Math.floor(user.length*local/typingFrames)));
  const replyStart=Math.min(150,Math.max(typingFrames+24,viewDuration*0.35));
  const replyVisible=Boolean(beat.assistantMessage)&&local>replyStart;
  const response=beat.assistantMessage??'';
  const replyFrames=Math.max(1,Math.min(response.length*1.5,viewDuration-replyStart-18));
  const reply=response.slice(0,Math.max(0,Math.floor(response.length*(local-replyStart)/replyFrames)));
  const badge=(label:string,icon:React.ReactNode)=> <div style={{display:'flex',alignItems:'center',gap:18,fontSize:portrait?38:42,fontWeight:700}}>{icon}<span>{label}</span></div>;

  return <div data-qf-story={beat.kind} data-qf-story-title={beat.title} style={{position:'absolute',inset:0,opacity,
    background:'#06112E',fontFamily:'Inter, system-ui, sans-serif',color:'#F4F7FC'}}>
    <div style={{position:'absolute',top:30,left:portrait?54:80,right:portrait?54:80,display:'flex',alignItems:'center',justifyContent:'space-between'}}>
      <svg width={portrait?240:280} height={50}><ChannelName variant="underlined" x={0} y={0} width={portrait?240:280}/></svg>
      <div style={{fontSize:portrait?24:26,color:'#B8C7DB'}}>{beat.chapter}</div>
    </div>
    <h1 data-story-title style={{position:'absolute',top:100,left:54,right:54,textAlign:'center',fontSize:portrait?52:62,
      lineHeight:1.15,fontWeight:700,margin:0,letterSpacing:-1}}>{beat.title}</h1>
    <div data-story-stage style={{position:'absolute',top:portrait?280:235,bottom:portrait?180:125,left:0,right:0,
      display:'flex',alignItems:'center',justifyContent:'center'}}>
      {(beat.kind==='chat'||beat.kind==='action') && <div data-story-focus style={{...card,padding:0,overflow:'hidden',background:chat.background}}>
        <div style={{padding:'24px 36px',borderBottom:`1px solid ${chat.border}`,fontSize:34,fontWeight:700}}>{PRIMARY_CHAT_PLATFORM.name}</div>
        <div style={{padding:portrait?'40px 30px':'44px 48px',minHeight:portrait?580:370,display:'flex',flexDirection:'column',gap:38}}>
          <div data-story-message="user" style={{alignSelf:'flex-end',maxWidth:'88%',padding:'22px 28px',borderRadius:24,
            background:chat.surface,fontSize:bodyFont,lineHeight:1.3}}>{typed || ' '}</div>
          {beat.toolStatus&&local>typingFrames&&<div data-story-tool style={{padding:'22px 26px',borderRadius:18,background:'#F0F6FC',color:'#234B70',fontSize:portrait?36:38,lineHeight:1.3}}>
            <div style={{display:'flex',alignItems:'center',gap:16}}><Hotel size={32}/><span>{beat.toolStatus}</span></div>
            {beat.showMcp&&<div style={{fontSize:24,color:'#52677C',marginTop:12}}>Connected through MCP</div>}
            <div style={{height:4,background:'#D6E5F3',marginTop:20,borderRadius:4}}><div style={{height:4,width:`${Math.min(100,Math.max(0,(local-typingFrames)/100*100))}%`,background:'#4285B4',borderRadius:4}}/></div>
          </div>}
          {replyVisible && <div data-story-message="assistant" style={{fontSize:bodyFont,lineHeight:1.35,maxWidth:'96%',color:chat.text}}>{reply}</div>}
        </div>
        <div style={{margin:'0 30px 28px',padding:'18px 24px',borderRadius:30,background:chat.surface,
          display:'flex',alignItems:'center',justifyContent:'space-between',fontSize:28,color:chat.muted}}>
          <span>Message ChatGPT</span><Send size={30} color={chat.accent}/>
        </div>
      </div>}

      {(beat.kind==='hotel'||beat.kind==='result') && <div data-story-focus style={{...card,padding:0,overflow:'hidden',background:'#F3F6FA'}}>
        <div style={{background:'#145DA8',color:'#FFFFFF',padding:'26px 36px'}}>{badge('Hotel availability',<Hotel size={40}/>)}</div>
        <div style={{padding:portrait?'34px 28px':'36px 42px'}}>
          <div style={{display:'flex',flexWrap:'wrap',gap:16,fontSize:portrait?30:32,color:'#40536A',marginBottom:30}}>
            {['Da Nang','2 guests','Confirmed dates'].map(text=><span key={text} style={{background:'#FFFFFF',border:'1px solid #D5DEE9',padding:'14px 20px',borderRadius:12}}>{text}</span>)}
          </div>
          <div style={{background:'#FFFFFF',padding:portrait?'32px 26px':'34px 38px',borderRadius:18,border:'1px solid #D5DEE9'}}>
            <div style={{fontSize:portrait?38:40,fontWeight:650}}>Double room</div>
            <div style={{fontSize:portrait?56:64,fontWeight:750,color:beat.primary==='No rooms left'?'#A52D31':'#14733E',marginTop:24,lineHeight:1.2}}>{beat.primary}</div>
            <div style={{marginTop:22,fontSize:portrait?38:44,color:'#40536A',lineHeight:1.3}}>{beat.secondary}</div>
          </div>
          {beat.kind==='result'&&<div style={{marginTop:28,display:'flex',alignItems:'center',gap:14,color:'#14733E',fontSize:28}}><Check size={28}/>Result returned to ChatGPT</div>}
        </div>
      </div>}

      {beat.kind==='permission' && <div data-story-focus style={{...card,textAlign:'center'}}>
        <ShieldCheck size={64} color="#14733E" style={{marginBottom:26}}/>
        <div style={{fontSize:portrait?58:70,fontWeight:700}}>{beat.primary}</div>
        <div style={{fontSize:portrait?38:44,color:'#40536A',lineHeight:1.4,margin:'32px 0 48px'}}>{beat.secondary}</div>
        <div style={{display:'flex',gap:24,justifyContent:'center'}}>
          <span style={{padding:'20px 30px',fontSize:36,background:'#F1F4F7',borderRadius:16}}>Not now</span>
          <span style={{padding:'20px 30px',fontSize:36,background:'#14733E',color:'#FFFFFF',borderRadius:16}}>Confirm booking</span>
        </div>
      </div>}

      {beat.kind==='build' && <div data-story-focus style={{...card,width:portrait?width-108:Math.min(1500,width-240)}}>
        <div style={{fontSize:36,fontWeight:700,marginBottom:28}}>{beat.primary} · Coding-agent prompt</div>
        <div data-story-prompt style={{fontSize:portrait?32:34,lineHeight:1.55,fontFamily:'ui-monospace, monospace',whiteSpace:'pre-wrap'}}>{beat.prompt}</div>
      </div>}
    </div>
    <div style={{position:'absolute',bottom:portrait?105:58,left:54,right:54,textAlign:'center',fontSize:portrait?25:24,color:'#9FB1C8'}}>Illustrative hotel example · sample data</div>
    <div style={{position:'absolute',bottom:portrait?66:28,left:54,right:54,height:3,background:'#1F3454'}}>
      <div style={{height:3,width:`${Math.min(100,sceneLocal/duration*100)}%`,background:'#65BDD8'}}/>
    </div>
  </div>;
};
