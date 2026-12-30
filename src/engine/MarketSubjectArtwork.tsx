import React,{useId} from 'react';
import {staticFile} from 'remotion';

/** Real brand silhouettes are tinted through an alpha mask: white source badges never appear in video. */
export const BrandSubject:React.FC<{brand:'chatgpt'|'mcp'}>=({brand})=>{
  const id=`brand-${useId().replace(/[^a-z0-9]/gi,'')}`;
  return <g data-market-brand={brand}>
    <defs>
      <filter id={`${id}-ink`} colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -1 0 0 1 0"/></filter>
      <mask id={`${id}-mask`} maskUnits="userSpaceOnUse" x="32" y="13" width="136" height="128"><image href={staticFile(`assets/quickflow/brands/${brand}.png`)} x="38" y="17" width="124" height="120" filter={`url(#${id}-ink)`}/></mask>
      <linearGradient id={`${id}-color`} x2=".8" y2="1"><stop stopColor={brand==='chatgpt'?'#61FFB9':'#6DEBFF'}/><stop offset=".5" stopColor={brand==='chatgpt'?'#10CB8D':'#31A5EF'}/><stop offset="1" stopColor={brand==='chatgpt'?'#068A68':'#A16AFF'}/></linearGradient>
    </defs>
    <g transform="translate(2 3)" mask={`url(#${id}-mask)`}><rect x="30" y="12" width="142" height="130" fill={brand==='chatgpt'?'#034B3D':'#352375'}/></g>
    <rect x="30" y="12" width="142" height="130" fill={`url(#${id}-color)`} mask={`url(#${id}-mask)`}/>
  </g>;
};

/** Recognizable real-world subjects share a single 140-unit contact baseline. */
export const MarketSubjectArtwork:React.FC<{actor:string}>=({actor})=>{
  const id=`market-${useId().replace(/[^a-z0-9]/gi,'')}`;
  if(actor==='chatgpt'||actor==='mcp')return <BrandSubject brand={actor}/>;
  return <g data-market-subject={actor}>
    <defs><linearGradient id={`${id}-blue`} x2=".8" y2="1"><stop stopColor="#56D4FF"/><stop offset=".5" stopColor="#197CEB"/><stop offset="1" stopColor="#1245AA"/></linearGradient><linearGradient id={`${id}-cyan`} x2=".8" y2="1"><stop stopColor="#79F1FF"/><stop offset=".5" stopColor="#20B9DF"/><stop offset="1" stopColor="#086FAD"/></linearGradient><linearGradient id={`${id}-data`} x2=".8" y2="1"><stop stopColor="#47F1C0"/><stop offset="1" stopColor="#087AB1"/></linearGradient></defs>
    {actor==='human'&&<><ellipse cx="100" cy="137" rx="51" ry="7" fill="#010B26" opacity=".6"/><circle cx="100" cy="48" r="28" fill={`url(#${id}-cyan)`} stroke="#80E8F2"/><path d="M43 131V115Q46 83 100 83Q154 83 157 115V131Q100 146 43 131Z" fill={`url(#${id}-cyan)`} stroke="#3AD7E7"/></>}
    {actor==='booking-system'&&<>
      <path d="M51 137V36L118 20L150 40V137Z" fill="#104BB7"/><path d="M51 36L118 20V137H51Z" fill={`url(#${id}-blue)`}/><path d="M118 20L150 40V137H118Z" fill="#123789"/>
      <path d="M43 35L117 13L157 37L150 45L116 25L48 45Z" fill="#46BDF2"/>
      <path d="M27 137V66L51 55V137ZM150 61L173 75V137Z" fill="#175AB5"/>
      {[0,1,2].flatMap(r=>[0,1,2].map(c=><path key={`${r}-${c}`} d={`M${63+c*17} ${47+r*23}l9 -2v13l-9 2Z`} fill="#FFD06B"/>))}
      <path d="M80 137V111H103V137" fill="#FFC560"/><path d="M91 111V137" stroke="#A97628" strokeWidth="2"/>
      <path d="M34 77h8v13h-8ZM34 102h8v13h-8ZM157 84h8v12h-8ZM157 108h8v12h-8Z" fill="#EFBC56"/>
      <rect x="63" y="97" width="53" height="15" rx="3" fill="#91DCEC"/><text x="89" y="108" textAnchor="middle" fill="#103D8E" fontSize="11" fontWeight="800">HOTEL</text>
      <path d="M23 140H176" stroke="#25ACD2" strokeWidth="5" strokeLinecap="round"/>
    </>}
    {actor==='database'&&<>{[0,1,2].map(i=><g key={i} transform={`translate(0 ${i*28})`}><path d="M43 42V63C43 88 157 88 157 63V42Z" fill={`url(#${id}-blue)`} stroke="#1BDCC0" strokeWidth="1.5"/><ellipse cx="100" cy="42" rx="57" ry="20" fill={`url(#${id}-data)`} stroke="#66F3D7" strokeWidth="1.5"/><path d="M51 64Q100 84 149 64" fill="none" stroke="#0DE0B2" strokeWidth="2"/><circle cx="140" cy="62" r="3" fill="#80FFD4"/></g>)}</>}
  </g>;
};
