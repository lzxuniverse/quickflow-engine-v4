import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {createVideoCanvasEvents} from './videoCanvasEvents';

type VideoThreeCanvasProps=Omit<React.ComponentProps<typeof ThreeCanvas>,'events'|'eventSource'>;

/** Non-interactive video canvas: do not attach DOM pointer listeners. */
export const VideoThreeCanvas:React.FC<VideoThreeCanvasProps>=(props)=><ThreeCanvas {...props} showInTimeline={false} events={createVideoCanvasEvents} style={{...props.style,pointerEvents:'none'}}/>;
