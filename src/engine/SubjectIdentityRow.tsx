import React from 'react';
import {BrandSubject} from './MarketSubjectArtwork';
import type {SubjectIdentityMark} from './subjectIdentity';
import {REFERENCE_BLOCK_STYLE} from './referenceBlockStyle';

/** Reference-style identity row; colored silhouettes replace the source's white brand variants. */
export const SubjectIdentityRow:React.FC<{marks:readonly SubjectIdentityMark[];align?:'left'|'center'}>=({marks,align='center'})=>marks.length?<div data-subject-identity-row style={{display:'flex',justifyContent:align==='left'?'flex-start':'center',gap:REFERENCE_BLOCK_STYLE.iconGap,marginTop:8,height:REFERENCE_BLOCK_STYLE.iconSize}}>{marks.map((mark,i)=><svg key={`${mark}-${i}`} aria-label={mark} viewBox="32 13 136 128" width={REFERENCE_BLOCK_STYLE.iconSize} height={REFERENCE_BLOCK_STYLE.iconSize}><BrandSubject brand={mark}/></svg>)}</div>:null;
