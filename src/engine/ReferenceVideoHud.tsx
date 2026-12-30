import React from 'react';
import {ChannelName} from '../style2/ChannelName';
import {CanonicalHeadline} from '../style2/canonical/CanonicalHeadline';
import {ChapterProgress} from '../style2/presentation';
import {StageTimingProvider,MotionGroup} from '../style2/staging';
import {EngineTypography} from '../style2/typography';
import {channelBranding,chapterNavigationDesign,sceneDesign,typography} from '../style2/tokens';
import {navigationAt,type ChapterNavigation} from '../style2/navigation';

export type HudChapter={id:string;title:string;start:number;end:number};
export interface ReferenceVideoHudProps {
  frame:number;fps:number;width:number;height:number;duration:number;
  sceneTitle:string;sceneStart:number;chapters:readonly HudChapter[];chapterTitle?:string;
}
/** Preserve wording while spelling symbols absent from the source display alphabet. */
export const referenceSceneTitle=(text:string)=>text.replace(/\s*&\s*/g,' AND ');

/** Source SceneChrome geometry. Portrait retains native type sizes and edge anchors. */
export const referenceHudMetrics=(width:number,height:number)=>({
  brand:{x:channelBranding.x,y:channelBranding.y,width:channelBranding.width,height:channelBranding.width*channelBranding.aspectRatio},
  chapterX:width-72,chapterY:Math.round(channelBranding.y+channelBranding.width*channelBranding.aspectRatio/2+8.5),
  title:{x:72,y:96,fontSize:sceneDesign.headlineSize,maxWidth:width-160,maxHeight:140,maxLines:2 as const},
  footerBottom:height,
});

/** One source-backed chrome for architecture, roadmap, build and legacy workflow scenes. */
export const ReferenceVideoHud:React.FC<ReferenceVideoHudProps>=({frame,fps,width,height,duration,sceneTitle,sceneStart,chapters,chapterTitle})=>{
  const m=referenceHudMetrics(width,height);
  const navigation:ChapterNavigation={chapters:chapters.map(c=>({id:c.id,title:c.title,outcome:'',from:c.start,to:c.end}))};
  const status=navigationAt(navigation.chapters,frame);
  const label=chapterTitle??status?.chapter.title;
  const total=chapters.length*96+Math.max(0,chapters.length-1)*20;
  const footerScale=Math.min(1,(width-144)/Math.max(1,total));
  return <StageTimingProvider value={{frame,fps,origin:sceneStart}}>
    <svg data-reference-video-hud="qf4" width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{position:'absolute',inset:0,pointerEvents:'none',fontFamily:typography.family}}>
      <EngineTypography/>
      {frame>=channelBranding.openingHookSeconds*fps&&<g data-region="brand"><ChannelName variant="underlined" {...m.brand} opacity={channelBranding.opacity}/></g>}
      <MotionGroup at={sceneStart>0?sceneStart:undefined}>
        <g data-region="heading">
          {status&&<text data-chapter-counter="true" x={m.chapterX} y={m.chapterY-25} textAnchor="end" fill={chapterNavigationDesign.counterColor} fontSize="16" fontWeight="500">{`CHAPTER ${status.index} OF ${status.total}`}</text>}
          {label&&<text data-chapter-label="true" x={m.chapterX} y={m.chapterY} textAnchor="end" fill={chapterNavigationDesign.titleColor} fontSize="24" fontWeight="600">{label}</text>}
          {sceneTitle&&<g data-heading-line="true"><CanonicalHeadline text={referenceSceneTitle(sceneTitle)} {...m.title} fit="fixed" align="left" treatment="flat" fallback="error"/></g>}
        </g>
      </MotionGroup>
      <g transform={`translate(${(width-1920*footerScale)/2} ${height-1080*footerScale}) scale(${footerScale})`}>
        <ChapterProgress frame={frame} duration={duration} chapters={navigation.chapters} navigation={navigation}/>
      </g>
    </svg>
  </StageTimingProvider>;
};
