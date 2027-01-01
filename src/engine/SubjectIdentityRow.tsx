import React from 'react';
import {PlatformIdentityMark} from './PlatformIdentityMark';
import type {SubjectIdentityMark} from './subjectIdentity';
import {REFERENCE_BLOCK_STYLE} from './referenceBlockStyle';

/** Reference-style identity row; colored silhouettes replace the source's white brand variants. */
export const SubjectIdentityRow:React.FC<{marks:readonly SubjectIdentityMark[];align?:'left'|'center'}>=({marks,align='center'})=>marks.length?<div data-subject-identity-row data-identity-relation="category-examples" aria-label={`Platform examples: ${marks.slice(0,3).join(', ')}`} style={{display:'flex',justifyContent:align==='left'?'flex-start':'center',gap:REFERENCE_BLOCK_STYLE.iconGap,marginTop:8,height:REFERENCE_BLOCK_STYLE.iconSize}}>{marks.slice(0,3).map((mark,i)=><span key={`${mark}-${i}`} title={mark} style={{display:'block',width:REFERENCE_BLOCK_STYLE.iconSize,height:REFERENCE_BLOCK_STYLE.iconSize}}><PlatformIdentityMark mark={mark}/></span>)}</div>:null;
