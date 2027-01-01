import React,{useId} from 'react';
import {staticFile} from 'remotion';
import {BrandSubject} from './MarketSubjectArtwork';
import type {SubjectIdentityMark} from './subjectIdentity';

const assets:Record<Exclude<SubjectIdentityMark,'chatgpt'|'mcp'>,{file:string;mode:'ink'|'alpha'|'native';color:string}>={
  gemini:{file:'gemini.svg',mode:'alpha',color:'#6C9CFF'},claude:{file:'claude.png',mode:'ink',color:'#FFB18C'},
  cloudbeds:{file:'cloudbeds.svg',mode:'native',color:'#F2D44B'},mews:{file:'mews.svg',mode:'native',color:'#F37BCF'},guesty:{file:'guesty.png',mode:'native',color:'#967CF5'},
  cursor:{file:'cursor.png',mode:'ink',color:'#9DAFFC'},vscode:{file:'vscode.png',mode:'native',color:'#28A9F4'},github:{file:'github-mcp.png',mode:'ink',color:'#68DBA4'},figma:{file:'figma-mcp.png',mode:'native',color:'#B78DF6'},sentry:{file:'sentry-mcp.png',mode:'ink',color:'#BBA1FC'},
};
/** Category examples, never proof of an integration. White source marks are colored at render time. */
export const PlatformIdentityMark:React.FC<{mark:SubjectIdentityMark}>=({mark})=>{
  const id=`platform-example-${useId().replace(/[^a-z0-9]/gi,'')}`;
  if(mark==='chatgpt'||mark==='mcp')return <svg viewBox="32 13 136 128" width="100%" height="100%"><BrandSubject brand={mark}/></svg>;
  const a=assets[mark];
  return <svg viewBox="0 0 40 40" width="100%" height="100%" data-platform-example={mark}>
    <defs>
      <filter id={`${id}-ink`} colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values={mark==='claude'?'0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 -8 0 7 0':'0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 -6 0 0 6 0'}/></filter>
      <filter id={`${id}-native`} colorInterpolationFilters="sRGB"><feComponentTransfer><feFuncR type="gamma" amplitude=".96" exponent=".65"/><feFuncG type="gamma" amplitude=".98" exponent=".65"/><feFuncB type="gamma" amplitude="1" exponent=".65"/></feComponentTransfer></filter>
      <linearGradient id={`${id}-paint`} x2="1" y2="1"><stop stopColor={a.color}/><stop offset="1" stopColor={mark==='gemini'?'#B06DF8':a.color}/></linearGradient>
      <clipPath id={`${id}-crop`}><rect x={4} y={4} width={32} height={32}/></clipPath>
      <mask id={`${id}-mask`} style={{maskType:a.mode==='alpha'?'alpha':'luminance'}}><image href={staticFile(`assets/quickflow/brands/${a.file}`)} x={2} y={2} width={36} height={36} clipPath={mark==='claude'?`url(#${id}-crop)`:undefined} filter={a.mode==='ink'?`url(#${id}-ink)`:undefined}/></mask>
    </defs>
    {a.mode==='native'?<image href={staticFile(`assets/quickflow/brands/${a.file}`)} x={2} y={2} width={36} height={36} filter={`url(#${id}-native)`}/>:<rect x={0} y={0} width={40} height={40} fill={`url(#${id}-paint)`} mask={`url(#${id}-mask)`}/>}
  </svg>;
};
