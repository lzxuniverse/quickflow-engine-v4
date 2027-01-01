import React from 'react';
import {ConceptSubjectArtwork} from './ConceptSubjectArtwork';

export const PLATFORM_SUBJECTS=new Set(['client','chatgpt','mcp-client','mcp','mcp-server','api-gateway','external-api']);
/** Dimensional, full-color isolated product artwork replaces the rejected flat SVGs. */
export const PlatformSubjectArtwork:React.FC<{actor:string}>=({actor})=><g data-platform-subject={actor} data-render-mode="dimensional-raster"><ConceptSubjectArtwork actor={actor} width={200} height={200}/></g>;
