import React from 'react';
import {MousePointer2,Send,Check} from 'lucide-react';
import {reveal,unit} from './storyMotion';

export const MotionPointer:React.FC<{frame:number;at:number;right?:number;bottom?:number}>=({frame,at,right=34,bottom=34})=>{
  const p=reveal(frame,at-14,14),age=frame-at,ring=unit(age/16);
  if(frame<at-14||age>24)return null;
  return <div data-motion="pointer-click" style={{position:'absolute',right,bottom,pointerEvents:'none',zIndex:5,
    transform:`translate(${(1-p)*58}px,${(1-p)*34}px)`,opacity:age>16?1-(age-16)/8:1}}>
    {age>=0&&<div style={{position:'absolute',left:-18,top:-18,width:42,height:42,borderRadius:'50%',border:'3px solid #10A37F',
      transform:`scale(${.35+ring*1.5})`,opacity:1-ring}}/>}
    <MousePointer2 size={38} fill="#17212F" color="#FFFFFF" strokeWidth={2}/>
  </div>;
};

export const TransferPacket:React.FC<{progress:number;returning:boolean;portrait:boolean}>=({progress,returning,portrait})=>{
  if(progress<=0||progress>=1)return null;
  const direction=returning?-1:1;
  return <div data-motion="data-handoff" style={{position:'absolute',left:'50%',top:'50%',zIndex:8,pointerEvents:'none',
    transform:`translate(-50%,-50%) translateX(${direction*progress*(portrait?290:510)}px) translateY(${-Math.sin(progress*Math.PI)*70}px) rotate(${direction*progress*5}deg)`,
    opacity:Math.sin(progress*Math.PI),background:returning?'#DFF8EB':'#E2F1FF',color:returning?'#116A3C':'#145DA8',
    display:'flex',alignItems:'center',gap:14,borderRadius:18,padding:'18px 24px',fontSize:28,fontWeight:750,
    border:`2px solid ${returning?'#77D6A4':'#8DC7F5'}`,boxShadow:'0 14px 30px #02061755'}}>
    {returning?<Check size={30}/>:<Send size={28}/>}{returning?'3 rooms · $80/night':'Room search'}
  </div>;
};

export const FactText:React.FC<{text:string}>=({text})=><>{text.split(/(\$80|3 available rooms|3 rooms|three available rooms|no longer available)/gi).map((part,index)=>
  /^(\$80|3 available rooms|3 rooms|three available rooms|no longer available)$/i.test(part)
    ? <span key={index} style={{color:/no longer/i.test(part)?'#A52D31':'#087A50',background:/no longer/i.test(part)?'#FDE7E7':'#DFF7EC',borderRadius:7,padding:'0 5px',fontWeight:750}}>{part}</span>
    : <React.Fragment key={index}>{part}</React.Fragment>)}</>;
